"use strict";
/* Motor de los juegos del curso de griego. Cada juego (letras.js, escribir.js, palabras.js, gramatica.js, frases.js) le pasa:
   { id, opciones: [{id, titulo, tipo: "uno"|"varios", valores: [[valor, etiqueta]], defecto}], claves(opts) → [clave],
     pregunta(clave, opts) → pregunta, nombreCats }.
   Una pregunta es { tipo: "opc"|"escribir"|"orden", q (html), opts (opc), ok (índice, opc), resp[] (escribir: respuestas
   válidas), sol (texto de la solución), piezas[] y sols[] (orden), pistas[], expl (html), cats: [[grupo, valor]], resumen }.
   La clave de cada pregunta es estable (letra + tipo, palabra + tipo…) para que «Repasar fallos» pueda volver a hacerla.
   Rondas de 10, progreso en comun/progreso.js, teclado griego en pantalla (y letras latinas del ordenador → griego). */
const RONDA = 10;
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const mezcla = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const unoDe = (a) => a[Math.floor(Math.random() * a.length)];

/* ---------- Teclado griego ---------- */
const FILAS_TECLADO = [["α", "β", "γ", "δ", "ε", "ζ", "η", "θ"], ["ι", "κ", "λ", "μ", "ν", "ξ", "ο", "π"], ["ρ", "σ", "ς", "τ", "υ", "φ", "χ", "ψ", "ω"]];
/* Signos: [etiqueta, marca combinante, nombre] */
const SIGNOS_TECLADO = [["ἀ", "̓", "espíritu suave"], ["ἁ", "̔", "espíritu áspero"], ["ά", "́", "acento agudo"], ["ὰ", "̀", "acento grave"], ["ᾶ", "͂", "acento circunflejo"], ["ᾳ", "ͅ", "iota suscrita"], ["ϊ", "̈", "diéresis"]];
/* Teclas del ordenador (código «beta»): a b g d e z h q i k l m n c o p r s t u f x y w */
const BETA = { a: "α", b: "β", g: "γ", d: "δ", e: "ε", z: "ζ", h: "η", q: "θ", i: "ι", k: "κ", l: "λ", m: "μ", n: "ν", c: "ξ", o: "ο", p: "π", r: "ρ", s: "σ", j: "ς", t: "τ", u: "υ", f: "φ", x: "χ", y: "ψ", w: "ω" };
const BETA_SIGNOS = { ")": "̓", "(": "̔", "/": "́", "\\": "̀", "=": "͂", "|": "ͅ", "+": "̈" };
const _RANGO = (m) => (m === "̈" ? 0 : m === "̓" || m === "̔" ? 1 : m === "ͅ" ? 3 : 2);
/* Pone un signo sobre la última letra; reordena para que la composición Unicode salga (espíritu, acento, iota) */
function ponerSigno(texto, marca) {
  if (!texto) return texto;
  const ult = [...texto].pop(), resto = texto.slice(0, texto.length - ult.length);
  const nfd = ult.normalize("NFD"), base = nfd[0];
  if (!"αεηιουω".includes(base.toLowerCase()) && !(marca === "̔" && base.toLowerCase() === "ρ")) return texto;
  let marcas = [...nfd.slice(1)];
  const rango = _RANGO(marca);
  marcas = marcas.filter((x) => _RANGO(x) !== rango);
  marcas.push(marca);
  marcas.sort((a, b) => _RANGO(a) - _RANGO(b));
  const nuevo = (base + marcas.join("")).normalize("NFC");
  return [...nuevo].length === 1 ? resto + nuevo : texto;
}
function crearTeclado(input, caja, alCambiar) {
  let mayus = false;
  const tecla = (txt, cls, attrs) => `<button type="button" class="tg ${cls || ""}" ${attrs}>${txt}</button>`;
  caja.innerHTML = `<div class="teclado-griego" role="group" aria-label="Teclado griego">
    ${FILAS_TECLADO.map((f) => `<div class="tg-fila">${f.map((l) => tecla(l, "", `data-l="${l}" aria-label="${l}"`)).join("")}</div>`).join("")}
    <div class="tg-fila">${SIGNOS_TECLADO.map(([e, m, n]) => tecla(e, "signo", `data-s="${m}" aria-label="${n}" title="${n}"`)).join("")}</div>
    <div class="tg-fila"><button type="button" class="tg ancha" data-mayus aria-pressed="false" aria-label="Mayúscula para la siguiente letra">⇧ Mayúscula</button><button type="button" class="tg ancha" data-esp aria-label="Espacio">espacio</button><button type="button" class="tg ancha" data-borrar aria-label="Borrar">⌫</button></div></div>`;
  const sinFinal = (v) => v.replace(/ς$/u, "σ");
  const poner = (v) => { input.value = sigmaFinal(v.normalize("NFC")); input.setSelectionRange(input.value.length, input.value.length); alCambiar && alCambiar(); };
  const letra = (l) => { if (mayus) { l = l === "ς" ? "Σ" : l.toUpperCase(); mayus = false; caja.querySelector("[data-mayus]").setAttribute("aria-pressed", "false"); } poner(sinFinal(input.value) + l); };
  caja.addEventListener("click", (ev) => {
    const b = ev.target.closest("button");
    if (!b) return;
    ev.preventDefault();
    if (b.dataset.l) letra(b.dataset.l);
    else if (b.dataset.s) poner(ponerSigno(input.value, b.dataset.s));
    else if (b.dataset.mayus !== undefined) { mayus = !mayus; b.setAttribute("aria-pressed", String(mayus)); }
    else if (b.dataset.esp !== undefined) poner(input.value + " ");
    else if (b.dataset.borrar !== undefined) poner([...input.value].slice(0, -1).join(""));
    input.focus({ preventScroll: true });
  });
  // Ordenador: letras latinas → griego (a→α, h→η, q→θ, w→ω…), y ) ( / \ = | + para los signos
  input.addEventListener("keydown", (ev) => {
    if (ev.ctrlKey || ev.metaKey || ev.altKey || ev.key.length !== 1) return;
    const k = ev.key, minus = k.toLowerCase();
    if (BETA_SIGNOS[k]) { ev.preventDefault(); poner(ponerSigno(input.value, BETA_SIGNOS[k])); }
    else if (BETA[minus]) { ev.preventDefault(); let l = BETA[minus]; if (k !== minus) l = l === "ς" ? "Σ" : l.toUpperCase(); poner(sinFinal(input.value).concat(l)); }
    else if (k === " ") { ev.preventDefault(); poner(input.value + " "); }
    else if (!/[Ͱ-Ͽἀ-῿]/.test(k)) ev.preventDefault();
  });
  input.addEventListener("input", () => poner(input.value));
}

