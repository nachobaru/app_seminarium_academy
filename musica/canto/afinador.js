"use strict";
/* Afinador de voz: detecta la nota que cantas con el micrófono (método YIN sobre el buffer de Web Audio) y muestra cuánto
   te desvías en cents (100 cents = un semitono). El micrófono se procesa en el propio dispositivo: no se graba ni se envía nada.
   También da notas de referencia con el sonido guía. detectarTono(buffer, frecuenciaDeMuestreo) devuelve Hz o -1 (sin tono claro). */
function detectarTono(buf, sr) {
  const N = buf.length, half = N >> 1;
  let rms = 0; for (let i = 0; i < N; i++) rms += buf[i] * buf[i];
  if (Math.sqrt(rms / N) < 0.01) return -1;
  const tauMin = Math.max(2, Math.floor(sr / 700)), tauMax = Math.min(half - 1, Math.floor(sr / 65));
  const d = new Float32Array(tauMax + 1);
  for (let tau = 1; tau <= tauMax; tau++) { let s = 0; for (let j = 0; j < half; j++) { const x = buf[j] - buf[j + tau]; s += x * x; } d[tau] = s; }
  const c = new Float32Array(tauMax + 1); c[0] = 1; let acum = 0;
  for (let tau = 1; tau <= tauMax; tau++) { acum += d[tau]; c[tau] = acum ? d[tau] * tau / acum : 1; }
  let tau = -1;
  for (let t = tauMin; t < tauMax; t++) {
    if (c[t] < 0.12) { while (t + 1 < tauMax && c[t + 1] < c[t]) t++; tau = t; break; }
  }
  if (tau < 0) return -1;
  const a = c[tau - 1], b = c[tau], e = c[tau + 1], den = a + e - 2 * b;
  const mejor = den ? tau + (a - e) / (2 * den) : tau;
  return sr / mejor;
}
/* Hz → { midi (con decimales), nota (0-11), octava, cents } */
function notaDeFrecuencia(f) {
  const m = 69 + 12 * Math.log2(f / 440), r = Math.round(m);
  return { midi: r, cents: Math.round((m - r) * 100), nota: ((r % 12) + 12) % 12, octava: Math.floor(r / 12) - 1 };
}
if (typeof module !== "undefined") module.exports = { detectarTono, notaDeFrecuencia };

