"use strict";
/* Demo Teoría del Conocimiento: buscador de conceptos, esquemas, comparador y práctica. Sin dependencias. */
const main = document.getElementById("main");
const CLAVE = "pochi.tc";
const estado = (() => { try { return JSON.parse(localStorage.getItem(CLAVE)) || {}; } catch (e) { return {}; } })();
function guardar() { try { localStorage.setItem(CLAVE, JSON.stringify(estado)); } catch (e) { /* nada */ } }
estado.fallos = estado.fallos || []; estado.tarjetas = estado.tarjetas || {};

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

/* ---------- Buscar ---------- */
let consulta = "", filtroTema = 0;
function puntuar(c, q) {
  if (!q) return 1;
  const palabras = norm(q).split(/\s+/).filter(Boolean);
  const nombre = norm(c.n), alias = norm(c.a), def = norm(c.d + " " + c.k + " " + c.p);
  let total = 0;
  for (const p of palabras) {
    const raiz = p.length >= 6 ? p.slice(0, -2) : p; // «intencionales» encuentra «intencionalidad»
    let s = 0;
    if (nombre.includes(raiz)) s = 10; else if (alias.includes(raiz)) s = 6; else if (def.includes(raiz)) s = 2;
    if (!s) return 0; // todas las palabras deben aparecer
    total += s;
  }
  return total;
}
function mapa(c) {
  const rs = c.r.map((id) => porId[id]).filter(Boolean), W = 520, H = 280, cx = W / 2, cy = H / 2;
  const NS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`); svg.setAttribute("class", "mapa");
  const el = (t, a) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); return e; };
  const corto = (s) => s.length > 22 ? s.slice(0, 21) + "…" : s;
  rs.forEach((r, i) => {
    const ang = (i / rs.length) * Math.PI * 2 - Math.PI / 2, x = cx + Math.cos(ang) * 190, y = cy + Math.sin(ang) * 100;
    svg.append(el("line", { x1: cx, y1: cy, x2: x, y2: y }));
    const g = el("g", { style: "cursor:pointer" });
    g.append(el("rect", { x: x - 75, y: y - 16, width: 150, height: 32, rx: 16, class: "n" }));
    const t = el("text", { x, y: y + 4 }); t.textContent = corto(r.n); g.append(t);
    g.addEventListener("click", () => irA(r));
    svg.append(g);
  });
  svg.append(el("rect", { x: cx - 85, y: cy - 20, width: 170, height: 40, rx: 20, class: "c" }));
  const t = el("text", { x: cx, y: cy + 5 }); t.textContent = corto(c.n); svg.append(t);
  return svg;
}
function irA(c) { consulta = c.n; filtroTema = 0; vista("buscar"); window.scrollTo({ top: 0, behavior: "smooth" }); }
function tarjetaConcepto(c) {
  const caja = h("div", { class: "concepto" });
  const mapaBox = h("div", { hidden: "" });
  const bm = h("button", { type: "button", class: "mapa-boton", on: { click() {
    if (mapaBox.hidden) { mapaBox.replaceChildren(mapa(c)); mapaBox.hidden = false; bm.textContent = "Ocultar mapa"; }
    else { mapaBox.hidden = true; bm.textContent = "Ver mapa de conceptos"; }
  } } }, "Ver mapa de conceptos");
  caja.append(
    h("h3", {}, c.n, h("span", { class: "tema" }, "Tema " + ["", "I", "II", "III"][c.t])),
    h("p", {}, c.d),
    h("p", { class: "clave" }, "Para recordar: " + c.k),
    h("p", { class: "pq" }, "Posible pregunta: " + c.p),
    h("div", { class: "rel" }, c.r.map((id) => porId[id]).filter(Boolean).map((r) => h("button", { type: "button", on: { click: () => irA(r) } }, r.n))),
    bm, mapaBox);
  return caja;
}
function vBuscar() {
  const entrada = h("input", { type: "search", placeholder: "Busca un concepto: intencionalidad, Kant, purificar…", "aria-label": "Buscar un concepto", value: consulta, autocomplete: "off" });
  const lista = h("div");
  const filtros = h("div", { class: "filtros" });
  function pintar() {
    filtros.replaceChildren(...[[0, "Todos"], [1, "Tema I"], [2, "Tema II"], [3, "Tema III"]].map(([n, txt]) =>
      h("button", { type: "button", class: "chip", "aria-pressed": String(filtroTema === n), on: { click() { filtroTema = n; pintar(); } } }, txt)));
    const r = CONCEPTOS.filter((c) => !filtroTema || c.t === filtroTema).map((c) => [c, puntuar(c, consulta)]).filter(([, s]) => s > 0);
    if (consulta) r.sort((a, b) => b[1] - a[1]);
    lista.replaceChildren(h("p", { class: "progreso" }, `${r.length} concepto${r.length === 1 ? "" : "s"}`),
      ...(r.length ? r.map(([c]) => tarjetaConcepto(c)) : [h("p", { class: "vacio" }, "Nada con esas palabras. Prueba con otro término.")]));
  }
  entrada.addEventListener("input", () => { consulta = entrada.value; pintar(); });
  main.replaceChildren(h("div", { class: "buscador" }, entrada), filtros, lista);
  pintar();
}

/* ---------- Esquemas ---------- */
function lista(items) {
  return h("ul", {}, items.map((x) => typeof x === "string" ? h("li", {}, x) : h("li", {}, h("b", {}, x.t), lista(x.i))));
}
function vEsquemas() {
  const fr = document.createDocumentFragment();
  fr.append(h("p", { class: "suave" }, "Un esquema por tema. Toca un apartado para abrirlo."));
  for (const n of [1, 2, 3]) {
    fr.append(h("h2", { class: "titulo-seccion" }, TEMAS[n]));
    ESQUEMAS[n].forEach((b, i) => {
      const d = h("details", { class: "bloque" }, h("summary", {}, b.t), lista(b.i));
      if (i === 0) d.open = true;
      fr.append(d);
    });
  }
  main.replaceChildren(fr);
}

/* ---------- Comparar ---------- */
function tabla(t) {
  return h("div", {}, h("h2", { class: "titulo-seccion" }, t.titulo), h("div", { class: "tabla-ancha" },
    h("table", { class: "comp" }, h("thead", {}, h("tr", {}, h("th", {}, ""), t.cols.map((c) => h("th", {}, c)))),
      h("tbody", {}, t.filas.map((f) => h("tr", {}, h("th", {}, f.f), f.v.map((v) => h("td", {}, v))))))));
}
function vComparar() {
  main.replaceChildren(h("p", { class: "suave" }, "Cuadros para estudiar por contraste. Desliza la tabla en el móvil."), tabla(COMPARADOR.autores), tabla(COMPARADOR.nociones));
}

/* ---------- Practicar ---------- */
let modo = "test", temaP = 0;
function vPracticar() {
  const sub = h("div", { class: "sub" }, [["test", "Test"], ["tarjetas", "Tarjetas"], ["desarrollo", "Desarrollo"]].map(([m, t]) =>
    h("button", { type: "button", class: "chip", "aria-pressed": String(modo === m), on: { click() { modo = m; vPracticar(); } } }, t)));
  const temas = h("div", { class: "sub" }, [[0, "Todos los temas"], [1, "Tema I"], [2, "Tema II"], [3, "Tema III"]].map(([n, t]) =>
    h("button", { type: "button", class: "chip", "aria-pressed": String(temaP === n), on: { click() { temaP = n; vPracticar(); } } }, t)));
  const zona = h("div");
  main.replaceChildren(sub, temas, zona);
  ({ test: pTest, tarjetas: pTarjetas, desarrollo: pDesarrollo })[modo](zona);
}
function pTest(zona) {
  const todas = PREGUNTAS.map((p, i) => ({ ...p, id: i })).filter((p) => !temaP || p.t === temaP);
  const fallos = todas.filter((p) => estado.fallos.includes(p.id));
  zona.replaceChildren(h("div", { class: "panelp" }, h("h3", {}, "Test tipo examen"),
    h("p", {}, `${todas.length} preguntas disponibles${fallos.length ? `, ${fallos.length} por repasar` : ""}. Cada respuesta se corrige al momento y se explica.`),
    h("div", { class: "fila" },
      h("button", { type: "button", class: "boton-grande", on: { click: () => rondaTest(zona, barajar(todas).slice(0, 10)) } }, "Ronda de 10"),
      fallos.length ? h("button", { type: "button", class: "boton-grande sec", on: { click: () => rondaTest(zona, barajar(fallos)) } }, "Repasar falladas") : null)));
}
function rondaTest(zona, ps) {
  let i = 0, bien = 0;
  function paso() {
    if (i >= ps.length) {
      zona.replaceChildren(h("div", { class: "panelp" }, h("h3", {}, `Resultado: ${bien} de ${ps.length}`),
        h("p", {}, bien === ps.length ? "Sin fallos. Bien hecho." : "Las falladas quedan guardadas para repasarlas."),
        h("button", { type: "button", class: "boton-grande", on: { click: () => pTest(zona) } }, "Volver")));
      return;
    }
    const p = ps[i], ops = barajar(p.o.map((t, k) => ({ t, ok: k === 0 })));
    let hecho = false;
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
function pTarjetas(zona) {
  const cs = barajar(CONCEPTOS.filter((c) => !temaP || c.t === temaP));
  let i = 0, vuelta = false;
  function paso() {
    const c = cs[i % cs.length];
    const caja = h("div", { class: "concepto tarjeta-flip", tabindex: "0", role: "button", "aria-label": "Girar tarjeta", on: { click() { vuelta = !vuelta; pintar(); } } });
    function pintar() { caja.replaceChildren(vuelta ? c.d : h("b", {}, c.n)); }
    pintar();
    zona.replaceChildren(h("p", { class: "progreso" }, `Tarjeta ${i % cs.length + 1} de ${cs.length} · toca para girar`), caja,
      h("div", { class: "fila" }, h("button", { type: "button", class: "boton-grande sec", on: { click() { i++; vuelta = false; paso(); } } }, "Siguiente")));
  }
  paso();
}
function pDesarrollo(zona) {
  const ds = DESARROLLO.filter((d) => !temaP || d.t === temaP);
  zona.replaceChildren(h("p", { class: "suave" }, "Piensa o escribe tu respuesta y compara con el guion."),
    ...ds.map((d) => h("details", { class: "bloque" }, h("summary", {}, d.q), h("p", { class: "suave" }, "Guion de respuesta:"), h("ol", { class: "guion" }, d.g.map((x) => h("li", {}, x))))));
}

/* ---------- Pestañas ---------- */
const vistas = { buscar: vBuscar, esquemas: vEsquemas, comparar: vComparar, practicar: vPracticar };
function vista(v) {
  for (const b of document.querySelectorAll("#pestanas button")) b.setAttribute("aria-selected", String(b.dataset.v === v));
  vistas[v]();
}
for (const b of document.querySelectorAll("#pestanas button")) b.addEventListener("click", () => vista(b.dataset.v));
vista("buscar");
