"use strict";
/* Motor de los ejercicios de Música: preguntas de elegir respuesta generadas al momento (comun/progreso.js para el avance).
   crearQuiz({ id, filtros, pool(filtros) }): pool devuelve «items» { clave, cats, hacer() } y hacer() una pregunta:
   { enun, vis (html), ops: [{h, ok}], clase, explica, sonar (función → promesa), auto, tras (html tras responder) }.
   Primer intento = el que cuenta. Lo fallado vuelve en «Repasar fallos» hasta acertarlo. */
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const azar = (a) => a[Math.floor(Math.random() * a.length)];
const barajar = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

function crearQuiz(cfg) {
  const raiz = document.getElementById("practica");
  const $ = (id) => document.getElementById(id);
  const guardado = PROGRESO.ajustes(cfg.id);
  const filtros = {};
  for (const f of cfg.filtros || []) {
    const validos = f.opciones.map((o) => o[0]);
    let v = guardado.filtros && guardado.filtros[f.id];
    v = f.multiple ? (Array.isArray(v) ? v.filter((x) => validos.includes(x)) : []) : (validos.includes(v) ? v : null);
    filtros[f.id] = f.multiple ? (v.length ? v : f.def.slice()) : (v ?? f.def);
  }
  const est = { seccion: "practicar", Q: null, item: null, hecho: false, recientes: [], sesion: { n: 0, ok: 0 }, volver: null };

  raiz.innerHTML = `
    <nav class="secciones" aria-label="Secciones del ejercicio">
      <button type="button" data-seccion="practicar">Practicar</button><button type="button" data-seccion="repaso">Repasar fallos <span id="n-fallos"></span></button><button type="button" data-seccion="progreso">Mi progreso</button>
    </nav>
    <div id="zona-ejercicio">
      ${cfg.intro ? `<p class="suave" style="margin-top:0">${cfg.intro}</p>` : ""}
      <p class="suave" id="intro-repaso" hidden>Aquí vuelve lo que has fallado. Cada cosa desaparece cuando la aciertas.</p>
      ${(cfg.filtros || []).length ? `<details class="panel" id="ajustes"><summary>Qué practicar <small id="resumen-filtros"></small></summary><div id="filtros"></div></details>` : ""}
      <section class="ficha mus-ficha" id="ficha" aria-live="polite"></section>
      <p class="marcador" id="marcador"></p>
    </div>
    <section class="panel" id="progreso" hidden><h3>Mi progreso</h3><div id="progreso-in"></div></section>`;
  const barra = document.createElement("div");
  barra.className = "acciones";
  barra.innerHTML = `<div class="in"><button type="button" id="b-saltar">Saltar</button><button type="button" class="principal" id="b-sig">Siguiente</button></div>`;
  document.body.appendChild(barra);
  document.querySelector("main").classList.add("con-barra");

  const fallos = () => PROGRESO.de(cfg.id).fallos;
  const itemsFiltrados = () => cfg.pool(filtros);
  function bolsa() {
    if (est.seccion === "repaso") { const fa = fallos(); return cfg.pool(null).filter((it) => fa[it.clave]); }
    return itemsFiltrados();
  }

  /* ---------- filtros ---------- */
  function pintarFiltros() {
    const caja = $("filtros");
    if (!caja) return;
    caja.innerHTML = cfg.filtros.map((f) => `<div class="lab" style="margin-top:6px">${esc(f.nombre)}</div><div class="fila" data-filtro="${f.id}">${
      f.opciones.map(([v, t]) => `<button type="button" class="ch mini" data-v="${esc(v)}" aria-pressed="${f.multiple ? filtros[f.id].includes(v) : filtros[f.id] === v}">${esc(t)}</button>`).join("")}</div>`).join("") +
      `<p class="suave" style="margin:8px 0 0" id="n-items"></p>`;
    resumen();
  }
  function resumen() {
    const r = $("resumen-filtros");
    if (!r) return;
    r.textContent = cfg.filtros.map((f) => {
      const v = filtros[f.id], et = (x) => (f.opciones.find((o) => o[0] === x) || [])[1];
      return f.multiple ? (v.length === f.opciones.length ? "todo" : v.map(et).join(", ")) : et(v);
    }).join(" · ");
    const n = $("n-items"); if (n) n.textContent = `${itemsFiltrados().length} posibilidades con estas opciones.`;
  }

  /* ---------- pregunta ---------- */
  function nueva() {
    const b = bolsa();
    const w = $("ficha");
    if (!b.length) {
      est.Q = null; barra.hidden = true;
      w.className = "ficha mus-ficha";
      w.innerHTML = est.seccion === "repaso" ? `<p>No tienes nada por repasar. ¡Bien! Lo que falles en «Practicar» vuelve aquí.</p>` : `<p>Con estas opciones no sale ninguna pregunta: cambia «Qué practicar».</p>`;
      $("marcador").textContent = ""; return;
    }
    barra.hidden = false;
    let cand = b.filter((it) => !est.recientes.includes(it.clave));
    if (!cand.length) cand = b;
    const it = azar(cand);
    est.recientes.push(it.clave); if (est.recientes.length > Math.min(8, Math.floor(b.length / 2))) est.recientes.shift();
    est.item = it; est.Q = it.hacer(); est.Q.ops = barajarOps(est.Q); est.hecho = false;
    pintarPregunta();
    if (est.Q.auto && est.gesto && MUS.hayAudio) setTimeout(() => { if (est.Q && !est.hecho) oir(); }, 250);
  }
  const barajarOps = (Q) => (Q.ordenFijo ? Q.ops : barajar(Q.ops));
  function pintarPregunta(resp) {
    const Q = est.Q, w = $("ficha");
    w.className = "ficha mus-ficha" + (est.hecho ? (resp.ok ? " bien" : " mal") : "");
    const hay = !!Q.sonar && MUS.hayAudio;
    w.innerHTML = `${Q.enun ? `<p class="enun">${Q.enun}</p>` : ""}${Q.vis || ""}
      ${hay ? `<p style="margin:6px 0"><button type="button" class="sonar grande" id="b-oir">Escuchar${est.hecho ? " otra vez" : ""}</button></p>` : ""}
      <div class="mus-opciones ${Q.clase || (Q.ops.length === 7 ? "siete" : "")}" role="group" aria-label="Respuestas">${Q.ops.map((o, k) => {
        let c = "";
        if (est.hecho) c = o.ok ? " ok" : (o === resp ? " ko" : "");
        return `<button type="button" class="mus-opc${c}" data-k="${k}" ${est.hecho ? "disabled" : ""}>${o.h}</button>`;
      }).join("")}</div>
      ${est.hecho ? `<div class="caja ${resp.ok ? "bien" : "mal"}" id="salida"><p style="margin:0"><b class="${resp.ok ? "t-bien" : "t-mal"}">${resp.ok ? "Correcto." : "No es esa."}</b> ${Q.explica || ""}</p>${Q.tras ? `<div style="margin-top:6px">${Q.tras}</div>` : ""}</div>` : ""}`;
    $("b-sig").classList.toggle("siguiente", est.hecho);
    $("b-sig").textContent = est.hecho ? "Siguiente" : "Siguiente";
    $("b-saltar").hidden = est.hecho;
    $("b-sig").hidden = !est.hecho;
    $("marcador").innerHTML = est.sesion.n ? `<span>Esta sesión: <b>${est.sesion.ok}</b> de <b>${est.sesion.n}</b></span>` : "";
    if (est.hecho) requestAnimationFrame(() => { const s = $("salida"); if (s) s.scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); });
  }
  function responder(k) {
    if (est.hecho || !est.Q) return;
    const o = est.Q.ops[k]; if (!o) return;
    est.hecho = true;
    est.sesion.n++; if (o.ok) est.sesion.ok++;
    PROGRESO.anotar(cfg.id, { acierto: o.ok, conPista: false, clave: est.item.clave, cats: est.item.cats || [] });
    pintarSecciones();
    pintarPregunta(o);
    if (est.Q.sonarRespuesta && MUS.hayAudio) est.Q.sonarRespuesta();
  }
  function oir() {
    const b = $("b-oir");
    if (!b || !est.Q || !est.Q.sonar) return;
    if (b.classList.contains("suena")) { MUS.silenciar(); b.classList.remove("suena"); return; }
    b.classList.add("suena");
    est.Q.sonar().then(() => b.classList.remove("suena"));
  }

  /* ---------- progreso ---------- */
  function pintarProgreso() {
    const p = PROGRESO.de(cfg.id), nf = Object.keys(p.fallos).length;
    let h = p.n ? `<p>Has hecho <b>${p.n}</b> y acertado <b>${p.ok}</b> a la primera. Mejor racha sin fallos: <b>${p.mejor}</b>.</p>` : `<p class="suave">Aún no has hecho nada. Lo que hagas se guarda ${MARCA.aqui}.</p>`;
    const grupos = new Map();
    for (const [k, [ok, n]] of Object.entries(p.cats)) { const [g, v] = k.split("|"); if (!grupos.has(g)) grupos.set(g, []); grupos.get(g).push([v, ok, n]); }
    for (const [g, filas] of grupos) {
      h += `<div class="lab">${esc(g)}</div><div class="barras">` + filas.sort((a, b) => b[2] - a[2]).slice(0, 14).map(([v, ok, n]) => {
        const pc = Math.round((100 * ok) / n), cl = n >= 3 ? (pc >= 80 ? "alta" : pc < 50 ? "baja" : "") : "";
        return `<div class="barra-fila"><span>${esc(v)}</span><span class="med"><i class="${cl}" style="width:${pc}%"></i></span><span>${ok}/${n}</span></div>`;
      }).join("") + `</div>`;
    }
    if (p.n) h += `<p class="suave">Cuenta solo lo acertado sin fallar. ${nf ? `Tienes <b>${nf}</b> por repasar.` : ""}</p><button type="button" class="boton-texto" id="b-borrar">Borrar mi progreso</button>`;
    $("progreso-in").innerHTML = h;
  }
  function pintarSecciones() {
    for (const b of raiz.querySelectorAll("[data-seccion]")) b.setAttribute("aria-current", b.dataset.seccion === est.seccion ? "page" : "false");
    const nf = Object.keys(fallos()).length;
    $("n-fallos").textContent = nf ? `(${nf})` : "";
  }
  function pintar() {
    pintarSecciones();
    const prog = est.seccion === "progreso";
    $("progreso").hidden = !prog; $("zona-ejercicio").hidden = prog;
    if (prog) { barra.hidden = true; pintarProgreso(); return; }
    $("intro-repaso").hidden = est.seccion !== "repaso";
    const aj = $("ajustes"); if (aj) aj.hidden = est.seccion === "repaso";
    nueva();
  }

  /* ---------- eventos ---------- */
  raiz.addEventListener("click", (ev) => {
    const b = ev.target.closest("button");
    if (!b) return;
    if (b.dataset.seccion) { if (est.seccion !== b.dataset.seccion) { est.seccion = b.dataset.seccion; MUS.silenciar(); pintar(); } return; }
    if (b.closest("[data-filtro]")) {
      const f = cfg.filtros.find((x) => x.id === b.closest("[data-filtro]").dataset.filtro), v = b.dataset.v;
      if (f.multiple) { const a = filtros[f.id]; filtros[f.id] = a.includes(v) ? (a.length > 1 ? a.filter((x) => x !== v) : a) : [...a, v]; } else filtros[f.id] = v;
      PROGRESO.ajustes(cfg.id, { filtros });
      pintarFiltros(); nueva(); return;
    }
    if (b.id === "b-oir") { oir(); return; }
    if (b.dataset.k !== undefined) { responder(+b.dataset.k); return; }
    if (b.id === "b-borrar") {
      if (b.dataset.seguro) { PROGRESO.borrar(cfg.id); pintar(); } else { b.dataset.seguro = "1"; b.textContent = "Pulsa otra vez para borrarlo todo"; }
    }
  });
  barra.addEventListener("click", (ev) => {
    const b = ev.target.closest("button");
    if (!b) return;
    MUS.silenciar();
    if (b.id === "b-sig" || b.id === "b-saltar") nueva();
    window.scrollTo({ top: 0 });
  });
  document.addEventListener("keydown", (ev) => {
    if (ev.ctrlKey || ev.metaKey || ev.altKey || est.seccion === "progreso" || !est.Q) return;
    if (/^[1-9]$/.test(ev.key) && !est.hecho) responder(+ev.key - 1);
    else if (ev.key === "Enter" && est.hecho && !ev.target.closest("button")) { ev.preventDefault(); nueva(); }
    else if (ev.key.toLowerCase() === "r" && est.Q.sonar) oir();
  });
  for (const t of ["pointerdown", "keydown"]) document.addEventListener(t, () => (est.gesto = true), { once: true });
  window.addEventListener("pagehide", () => MUS.silenciar());

  pintarFiltros();
  pintar();
}