/* ---------- Juego ---------- */
function crearJuego(J) {
  const ID = J.id, raiz = document.getElementById("practica");
  const $ = (id) => document.getElementById(id);
  const guardado = PROGRESO.ajustes(ID);
  const est = { seccion: "practicar", opts: {}, R: null };
  for (const o of J.opciones) {
    const g = guardado.opts && guardado.opts[o.id];
    const validos = o.valores.map((v) => v[0]);
    est.opts[o.id] = o.tipo === "varios"
      ? ((Array.isArray(g) ? g.filter((x) => validos.includes(x)) : []).length ? g.filter((x) => validos.includes(x)) : o.defecto.slice())
      : (validos.includes(g) ? g : o.defecto);
  }
  const guardarOpts = () => PROGRESO.ajustes(ID, { opts: est.opts });
  const fallos = () => PROGRESO.de(ID).fallos;
  const nFallos = () => Object.keys(fallos()).length;

  raiz.innerHTML = `
    <nav class="secciones" aria-label="Secciones del ejercicio">
      <button type="button" data-seccion="practicar">Practicar</button><button type="button" data-seccion="repaso">Repasar fallos <span id="n-fallos"></span></button><button type="button" data-seccion="progreso">Mi progreso</button>
    </nav>
    <div id="zona-config"></div>
    <div id="zona-juego" aria-live="polite"></div>
    <section class="panel" id="progreso" hidden><h3>Mi progreso</h3><div id="progreso-in"></div></section>`;
  const barra = document.createElement("div");
  barra.className = "acciones"; barra.hidden = true;
  barra.innerHTML = `<div class="in"><button type="button" id="b-pista">Pista</button><button type="button" class="principal" id="b-principal">Comprobar</button></div>`;
  document.body.appendChild(barra);
  document.querySelector("main").classList.add("con-barra");

  /* ---------- configuración ---------- */
  function pintarConfig() {
    const caja = $("zona-config");
    if (est.R) { caja.innerHTML = ""; return; }
    if (est.seccion === "repaso") {
      const n = nFallos();
      caja.innerHTML = n
        ? `<div class="panel"><p style="margin-top:0">Tienes <b>${n}</b> pregunta${n > 1 ? "s" : ""} por repasar. Cada una desaparece de aquí cuando la aciertas sin pista.</p>
           <button type="button" class="boton-grande" data-empezar="fallos">Repasar mis fallos</button></div>`
        : `<div class="panel"><p style="margin:0">No tienes nada por repasar. ¡Bien! Lo que falles en «Practicar» aparecerá aquí.</p></div>`;
      return;
    }
    const total = J.claves(est.opts).length;
    caja.innerHTML = `<div class="panel fa-config">${J.intro ? `<p class="suave" style="margin:0 0 6px">${J.intro}</p>` : ""}${J.opciones.map((o) => `
      <div class="lab">${o.titulo}</div>
      <div class="fila">${o.valores.map(([v, et]) => `<button type="button" class="ch" data-opt="${o.id}" data-val="${v}" aria-pressed="${o.tipo === "varios" ? est.opts[o.id].includes(v) : est.opts[o.id] === v}">${et}</button>`).join("")}</div>`).join("")}
      <button type="button" class="boton-grande" data-empezar="ronda" style="margin-top:14px"${total ? "" : " disabled"}>Empezar · ${RONDA} preguntas</button>
    </div>`;
  }

  /* ---------- ronda ---------- */
  function empezar(pool, repaso) {
    if (!pool.length) return;
    let claves = [];
    while (claves.length < RONDA) {
      const mas = mezcla(pool);
      if (claves.length && mas.length > 1 && mas[0] === claves[claves.length - 1]) mas.push(mas.shift());
      claves.push(...mas);
      if (repaso) break;
    }
    claves = claves.slice(0, RONDA);
    est.R = { claves, i: 0, Q: null, hecha: false, pistas: 0, ok: 0, fallos: [], repaso };
    siguiente(true);
  }
  function siguiente(primera) {
    const R = est.R;
    if (!primera) R.i++;
    if (R.i >= R.claves.length) { fin(); return; }
    R.Q = J.pregunta(R.claves[R.i], est.opts);
    if (!R.Q) { R.i++; siguiente(true); return; }
    R.hecha = false; R.pistas = 0; R.elegidas = []; R.cargada = false;
    pintar();
    window.scrollTo({ top: 0 });
  }
  function anotar(acierto) {
    const R = est.R, Q = R.Q;
    R.hecha = true;
    PROGRESO.anotar(ID, { acierto, conPista: R.pistas > 0, clave: R.claves[R.i], cats: Q.cats || [] });
    if (acierto) R.ok++; else R.fallos.push(Q);
    pintarSecciones();
  }
  const feedback = (acierto, Q) => `<div class="caja ${acierto ? "bien" : "mal"}" id="salida"><p><b class="${acierto ? "t-bien" : "t-mal"}">${acierto ? "¡Correcto!" : "No era esa."}</b>
      ${!acierto && Q.sol ? `Respuesta: <b class="gr">${Q.sol}</b>. ` : ""}${Q.expl || ""}</p></div>`;

  function pintarPregunta() {
    const R = est.R, Q = R.Q, n = R.claves.length;
    let cuerpo = "";
    if (Q.tipo === "opc") {
      cuerpo = `<div class="fa-opciones" role="group" aria-label="Opciones">${Q.opts.map((o, k) => {
        let c = "";
        if (R.hecha) c = k === Q.ok ? " ok" : k === R.elegida ? " ko" : "";
        return `<button type="button" class="fa-opc${c}" data-k="${k}" ${R.hecha ? "disabled" : ""}><b>${"ABCD"[k]}</b><span class="${Q.claseOpt || ""}">${o}</span></button>`;
      }).join("")}</div>`;
    } else if (Q.tipo === "escribir") {
      cuerpo = `<div class="escribir"><input id="entrada" type="text" class="${Q.latino ? "" : "gr"}" ${R.hecha ? "disabled" : ""} value="${esc(R.escrito || "")}" ${Q.latino ? 'autocapitalize="off"' : 'inputmode="none" lang="grc"'} autocomplete="off" autocorrect="off" spellcheck="false" aria-label="Tu respuesta" placeholder="${Q.latino ? "escribe aquí" : "escribe en griego"}"></div>
        ${Q.latino || R.hecha ? "" : `<div id="teclado"></div>`}`;
    } else {
      cuerpo = `<div class="orden-sel" id="orden-sel" aria-label="Tu traducción">${R.elegidas.map((p, k) => `<button type="button" class="pieza sel" data-quitar="${k}" ${R.hecha ? "disabled" : ""}>${esc(Q.piezas[p])}</button>`).join("") || `<span class="suave">Toca las palabras en orden</span>`}</div>
        <div class="orden-banco" id="orden-banco">${Q.piezas.map((p, k) => `<button type="button" class="pieza" data-poner="${k}" ${R.elegidas.includes(k) || R.hecha ? "disabled" : ""}>${esc(p)}</button>`).join("")}</div>`;
    }
    const pistas = (Q.pistas || []).slice(0, R.pistas);
    $("zona-juego").innerHTML = `<section class="ficha fa-ficha${R.hecha ? (R.acierto ? " bien" : " mal") : ""}">
      <div class="fa-meta"><span>Pregunta <b>${R.i + 1}</b> de ${n}</span><span>${R.repaso ? "Repaso" : "Ronda"} · ${R.ok} acierto${R.ok === 1 ? "" : "s"}</span></div>
      <div class="fa-barra" role="progressbar" aria-valuemin="1" aria-valuemax="${n}" aria-valuenow="${R.i + 1}"><i style="width:${((R.i + 1) / n) * 100}%"></i></div>
      <div class="fa-q">${Q.q}</div>
      ${pistas.length ? `<div class="caja pistas">${pistas.map((p) => `<p>💡 ${p}</p>`).join("")}</div>` : ""}
      ${cuerpo}
      ${R.hecha ? feedback(R.acierto, Q) : ""}
      <p class="suave fa-pie">${Q.tipo === "opc" ? "Teclas A–D o 1–4 · " : ""}<button type="button" class="boton-texto" id="b-salir">Salir de la ronda</button></p>
    </section>`;
    const bp = $("b-principal");
    bp.textContent = R.hecha ? (R.i === n - 1 ? "Ver resultado" : "Siguiente") : "Comprobar";
    bp.classList.toggle("siguiente", R.hecha);
    bp.hidden = !R.hecha && Q.tipo === "opc";
    $("b-pista").hidden = R.hecha || !(Q.pistas && Q.pistas.length);
    $("b-pista").disabled = R.pistas >= (Q.pistas || []).length;
    if (Q.tipo === "escribir" && !R.hecha) {
      const inp = $("entrada");
      if (!Q.latino) crearTeclado(inp, $("teclado"), () => { R.escrito = inp.value; });
      else inp.addEventListener("input", () => { R.escrito = inp.value; });
      inp.addEventListener("keydown", (ev) => { if (ev.key === "Enter") { ev.preventDefault(); comprobar(); } });
      inp.focus({ preventScroll: true });
    }
    if (R.hecha) requestAnimationFrame(() => { const s = $("salida"); if (s) s.scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); });
  }
  function comprobar() {
    const R = est.R, Q = R.Q;
    if (R.hecha) { siguiente(); return; }
    if (Q.tipo === "escribir") {
      const t = (R.escrito || "").trim();
      if (!t) return;
      R.acierto = Q.resp.some((r) => Q.comparar(t, r));
    } else if (Q.tipo === "orden") {
      if (!R.elegidas.length) return;
      const hecho = R.elegidas.map((k) => Q.piezas[k]).join(" ").replace(/\s+/g, " ").trim().toLowerCase();
      R.acierto = Q.sols.some((s) => s.toLowerCase() === hecho);
    } else return;
    anotar(R.acierto);
    pintar();
  }
  function responder(k) {
    const R = est.R, Q = R.Q;
    if (R.hecha || Q.tipo !== "opc" || k >= Q.opts.length) return;
    R.elegida = k; R.acierto = k === Q.ok;
    anotar(R.acierto);
    pintar();
  }
  function fin() {
    const R = est.R, n = R.claves.length;
    barra.hidden = true;
    const nota = ((R.ok / n) * 10).toFixed(1).replace(".", ",");
    const resumen = (Q) => `<div class="caja mal"><p style="margin:0 0 2px"><b>${Q.resumen || Q.q}</b></p>${Q.sol ? `<p style="margin:2px 0"><span class="t-bien">Respuesta:</span> <span class="gr">${Q.sol}</span></p>` : ""}${Q.expl ? `<p class="suave" style="margin:2px 0 4px">${Q.expl}</p>` : ""}</div>`;
    $("zona-juego").innerHTML = `<section class="ficha ${R.ok === n ? "bien" : R.ok / n < .5 ? "mal" : ""}">
      <div class="nota-grande">${R.ok}<small>/ ${n}</small></div>
      <p style="text-align:center;margin:0 0 12px">Nota sobre 10: <b>${nota}</b>. ${R.fallos.length ? "Lo fallado queda en «Repasar fallos»." : "¡Ni un fallo! Prueba con otro bloque o con otro tipo de pregunta."}</p>
      <div class="fa-final"><button type="button" class="boton-grande" data-final="otra">Otra ronda</button>
      <button type="button" class="boton-texto" data-final="volver">Cambiar opciones</button></div></section>
      ${R.fallos.length ? `<h3 class="titulo-seccion" style="font-size:1.2rem">Para repasar (${R.fallos.length})</h3>${R.fallos.map(resumen).join("")}` : ""}`;
    pintarSecciones();
    window.scrollTo({ top: 0 });
  }
  function salir() { est.R = null; pintar(); }

  /* ---------- progreso ---------- */
  function pintarProgreso() {
    const p = PROGRESO.de(ID), nf = nFallos();
    let h = p.n ? `<p>Has respondido <b>${p.n}</b> y acertado <b>${p.ok}</b>${p.pista ? ` (<b>${p.pista}</b> con pista)` : ""}. Mejor racha sin fallos ni pistas: <b>${p.mejor}</b>.</p>`
      : `<p class="suave">Aún no has hecho ninguna ronda. Lo que hagas se guarda ${MARCA.aqui}.</p>`;
    const grupos = {};
    for (const [k, [ok, n]] of Object.entries(p.cats)) { const [g, v] = k.split("|"); (grupos[g] = grupos[g] || []).push([v, ok, n]); }
    for (const [g, filas] of Object.entries(grupos)) {
      h += `<div class="lab">${esc(g)}</div><div class="barras">` + filas.map(([v, ok, n]) => {
        const pc = Math.round((100 * ok) / n), cl = n >= 3 ? (pc >= 80 ? "alta" : pc < 50 ? "baja" : "") : "";
        return `<div class="barra-fila"><span class="gr">${esc(v)}</span><span class="med"><i class="${cl}" style="width:${pc}%"></i></span><span>${ok}/${n}</span></div>`;
      }).join("") + `</div>`;
    }
    if (p.n) h += `<p class="suave">Cuenta solo lo acertado sin pista. ${nf ? `Tienes <b>${nf}</b> pregunta${nf > 1 ? "s" : ""} para repasar.` : ""}</p>
      <button type="button" class="boton-texto" id="b-borrar">Borrar mi progreso</button>`;
    $("progreso-in").innerHTML = h;
  }

  function pintarSecciones() {
    for (const b of raiz.querySelectorAll("[data-seccion]")) b.setAttribute("aria-current", b.dataset.seccion === est.seccion ? "page" : "false");
    const nf = nFallos();
    $("n-fallos").textContent = nf ? `(${nf})` : "";
  }
  function pintar() {
    pintarSecciones();
    const prog = est.seccion === "progreso";
    $("progreso").hidden = !prog;
    $("zona-config").hidden = $("zona-juego").hidden = prog;
    if (prog) { barra.hidden = true; pintarProgreso(); return; }
    pintarConfig();
    if (est.R && est.R.Q && est.R.i < est.R.claves.length) { barra.hidden = false; pintarPregunta(); }
    else if (!est.R) { barra.hidden = true; $("zona-juego").innerHTML = ""; }
  }

  /* ---------- eventos ---------- */
  raiz.addEventListener("click", (ev) => {
    const b = ev.target.closest("button");
    if (!b) return;
    const d = b.dataset;
    if (d.seccion) { if (est.seccion !== d.seccion) { est.seccion = d.seccion; est.R = null; pintar(); } return; }
    if (d.opt) {
      const o = J.opciones.find((x) => x.id === d.opt);
      if (o.tipo === "varios") { const a = est.opts[o.id]; est.opts[o.id] = a.includes(d.val) ? a.filter((x) => x !== d.val) : [...a, d.val]; if (!est.opts[o.id].length) est.opts[o.id] = [d.val]; }
      else est.opts[o.id] = d.val;
      guardarOpts(); pintarConfig(); return;
    }
    if (d.empezar) { d.empezar === "fallos" ? empezar(Object.keys(fallos()), true) : empezar(J.claves(est.opts), false); return; }
    if (d.k !== undefined) { responder(+d.k); return; }
    if (d.poner !== undefined) { const R = est.R; if (!R.hecha) { R.elegidas.push(+d.poner); pintarPregunta(); } return; }
    if (d.quitar !== undefined) { const R = est.R; if (!R.hecha) { R.elegidas.splice(+d.quitar, 1); pintarPregunta(); } return; }
    if (b.id === "b-salir") { salir(); return; }
    if (d.final === "otra") { est.seccion === "repaso" ? empezar(Object.keys(fallos()), true) : empezar(J.claves(est.opts), false); return; }
    if (d.final === "volver") { salir(); window.scrollTo({ top: 0 }); return; }
    if (b.id === "b-borrar") {
      if (d.seguro) { PROGRESO.borrar(ID); pintar(); }
      else { d.seguro = "1"; b.textContent = "Pulsa otra vez para borrarlo todo"; }
    }
  });
  barra.addEventListener("click", (ev) => {
    const b = ev.target.closest("button");
    if (!b || !est.R) return;
    if (b.id === "b-principal") comprobar();
    else if (b.id === "b-pista") { const R = est.R; if (!R.hecha && R.pistas < (R.Q.pistas || []).length) { R.pistas++; pintarPregunta(); } }
  });
  document.addEventListener("keydown", (ev) => {
    const R = est.R;
    if (!R || !R.Q || R.i >= R.claves.length || est.seccion === "progreso" || ev.ctrlKey || ev.metaKey || ev.altKey || ev.target.closest("input")) return;
    if (R.Q.tipo === "opc" && !R.hecha) { const k = { a: 0, b: 1, c: 2, d: 3, 1: 0, 2: 1, 3: 2, 4: 3 }[ev.key.toLowerCase()]; if (k !== undefined) { responder(k); return; } }
    if (ev.key === "Enter" && !ev.target.closest("button") && (R.hecha || R.Q.tipo !== "opc")) { ev.preventDefault(); comprobar(); }
  });

  pintar();
}
