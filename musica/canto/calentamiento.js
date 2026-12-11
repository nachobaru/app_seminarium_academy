"use strict";
/* Calentamiento guiado: rutinas de 5 y 10 minutos con piano guía (Web Audio, sin conexión). Cada paso es de uno de tres tipos:
   tiempo (cuenta atrás con instrucciones), patron (motivo cantado, subiendo y bajando por semitonos desde la nota de partida)
   o sostenida (una nota larga con las vocales). Al terminar una rutina se anota en el progreso («canto-calentamiento»). */
(function () {
  const ID = "canto-calentamiento";
  const $ = (id) => document.getElementById(id);
  const NOM = ["Do", "Do♯", "Re", "Mi♭", "Mi", "Fa", "Fa♯", "Sol", "La♭", "La", "Si♭", "Si"];
  const nombreMidi = (m) => NOM[((m % 12) + 12) % 12] + (Math.floor(m / 12) - 1);
  const VOCES = { grave: { n: "Grave (bajo)", m: 45 }, media: { n: "Media (barítono)", m: 48 }, aguda: { n: "Aguda (tenor)", m: 50 } };

  const PASOS = {
    cuerpo: { t: "Cuerpo y postura", tipo: "tiempo", seg: 40, texto: "De pie, pies a la anchura de las caderas. Sacude hombros y brazos, haz medio círculo suave con la cabeza, abre la mandíbula con un bostezo y estírate hacia arriba. Termina con la columna larga y la nuca libre." },
    resp: { t: "Respiración 4 · 2 · 8", tipo: "tiempo", seg: 60, texto: "Inspira por nariz y boca, bajo y sin ruido, contando 4. Suspende 2. Espira con una «sss» uniforme contando 8. Repite despacio, sin subir los hombros.", resp: true },
    trino: { t: "Trino de labios", tipo: "tiempo", seg: 50, texto: "Haz vibrar los labios («brrr») con aire constante y una sirena suave: sube y baja por tu voz sin saltos. Si se corta, hay demasiado aire o tensión." },
    lengua: { t: "Trino de lengua", tipo: "tiempo", seg: 40, texto: "«Rrrr» con la lengua suelta, sobre una escala de cinco notas hablada-cantada. No empujes; si no te sale el trino, haz «dddd» ligeros." },
    zumbido: { t: "Zumbido «mmm»", tipo: "patron", sil: "mmm", notas: [0, 2, 4, 2, 0], pasos: 5, texto: "Boca cerrada, dientes separados, labios sueltos. Cosquillas en labios y nariz. Canta la figura 1-2-3-2-1 sobre «mmm». Piano suave: no empujes." },
    ma5: { t: "Escala de cinco notas «ma»", tipo: "patron", sil: "ma", notas: [0, 2, 4, 5, 7, 5, 4, 2, 0], pasos: 5, texto: "«Ma-ma-ma-ma-ma-ma-ma-ma-ma»: sube cinco notas y baja. Mandíbula suelta, la «a» redonda y ligada, sin acentos." },
    nay: { t: "«Nay» de agilidad", tipo: "patron", sil: "nay", notas: [0, 4, 7, 4, 0], pasos: 5, texto: "«Nay-nay-nay-nay-nay» sobre 1-3-5-3-1: brillo sin empujar, lengua plana tras el «n»." },
    arpegio: { t: "Arpegio en «o»", tipo: "patron", sil: "o", notas: [0, 4, 7, 12, 7, 4, 0], pasos: 4, texto: "Arpegio 1-3-5-8-5-3-1 sobre «o»: vocal redonda, aire constante, en el agudo piensa «arriba y atrás». Si algo se aprieta, quédate un semitono antes." },
    vocales: { t: "Vocales latinas sobre una nota", tipo: "sostenida", vocales: ["u", "o", "a", "e", "i"], texto: "Una sola nota larga. Canta U-O-A-E-I sin cambiar el espacio interno de la boca ni el apoyo: solo cambia la forma de los labios y la lengua." },
    salmo: { t: "Recitado de salmo", tipo: "sostenida", vocales: ["Deus, in adiutórium meum inténde", "Dómine, ad adiuvándum me festína"], largo: 6, texto: "Recita sobre una nota: ritmo del habla, vocales claras, consonantes ligeras. Respira en el asterisco (*): «Deus, in adiutórium meum inténde * Dómine, ad adiuvándum me festína»." },
    frase: { t: "Una frase de repertorio", tipo: "tiempo", seg: 50, texto: "Dilo primero hablado, con el texto claro. Luego cántalo suave y despacio, con la misma sensación de facilidad que has ido consiguiendo." },
    enfriar: { t: "Enfriar con sirenas suaves", tipo: "tiempo", seg: 30, texto: "Sirenas descendentes en «u» o «ng», muy suaves y graves. Termina con un bostezo y un poco de agua." },
  };
  const RUTINAS = {
    r5: { n: "Rápida · 5 minutos", d: "Cuerpo, respiración, vibración suave y una escala de cinco notas. Para cada día o antes de un ensayo corto.", p: ["cuerpo", "resp", "trino", "zumbido", "ma5", "frase"] },
    r10: { n: "Completa · 10 minutos", d: "La rápida más trino de lengua, agilidad, arpegio y vocales. Antes de ensayos largos o celebraciones.", p: ["cuerpo", "resp", "trino", "lengua", "zumbido", "ma5", "nay", "arpegio", "vocales", "frase", "enfriar"] },
    liturgia: { n: "Antes de la celebración · 8 minutos", d: "Para cantar a primera hora: suave, sin forzar, con vocales latinas y recitado de salmo.", p: ["cuerpo", "resp", "trino", "zumbido", "vocales", "salmo", "frase"] },
  };

  const guardado = PROGRESO.ajustes(ID);
  const est = { voz: VOCES[guardado.voz] ? guardado.voz : "media", auto: guardado.auto !== false, rutina: null, i: 0, ejecuta: false, timer: null, tok: 0 };
  const guardarAjustes = () => PROGRESO.ajustes(ID, { voz: est.voz, auto: est.auto });
  const m0 = () => VOCES[est.voz].m;

  function parar() { est.tok++; clearInterval(est.timer); est.ejecuta = false; if (window.MUS) MUS.silenciar(); }
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  function inicio() {
    parar(); est.rutina = null;
    const hechos = PROGRESO.de(ID).n;
    $("cal").innerHTML = `<p class="suave" style="margin-top:0">Elige tu voz y una rutina. Te da la nota de partida, toca la guía al piano y marca el tiempo de cada ejercicio. Cántalo suave, en tu zona cómoda, sin forzar. ${hechos ? `Llevas <b>${hechos}</b> calentamiento${hechos > 1 ? "s" : ""} completado${hechos > 1 ? "s" : ""}.` : ""}</p>
      <div class="lab">Tu voz (la nota de partida cambia)</div>
      <div class="cal-voz" role="group" aria-label="Tipo de voz">${Object.entries(VOCES).map(([k, v]) => `<button type="button" class="ch" data-voz="${k}" aria-pressed="${est.voz === k}">${v.n}</button>`).join("")}</div>
      <label class="suave" style="display:block;margin:0 0 10px"><input type="checkbox" id="c-auto" ${est.auto ? "checked" : ""}> Pasar solo al siguiente ejercicio</label>
      <div class="lab">Rutinas</div>
      <div class="cal-rutinas">${Object.entries(RUTINAS).map(([k, r]) => `<button type="button" class="cal-rutina" data-rutina="${k}"><b>${r.n}</b><span>${r.d}</span></button>`).join("")}</div>
      <p class="suave">Sin sonido en este dispositivo, los ejercicios siguen funcionando con las instrucciones y el cronómetro.</p>`;
    $("cal").onclick = (ev) => {
      const v = ev.target.closest("[data-voz]"), r = ev.target.closest("[data-rutina]");
      if (v) { est.voz = v.dataset.voz; guardarAjustes(); inicio(); }
      else if (r) { est.rutina = RUTINAS[r.dataset.rutina]; est.rutinaId = r.dataset.rutina; est.i = 0; paso(); }
    };
    $("c-auto").onchange = (e) => { est.auto = e.target.checked; guardarAjustes(); };
  }

  function cabeceraPaso(p, extra) {
    const n = est.rutina.p.length;
    return `<div class="cal-num">${esc(est.rutina.n)} · paso ${est.i + 1} de ${n}</div>
      <div class="cal-barra"><i style="width:${Math.round(est.i / n * 100)}%"></i></div>
      <h2>${esc(p.t)}</h2><p style="margin:4px 0 8px">${esc(p.texto)}</p>${extra}
      <div class="cal-botones"><button type="button" class="ch" id="c-ant" ${est.i ? "" : "disabled"}>Anterior</button><button type="button" class="ch principal" id="c-go">Empezar</button><button type="button" class="ch" id="c-sig">Siguiente</button></div>
      <p style="text-align:center"><button type="button" class="boton-texto" id="c-fin">Salir de la rutina</button></p>`;
  }
  function terminarPaso() {
    if (!est.ejecuta) return;
    est.ejecuta = false;
    const tok = est.tok;
    if (est.auto) setTimeout(() => { if (tok === est.tok) siguiente(); }, 1400);
    else { const b = $("c-go"); if (b) b.textContent = "Repetir"; }
  }
  function siguiente() { parar(); if (est.i + 1 >= est.rutina.p.length) return fin(); est.i++; paso(); }
  function anterior() { parar(); if (est.i > 0) est.i--; paso(); }
  function fin() {
    parar();
    PROGRESO.anotar(ID, { acierto: true, conPista: false, clave: est.rutinaId, cats: [["Rutina", est.rutina.n]] });
    $("cal").innerHTML = `<section class="panel" style="text-align:center"><h2 style="margin-top:0">Calentamiento terminado</h2><p>${esc(est.rutina.n)} completado. Bebe un poco de agua y canta suave al principio. Llevas <b>${PROGRESO.de(ID).n}</b> en total.</p><div class="cal-botones"><button type="button" class="ch principal" id="c-otra">Otra rutina</button></div></section>`;
    $("c-otra").onclick = inicio;
  }
  function paso() {
    const p = PASOS[est.rutina.p[est.i]];
    parar();
    let extra = "";
    if (p.tipo === "tiempo") extra = `<div class="cal-tiempo" id="c-t">${p.seg}</div><div class="suave">segundos${p.resp ? " · 4 inspirar · 2 suspender · 8 espirar" : ""}</div>`;
    else if (p.tipo === "patron") extra = `<div class="cal-nota" id="c-n">Empieza en ${nombreMidi(m0())}</div><div class="suave">Sílaba «${esc(p.sil)}» · sube ${p.pasos - 1} semitonos y vuelve${MUS && MUS.hayAudio ? "" : " (sin audio: tócalo tú con el teclado)"}</div>`;
    else extra = `<div class="cal-nota" id="c-n">Nota: ${nombreMidi(m0() + 4)}</div><div class="cal-vocales" id="c-v">${p.vocales.map((v) => `<i>${esc(v.length > 2 ? "·" : v)}</i>`).join("")}</div>${p.vocales[0].length > 2 ? `<p class="suave" id="c-txt" style="text-align:center">${esc(p.vocales[0])}</p>` : ""}`;
    $("cal").innerHTML = `<section class="panel cal-paso">${cabeceraPaso(p, extra)}</section>`;
    $("c-sig").onclick = siguiente; $("c-ant").onclick = anterior; $("c-fin").onclick = inicio;
    $("c-go").onclick = () => { est.tok++; est.ejecuta = false; clearInterval(est.timer); if (window.MUS) MUS.silenciar(); empezar(p); };
  }
  function empezar(p) {
    const tok = est.tok; est.ejecuta = true; $("c-go").textContent = "Reiniciar";
    if (p.tipo === "tiempo") {
      let t = p.seg;
      if (p.resp) respirar(p, tok);
      est.timer = setInterval(() => { t--; const e = $("c-t"); if (e) e.textContent = Math.max(t, 0); if (t <= 0) { clearInterval(est.timer); terminarPaso(); } }, 1000);
    } else if (p.tipo === "patron") patron(p, tok);
    else sostenida(p, tok);
  }
  function respirar(p, tok) { /* marca de la fase en el texto de segundos */
    const fases = [["Inspira", 4], ["Suspende", 2], ["Espira «sss»", 8]]; let i = 0, c = 0;
    const e = document.querySelector(".cal-paso .suave");
    const tick = setInterval(() => { if (tok !== est.tok) return clearInterval(tick); const [n, d] = fases[i]; if (e) e.textContent = `${n} · ${d - c}`; if (++c >= d) { c = 0; i = (i + 1) % fases.length; } }, 1000);
  }
  function patron(p, tok) {
    const subida = []; for (let k = 0; k < p.pasos; k++) subida.push(k); for (let k = p.pasos - 2; k >= 0; k--) subida.push(k);
    const tempo = 84, spb = 60 / tempo, dur = p.notas.length + 1; // negras por repetición
    const ev = []; subida.forEach((k, r) => p.notas.forEach((o, j) => ev.push({ t: r * dur + j, dur: 0.9, midi: [m0() + k + o], vol: 0.2 })));
    if (!MUS.hayAudio) { subida.forEach((k, r) => setTimeout(() => { if (tok === est.tok) { const e = $("c-n"); if (e) e.textContent = `Ahora: ${nombreMidi(m0() + k)}`; } }, r * dur * spb * 1000)); setTimeout(() => { if (tok === est.tok) terminarPaso(); }, subida.length * dur * spb * 1000); return; }
    subida.forEach((k, r) => setTimeout(() => { if (tok === est.tok) { const e = $("c-n"); if (e) e.textContent = `Ahora: ${nombreMidi(m0() + k)} (${r + 1}/${subida.length})`; } }, r * dur * spb * 1000 + 80));
    MUS.tocarSecuencia(ev, { tempo, timbre: "guia" }).then(() => { if (tok === est.tok) terminarPaso(); });
  }
  function sostenida(p, tok) {
    const m = m0() + 4, largo = p.largo || 5, tempo = 60;
    const n = p.vocales.length, total = n * largo + 1;
    const mostrar = (i) => { if (tok !== est.tok) return; document.querySelectorAll("#c-v i").forEach((x, k) => x.classList.toggle("on", k === i)); const t = $("c-txt"); if (t) t.textContent = p.vocales[i]; };
    p.vocales.forEach((v, i) => setTimeout(() => mostrar(i), i * largo * 1000));
    const fin = () => { if (tok === est.tok) terminarPaso(); };
    if (!MUS.hayAudio) return void setTimeout(fin, total * 1000);
    MUS.tocarSecuencia(p.vocales.map((v, i) => ({ t: i * largo, dur: largo - 0.4, midi: [m], vol: 0.2 })), { tempo, timbre: "guia" }).then(fin);
  }
  document.addEventListener("visibilitychange", () => { if (document.hidden) parar(); });
  inicio();
})();
