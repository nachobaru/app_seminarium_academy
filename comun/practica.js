"use strict";
/* Motor común de los ejercicios de práctica: elegir una forma, analizarla (fichas) o escribirla, pistas, corrección,
   progreso guardado, repaso de fallos y filtros. Cada ejercicio le pasa su configuración (ver latin/sustantivos.js).
   Pensado para el móvil: la barra de abajo (Pista · Saltar · Comprobar/Siguiente) siempre está a mano. */
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const azar = (a) => a[Math.floor(Math.random() * a.length)];
/* Para comparar lo escrito: sin mayúsculas, tildes ni macrones, j = i y espacios simples */
const normalizar = (s) => String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/j/g, "i").replace(/\s+/g, " ").trim();
const piezas = (parts) => parts.filter(Boolean).map((x) => `<span>${esc(x)}</span>`).join("");

function crearPractica(cfg) {
  const raiz = document.getElementById("practica");
  const todas = cfg.formas;                                  // todas las formas, cada una con .i (palabra)
  const claveDe = (e) => cfg.lemas[e.i].id + "|" + cfg.clave(e);
  const textos = (e) => [e.w, ...(e.alt || []).map((a) => a.join(e.sep || ""))];
  /* Piezas de la variante que se ve (amatus / amata / amatum) */
  const partesDe = (e, w) => { const k = textos(e).indexOf(w); return k > 0 ? e.alt[k - 1] : e.parts; };
  const ajustesGuardados = PROGRESO.ajustes(cfg.id);
  const est = {
    modo: ajustesGuardados.modo === "escribir" ? "escribir" : "analizar",
    seccion: "practicar",                                   // practicar · repaso · progreso
    get repaso() { return this.seccion === "repaso"; },
    filtros: Object.assign(Object.fromEntries(cfg.filtros.map((f) => [f.id, f.tipo === "lista" ? "" : []])), ajustesGuardados.filtros || {}),
    C: null, mostrada: "", sel: {}, pista: 0, hecho: false, recientes: [], aviso: "", sesion: { n: 0, ok: 0 },
  };

  raiz.innerHTML = `
    <nav class="secciones" aria-label="Secciones del ejercicio">
      <button type="button" data-seccion="practicar">Practicar</button><button type="button" data-seccion="repaso">Repasar fallos <span id="n-fallos"></span></button><button type="button" data-seccion="progreso">Mi progreso</button>
    </nav>
    <div id="zona-ejercicio">
    <div class="pestanas" role="group" aria-label="Tipo de ejercicio">
      <button type="button" data-modo="analizar">Analizar la forma</button><button type="button" data-modo="escribir">Escribir la forma</button>
    </div>
    <p class="suave" id="intro-repaso" hidden>Aquí vuelven las formas que has fallado. Cada una desaparece cuando la aciertas sin pista.</p>
    <details class="panel" id="ajustes"><summary>Qué practicar <small id="resumen-filtros"></small></summary><div id="filtros"></div></details>
    <div class="col-izq"><section class="ficha" id="ficha" aria-live="polite"></section>
    <p class="marcador" id="marcador"></p></div>
    <div class="col-der"><div id="grupos"></div>
    <div id="salida" aria-live="polite"></div></div>
    </div>
    <section class="panel" id="progreso" hidden><h3>Mi progreso</h3><div id="progreso-in"></div></section>`;
  const barra = document.createElement("div");
  barra.className = "acciones";
  barra.innerHTML = `<div class="in"><button type="button" id="b-pista">Pista</button><button type="button" id="b-saltar">Saltar</button><button type="button" class="principal" id="b-principal">Comprobar</button></div>`;
  document.body.appendChild(barra);
  document.querySelector("main").classList.add("con-barra");
  const $ = (id) => document.getElementById(id);

  /* ---------- qué formas entran ---------- */
  function filtradas() {
    return todas.filter((e) => cfg.filtros.every((f) => {
      const v = est.filtros[f.id];
      return f.tipo === "lista" ? (!v || cfg.lemas[e.i].id === v) : (!v.length || f.pasa(e, v));
    }));
  }
  function bolsa() {
    let b = filtradas();
    if (est.repaso) { const fa = PROGRESO.de(cfg.id).fallos; return todas.filter((e) => fa[claveDe(e)]); }
    return b;
  }
  function siguiente() {
    const b = bolsa();
    est.pista = 0; est.hecho = false; est.sel = {}; est.aviso = "";
    $("salida").innerHTML = "";
    if (!b.length) { est.C = null; pintar(); return; }
    // Primero una palabra al azar y luego una de sus formas: así sale vocabulario variado. Sin repetir las últimas.
    const nuevas = b.filter((e) => !est.recientes.includes(claveDe(e)));
    const fuente = nuevas.length ? nuevas : b;
    const palabras = [...new Set(fuente.map((e) => e.i))];
    const p = est.repaso ? null : azar(palabras);
    est.C = azar(p === null ? fuente : fuente.filter((e) => e.i === p));
    est.mostrada = azar(textos(est.C));
    est.recientes = [claveDe(est.C), ...est.recientes].slice(0, Math.min(10, Math.floor(b.length / 2)));
    pintar();
    if (est.modo === "escribir" && est.empezado) $("respuesta")?.focus();
    est.empezado = true;
  }

  /* ---------- pintar ---------- */
  function pintarFiltros() {
    $("filtros").innerHTML = cfg.filtros.map((f) => {
      if (f.tipo === "lista") return `<div class="lab">${esc(f.titulo)}</div><select data-filtro="${f.id}"><option value="">Todas</option>${
        f.opciones.map(([v, l]) => `<option value="${esc(v)}"${est.filtros[f.id] === v ? " selected" : ""}>${esc(l)}</option>`).join("")}</select>`;
      return `<div class="lab">${esc(f.titulo)}</div><div class="fila">${f.opciones.map(([v, l]) =>
        `<button type="button" class="ch mini" data-filtro="${f.id}" data-v="${esc(v)}" aria-pressed="${est.filtros[f.id].includes(v)}">${esc(l)}</button>`).join("")}</div>`;
    }).join("") + `<p class="suave" style="margin:8px 0 0">Sin nada marcado en un grupo, entra todo. Se guarda ${MARCA.aqui}.</p>`;
    const partes = cfg.filtros.map((f) => {
      const v = est.filtros[f.id];
      if (f.tipo === "lista") return v ? (f.opciones.find((o) => o[0] === v) || [, ""])[1] : "";
      return v.length ? f.opciones.filter((o) => v.includes(o[0])).map((o) => o[1]).join(", ") : "";
    }).filter(Boolean);
    $("resumen-filtros").textContent = partes.length ? partes.join(" · ") : "Todo";
  }
  function pintarProgreso() {
    const p = PROGRESO.de(cfg.id), nf = Object.keys(p.fallos).length;
    let h = p.n ? `<p>Has hecho <b>${p.n}</b> y acertado <b>${p.ok}</b>${p.pista ? ` (${p.pista} con pista)` : ""}. Mejor racha sin fallos ni pistas: <b>${p.mejor}</b>.</p>`
      : `<p class="suave">Aún no has practicado aquí. Lo que hagas se guarda ${MARCA.aqui}.</p>`;
    const grupos = {};
    for (const [k, [ok, n]] of Object.entries(p.cats)) { const [g, v] = k.split("|"); (grupos[g] = grupos[g] || []).push([v, ok, n]); }
    for (const g of cfg.gruposProgreso || Object.keys(grupos)) {
      const filas = grupos[g];
      if (!filas) continue;
      const orden = cfg.ordenProgreso?.[g];
      if (orden) filas.sort((a, b) => orden.indexOf(a[0]) - orden.indexOf(b[0]));
      h += `<div class="lab">${esc(g)}</div><div class="barras">` + filas.map(([v, ok, n]) => {
        const pc = Math.round((100 * ok) / n), cl = n >= 3 ? (pc >= 80 ? "alta" : pc < 50 ? "baja" : "") : "";
        return `<div class="barra-fila"><span>${esc(v)}</span><span class="med"><i class="${cl}" style="width:${pc}%"></i></span><span>${ok}/${n}</span></div>`;
      }).join("") + `</div>`;
    }
    if (p.n) h += `<p class="suave">Las barras cuentan solo lo acertado sin pista. ${nf ? `Tienes <b>${nf}</b> forma${nf > 1 ? "s" : ""} para repasar.` : ""}</p>
      <button type="button" class="boton-texto" id="b-borrar">Borrar mi progreso</button>`;
    $("progreso-in").innerHTML = h;
  }
  function pintar() {
    for (const b of raiz.querySelectorAll("[data-modo]")) b.setAttribute("aria-pressed", b.dataset.modo === est.modo);
    pintarFiltros(); pintarProgreso();
    const p = PROGRESO.de(cfg.id), nf = Object.keys(p.fallos).length;
    for (const b of raiz.querySelectorAll("[data-seccion]")) b.setAttribute("aria-current", b.dataset.seccion === est.seccion ? "page" : "false");
    $("n-fallos").textContent = nf ? `(${nf})` : "";
    const enProgreso = est.seccion === "progreso";
    $("zona-ejercicio").hidden = enProgreso; $("progreso").hidden = !enProgreso; barra.hidden = enProgreso;
    $("ajustes").hidden = est.repaso; $("intro-repaso").hidden = !est.repaso;
    const C = est.C;
    if (!C) {
      $("ficha").className = "ficha";
      $("ficha").innerHTML = est.repaso
        ? `<p class="significado" style="font-size:1rem">No tienes fallos por repasar. ¡Bien! Lo que falles en «Practicar» aparecerá aquí.</p>`
        : `<p class="significado" style="font-size:1rem">No hay formas con lo que has elegido en «Qué practicar».</p>`;
      $("grupos").innerHTML = ""; $("marcador").innerHTML = ""; $("salida").innerHTML = "";
      $("b-principal").disabled = $("b-pista").disabled = $("b-saltar").disabled = true;
      return;
    }
    $("b-principal").disabled = false; $("b-saltar").disabled = est.hecho; $("b-pista").disabled = est.hecho || est.pista >= cfg.pistas(C, est.modo).length;
    const mostrar = est.pista > 0 || est.hecho;
    let h = cfg.ficha(C, mostrar);
    if (est.modo === "analizar") h += `<p class="forma">${esc(est.mostrada)}</p>`;
    else h += `<p class="pedido">${cfg.pedido(C)}<small>Escribe la forma latina</small></p>
      <form class="escribir" id="f-escribir" autocomplete="off"><input id="respuesta" enterkeyhint="done" autocapitalize="none" autocorrect="off" spellcheck="false" aria-label="Tu respuesta" ${est.hecho ? "readonly" : ""} value="${esc(est.escrito || "")}"></form>`;
    $("ficha").className = "ficha" + (est.hecho ? (est.acierto ? " bien" : " mal") : "");
    $("ficha").innerHTML = h;
    $("marcador").innerHTML = (est.sesion.n ? `<span>Esta vez: <b>${est.sesion.ok}</b> de <b>${est.sesion.n}</b></span>` : "") + (p.racha > 1 ? `<span>Racha: <b>${p.racha}</b></span>` : "");
    $("grupos").innerHTML = est.modo === "analizar" ? cfg.grupos(est.sel, C).map((g) => `<div class="grupo${g.apagado ? " apagado" : ""}" role="group" aria-label="${esc(g.titulo)}">
        <div class="lab">${esc(g.titulo)}</div>${g.nota ? `<p class="nota">${esc(g.nota)}</p>` : ""}<div class="fila">${g.opciones.map(([v, l]) =>
          `<button type="button" class="ch" data-k="${g.clave}" data-v="${esc(v)}" aria-pressed="${String(est.sel[g.clave]) === String(v)}"${g.apagado || est.hecho ? " disabled" : ""}>${esc(l)}</button>`).join("")}</div></div>`).join("") : "";
    const bp = $("b-principal");
    bp.textContent = est.hecho ? "Siguiente →" : "Comprobar";
    bp.classList.toggle("siguiente", est.hecho);
  }

  /* ---------- acciones ---------- */
  function mensaje(html, clase) { $("salida").innerHTML = `<div class="caja ${clase || ""}">${html}</div>`; }
  function verSalida() { requestAnimationFrame(() => $("salida").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "nearest" })); }
  function pista() {
    if (!est.C || est.hecho) return;
    const l = cfg.pistas(est.C, est.modo);
    est.pista = Math.min(est.pista + 1, l.length);
    pintar();
    mensaje(l.slice(0, est.pista).join(""));
    verSalida();
  }
  function comprobar() {
    const C = est.C;
    if (!C || est.hecho) return;
    const delaPalabra = todas.filter((e) => e.i === C.i);
    let acierto, html;
    if (est.modo === "analizar") {
      const r = cfg.respuesta(est.sel, C);
      if (r.falta) { mensaje(r.falta, "mal"); verSalida(); return; }
      const validas = delaPalabra.filter((e) => textos(e).includes(est.mostrada));
      const hit = validas.find((e) => cfg.clave(e) === r.clave);
      acierto = !!hit;
      html = cfg.corregir({ C, validas, hit, sel: est.sel, mostrada: est.mostrada, partes: partesDe(C, est.mostrada), eleccion: r });
    } else {
      est.escrito = $("respuesta").value;
      if (!normalizar(est.escrito)) { mensaje("Escribe la forma antes de comprobar.", "mal"); verSalida(); return; }
      const mismas = delaPalabra.filter((e) => cfg.clave(e) === cfg.clave(C));
      const buenas = [...new Set(mismas.flatMap(textos))];
      acierto = buenas.some((w) => normalizar(w) === normalizar(est.escrito));
      const otra = !acierto && delaPalabra.filter((e) => textos(e).some((w) => normalizar(w) === normalizar(est.escrito)));
      html = (acierto ? `<p class="t-bien"><b>Correcto.</b></p>` : `<p class="t-mal"><b>No es así.</b> Escribiste «${esc(est.escrito.trim())}».</p>${
        otra && otra.length ? `<p>Esa forma existe, pero es: ${otra.map(cfg.etiqueta).join("; ")}.</p>` : ""}`)
        + `<p>${buenas.length > 1 ? "Valen" : "Es"}: <b>${buenas.map(esc).join(", ")}</b></p><p class="piezas">${piezas(C.parts)}</p>`;
    }
    est.hecho = true; est.acierto = acierto;
    est.sesion.n++; if (acierto) est.sesion.ok++;
    PROGRESO.anotar(cfg.id, { acierto, conPista: est.pista > 0, clave: claveDe(C), cats: cfg.categorias(C) });
    pintar();
    mensaje(html + cfg.pasos(C, est.modo === "analizar" ? partesDe(C, est.mostrada) : C.parts), acierto ? "bien" : "mal");
    verSalida();
  }
  function guardarAjustes() { PROGRESO.ajustes(cfg.id, { modo: est.modo, filtros: est.filtros }); }

  raiz.addEventListener("click", (ev) => {
    const b = ev.target.closest("button");
    if (!b) return;
    if (b.dataset.seccion) {
      if (est.seccion === b.dataset.seccion) return;
      est.seccion = b.dataset.seccion; est.recientes = []; est.escrito = "";
      if (est.seccion === "progreso") pintar(); else siguiente();
      window.scrollTo(0, 0); return;
    }
    if (b.dataset.modo) { if (est.modo !== b.dataset.modo) { est.modo = b.dataset.modo; est.escrito = ""; guardarAjustes(); siguiente(); } return; }
    if (b.dataset.filtro) {
      const f = b.dataset.filtro, v = b.dataset.v, a = est.filtros[f];
      est.filtros[f] = a.includes(v) ? a.filter((x) => x !== v) : [...a, v];
      guardarAjustes(); est.recientes = []; siguiente(); return;
    }
    if (b.id === "b-borrar") {
      if (b.dataset.seguro) { PROGRESO.borrar(cfg.id); pintar(); }
      else { b.dataset.seguro = "1"; b.textContent = "Pulsa otra vez para borrarlo todo"; }
      return;
    }
    if (b.dataset.k && !est.hecho) { est.sel = cfg.elegir(est.sel, b.dataset.k, b.dataset.v); pintar(); if (est.pista || $("salida").innerHTML.includes("Completa")) { /* deja la pista visible */ } }
  });
  raiz.addEventListener("change", (ev) => {
    if (ev.target.dataset.filtro) { est.filtros[ev.target.dataset.filtro] = ev.target.value; guardarAjustes(); est.recientes = []; siguiente(); }
  });
  raiz.addEventListener("submit", (ev) => { ev.preventDefault(); if (est.hecho) { est.escrito = ""; siguiente(); } else comprobar(); });
  $("b-pista").addEventListener("click", pista);
  $("b-saltar").addEventListener("click", () => { est.escrito = ""; siguiente(); });
  $("b-principal").addEventListener("click", () => { if (est.hecho) { est.escrito = ""; siguiente(); } else comprobar(); });
  // En el ordenador: Intro comprueba o pasa a la siguiente
  document.addEventListener("keydown", (ev) => {
    if (ev.key !== "Enter" || est.seccion === "progreso" || ev.target.closest?.("input, select, summary, button")) return;
    ev.preventDefault(); $("b-principal").click();
  });
  siguiente();
}
