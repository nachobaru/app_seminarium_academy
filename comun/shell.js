"use strict";
/* Marco de escritorio (pantallas de 1000 px o más; en el móvil no se carga):
   - barra lateral con todas las asignaturas y, en la actual, sus guías y ejercicios (se genera con asignaturas.js);
   - buscador de toda la Academia (Ctrl+K);
   - panel derecho en los ejercicios (tu progreso ahí y las teclas), si la pantalla es muy ancha;
   - recuerda la última página de estudio («academia.ultimo») para «Sigue donde lo dejaste» del Inicio.
   marca.js lo carga cuando la ventana es ancha (y pone html.pc). */
(function () {
  const BASE = new URL("../", document.currentScript ? document.currentScript.src : location.href).href;
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const norm = (s) => String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  const quitar = (p) => p.replace(/index\.html$/, "");
  const AQUI = quitar(location.pathname);
  const INICIO = new URL(MARCA.iset ? "iset/" : "./", BASE).pathname;
  const esInicio = AQUI === INICIO;

  /* ---- Todas las páginas de la Academia, en una lista plana ---- */
  function indice() {
    const out = [];
    for (const a of ASIGNATURAS) {
      const cursos = a.cursos || [a];
      for (const c of cursos) {
        const carpeta = a.url + (c !== a && c.url.endsWith("/") ? c.url : "");
        const raizAsig = c === a ? a.url : c.url.endsWith("/") ? a.url + c.url : a.url + c.url;
        const nomCurso = c === a ? a.nombre : `${a.nombre} · ${c.nombre}`;
        out.push({ asig: a, curso: c, t: nomCurso, g: "Asignatura", d: c.desc, u: raizAsig, ini: c.inicial });
        for (const [clave, rotulo] of [["guias", "Teoría"], ["tablas", "Teoría"], ["practica", "Práctica"]]) {
          for (const it of c[clave] || []) out.push({ asig: a, curso: c, t: it.nombre, g: `${nomCurso} › ${rotulo}`, rot: rotulo, d: it.desc, u: carpeta + it.url, id: it.id, ini: it.inicial });
        }
      }
    }
    return out;
  }
  const clave = (u) => quitar(new URL(u, BASE).pathname);

  /* ---- Barra lateral ---- */
  function construirLateral(todo) {
    const aside = document.createElement("aside");
    aside.className = "shell-lado";
    aside.setAttribute("aria-label", "Asignaturas");
    const logoSrc = MARCA.iset ? BASE + "iset/icono-192.png" : BASE + "icono-192.png";
    const actual = todo.find((x) => clave(x.u) === AQUI);
    const carpetaActual = ASIGNATURAS.find((a) => AQUI.startsWith(clave(a.url)));
    let h = `<a class="sl-logo" href="${INICIO}"><img src="${logoSrc}" alt="" width="38" height="38"><span><b>${MARCA.iset ? "ISET Academy" : "Academia"}</b><small>${MARCA.iset ? "Teoría y ejercicios de clase" : "Seminario Metropolitano de Oviedo"}</small></span></a>
      <button type="button" class="sl-buscar" id="sl-buscar"><span aria-hidden="true">⌕</span> Buscar <kbd>Ctrl K</kbd></button>
      <nav class="sl-nav" aria-label="Asignaturas"><a href="${INICIO}"${esInicio ? ' aria-current="page"' : ""}><i>⌂</i>Inicio</a>`;
    for (const a of ASIGNATURAS) {
      const en = a === carpetaActual;
      if (!en && OCULTAS.esta(a.id)) continue;   // oculta por esta persona (si está dentro de ella, sigue saliendo)
      h += `<a href="${new URL(a.url, BASE).pathname}"${en ? ' class="sl-on"' : ""}><i>${esc(a.inicial)}</i>${esc(a.nombre.replace(/^Historia de la /, "").replace(/^El /, ""))}</a>`;
      if (!en) continue;
      h += `<div class="sl-sub">`;
      for (const c of a.cursos || [a]) {
        const items = todo.filter((x) => x.asig === a && x.curso === c && x.rot);
        if (a.cursos) h += `<div class="sl-curso">${esc(c.nombre)}</div>`;
        for (const rot of ["Teoría", "Práctica"]) {
          const l = items.filter((x) => x.rot === rot);
          if (!l.length) continue;
          h += `<div class="sl-grupo">${rot}</div>` + l.map((x) => `<a href="${new URL(x.u, BASE).pathname}"${clave(x.u) === AQUI ? ' aria-current="page"' : ""}>${esc(x.t)}</a>`).join("");
        }
      }
      h += `</div>`;
    }
    h += `</nav><div class="sl-pie">${MARCA.iset ? "" : `<a href="${new URL("../app_seminarium/#apps", BASE).href}">← Volver a Seminarium</a><br>`}<small>Tu progreso se guarda en este ordenador</small></div>`;
    aside.innerHTML = h;
    document.body.appendChild(aside);
    // Ocultar/mostrar la barra para dar más sitio al contenido (se recuerda; tecla «[»)
    const raiz = document.documentElement;
    const poner = (oculto) => {
      raiz.classList.toggle("sin-lado", oculto);
      try { localStorage.setItem("academia.lado", oculto ? "oculto" : "visible"); } catch (e) { /* nada */ }
    };
    let guardado = null;
    try { guardado = localStorage.getItem("academia.lado"); } catch (e) { /* nada */ }
    raiz.classList.toggle("sin-lado", guardado === "oculto");
    const ocultar = document.createElement("button");
    ocultar.type = "button"; ocultar.className = "sl-ocultar"; ocultar.title = "Ocultar la barra lateral ( [ )";
    ocultar.setAttribute("aria-label", "Ocultar la barra lateral"); ocultar.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3"/><path d="M9 4v16"/><path d="M16 9l-3 3 3 3"/></svg>';
    aside.insertBefore(ocultar, aside.firstChild);
    const mostrar = document.createElement("button");
    mostrar.type = "button"; mostrar.className = "sl-mostrar"; mostrar.title = "Mostrar la barra lateral ( [ )";
    mostrar.setAttribute("aria-label", "Mostrar la barra lateral"); mostrar.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3"/><path d="M9 4v16"/><path d="M13 9l3 3-3 3"/></svg><span>Menú</span>';
    document.body.appendChild(mostrar);
    ocultar.addEventListener("click", () => { poner(true); mostrar.focus(); });
    mostrar.addEventListener("click", () => { poner(false); ocultar.focus(); });
    document.addEventListener("keydown", (e) => {
      if (e.key !== "[" || e.ctrlKey || e.metaKey || e.altKey || e.target.closest("input, textarea, select, [contenteditable]")) return;
      poner(!raiz.classList.contains("sin-lado"));
    });
    // Que la página actual se vea en la barra
    const on = aside.querySelector('.sl-sub [aria-current="page"]');
    if (on) aside.scrollTop = Math.max(0, on.offsetTop - aside.clientHeight / 2);
    document.getElementById("sl-buscar").addEventListener("click", abrirBuscador);
    return actual;
  }

  /* ---- Buscador (Ctrl+K) ---- */
  let todoGlobal = [], dlg = null;
  function abrirBuscador() {
    if (!dlg) {
      dlg = document.createElement("dialog");
      dlg.className = "buscador";
      dlg.innerHTML = `<input type="search" id="bu-q" placeholder="Buscar guías, ejercicios y asignaturas…" autocomplete="off" aria-label="Buscar en la Academia"><ul id="bu-r" role="listbox"></ul><p class="bu-pie"><kbd>↑</kbd><kbd>↓</kbd> moverse · <kbd>Intro</kbd> abrir · <kbd>Esc</kbd> cerrar</p>`;
      document.body.appendChild(dlg);
      const q = dlg.querySelector("#bu-q"), ul = dlg.querySelector("#bu-r");
      let sel = 0, vis = [];
      const pintar = () => {
        const ps = norm(q.value).split(/\s+/).filter(Boolean);
        vis = todoGlobal.map((x) => {
          const t = norm(x.t), g = norm(x.g), d = norm(x.d || "");
          let p = 0;
          for (const w of ps) { if (t.includes(w)) p += t.startsWith(w) ? 4 : 3; else if (g.includes(w)) p += 2; else if (d.includes(w)) p += 1; else return null; }
          return { x, p: p + (x.g === "Asignatura" ? 0.5 : 0) };
        }).filter(Boolean).sort((a, b) => b.p - a.p).slice(0, 12).map((v) => v.x);
        if (!ps.length) vis = todoGlobal.filter((x) => x.g === "Asignatura").slice(0, 12);
        sel = 0;
        ul.innerHTML = vis.length ? vis.map((x, i) => `<li role="option" data-i="${i}"${i === sel ? ' aria-selected="true"' : ""}><b>${esc(x.t)}</b><small>${esc(x.g)}</small></li>`).join("") : `<li class="bu-vacio">Nada encontrado</li>`;
      };
      const marcar = () => { for (const li of ul.querySelectorAll("li[data-i]")) li.setAttribute("aria-selected", String(+li.dataset.i === sel)); ul.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: "nearest" }); };
      const ir = (i) => { const x = vis[i]; if (x) location.href = new URL(x.u, BASE).href; };
      q.addEventListener("input", pintar);
      q.addEventListener("keydown", (e) => {
        if (e.key === "ArrowDown") { e.preventDefault(); sel = Math.min(sel + 1, vis.length - 1); marcar(); }
        else if (e.key === "ArrowUp") { e.preventDefault(); sel = Math.max(sel - 1, 0); marcar(); }
        else if (e.key === "Enter") { e.preventDefault(); ir(sel); }
      });
      ul.addEventListener("click", (e) => { const li = e.target.closest("li[data-i]"); if (li) ir(+li.dataset.i); });
      dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
      dlg.pintar = pintar;
    }
    dlg.querySelector("#bu-q").value = "";
    dlg.pintar();
    if (!dlg.open) dlg.showModal();
    dlg.querySelector("#bu-q").focus();
  }
  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k" && todoGlobal.length && document.documentElement.classList.contains("pc")) { e.preventDefault(); abrirBuscador(); }
  });

  /* ---- Panel derecho en los ejercicios ---- */
  function construirPanel(actual, todo) {
    if (!actual || !actual.id || typeof PROGRESO === "undefined" || !document.querySelector(".acciones")) return;
    const aside = document.createElement("aside");
    aside.className = "shell-der";
    aside.setAttribute("aria-label", "Tu progreso en este ejercicio");
    document.body.appendChild(aside);
    document.documentElement.classList.add("con-panel");
    // Consulta rápida: la teoría de la misma asignatura, en el cajón lateral (construirCajon) para no perder el ejercicio
    const guias = todo.filter((x) => x.asig === actual.asig && x.curso === actual.curso && x.rot === "Teoría");
    const consulta = guias.length ? `<h5>Consulta rápida</h5><ul class="sd-lista">${guias.slice(0, 14).map((x) => `<li><a href="${new URL(x.u, BASE).pathname}" data-guia="${esc(x.u)}">${esc(x.t)}</a></li>`).join("")}</ul><p class="sd-suave">Se abre aquí al lado (<kbd>T</kbd>). Con Ctrl+clic, en otra pestaña.</p>` : "";
    const pintar = () => {
      const p = PROGRESO.de(actual.id), pc = p.n ? Math.round((100 * p.ok) / p.n) : 0, nf = Object.keys(p.fallos).length;
      aside.innerHTML = `<h5>${esc(actual.t)}</h5>
        <h5>Tu progreso aquí</h5>
        ${p.n ? `<div class="sd-fila"><span>${p.ok} acertadas de ${p.n}</span><b>${pc} %</b></div><div class="sd-barra"><i style="width:${pc}%"></i></div>
        <div class="sd-fila"><span>Racha</span><b>${p.racha}</b></div><div class="sd-fila"><span>Mejor racha</span><b>${p.mejor}</b></div>
        <div class="sd-fila"><span>Por repasar</span><b>${nf}</b></div>` : `<p class="sd-suave">Aún no has practicado aquí.</p>`}
        <h5>Teclas</h5>
        <div class="sd-fila"><span>Comprobar / siguiente</span><kbd>Intro</kbd></div>
        <div class="sd-fila"><span>Elegir opción</span><kbd>1</kbd><kbd>4</kbd></div>
        <div class="sd-fila"><span>Desde la traducción</span><kbd>Ctrl</kbd><kbd>Intro</kbd></div>
        <div class="sd-fila"><span>Consultar teoría</span><kbd>T</kbd></div>
        <div class="sd-fila"><span>Buscar</span><kbd>Ctrl</kbd><kbd>K</kbd></div>
        ${consulta}`;
    };
    pintar();
    const orig = PROGRESO.anotar;
    PROGRESO.anotar = function () { const r = orig.apply(this, arguments); pintar(); return r; };
    const origB = PROGRESO.borrar;
    PROGRESO.borrar = function () { const r = origB.apply(this, arguments); pintar(); return r; };
  }

  /* ---- Cajón de consulta: la guía de teoría al lado del ejercicio, sin salir de él ---- */
  function construirCajon(actual, todo) {
    if (!actual || actual.rot !== "Práctica" || !document.querySelector(".acciones")) return;
    const guias = todo.filter((x) => x.asig === actual.asig && x.curso === actual.curso && x.rot === "Teoría");
    if (!guias.length) return;
    const cajon = document.createElement("aside");
    cajon.className = "shell-cajon";
    cajon.hidden = true;
    cajon.setAttribute("aria-label", "Consulta de teoría");
    cajon.innerHTML = `<header><select id="cj-sel" aria-label="Guía">${guias.map((x) => `<option value="${esc(x.u)}">${esc(x.t)}</option>`).join("")}</select>
      <a id="cj-ext" target="_blank" rel="noopener">Abrir en pestaña</a><button type="button" id="cj-x" aria-label="Cerrar la consulta">✕</button></header><iframe title="Guía de teoría"></iframe>`;
    const boton = document.createElement("button");
    boton.type = "button";
    boton.className = "btn-consulta";
    boton.innerHTML = 'Consultar teoría <kbd>T</kbd>';
    document.body.append(cajon, boton);
    const sel = cajon.querySelector("#cj-sel"), marco = cajon.querySelector("iframe"), ext = cajon.querySelector("#cj-ext");
    const clave = "academia.cajon." + actual.asig.id;
    const poner = (u) => {
      const url = new URL(u, BASE).href;
      sel.value = u; ext.href = url;
      if (marco.dataset.u !== u) { marco.src = url; marco.dataset.u = u; }
      try { sessionStorage.setItem(clave, u); } catch (e) { /* nada */ }
    };
    const abrir = (u) => {
      let ini = u;
      try { ini = ini || sessionStorage.getItem(clave); } catch (e) { /* nada */ }
      poner(guias.some((x) => x.u === ini) ? ini : guias[0].u);
      cajon.hidden = false;
      document.documentElement.classList.add("con-cajon");
      boton.hidden = true;
    };
    const cerrar = () => { cajon.hidden = true; document.documentElement.classList.remove("con-cajon"); boton.hidden = false; boton.focus(); };
    boton.addEventListener("click", () => abrir());
    cajon.querySelector("#cj-x").addEventListener("click", cerrar);
    sel.addEventListener("change", () => poner(sel.value));
    document.addEventListener("click", (e) => {
      const a = e.target.closest && e.target.closest("a[data-guia]");
      if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;
      e.preventDefault(); abrir(a.dataset.guia);
    });
    document.addEventListener("keydown", (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.target.closest("input, textarea, select, [contenteditable]")) return;
      if (e.key === "Escape" && !cajon.hidden) { cerrar(); return; }
      if (e.key.toLowerCase() === "t") { e.preventDefault(); if (cajon.hidden) abrir(); else cerrar(); }
    });
  }

  /* ---- Recordar la última página de estudio ---- */
  function recordar(todo) {
    const x = todo.find((y) => clave(y.u) === AQUI && y.rot);
    if (!x) return;
    try { localStorage.setItem("academia.ultimo", JSON.stringify({ u: AQUI.replace(new URL("./", BASE).pathname, ""), t: x.t, g: x.g, id: x.id || "", ts: Date.now() })); } catch (e) { /* nada */ }
  }

  function arrancar() {
    const todo = indice();
    todoGlobal = todo.filter((x) => !OCULTAS.esta(x.asig.id));
    document.body.classList.add("con-shell");
    if (esInicio) document.body.classList.add("es-inicio");
    const actual = construirLateral(todo);
    construirPanel(actual, todo);
    construirCajon(actual, todo);
    recordar(todo);
  }
  function cuando() {
    if (typeof ASIGNATURAS !== "undefined") return arrancar();
    const s = document.createElement("script");
    s.src = BASE + "asignaturas.js?v=29";
    s.onload = arrancar;
    document.head.appendChild(s);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", cuando); else cuando();
})();
