"use strict";
/* Demo Teoría del Conocimiento: menú de inicio y siete secciones. Sin dependencias. */
const main = document.getElementById("main");
const CLAVE = "pochi.tc";
const estado = (() => { try { return JSON.parse(localStorage.getItem(CLAVE)) || {}; } catch (e) { return {}; } })();
function guardar() { try { localStorage.setItem(CLAVE, JSON.stringify(estado)); } catch (e) { /* nada */ } }
estado.fallos = estado.fallos || [];

function h(tag, attrs, ...hijos) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (k === "on") for (const [ev, fn] of Object.entries(v)) e.addEventListener(ev, fn);
    else if (k === "class") e.className = v;
    else e.setAttribute(k, v);
  }
  for (const x of hijos.flat()) if (x != null) e.append(x.nodeType ? x : document.createTextNode(x));
  return e;
}
const norm = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const porId = Object.fromEntries(CONCEPTOS.map((c) => [c.id, c]));
const barajar = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const ROMANO = ["", "I", "II", "III"];

/* ---------- Conceptos ---------- */
const filtro = { q: "", tema: 0, autor: "", asunto: "", abierto: "" };
function puntuar(c, q) {
  if (!q) return 1;
  const nombre = norm(c.n), alias = norm(c.a), def = norm(c.d + " " + c.k + " " + c.p), etq = norm((ETIQUETAS[c.id] || []).join(" "));
  let total = 0;
  for (const p of norm(q).split(/\s+/).filter(Boolean)) {
    const raiz = p.length >= 6 ? p.slice(0, -2) : p; // «intencionales» encuentra «intencionalidad»
    let s = 0;
    if (nombre.includes(raiz)) s = 10; else if (alias.includes(raiz) || etq.includes(raiz)) s = 6; else if (def.includes(raiz)) s = 2;
    if (!s) return 0;
    total += s;
  }
  return total;
}
function irAConcepto(id) { Object.assign(filtro, { q: "", tema: 0, autor: "", asunto: "", abierto: id }); location.hash = "conceptos"; if (seccion === "conceptos") vConceptos(); }
function fichaConcepto(c) {
  return h("div", { class: "ficha" },
    h("p", {}, c.d),
    h("p", { class: "clave" }, "Para recordar: " + c.k),
    h("p", { class: "pq" }, "Posible pregunta: " + c.p),
    h("div", { class: "rel" }, h("span", { class: "suave" }, "Relacionados:"), c.r.map((id) => porId[id]).filter(Boolean).map((r) => h("button", { type: "button", on: { click: () => irAConcepto(r.id) } }, r.n))));
}
function vConceptos() {
  const entrada = h("input", { type: "search", placeholder: "Escribe una palabra: intencionalidad, duda, sujeto…", "aria-label": "Buscar un concepto", value: filtro.q, autocomplete: "off" });
  const zonaFiltros = h("div"), lista = h("div");
  function chips(titulo, opciones, valor, poner) {
    return h("div", { class: "grupo" }, h("span", { class: "etq" }, titulo),
      h("div", { class: "filtros" }, opciones.map(([v, txt]) => h("button", { type: "button", class: "chip", "aria-pressed": String(valor === v), on: { click() { poner(valor === v ? (typeof v === "number" ? 0 : "") : v); pintar(); } } }, txt))));
  }
  function pintar() {
    zonaFiltros.replaceChildren(
      chips("Tema", [1, 2, 3].map((n) => [n, TEMAS[n]]), filtro.tema, (v) => (filtro.tema = v)),
      chips("Autor", GRUPOS_ETIQUETAS.Autores.map((a) => [a, a]), filtro.autor, (v) => (filtro.autor = v)),
      chips("Asunto", GRUPOS_ETIQUETAS.Asuntos.map((a) => [a, a]), filtro.asunto, (v) => (filtro.asunto = v)));
    let r = CONCEPTOS.filter((c) => (!filtro.tema || c.t === filtro.tema)
      && (!filtro.autor || (ETIQUETAS[c.id] || []).includes(filtro.autor)) && (!filtro.asunto || (ETIQUETAS[c.id] || []).includes(filtro.asunto)))
      .map((c) => [c, puntuar(c, filtro.q)]).filter(([, s]) => s > 0);
    r = filtro.q ? r.sort((a, b) => b[1] - a[1]) : r.sort((a, b) => a[0].n.localeCompare(b[0].n, "es"));
    const hayFiltro = filtro.q || filtro.tema || filtro.autor || filtro.asunto;
    lista.replaceChildren(
      h("div", { class: "cuenta" }, h("span", {}, `${r.length} de ${CONCEPTOS.length} conceptos`),
        hayFiltro ? h("button", { type: "button", class: "enlace", on: { click() { Object.assign(filtro, { q: "", tema: 0, autor: "", asunto: "", abierto: "" }); entrada.value = ""; pintar(); } } }, "Quitar filtros") : null),
      ...(r.length ? r.map(([c]) => {
        const d = h("details", { class: "fila-concepto", id: "c-" + c.id },
          h("summary", {}, h("b", {}, c.n), h("span", { class: "tags" }, `Tema ${ROMANO[c.t]}` + (ETIQUETAS[c.id] ? " · " + ETIQUETAS[c.id].join(" · ") : ""))), fichaConcepto(c));
        if (filtro.abierto === c.id) d.open = true;
        return d;
      }) : [h("p", { class: "vacio" }, "No hay conceptos con esa búsqueda y esos filtros. Quita algún filtro o prueba con otra palabra.")]));
    const ab = lista.querySelector("details[open]"); if (ab && filtro.abierto) { ab.scrollIntoView({ block: "center" }); filtro.abierto = ""; }
  }
  entrada.addEventListener("input", () => { filtro.q = entrada.value; pintar(); });
  main.replaceChildren(h("p", { class: "suave" }, "Busca por palabra o filtra por tema, autor y asunto. Toca un concepto para ver su definición."), h("div", { class: "buscador" }, entrada), zonaFiltros, lista);
  pintar();
}

