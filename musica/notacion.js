"use strict";
/* Notación musical propia (SVG) y nombres de notas. Sin librerías: la pauta se dibuja con la fuente Bravura
   (subconjunto, fuentes/bravura-musica.woff2, licencia OFL) y líneas SVG. Cuerpo: MUS.pauta(opciones) → texto SVG.

   Texto de notas (campo «notas»), separado por espacios:
     c4q      nota: letra (c d e f g a b) + alteración opcional (# sostenido, b bemol, n becuadro, x doble sostenido) +
              octava (c4 = Do central) + figura (w redonda, h blanca, q negra, e corchea, s semicorchea, t fusa)
              + «.» puntillo (c4q.) + «~» al final = ligadura con la siguiente (c4q~)
     [c4 e4 g4]q   acorde
     rq       silencio (misma figura)       |  ||  |]   barras: simple, doble y final
     c4q!     nota resaltada (color de acento)
   Solo se escribe la alteración que se ve en la partitura; la armadura y las alteraciones del compás se aplican al sonar. */
const MUS = (function () {
  const LETRAS = "cdefgab", SEMI = [0, 2, 4, 5, 7, 9, 11];
  const NOMBRES = ["Do", "Re", "Mi", "Fa", "Sol", "La", "Si"];
  const DUR = { w: 4, h: 2, q: 1, e: 0.5, s: 0.25, t: 0.125 };           // en negras
  const NOMBRE_FIGURA = { w: "redonda", h: "blanca", q: "negra", e: "corchea", s: "semicorchea", t: "fusa" };
  const ALT = { "#": 1, b: -1, n: 0, x: 2, B: -2 };
  const SIGNO = { 1: "♯", [-1]: "♭", 0: "♮", 2: "𝄪", [-2]: "𝄫" };
  const GLIFO = { gClef: "", fClef: "", cClef: "", whole: "", half: "", black: "",
    flagUp: { 1: "", 2: "", 3: "" }, flagDown: { 1: "", 2: "", 3: "" },
    rest: { w: "", h: "", q: "", e: "", s: "", t: "" },
    acc: { "-1": "", 0: "", 1: "", 2: "", "-2": "" }, dot: "", common: "", cut: "" };
  // d = índice diatónico (octava·7 + letra); línea inferior de cada clave y línea donde se apoya el símbolo (0 = inferior)
  const CLAVES = { sol: { base: 30, linea: 1, glifo: "gClef" }, fa: { base: 18, linea: 3, glifo: "fClef" },
    do3: { base: 24, linea: 2, glifo: "cClef" }, do4: { base: 22, linea: 3, glifo: "cClef" } };
  const ORDEN_SOST = [3, 0, 4, 1, 5, 2, 6], ORDEN_BEM = [6, 2, 5, 1, 4, 0, 3];  // letras (f c g d a e b / b e a d g c f)
  // Posición diatónica (en la clave de sol) de cada alteración de la armadura
  const POS_SOST = [38, 35, 39, 36, 33, 37, 34], POS_BEM = [34, 37, 33, 36, 32, 35, 31];
  const DESPL_CLAVE = { sol: 0, fa: -14, do3: -7, do4: -7 };

  const midiDe = (d, alt) => 12 * (Math.floor(d / 7) + 1) + SEMI[((d % 7) + 7) % 7] + alt;
  const letraDe = (d) => ((d % 7) + 7) % 7;
  const nombreDe = (d, alt = 0, oct = false) => NOMBRES[letraDe(d)] + (SIGNO[alt] && alt ? SIGNO[alt] : "") + (oct ? Math.floor(d / 7) : "");
  /* Alteraciones de la armadura (n>0 sostenidos, n<0 bemoles) → alteración de cada letra */
  function armaduraLetras(n) {
    const r = [0, 0, 0, 0, 0, 0, 0];
    if (n > 0) for (let i = 0; i < n; i++) r[ORDEN_SOST[i]] = 1;
    if (n < 0) for (let i = 0; i < -n; i++) r[ORDEN_BEM[i]] = -1;
    return r;
  }

  /* ---------- lectura del texto de notas ---------- */
  function analizar(texto) {
    const ev = [];
    const fr = String(texto || "").match(/\[[^\]]*\][^\s]*|\S+/g) || [];
    for (const t of fr) {
      if (/^(\|\||\|\]|\||\|:|:\|)$/.test(t)) { ev.push({ barra: t }); continue; }
      if (t === "(3") { ev.push({ marcaTres: true }); continue; }
      let m = t.match(/^\[([^\]]+)\]([wheqst])(\.*)(~?)(!?)$/);
      if (m) { ev.push({ notas: m[1].trim().split(/[\s,]+/).map(nota), fig: m[2], puntos: m[3].length, lig: !!m[4], res: !!m[5] }); continue; }
      m = t.match(/^r([wheqst])(\.*)$/);
      if (m) { ev.push({ silencio: true, fig: m[1], puntos: m[2].length }); continue; }
      m = t.match(/^([a-g][#bnx]?\d)([wheqst])(\.*)(~?)(!?)$/);
      if (m) { ev.push({ notas: [nota(m[1])], fig: m[2], puntos: m[3].length, lig: !!m[4], res: !!m[5] }); continue; }
      throw new Error("Nota no válida: " + t);
    }
    // «(3» antes de tres figuras: tresillo (cada una vale 2/3)
    const sal = [];
    for (let i = 0; i < ev.length; i++) {
      if (!ev[i].marcaTres) { sal.push(ev[i]); continue; }
      for (let k = 1, j = i + 1; k <= 3 && j < ev.length; j++) if (ev[j].barra === undefined) { ev[j].tres = k++; }
    }
    return sal;
  }
  function nota(s) {
    const m = s.match(/^([a-g])([#bnx]?)(\d)$/);
    if (!m) throw new Error("Nota no válida: " + s);
    return { d: +m[3] * 7 + LETRAS.indexOf(m[1]), acc: m[2] ? ALT[m[2]] : null };
  }
  const durEv = (e) => DUR[e.fig] * (2 - 1 / Math.pow(2, e.puntos || 0)) * (e.tres ? 2 / 3 : 1);

  /* ---------- dibujo ---------- */
  function pauta(o) {
    o = o || {};
    const S = o.s || 9;                                   // espacio entre líneas
    const clave = CLAVES[o.clave] ? o.clave : "sol";
    const cl = CLAVES[clave];
    const ev = analizar(o.notas);
    const arm = o.armadura || 0;
    const yTop = (o.arriba ?? 5.2) * S, yBase = yTop + 4 * S;
    const Y = (d) => yBase - (d - cl.base) * S / 2;        // y de una posición diatónica
    const yL = (k) => yBase - k * S;                       // y de la línea k (0 inferior … 4 superior)
    const out = [], ncol = "currentColor", acento = "var(--granate)";
    let x = 0.6 * S;
    const txt = (g, px, py, size, col) => `<text x="${px.toFixed(1)}" y="${py.toFixed(1)}" font-size="${size}" fill="${col || ncol}" class="g">${g}</text>`;
    const fs = 4 * S;
    // clave
    if (o.sinClave !== true) {
      out.push(txt(GLIFO[cl.glifo], x, yL(cl.linea), fs));
      x += (clave === "sol" ? 2.9 : 2.95) * S;
    }
    // armadura
    if (arm) {
      const pos = arm > 0 ? POS_SOST : POS_BEM, n = Math.abs(arm), desp = DESPL_CLAVE[clave];
      for (let i = 0; i < n; i++) {
        out.push(txt(GLIFO.acc[arm > 0 ? 1 : -1], x, Y(pos[i] + desp), fs));
        x += (arm > 0 ? 1.05 : 0.95) * S;
      }
      x += 0.8 * S;
    }
    // compás
    if (o.compas) {
      const cx = x;
      if (o.compas === "c") { out.push(txt(GLIFO.common, cx, yL(2), fs)); x += 2.1 * S; }
      else if (o.compas === "C") { out.push(txt(GLIFO.cut, cx, yL(2), fs)); x += 2.1 * S; }
      else {
        const [a, b] = String(o.compas).split("/");
        const dig = (n, y) => { const s = String(n); s.split("").forEach((c, i) => out.push(txt(String.fromCharCode(0xE080 + +c), cx + i * 1.75 * S, y, fs))); return s.length; };
        const w = Math.max(dig(a, yL(3)), dig(b, yL(1)));
        x += (w * 1.75 + 0.8) * S;
        // centrar el más corto
        if (String(a).length !== String(b).length) { /* se deja alineado a la izquierda: es raro (p. ej. 6/8 tienen 1 dígito) */ }
      }
      x += 0.5 * S;
    }
    x += 0.8 * S;
    const xInicioNotas = x;

    // longitud del pulso para agrupar corcheas
    let pulso = 1;
    if (o.compas && /^\d+\/8$/.test(o.compas)) { const n = +o.compas.split("/")[0]; pulso = n % 3 === 0 && n >= 6 ? 1.5 : 0.5; }
    // 1.ª pasada: posiciones x y tipo de plica
    const items = [];
    let pos = 0;
    for (const e of ev) {
      if (e.barra) { x += 0.4 * S; items.push({ ...e, x }); x += (e.barra === "|" ? 0.2 : e.barra === "||" ? 0.9 : 1.6) * S; pos = 0; continue; }
      const dur = durEv(e);
      let izq = 0;
      if (e.notas) {
        const accs = e.notas.filter((n) => n.acc !== null).length;
        if (accs) izq = (0.4 + 1.15 * Math.min(accs, 2)) * S;
      }
      const ex = x + izq;
      const it = { ...e, x: ex, dur, pos };
      items.push(it);
      const ancho = (e.silencio ? 2.2 : 2.3) + 2.6 * Math.sqrt(dur) + (e.puntos ? 0.8 : 0) - 0.4;
      x = ex + ancho * S + (e.notas && e.notas.length > 1 ? 0.3 * S : 0);
      pos += dur;
    }
    const xFin = x + 0.3 * S;
    // agrupar en haces
    const haces = [];
    let hz = [];
    const cerrar = () => { if (hz.length > 1) haces.push(hz); hz = []; };
    for (const it of items) {
      const nv = it.notas && (it.fig === "e" || it.fig === "s" || it.fig === "t") ? (it.fig === "e" ? 1 : it.fig === "s" ? 2 : 3) : 0;
      if (!nv || o.sinHaces) { cerrar(); continue; }
      it.nv = nv;
      if (hz.length && Math.floor(hz[0].pos / pulso + 1e-9) !== Math.floor(it.pos / pulso + 1e-9)) cerrar();
      hz.push(it);
    }
    cerrar();
    const hazDe = new Map();
    haces.forEach((h) => h.forEach((it) => hazDe.set(it, h)));
    const mitad = cl.base + 4;                            // línea central
    const dirDe = (ds) => (ds.reduce((a, b) => a + b, 0) / ds.length >= mitad ? "abajo" : "arriba");
    for (const h of haces) { const dir = dirDe(h.flatMap((it) => it.notas.map((n) => n.d))); h.forEach((it) => (it.dir = dir)); }

    // 2.ª pasada: dibujar
    const lineasAdic = new Map();
    const nhW = (fig) => (fig === "w" ? 1.69 : 1.18) * S;
    const plica = (it, ds) => {
      const dir = it.dir || (ds.length > 1 ? dirDe(ds) : ds[0] >= mitad ? "abajo" : "arriba");
      it.dir = dir; return dir;
    };
    const ties = [], ys = [yTop - 1.5 * S, yBase + 2.8 * S];
    items.forEach((it, idx) => {
      if (it.barra) {
        const xb = it.x;
        const rep = (px) => [1.5, 2.5].forEach((k) => out.push(`<circle cx="${px.toFixed(1)}" cy="${yL(k).toFixed(1)}" r="${(0.2 * S).toFixed(1)}" fill="${ncol}"/>`));
        if (it.barra === ":|") rep(xb - 0.7 * S); else if (it.barra === "|:") rep(xb + 1.1 * S);
        const g = it.barra === "|" ? [[xb, 1]] : it.barra === "||" ? [[xb, 1], [xb + 0.45 * S, 1]] : it.barra === "|]" ? [[xb, 1], [xb + 0.5 * S, 3.2]]
          : it.barra === ":|" ? [[xb, 1], [xb + 0.5 * S, 3.2]] : [[xb, 3.2], [xb + 0.55 * S, 1]];
        for (const [bx, w] of g) out.push(`<line x1="${bx.toFixed(1)}" x2="${bx.toFixed(1)}" y1="${yTop}" y2="${yBase}" stroke="${ncol}" stroke-width="${(0.13 * S * w).toFixed(2)}"/>`);
        return;
      }
      const col = it.res ? acento : ncol;
      if (it.silencio) {
        const yy = it.fig === "w" ? yL(3) : yL(2);
        out.push(txt(GLIFO.rest[it.fig], it.x, yy, fs, col));
        if (it.puntos) for (let i = 0; i < it.puntos; i++) out.push(txt(GLIFO.dot, it.x + (1.5 + i * 0.55) * S, yL(2) - 0.5 * S, fs, col));
        return;
      }
      const ds = it.notas.map((n) => n.d).sort((a, b) => a - b);
      const dir = plica(it, ds);
      const w = nhW(it.fig);
      const cab = it.fig === "w" ? GLIFO.whole : it.fig === "h" ? GLIFO.half : GLIFO.black;
      // desplazamiento de segundas
      const lado = new Map();                              // d → 0 normal, 1 derecha, -1 izquierda
      const orden = dir === "arriba" ? ds : ds.slice().reverse();
      let prev = null;
      for (const d of orden) {
        if (prev !== null && Math.abs(d - prev) === 1 && lado.get(prev) === 0) lado.set(d, dir === "arriba" ? 1 : -1); else lado.set(d, 0);
        prev = d;
      }
      const conDesp = [...lado.values()].some((v) => v !== 0);
      const xBase = it.x + (conDesp && dir === "abajo" ? w : 0);   // con plica abajo, la cabeza normal queda a la derecha
      // alteraciones (en columnas)
      const colsAcc = [];
      for (const nt of it.notas.slice().sort((a, b) => b.d - a.d)) {
        if (nt.acc === null) continue;
        let c = 0;
        while (colsAcc[c] !== undefined && colsAcc[c] - nt.d < 6) c++;
        colsAcc[c] = nt.d;
        out.push(txt(GLIFO.acc[nt.acc], it.x - (c + 1) * 1.15 * S + 0.1 * S, Y(nt.d), fs, col));
      }
      for (const nt of it.notas) {
        const nx = xBase + (lado.get(nt.d) || 0) * w;
        if (nt.d < cl.base - 1 || nt.d > cl.base + 9) {
          const ext = { x1: nx - 0.55 * S, x2: nx + w + 0.55 * S };
          if (nt.d < cl.base) for (let d = cl.base - 2; d >= nt.d; d -= 2) out.push(`<line x1="${ext.x1.toFixed(1)}" x2="${ext.x2.toFixed(1)}" y1="${Y(d).toFixed(1)}" y2="${Y(d).toFixed(1)}" stroke="${ncol}" stroke-width="${(0.13 * S).toFixed(2)}"/>`);
          else for (let d = cl.base + 10; d <= nt.d; d += 2) out.push(`<line x1="${ext.x1.toFixed(1)}" x2="${ext.x2.toFixed(1)}" y1="${Y(d).toFixed(1)}" y2="${Y(d).toFixed(1)}" stroke="${ncol}" stroke-width="${(0.13 * S).toFixed(2)}"/>`);
        }
        ys.push(Y(nt.d) - 1.6 * S, Y(nt.d) + 1.6 * S);
        out.push(txt(cab, nx, Y(nt.d), fs, col));
        nt.nx = nx;
      }
      // puntillos
      if (it.puntos) {
        const xd = it.x + (conDesp ? 2 * w : w) + 0.45 * S;
        for (const nt of it.notas) {
          let yy = Y(nt.d);
          if (((nt.d - cl.base) % 2 + 2) % 2 === 0) yy -= S / 2;  // en línea → sube al espacio
          for (let i = 0; i < it.puntos; i++) out.push(txt(GLIFO.dot, xd + i * 0.55 * S - 0.1 * S, yy, fs, col));
        }
      }
      // plica
      it.dirPlica = dir;
      if (it.fig !== "w") {
        const grosor = 0.12 * S;
        const xs = dir === "arriba" ? it.x + w - grosor / 2 : it.x + (conDesp ? w : 0) + grosor / 2;
        const dBajo = ds[0], dAlto = ds[ds.length - 1];
        const yIni = dir === "arriba" ? Y(dBajo) : Y(dAlto);
        const yFin = dir === "arriba" ? Y(dAlto) - 3.5 * S : Y(dBajo) + 3.5 * S;
        it.xs = xs; it.yIni = yIni; it.yFin = yFin; it.dBajo = dBajo; it.dAlto = dAlto;
      }
      if (it.lig) ties.push({ it, idx });
    });
    // plicas, haces y corchetes
    for (const it of items) {
      if (!it.xs) continue;
      const h = hazDe.get(it);
      if (h) {
        const dir = it.dir;
        const yb = dir === "arriba" ? Math.min(...h.map((k) => Y(k.dAlto))) - 3.5 * S : Math.max(...h.map((k) => Y(k.dBajo))) + 3.5 * S;
        it.yFin = yb;
      }
      ys.push(it.yFin + (it.dir === "arriba" ? -0.6 : 0.6) * S);
      out.push(`<line x1="${it.xs.toFixed(1)}" x2="${it.xs.toFixed(1)}" y1="${it.yIni.toFixed(1)}" y2="${it.yFin.toFixed(1)}" stroke="${it.res ? acento : ncol}" stroke-width="${(0.12 * S).toFixed(2)}"/>`);
      if (!h && it.fig !== "q" && it.fig !== "h") {
        const nv = it.fig === "e" ? 1 : it.fig === "s" ? 2 : 3;
        const g = it.dir === "arriba" ? GLIFO.flagUp[nv] : GLIFO.flagDown[nv];
        out.push(txt(g, it.xs - 0.06 * S, it.yFin, fs, it.res ? acento : ncol));
      }
    }
    for (const h of haces) {
      const dir = h[0].dir, sg = dir === "arriba" ? 1 : -1;
      const yb = h[0].yFin;
      const gr = 0.5 * S, sep = 0.75 * S;
      for (let L = 1; L <= 3; L++) {
        let i = 0;
        while (i < h.length) {
          if (h[i].nv < L) { i++; continue; }
          let j = i;
          while (j + 1 < h.length && h[j + 1].nv >= L) j++;
          const yy = yb + (dir === "arriba" ? 1 : -1) * 0 + (dir === "arriba" ? (L - 1) * sep : -(L - 1) * sep);
          let xa = h[i].xs - 0.06 * S, xb = h[j].xs + 0.06 * S;
          if (i === j) { if (i === 0) { xb = xa + 1.4 * S; } else { xa = xb - 1.4 * S; } }
          const y0 = dir === "arriba" ? yy : yy - gr;
          out.push(`<rect x="${xa.toFixed(1)}" y="${y0.toFixed(1)}" width="${(xb - xa).toFixed(1)}" height="${gr.toFixed(1)}" fill="${ncol}"/>`);
          i = j + 1;
        }
      }
    }
    // tresillos: el «3»
    for (let i = 0; i < items.length; i++) {
      if (items[i].tres !== 1) continue;
      const g = [items[i], items[i + 1], items[i + 2]].filter((z) => z && !z.barra);
      const xs = g.map((z) => z.xs ?? z.x + 0.6 * S), cx = (Math.min(...xs) + Math.max(...xs)) / 2;
      const nt = g.filter((z) => z.notas);
      const arriba = !nt.length || nt[0].dir !== "abajo";
      const ref = nt.map((z) => z.yFin ?? Y(z.notas[0].d));
      const yy = !nt.length ? yTop - 0.8 * S : arriba ? Math.min(...ref) - 0.8 * S : Math.max(...ref) + 1.9 * S;
      ys.push(yy - 1.3 * S, yy + 0.3 * S);
      out.push(`<text x="${cx.toFixed(1)}" y="${yy.toFixed(1)}" font-size="${(1.5 * S).toFixed(1)}" text-anchor="middle" fill="${ncol}" class="nm" font-style="italic">3</text>`);
    }
    // ligaduras
    for (const { it, idx } of ties) {
      const sig = items.slice(idx + 1).find((z) => z.notas);
      if (!sig) continue;
      const arriba = it.dirPlica === "abajo";
      const d0 = it.notas[0].d;
      const x1 = (it.notas[0].nx ?? it.x) + 1.3 * S, x2 = (sig.notas[0].nx ?? sig.x) - 0.1 * S;
      const yy = Y(d0) + (arriba ? -0.7 : 0.7) * S, cy = yy + (arriba ? -1.3 : 1.3) * S;
      out.push(`<path d="M${x1.toFixed(1)} ${yy.toFixed(1)} Q${((x1 + x2) / 2).toFixed(1)} ${cy.toFixed(1)} ${x2.toFixed(1)} ${yy.toFixed(1)}" fill="none" stroke="${ncol}" stroke-width="${(0.14 * S).toFixed(2)}" stroke-linecap="round"/>`);
    }
    // nombres bajo la pauta (opcional)
    const arribaVB = Math.min(...ys), abajoMax = Math.max(...ys);
    let alto = abajoMax, nombres = "";
    if (o.nombres) {
      const yN = Math.max(yBase + 5.4 * S, abajoMax + 0.5 * S);
      for (const it of items) if (it.notas) {
        const t = it.notas.map((n) => nombreDe(n.d, n.acc || 0)).join("·");
        nombres += `<text x="${(it.x + 0.6 * S).toFixed(1)}" y="${yN.toFixed(1)}" font-size="${(1.5 * S).toFixed(1)}" text-anchor="middle" fill="${ncol}" class="nm">${t}</text>`;
      }
      alto = yN + 1.2 * S;
    }
    const ancho = Math.max(xFin, xInicioNotas + 4 * S) + (o.finalPauta === false ? 0 : 0.2 * S);
    let lineas = "";
    for (let k = 0; k < 5; k++) lineas += `<line x1="0" x2="${ancho.toFixed(1)}" y1="${yL(k).toFixed(1)}" y2="${yL(k).toFixed(1)}" stroke="${ncol}" stroke-width="${(0.13 * S).toFixed(2)}"/>`;
    const ini = `<line x1="0" x2="0" y1="${yTop}" y2="${yBase}" stroke="${ncol}" stroke-width="${(0.13 * S * 1.4).toFixed(2)}"/>`;
    const etiqueta = o.etiqueta || "Pentagrama";
    const nat = Math.round(ancho * (o.escala ?? 1.0));
    return `<svg class="pauta" xmlns="http://www.w3.org/2000/svg" viewBox="0 ${arribaVB.toFixed(0)} ${ancho.toFixed(0)} ${(alto - arribaVB).toFixed(0)}" style="max-width:${nat}px" role="img" aria-label="${etiqueta}">${lineas}${ini}${out.join("")}${nombres}</svg>`;
  }

  return { pauta, analizar, durEv, midiDe, letraDe, nombreDe, armaduraLetras, NOMBRES, NOMBRE_FIGURA, DUR, SIGNO, CLAVES, SEMI, LETRAS };
})();
if (typeof module !== "undefined") module.exports = MUS;