(function () {
  if (typeof document === "undefined" || !document.getElementById("af")) return;
  const $ = (id) => document.getElementById(id);
  const NOM = ["Do", "Do♯", "Re", "Mi♭", "Mi", "Fa", "Fa♯", "Sol", "La♭", "La", "Si♭", "Si"];
  const est = { ac: null, flujo: null, raf: 0, hist: [], oct: 3 };
  $("af").innerHTML = `<p class="suave" style="margin-top:0">Pulsa «Activar micrófono», canta una nota larga y mira cuál es y cuántos cents (centésimas de semitono) te desvías. La aguja en el centro dorado es afinación perfecta; entre −10 y +10 suena afinado en la práctica. El sonido se procesa en tu dispositivo y no se guarda ni se envía.</p>
    <section class="panel mus-ficha">
      <div class="af-nota" id="a-nota">–</div>
      <div class="af-dato" id="a-dato">Micrófono apagado</div>
      <div class="af-escala" aria-hidden="true"><div class="af-aguja" id="a-aguja"></div></div>
      <div class="fila" style="justify-content:space-between;font-size:.8rem;color:var(--suave);margin:-4px 8px 8px"><span>bajo −50</span><span>0</span><span>alto +50</span></div>
      <p style="margin:6px 0"><button type="button" class="sonar grande" id="a-go">Activar micrófono</button></p>
      <p class="suave" id="a-aviso" style="margin:4px 0"></p>
    </section>
    <h2 class="titulo-seccion">Notas de referencia</h2>
    <p class="suave" style="margin-top:0">Pulsa una nota para oírla en el piano guía y cántala después. Elige la octava (Do4 es el Do central en el índice científico; en el sistema franco-belga sería Do3).</p>
    <div class="fila" style="justify-content:center" id="a-oct">${[2, 3, 4].map((o) => `<button type="button" class="ch mini" data-o="${o}" aria-pressed="${est.oct === o}">Octava ${o}</button>`).join("")}</div>
    <div class="af-ref" id="a-ref"></div>`;
  function ref() {
    $("a-ref").innerHTML = NOM.map((n, i) => `<button type="button" class="sonar" data-m="${12 * (est.oct + 1) + i}">${n}${est.oct}</button>`).join("") + `<button type="button" class="sonar" data-m="${12 * (est.oct + 2)}">Do${est.oct + 1}</button>`;
    document.querySelectorAll("#a-oct .ch").forEach((b) => b.setAttribute("aria-pressed", +b.dataset.o === est.oct));
  }
  ref();
  $("a-oct").onclick = (e) => { const b = e.target.closest("[data-o]"); if (b) { est.oct = +b.dataset.o; ref(); } };
  $("a-ref").onclick = (e) => {
    const b = e.target.closest("[data-m]"); if (!b) return;
    if (!MUS.hayAudio) { $("a-aviso").textContent = "Este dispositivo no puede reproducir sonido."; return; }
    document.querySelectorAll(".suena").forEach((x) => x.classList.remove("suena")); b.classList.add("suena");
    MUS.tocarMidis([+b.dataset.m], { dur: 4, timbre: "guia" }).then(() => b.classList.remove("suena"));
  };
  function parar() {
    cancelAnimationFrame(est.raf); est.raf = 0;
    if (est.flujo) est.flujo.getTracks().forEach((t) => t.stop());
    if (est.ac) { try { est.ac.close(); } catch (e) { /* nada */ } }
    est.ac = est.flujo = null; est.hist = [];
    $("a-go").textContent = "Activar micrófono"; $("a-go").classList.remove("suena"); $("a-dato").textContent = "Micrófono apagado"; $("a-nota").textContent = "–";
  }
  async function activar() {
    if (est.ac) return parar();
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { $("a-aviso").textContent = "Este navegador no permite usar el micrófono."; return; }
    try {
      MUS.silenciar();
      est.flujo = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
    } catch (e) { $("a-aviso").textContent = "No se pudo acceder al micrófono. Permite el acceso en los ajustes del navegador o de la app y vuelve a intentarlo."; return; }
    $("a-aviso").textContent = "";
    est.ac = new AC();
    const fuente = est.ac.createMediaStreamSource(est.flujo), an = est.ac.createAnalyser();
    an.fftSize = 4096; fuente.connect(an);
    const buf = new Float32Array(an.fftSize);
    $("a-go").textContent = "Apagar micrófono"; $("a-go").classList.add("suena"); $("a-dato").textContent = "Canta una nota larga…";
    let ult = 0;
    const bucle = (t) => {
      est.raf = requestAnimationFrame(bucle);
      if (t - ult < 50) return; ult = t;
      an.getFloatTimeDomainData(buf);
      const f = detectarTono(buf, est.ac.sampleRate);
      if (f < 0) { est.hist.push(null); if (est.hist.length > 6) est.hist.shift(); if (est.hist.every((x) => x === null)) { $("a-nota").textContent = "–"; $("a-dato").textContent = "Canta una nota larga…"; $("a-aguja").style.left = "50%"; } return; }
      est.hist.push(f); if (est.hist.length > 6) est.hist.shift();
      const v = est.hist.filter((x) => x).sort((a, b) => a - b), med = v[v.length >> 1];
      const n = notaDeFrecuencia(med), c = Math.max(-50, Math.min(50, n.cents));
      $("a-nota").textContent = NOM[n.nota] + n.octava;
      $("a-dato").textContent = `${Math.round(med)} Hz · ${n.cents > 0 ? "+" : ""}${n.cents} cents · ${Math.abs(n.cents) <= 10 ? "afinado" : n.cents < 0 ? "algo bajo: sube" : "algo alto: baja"}`;
      $("a-aguja").style.left = 50 + c + "%"; $("a-aguja").classList.toggle("bien", Math.abs(n.cents) <= 10);
    };
    est.raf = requestAnimationFrame(bucle);
  }
  $("a-go").onclick = activar;
  document.addEventListener("visibilitychange", () => { if (document.hidden && est.ac) parar(); });
})();