/* ---------- Resúmenes ---------- */
function lista(items) {
  return h("ul", {}, items.map((x) => typeof x === "string" ? h("li", {}, x) : h("li", {}, h("b", {}, x.t), lista(x.i))));
}
function vResumenes() {
  const fr = document.createDocumentFragment();
  fr.append(h("p", { class: "suave" }, "Apuntes sintetizados de cada tema. Toca un apartado para abrirlo."));
  for (const n of [1, 2, 3]) {
    fr.append(h("h2", { class: "titulo-seccion" }, TEMAS[n]));
    RESUMENES[n].forEach((b, i) => {
      const d = h("details", { class: "bloque" }, h("summary", {}, b.t), lista(b.i));
      if (i === 0) d.open = true;
      fr.append(d);
    });
  }
  main.replaceChildren(fr);
}

/* ---------- Mapas conceptuales ---------- */
const NODO_W = 176, HUECO = 150, LINEA = 16;
function partir(texto, max) {
  const lineas = []; let cur = "";
  for (const w of texto.split(" ")) { if (cur && (cur + " " + w).length > max) { lineas.push(cur); cur = w; } else cur = cur ? cur + " " + w : w; }
  if (cur) lineas.push(cur);
  return lineas;
}
function dibujarMapa(raiz, alTocar) {
  const NS = "http://www.w3.org/2000/svg", el = (t, a, txt) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); if (txt != null) e.textContent = txt; return e; };
  let hoja = 0, prof = 0;
  (function medir(n, d) {
    n.lineas = partir(n.t, 24); n.alto = 18 + n.lineas.length * LINEA; n.d = d; prof = Math.max(prof, d);
    if (!n.h || !n.h.length) { n.y = hoja; hoja += n.alto + 16; } else { n.h.forEach((x) => medir(x, d + 1)); n.y = (n.h[0].y + n.h[n.h.length - 1].y) / 2; }
  })(raiz, 0);
  const W = (prof + 1) * (NODO_W + HUECO) - HUECO + 16, H = hoja + 8;
  const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, width: W, height: H, class: "mapa-svg", role: "img", "aria-label": "Mapa conceptual: " + raiz.t });
  const aristas = el("g", {}), nodos = el("g", {}), frases = el("g", {});
  svg.append(aristas, frases, nodos);
  (function pintar(n) {
    const x = 8 + n.d * (NODO_W + HUECO), cy = n.y + n.alto / 2 + 4;
    n.x = x; n.cy = cy;
    for (const c of n.h || []) {
      pintar(c);
      const x1 = x + NODO_W, x2 = c.x, y2 = c.cy, mx = (x1 + x2) / 2;
      aristas.append(el("path", { d: `M${x1},${cy} C${mx},${cy} ${mx},${y2} ${x2},${y2}`, class: "arista" }));
      if (c.l) { const ls = partir(c.l, 18); ls.forEach((t, i) => frases.append(el("text", { x: x1 + (x2 - x1) * 0.5, y: (cy + y2) / 2 - 4 + (i - (ls.length - 1) / 2) * 13, class: "frase" }, t))); }
    }
    const g = el("g", { class: n.c ? "nodo con-concepto" : "nodo", tabindex: n.c ? "0" : "-1" });
    g.append(el("rect", { x, y: cy - n.alto / 2, width: NODO_W, height: n.alto, rx: 10, class: n.d === 0 ? "raiz" : "caja" }));
    n.lineas.forEach((t, i) => g.append(el("text", { x: x + NODO_W / 2, y: cy - n.alto / 2 + 18 + i * LINEA - 2, class: n.d === 0 ? "texto t-raiz" : "texto" }, t)));
    if (n.c) { g.addEventListener("click", () => alTocar(n.c)); g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); alTocar(n.c); } }); }
    nodos.append(g);
  })(raiz);
  return { svg, W, H };
}
let mapaTema = 1, mapaZoom = 0.85;
function vMapas() {
  const caja = h("div", { class: "lienzo" }), detalle = h("div", { class: "detalle" });
  function pintar() {
    sel.replaceChildren(...[1, 2, 3].map((n) => h("button", { type: "button", class: "chip", "aria-pressed": String(mapaTema === n), on: { click() { mapaTema = n; detalle.replaceChildren(); pintar(); } } }, TEMAS[n])));
    const { svg, W, H } = dibujarMapa(MAPAS[mapaTema], (id) => {
      const c = porId[id]; if (!c) return;
      detalle.replaceChildren(h("div", { class: "concepto" }, h("h3", {}, c.n), fichaConcepto(c),
        h("button", { type: "button", class: "enlace", on: { click: () => irAConcepto(c.id) } }, "Abrir en Conceptos")));
      detalle.scrollIntoView({ block: "nearest", behavior: "smooth" });
    });
    svg.setAttribute("width", W * mapaZoom); svg.setAttribute("height", H * mapaZoom);
    caja.replaceChildren(svg);
  }
  const zoom = (f) => () => { mapaZoom = Math.min(1.4, Math.max(0.4, mapaZoom * f)); pintar(); };
  const sel = h("div", { class: "filtros" });
  main.replaceChildren(h("p", { class: "suave" }, "Un mapa por tema: las frases sobre las líneas dicen cómo se relacionan las ideas. Toca una caja con borde de color para ver ese concepto."),
    sel, h("div", { class: "fila-zoom" }, h("button", { type: "button", class: "chip", "aria-label": "Alejar", on: { click: zoom(0.85) } }, "−"), h("button", { type: "button", class: "chip", "aria-label": "Acercar", on: { click: zoom(1.18) } }, "+"), h("span", { class: "suave" }, "Desliza el mapa para moverte")),
    caja, detalle);
  pintar();
}

