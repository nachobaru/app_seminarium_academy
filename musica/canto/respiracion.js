"use strict";
/* Respiración guiada: un círculo que se hincha al inspirar, se queda al suspender y se encoge al espirar («sss»),
   y un cronómetro de «sss» que guarda tu mejor tiempo. Progreso: «canto-respiracion» (una por sesión de ciclos completa). */
(function () {
  const ID = "canto-respiracion";
  const $ = (id) => document.getElementById(id);
  const PATRONES = { b: { n: "4 · 2 · 8", f: [4, 2, 8], d: "Para empezar" }, l: { n: "4 · 2 · 12", f: [4, 2, 12], d: "Espiración más larga" }, c: { n: "3 · 1 · 6", f: [3, 1, 6], d: "Corta, para recargar" }, g: { n: "5 · 3 · 15", f: [5, 3, 15], d: "Avanzada" } };
  const CICLOS = [4, 6, 10];
  const g = PROGRESO.ajustes(ID);
  const est = { pat: PATRONES[g.pat] ? g.pat : "b", ciclos: CICLOS.includes(g.ciclos) ? g.ciclos : 6, marcha: false, tok: 0, c: 0, mejor: g.mejor || 0, sss: null, t0: 0, ult: 0 };
  const guardar = () => PROGRESO.ajustes(ID, { pat: est.pat, ciclos: est.ciclos, mejor: est.mejor });
  const fmt = (s) => s.toFixed(1).replace(".", ",");

  function pintar() {
    $("res").innerHTML = `<p class="suave" style="margin-top:0">Siéntate o ponte de pie con la columna larga. Inspira bajo, por nariz y boca, sin subir los hombros; suspende un instante y espira con una «sss» uniforme. No fuerces: si te mareas, para y respira normal.</p>
      <section class="panel mus-ficha">
        <div class="lab">Patrón (inspirar · suspender · espirar, en segundos)</div>
        <div class="fila" style="justify-content:center" id="r-pat">${Object.entries(PATRONES).map(([k, p]) => `<button type="button" class="ch mini" data-p="${k}" aria-pressed="${est.pat === k}" title="${p.d}">${p.n}</button>`).join("")}</div>
        <div class="lab" style="margin-top:8px">Ciclos</div>
        <div class="fila" style="justify-content:center" id="r-cic">${CICLOS.map((c) => `<button type="button" class="ch mini" data-c="${c}" aria-pressed="${est.ciclos === c}">${c}</button>`).join("")}</div>
        <div class="res-circulo" id="r-circ" aria-hidden="true"><span id="r-num"></span></div>
        <div class="res-fase" id="r-fase" aria-live="polite">Listo</div>
        <p class="suave" id="r-cuenta" style="text-align:center;margin:2px 0"> </p>
        <p style="text-align:center;margin:8px 0"><button type="button" class="sonar grande" id="r-go">Empezar</button></p>
      </section>
      <section class="panel mus-ficha">
        <h3 style="margin-top:0">Cronómetro de «sss»</h3>
        <p class="suave" style="margin:0 0 6px">Inspira cómodo, pulsa «Empezar» y suelta una «sss» constante lo que puedas sin forzar. Pulsa «Parar» al terminar. Referencia orientativa: 15–25 s para empezar, 25–35 s entrenado. Más importante que el récord es que sea <b>uniforme</b>.</p>
        <div class="cal-tiempo" id="s-t">0,0</div>
        <p style="margin:2px 0" class="suave">Mejor tiempo: <b id="s-mejor">${est.mejor ? fmt(est.mejor) + " s" : "—"}</b> · Último: <b id="s-ult">${est.ult ? fmt(est.ult) + " s" : "—"}</b></p>
        <p style="margin:8px 0"><button type="button" class="sonar grande" id="s-go">Empezar</button></p>
      </section>
      <p class="suave">Sesiones de respiración guiada completadas: <b id="r-n">${PROGRESO.de(ID).n}</b></p>`;
    $("r-pat").onclick = (e) => { const b = e.target.closest("[data-p]"); if (b && !est.marcha) { est.pat = b.dataset.p; guardar(); pintar(); } };
    $("r-cic").onclick = (e) => { const b = e.target.closest("[data-c]"); if (b && !est.marcha) { est.ciclos = +b.dataset.c; guardar(); pintar(); } };
    $("r-go").onclick = alternar; $("s-go").onclick = cronometro;
  }
  const circ = (esc, seg) => { const c = $("r-circ"); if (!c) return; c.style.transitionDuration = seg + "s"; c.style.transform = "scale(" + esc + ")"; };
  function alternar() { if (est.marcha) return parar(true); est.marcha = true; est.tok++; $("r-go").textContent = "Parar"; $("r-go").classList.add("suena"); ciclo(est.tok, 0); }
  function parar(cancelado) {
    est.marcha = false; est.tok++;
    const b = $("r-go"); if (b) { b.textContent = "Empezar"; b.classList.remove("suena"); }
    circ(0.6, 0.4); $("r-fase").textContent = cancelado ? "Parado" : "Terminado"; $("r-num").textContent = ""; $("r-cuenta").textContent = " ";
  }
  const FASES = ["Inspira por la nariz y la boca", "Suspende, garganta abierta", "Espira: «sss» uniforme"];
  function ciclo(tok, n) {
    if (tok !== est.tok) return;
    if (n >= est.ciclos) { PROGRESO.anotar(ID, { acierto: true, conPista: false, clave: est.pat, cats: [["Patrón", PATRONES[est.pat].n]] }); $("r-n").textContent = PROGRESO.de(ID).n; parar(false); $("r-fase").textContent = "¡Hecho! " + est.ciclos + " ciclos"; return; }
    const f = PATRONES[est.pat].f; let i = 0;
    const fase = () => {
      if (tok !== est.tok) return;
      if (i >= 3) return ciclo(tok, n + 1);
      const seg = f[i], idx = i; i++;
      if (seg <= 0) return fase();
      $("r-fase").textContent = FASES[idx]; $("r-cuenta").textContent = `Ciclo ${n + 1} de ${est.ciclos}`;
      if (idx === 0) circ(1, seg); else if (idx === 2) circ(0.6, seg);
      let t = seg; $("r-num").textContent = t;
      const iv = setInterval(() => { if (tok !== est.tok) return clearInterval(iv); t--; if (t <= 0) { clearInterval(iv); fase(); } else $("r-num").textContent = t; }, 1000);
    };
    circ(0.6, 0.2); fase();
  }
  function cronometro() {
    const b = $("s-go");
    if (est.sss) { clearInterval(est.sss); est.sss = null; const t = (performance.now() - est.t0) / 1000; est.ult = t; if (t > est.mejor) est.mejor = t; guardar(); b.textContent = "Empezar"; b.classList.remove("suena"); $("s-t").textContent = fmt(t); $("s-mejor").textContent = fmt(est.mejor) + " s"; $("s-ult").textContent = fmt(t) + " s"; return; }
    est.t0 = performance.now(); b.textContent = "Parar"; b.classList.add("suena");
    est.sss = setInterval(() => { $("s-t").textContent = fmt((performance.now() - est.t0) / 1000); }, 100);
  }
  document.addEventListener("visibilitychange", () => { if (document.hidden && est.marcha) parar(true); });
  pintar();
})();
