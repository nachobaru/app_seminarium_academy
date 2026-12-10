"use strict";
/* Metrónomo con acento en el primer tiempo y «tap tempo». El reloj de Web Audio programa los golpes un poco antes, para que no se desajusten. */
(function () {
  const $ = (id) => document.getElementById(id);
  const est = { bpm: 80, compas: 4, marcha: false, sig: 0, beat: 0, timer: null, taps: [] };
  const termino = (b) => (b <= 60 ? "Largo" : b <= 76 ? "Adagio" : b <= 108 ? "Andante" : b <= 120 ? "Moderato" : b <= 156 ? "Allegro" : b <= 176 ? "Vivace" : "Presto");
  const COMPASES = [[1, "Sin acento"], [2, "2"], [3, "3"], [4, "4"], [6, "6"]];
  function pintar() {
    $("m-bpm").textContent = est.bpm; $("m-rango").value = est.bpm; $("m-termino").textContent = termino(est.bpm);
    $("m-compas").innerHTML = COMPASES.map(([n, t]) => `<button type="button" class="ch mini" data-n="${n}" aria-pressed="${est.compas === n}">${t}</button>`).join("");
    $("m-pulsos").innerHTML = Array.from({ length: est.compas === 1 ? 4 : est.compas }, (_, i) => `<i data-i="${i}"></i>`).join("");
  }
  function poner(b) { est.bpm = Math.max(30, Math.min(220, Math.round(b))); pintar(); }
  function programar() {
    const c = MUS.contexto();
    while (est.sig < c.currentTime + 0.12) {
      const fuerte = est.compas > 1 && est.beat % est.compas === 0, t = est.sig, i = est.beat % (est.compas === 1 ? 4 : est.compas);
      MUS.clicEn(t, fuerte);
      setTimeout(() => { document.querySelectorAll("#m-pulsos i").forEach((x) => x.classList.toggle("on", +x.dataset.i === i)); }, Math.max(0, (t - c.currentTime) * 1000));
      est.sig += 60 / est.bpm; est.beat++;
    }
  }
  function marcha() {
    if (est.marcha) { clearInterval(est.timer); est.marcha = false; $("m-marcha").textContent = "Empezar"; $("m-marcha").classList.remove("suena"); document.querySelectorAll("#m-pulsos i").forEach((x) => x.classList.remove("on")); return; }
    const c = MUS.contexto(); if (!c) return;
    est.marcha = true; est.beat = 0; est.sig = c.currentTime + 0.08;
    $("m-marcha").textContent = "Parar"; $("m-marcha").classList.add("suena");
    programar(); est.timer = setInterval(programar, 25);
  }
  $("m-marcha").addEventListener("click", marcha);
  $("m-menos").addEventListener("click", () => poner(est.bpm - 1));
  $("m-mas").addEventListener("click", () => poner(est.bpm + 1));
  $("m-rango").addEventListener("input", (e) => poner(+e.target.value));
  $("m-compas").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) { est.compas = +b.dataset.n; est.beat = 0; pintar(); } });
  $("m-tap").addEventListener("click", () => {
    const t = performance.now();
    if (est.taps.length && t - est.taps[est.taps.length - 1] > 2000) est.taps = [];
    est.taps.push(t); if (est.taps.length > 6) est.taps.shift();
    if (est.taps.length >= 2) poner(60000 / ((est.taps[est.taps.length - 1] - est.taps[0]) / (est.taps.length - 1)));
  });
  document.addEventListener("visibilitychange", () => { if (document.hidden && est.marcha) marcha(); });
  pintar();
})();