/* ---------- Tablas de comparación ---------- */
function tabla(t) {
  return h("div", {}, h("h2", { class: "titulo-seccion" }, t.titulo), h("div", { class: "tabla-ancha" },
    h("table", { class: "comp" }, h("thead", {}, h("tr", {}, h("th", {}, ""), t.cols.map((c) => h("th", {}, c)))),
      h("tbody", {}, t.filas.map((f) => h("tr", {}, h("th", {}, f.f), f.v.map((v) => h("td", {}, v))))))));
}
function vTablas() {
  main.replaceChildren(h("p", { class: "suave" }, "Cuadros para estudiar por contraste. En el móvil, desliza la tabla hacia los lados."), tabla(COMPARADOR.autores), tabla(COMPARADOR.nociones));
}

/* ---------- Práctica ---------- */
let temaP = 0;
function selTema(repintar) {
  return h("div", { class: "filtros" }, [[0, "Todos los temas"], ...[1, 2, 3].map((n) => [n, TEMAS[n]])].map(([n, t]) =>
    h("button", { type: "button", class: "chip", "aria-pressed": String(temaP === n), on: { click() { temaP = n; repintar(); } } }, t)));
}
function vTest() {
  const zona = h("div");
  function portada() {
    const todas = PREGUNTAS.map((p, i) => ({ ...p, id: i })).filter((p) => !temaP || p.t === temaP);
    const fallos = todas.filter((p) => estado.fallos.includes(p.id));
    zona.replaceChildren(selTema(portada), h("div", { class: "panelp" }, h("h3", {}, "Test tipo examen"),
      h("p", {}, `${todas.length} preguntas disponibles${fallos.length ? `, ${fallos.length} por repasar` : ""}. Cada respuesta se corrige al momento y se explica.`),
      h("div", { class: "fila" },
        h("button", { type: "button", class: "boton-grande", on: { click: () => ronda(barajar(todas).slice(0, 10)) } }, "Ronda de 10"),
        fallos.length ? h("button", { type: "button", class: "boton-grande sec", on: { click: () => ronda(barajar(fallos)) } }, "Repasar falladas") : null)));
  }
  function ronda(ps) {
    let i = 0, bien = 0;
    function paso() {
      if (i >= ps.length) {
        zona.replaceChildren(h("div", { class: "panelp" }, h("h3", {}, `Resultado: ${bien} de ${ps.length}`),
          h("p", {}, bien === ps.length ? "Sin fallos. Bien hecho." : "Las falladas quedan guardadas para repasarlas."),
          h("button", { type: "button", class: "boton-grande", on: { click: portada } }, "Volver")));
        return;
      }
      const p = ps[i], ops = barajar(p.o.map((t, k) => ({ t, ok: k === 0 }))); let hecho = false;
      const sig = h("button", { type: "button", class: "boton-grande", hidden: "", on: { click() { i++; paso(); } } }, i === ps.length - 1 ? "Ver resultado" : "Siguiente");
      const expl = h("div", { class: "expl", hidden: "" }, p.e);
      zona.replaceChildren(h("div", { class: "panelp" }, h("p", { class: "progreso" }, `Pregunta ${i + 1} de ${ps.length} · ${TEMAS[p.t]}`), h("h3", {}, p.q),
        ops.map((o) => { const b = h("button", { type: "button", class: "opc", on: { click() {
          if (hecho) return; hecho = true;
          b.classList.add(o.ok ? "bien" : "mal");
          for (const x of zona.querySelectorAll(".opc")) if (x._ok) x.classList.add("bien");
          const k = estado.fallos.indexOf(p.id);
          if (o.ok) { bien++; if (k >= 0) estado.fallos.splice(k, 1); } else if (k < 0) estado.fallos.push(p.id);
          guardar(); expl.hidden = false; sig.hidden = false;
        } } }, o.t); b._ok = o.ok; return b; }), expl, h("div", { class: "fila" }, sig)));
    }
    paso();
  }
  main.replaceChildren(zona); portada();
}
function vTarjetas() {
  const zona = h("div");
  function empezar() {
    const cs = barajar(CONCEPTOS.filter((c) => !temaP || c.t === temaP)); let i = 0, vuelta = false;
    function paso() {
      const c = cs[i % cs.length];
      const caja = h("div", { class: "concepto tarjeta-flip", tabindex: "0", role: "button", "aria-label": "Girar tarjeta", on: { click() { vuelta = !vuelta; pintar(); } } });
      function pintar() { caja.replaceChildren(vuelta ? c.d : h("b", {}, c.n)); }
      pintar();
      zona.replaceChildren(selTema(empezar), h("p", { class: "progreso" }, `Tarjeta ${i % cs.length + 1} de ${cs.length} · toca para girar`), caja,
        h("div", { class: "fila" }, h("button", { type: "button", class: "boton-grande sec", on: { click() { i++; vuelta = false; paso(); } } }, "Siguiente")));
    }
    paso();
  }
  main.replaceChildren(zona); empezar();
}
function vDesarrollo() {
  const zona = h("div");
  function pintar() {
    zona.replaceChildren(selTema(pintar), h("p", { class: "suave" }, "Piensa o escribe tu respuesta y compara con el guion."),
      ...DESARROLLO.filter((d) => !temaP || d.t === temaP).map((d) => h("details", { class: "bloque" }, h("summary", {}, d.q), h("p", { class: "suave" }, "Guion de respuesta:"), h("ol", { class: "guion" }, d.g.map((x) => h("li", {}, x))))));
  }
  main.replaceChildren(zona); pintar();
}

