"use strict";
/* Sonido con Web Audio (sin ficheros de audio, funciona sin conexión). Un «piano» sencillo por síntesis aditiva y un clic
   para el ritmo. MUS.tocar(texto, {tempo, armadura, compas}) toca un texto de notas (formato de notacion.js);
   MUS.tocarSecuencia([{t, dur, midi:[…]}]) toca eventos con tiempos en negras; MUS.pulso(patron, tempo) da golpes de ritmo.
   Si el dispositivo no puede reproducir sonido, MUS.hayAudio es false y los botones se ocultan. */
(function () {
  const AC = window.AudioContext || window.webkitAudioContext;
  MUS.hayAudio = !!AC;
  let ctx = null, maestro = null, parar = null;
  const activos = new Set();
  function contexto() {
    if (!AC) return null;
    if (!ctx) {
      ctx = new AC();
      maestro = ctx.createGain(); maestro.gain.value = 0.9;
      const comp = ctx.createDynamicsCompressor();
      maestro.connect(comp); comp.connect(ctx.destination);
    }
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }
  const frec = (m) => 440 * Math.pow(2, (m - 69) / 12);

  function nota(midi, t0, dur, vol = 0.22, tipo = "piano") {
    const c = contexto();
    const f = frec(midi), fin = t0 + Math.max(dur, 0.12);
    const g = c.createGain();
    g.connect(maestro);
    const parciales = tipo === "piano" ? [[1, 1], [2, 0.42], [3, 0.2], [4, 0.1], [5, 0.05]] : tipo === "guia" ? [[1, 1], [2, 0.5], [3, 0.25], [4, 0.1]] : [[1, 1]];
    const decaimiento = tipo === "piano" ? Math.min(dur + 0.25, 2.2 - (midi - 48) * 0.012) : dur;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(vol * (tipo === "guia" ? 0.8 : 0.35), t0 + Math.min(0.25, decaimiento * 0.3));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + Math.max(decaimiento, 0.2) + 0.12);
    const fuentes = [];
    for (const [k, a] of parciales) {
      const o = c.createOscillator(), ga = c.createGain();
      o.type = k === 1 && tipo !== "piano" ? "triangle" : "sine";
      o.frequency.value = f * k;
      ga.gain.value = a / parciales.length * 1.6;
      o.connect(ga); ga.connect(g);
      o.start(t0); o.stop(t0 + Math.max(decaimiento, 0.2) + 0.2);
      fuentes.push(o);
    }
    fuentes[0].onended = () => { try { g.disconnect(); } catch (e) { /* ya desconectado */ } };
    activos.add(g);
    return fin;
  }
  function clic(t0, fuerte) {
    const c = contexto();
    const o = c.createOscillator(), g = c.createGain();
    o.type = "square"; o.frequency.value = fuerte ? 1400 : 1000;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(fuerte ? 0.3 : 0.2, t0 + 0.003);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.07);
    o.connect(g); g.connect(maestro);
    o.start(t0); o.stop(t0 + 0.09);
    return t0 + 0.09;
  }
  function silenciar() {
    if (parar) { clearTimeout(parar); parar = null; }
    if (ctx) for (const g of activos) { try { g.gain.cancelScheduledValues(ctx.currentTime); g.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.03); } catch (e) { /* nada */ } }
    activos.clear();
  }

  /* Toca eventos [{t, dur, midi:[…], clic?}] (t y dur en negras). Devuelve una promesa que se cumple al acabar. */
  MUS.tocarSecuencia = function (ev, o) {
    o = o || {};
    const c = contexto();
    if (!c) return Promise.resolve();
    silenciar();
    const spb = 60 / (o.tempo || 100), t0 = c.currentTime + 0.08;
    let fin = t0;
    for (const e of ev) {
      const a = t0 + e.t * spb, d = e.dur * spb;
      if (e.clic) fin = Math.max(fin, clic(a, e.fuerte));
      for (const m of e.midi || []) fin = Math.max(fin, nota(m, a, d * (o.ligado ? 1 : 0.96), e.vol ?? (e.midi.length > 2 ? 0.15 : 0.22), o.timbre));
    }
    return new Promise((res) => { parar = setTimeout(() => { parar = null; res(); }, (fin - c.currentTime) * 1000 + 250); });
  };

  /* Pasa un texto de notas a eventos con sonido, aplicando armadura y alteraciones del compás */
  MUS.eventosDe = function (texto, o) {
    o = o || {};
    const ev = MUS.analizar(texto), arm = MUS.armaduraLetras(o.armadura || 0);
    let t = 0, compas = {};
    const sal = [];
    for (let i = 0; i < ev.length; i++) {
      const e = ev[i];
      if (e.barra) { compas = {}; continue; }
      const dur = MUS.durEv(e);
      if (!e.silencio) {
        const midi = e.notas.map((n) => {
          if (n.acc !== null) compas[n.d] = n.acc;
          const alt = compas[n.d] !== undefined ? compas[n.d] : arm[MUS.letraDe(n.d)];
          return MUS.midiDe(n.d, alt);
        });
        // ligadura: se alarga la nota anterior igual
        const ant = sal[sal.length - 1];
        if (ant && ant.ligada && ant.midi.join() === midi.join()) { ant.dur += dur; ant.ligada = e.lig; t += dur; continue; }
        sal.push({ t, dur, midi, ligada: e.lig });
      }
      t += dur;
    }
    return sal;
  };
  MUS.tocar = (texto, o) => MUS.tocarSecuencia(MUS.eventosDe(texto, o), o);
  MUS.tocarMidis = (midis, o) => { o = o || {}; const sep = o.sep ?? 1; return MUS.tocarSecuencia(midis.map((m, i) => ({ t: i * sep, dur: o.dur ?? sep, midi: [].concat(m) })), o); };
  /* Ritmo: patrón de duraciones (en negras; negativas = silencio) con clic en cada ataque y, si compas, acento de 1.º tiempo */
  MUS.tocarRitmo = function (durs, o) {
    o = o || {};
    let t = 0; const ev = [];
    for (const d of durs) { if (d > 0) ev.push({ t, dur: Math.min(d, 0.5), midi: [o.midi || 67], clic: false }); t += Math.abs(d); }
    if (o.pulso) for (let b = 0; b < t; b++) ev.push({ t: b, dur: 0.1, midi: [], clic: true, fuerte: b % (o.pulsosCompas || 4) === 0 });
    return MUS.tocarSecuencia(ev, { tempo: o.tempo || 80, timbre: "piano" });
  };
  MUS.silenciar = silenciar;
  MUS.contexto = contexto; MUS.clicEn = (t, fuerte) => { contexto(); return clic(t, fuerte); };
  MUS.notaEn = (midi, t, dur, vol) => { contexto(); return nota(midi, t, dur, vol); };
  MUS.pitido = (midi) => MUS.tocarMidis([midi], { dur: 1.2 });

  /* Botones «data-sonar» en cualquier página: texto de notas (formato de notacion.js) con atributos opcionales
     data-armadura, data-tempo. Marca el botón mientras suena. */
  document.addEventListener("click", (ev) => {
    const b = ev.target.closest("[data-sonar]");
    if (!b) return;
    if (b.classList.contains("suena")) { silenciar(); b.classList.remove("suena"); return; }
    document.querySelectorAll(".suena").forEach((x) => x.classList.remove("suena"));
    b.classList.add("suena");
    const modo = b.dataset.modo;
    let p;
    if (modo === "acorde") { const ms = MUS.eventosDe(b.dataset.sonar, { armadura: +b.dataset.armadura || 0 }); p = MUS.tocarSecuencia(ms.map((e) => ({ ...e, t: 0 })), { tempo: 60 }); }
    else p = MUS.tocar(b.dataset.sonar, { armadura: +b.dataset.armadura || 0, tempo: +b.dataset.tempo || 100 });
    p.then(() => b.classList.remove("suena"));
  });
  if (!MUS.hayAudio) document.addEventListener("DOMContentLoaded", () => document.querySelectorAll("[data-sonar]").forEach((b) => (b.hidden = true)));
  /* Pausa el sonido al ocultar la página */
  document.addEventListener("visibilitychange", () => { if (document.hidden) silenciar(); });
})();