/* ---------- Menú de inicio y rutas ---------- */
const SECCIONES = [
  { id: "conceptos", icono: "Aa", titulo: "Conceptos", desc: "Busca una idea o filtra por tema, autor y asunto.", f: vConceptos, grupo: "Estudiar" },
  { id: "resumenes", icono: "≡", titulo: "Resúmenes", desc: "Los apuntes de cada tema, por apartados.", f: vResumenes, grupo: "Estudiar" },
  { id: "mapas", icono: "◎", titulo: "Mapas conceptuales", desc: "Cada tema dibujado: ideas unidas por frases.", f: vMapas, grupo: "Estudiar" },
  { id: "tablas", icono: "▦", titulo: "Tablas de comparación", desc: "Autores y nociones de conocimiento, lado a lado.", f: vTablas, grupo: "Estudiar" },
  { id: "test", icono: "✓", titulo: "Test", desc: "Preguntas tipo examen con corrección y repaso de falladas.", f: vTest, grupo: "Practicar" },
  { id: "tarjetas", icono: "↻", titulo: "Tarjetas", desc: "Dado el concepto, recuerda su definición.", f: vTarjetas, grupo: "Practicar" },
  { id: "desarrollo", icono: "✎", titulo: "Preguntas de desarrollo", desc: "Temas para redactar, con guion de respuesta.", f: vDesarrollo, grupo: "Practicar" },
];
let seccion = "";
function vInicio() {
  const fr = document.createDocumentFragment();
  fr.append(h("p", { class: "intro" }, "Temas I a III de Teoría del Conocimiento. Elige qué quieres hacer."));
  for (const g of ["Estudiar", "Practicar"]) {
    fr.append(h("h2", { class: "titulo-seccion" }, g), h("div", { class: "menu" }, SECCIONES.filter((s) => s.grupo === g).map((s) =>
      h("a", { class: "opcion-menu", href: "#" + s.id }, h("span", { class: "icono", "aria-hidden": "true" }, s.icono), h("span", {}, h("b", {}, s.titulo), h("small", {}, s.desc))))));
  }
  main.replaceChildren(fr);
}
function ruta() {
  const id = location.hash.slice(1), s = SECCIONES.find((x) => x.id === id);
  seccion = s ? s.id : "";
  document.getElementById("volver").hidden = !s;
  document.getElementById("titulo").textContent = s ? s.titulo : "Teoría del Conocimiento";
  document.getElementById("subtitulo").textContent = s ? "Teoría del Conocimiento · temas I-III" : "Demo · temas I-III";
  (s ? s.f : vInicio)();
  window.scrollTo(0, 0);
}
document.getElementById("volver").addEventListener("click", (e) => { e.preventDefault(); location.hash = ""; if (!seccion) ruta(); });
window.addEventListener("hashchange", ruta);
ruta();
