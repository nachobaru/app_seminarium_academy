"use strict";
/* Test de Técnica de canto: preguntas de cuatro opciones (preguntas.js), con dos modos
   (corrige al momento o simulacro que corrige al final), repaso de las falladas y progreso guardado
   (comun/progreso.js, ejercicio «musica-test»). Pensado para el móvil: la barra de abajo siempre está a mano. */
(function () {
  const ID = "canto-test";
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const azar = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const $ = (id) => document.getElementById(id);

  const TODAS = [];
  for (const t of CANTO_TEMAS) t.preguntas.forEach((p, i) => TODAS.push({ ...p, id: t.id + "-" + i, tema: t.id, tn: t.nombre }));
  const CANTIDADES = [10, 20, 40, 0];

  const guardado = PROGRESO.ajustes(ID);
  const est = {
    seccion: "practicar",                                    // practicar · repaso · progreso
    temas: (guardado.temas || []).filter((id) => CANTO_TEMAS.some((t) => t.id === id)),
    cant: CANTIDADES.includes(guardado.cant) ? guardado.cant : 20,
    modo: guardado.modo === "sim" ? "sim" : "prac",
    S: null,                                                  // test en curso
  };
  if (!est.temas.length) est.temas = CANTO_TEMAS.map((t) => t.id);
  const guardarAjustes = () => PROGRESO.ajustes(ID, { temas: est.temas, cant: est.cant, modo: est.modo });
  const fallos = () => PROGRESO.de(ID).fallos;
  const nFallos = () => TODAS.filter((q) => fallos()[q.id]).length;

  const raiz = $("practica");
  raiz.innerHTML = `
    <nav class="secciones" aria-label="Secciones del test">
      <button type="button" data-seccion="practicar">Practicar</button><button type="button" data-seccion="repaso">Repasar fallos <span id="n-fallos"></span></button><button type="button" data-seccion="progreso">Mi progreso</button>
    </nav>
    <div id="zona-config"></div>
    <div id="zona-test" aria-live="polite"></div>
    <section class="panel" id="progreso" hidden><h3>Mi progreso</h3><div id="progreso-in"></div></section>`;
  const barra = document.createElement("div");
  barra.className = "acciones"; barra.hidden = true;
  barra.innerHTML = `<div class="in"><button type="button" id="b-ant">Anterior</button><button type="button" class="principal" id="b-sig">Siguiente</button></div>`;
  document.body.appendChild(barra);

  /* ---------- configuración ---------- */
  function pintarConfig() {
    const caja = $("zona-config");
    if (est.S) { caja.innerHTML = ""; return; }
    if (est.seccion === "repaso") {
      const n = nFallos();
      caja.innerHTML = n
        ? `<div class="panel"><p style="margin-top:0">Tienes <b>${n}</b> pregunta${n > 1 ? "s" : ""} fallada${n > 1 ? "s" : ""}. Cada una desaparece de aquí cuando la aciertas.</p>
           ${selectorModo()}<button type="button" class="boton-grande" data-empezar="fallos">Repasar mis falladas (${n})</button></div>`
        : `<div class="panel"><p style="margin:0">No tienes fallos por repasar. ¡Bien! Lo que falles en «Practicar» aparecerá aquí.</p></div>`;
      return;
    }
    const pool = TODAS.filter((q) => est.temas.includes(q.tema));
    const n = est.cant ? Math.min(est.cant, pool.length) : pool.length;
    caja.innerHTML = `<div class="panel fa-config">
      <div class="lab" style="margin-top:0">Temas</div>
      <div class="fila">${CANTO_TEMAS.map((t) => `<button type="button" class="ch" data-tema="${t.id}" aria-pressed="${est.temas.includes(t.id)}">${esc(t.nombre)} <small>${t.preguntas.length}</small></button>`).join("")}</div>
      <div class="lab">Preguntas</div>
      <div class="fila">${CANTIDADES.map((c) => `<button type="button" class="ch" data-cant="${c}" aria-pressed="${est.cant === c}">${c || "Todas"}</button>`).join("")}</div>
      <div class="lab">Modo</div>
      ${selectorModo()}
      <button type="button" class="boton-grande" data-empezar="temas">Empezar test · ${n} pregunta${n === 1 ? "" : "s"}</button>
    </div>`;
  }
  function selectorModo() {
    return `<div class="pestanas" role="group" aria-label="Modo del test">
      <button type="button" data-modo="prac" aria-pressed="${est.modo === "prac"}">Corrige al momento</button><button type="button" data-modo="sim" aria-pressed="${est.modo === "sim"}">Simulacro</button></div>
      <p class="suave" style="margin:-4px 0 10px">${est.modo === "prac" ? "Ves si has acertado y por qué, pregunta a pregunta." : "Como en el examen: respondes todo y se corrige al final."}</p>`;
  }

  /* ---------- test en curso ---------- */
  function empezar(pool) {
    pool = azar(pool);
    if (est.cant && est.seccion !== "repaso") pool = pool.slice(0, est.cant);
    if (!pool.length) return;
    est.S = { qs: pool.map((q) => ({ ...q, opts: azar([q.ok, ...q.mal]) })), i: 0, resp: {}, anotadas: new Set(), fin: false };
    pintar();
    window.scrollTo({ top: 0 });
  }
  function anotar(k) {
    const S = est.S, q = S.qs[k];
    if (S.anotadas.has(k) || S.resp[k] === undefined) return;
    S.anotadas.add(k);
    PROGRESO.anotar(ID, { acierto: S.resp[k] === q.ok, conPista: false, clave: q.id, cats: [["Tema", q.tn]] });
  }
  function pintarPregunta() {
    const S = est.S, q = S.qs[S.i], r = S.resp[S.i], n = S.qs.length;
    const corrige = est.modo === "prac" && r !== undefined;
    const sin = n - Object.keys(S.resp).length;
    $("zona-test").innerHTML = `<section class="ficha fa-ficha${corrige ? (r === q.ok ? " bien" : " mal") : ""}">
      <div class="fa-meta"><span>Pregunta <b>${S.i + 1}</b> de ${n}</span><span>${esc(q.tn)}</span></div>
      <div class="fa-barra" role="progressbar" aria-valuemin="1" aria-valuemax="${n}" aria-valuenow="${S.i + 1}"><i style="width:${((S.i + 1) / n) * 100}%"></i></div>
      <p class="fa-q">${esc(q.q)}</p>${q.p ? MUS.pauta(q.p) : ""}
      <div class="fa-opciones" role="group" aria-label="Opciones">${q.opts.map((o, k) => {
        let c = "";
        if (corrige) c = o === q.ok ? " ok" : o === r ? " ko" : "";
        else if (o === r) c = " sel";
        return `<button type="button" class="fa-opc${c}" data-k="${k}" ${corrige ? "disabled" : ""} aria-pressed="${!corrige && o === r}"><b>${"ABCD"[k]}</b><span>${esc(o)}</span></button>`;
      }).join("")}</div>
      ${corrige ? `<div class="caja ${r === q.ok ? "bien" : "mal"}" id="salida"><p><b class="${r === q.ok ? "t-bien" : "t-mal"}">${r === q.ok ? "Correcto." : "Incorrecto."}</b> ${esc(q.e)}</p></div>` : ""}
      <p class="suave fa-pie">${est.modo === "sim" ? (sin ? `${sin} sin responder · ` : "Todo respondido · ") : ""}Teclas A–D o 1–4 · Intro para seguir · <button type="button" class="boton-texto" id="b-salir">Salir del test</button></p>
    </section>`;
    $("b-ant").disabled = S.i === 0;
    const bs = $("b-sig");
    bs.textContent = S.i === n - 1 ? "Ver resultado" : "Siguiente";
    bs.classList.toggle("siguiente", corrige);
    if (corrige) requestAnimationFrame(() => { const s = $("salida"); if (s) s.scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); });
  }
  function responder(k) {
    const S = est.S, q = S.qs[S.i];
    if (S.fin || k >= q.opts.length) return;
    if (est.modo === "prac" && S.resp[S.i] !== undefined) return;
    S.resp[S.i] = q.opts[k];
    if (est.modo === "prac") anotar(S.i);
    pintarPregunta();
  }
  function avanzar() {
    const S = est.S;
    if (S.i < S.qs.length - 1) { S.i++; pintarPregunta(); window.scrollTo({ top: 0 }); } else terminar();
  }
  function terminar() {
    const S = est.S;
    S.fin = true;
    if (est.modo === "sim") S.qs.forEach((_, k) => anotar(k));
    const bien = S.qs.filter((q, k) => S.resp[k] === q.ok).length, n = S.qs.length;
    const mal = S.qs.map((q, k) => [q, k]).filter(([q, k]) => S.resp[k] !== q.ok), buenas = S.qs.map((q, k) => [q, k]).filter(([q, k]) => S.resp[k] === q.ok);
    const nota = ((bien / n) * 10).toFixed(1).replace(".", ",");
    const item = ([q, k]) => {
      const r = S.resp[k], ok = r === q.ok;
      return `<div class="caja ${ok ? "bien" : "mal"}"><p class="suave" style="margin:0">${k + 1}. ${esc(q.tn)}</p><p style="margin:2px 0"><b>${esc(q.q)}</b></p>${q.p ? MUS.pauta(Object.assign({ s: 7 }, q.p)) : ""}
        ${ok ? `<p style="margin:2px 0"><span class="t-bien">Bien:</span> ${esc(q.ok)}</p>`
          : `<p style="margin:2px 0"><span class="t-mal">Tu respuesta:</span> ${r === undefined ? "(sin responder)" : esc(r)}</p><p style="margin:2px 0"><span class="t-bien">Correcta:</span> ${esc(q.ok)}</p>`}
        <p class="suave" style="margin:2px 0 4px">${esc(q.e)}</p></div>`;
    };
    barra.hidden = true;
    $("zona-test").innerHTML = `<section class="ficha ${bien === n ? "bien" : bien / n < .5 ? "mal" : ""}">
      <div class="nota-grande">${bien}<small>/ ${n}</small></div>
      <p style="text-align:center;margin:0 0 12px">Nota sobre 10: <b>${nota}</b>. ${mal.length ? "Las falladas se guardan para repasarlas." : "¡Ni un fallo!"}</p>
      <div class="fa-final">
        <button type="button" class="boton-grande" data-final="repetir">Repetir estas preguntas</button>
        ${mal.length ? `<button type="button" class="boton-grande sec" data-final="falladas">Repetir solo las ${mal.length} falladas</button>` : ""}
        <button type="button" class="boton-texto" data-final="volver">Cambiar opciones</button>
      </div></section>
      ${mal.length ? `<h3 class="titulo-seccion" style="font-size:1.2rem">Para repasar (${mal.length})</h3>${mal.map(item).join("")}` : ""}
      ${buenas.length ? `<details class="panel resultado"><summary>Acertadas (${buenas.length})</summary>${buenas.map(item).join("")}</details>` : ""}`;
    pintarSecciones();
    window.scrollTo({ top: 0 });
  }
  function salir() { est.S = null; pintar(); }

  /* ---------- progreso ---------- */
  function pintarProgreso() {
    const p = PROGRESO.de(ID), nf = nFallos();
    let h = p.n ? `<p>Has respondido <b>${p.n}</b> y acertado <b>${p.ok}</b>. Mejor racha sin fallos: <b>${p.mejor}</b>.</p>`
      : `<p class="suave">Aún no has hecho ningún test. Lo que hagas se guarda ${MARCA.aqui}. Hay ${TODAS.length} preguntas en total.</p>`;
    const filas = CANTO_TEMAS.map((t) => [t.nombre, ...(p.cats["Tema|" + t.nombre] || [0, 0])]).filter((f) => f[2]);
    if (filas.length) h += `<div class="lab">Por tema</div><div class="barras">` + filas.map(([v, ok, n]) => {
      const pc = Math.round((100 * ok) / n), cl = n >= 3 ? (pc >= 80 ? "alta" : pc < 50 ? "baja" : "") : "";
      return `<div class="barra-fila"><span>${esc(v)}</span><span class="med"><i class="${cl}" style="width:${pc}%"></i></span><span>${ok}/${n}</span></div>`;
    }).join("") + `</div>`;
    if (p.n) h += `<p class="suave">Cuenta solo lo acertado. ${nf ? `Tienes <b>${nf}</b> pregunta${nf > 1 ? "s" : ""} para repasar.` : ""}</p>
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
    $("zona-config").hidden = $("zona-test").hidden = prog;
    if (prog) { barra.hidden = true; pintarProgreso(); return; }
    pintarConfig();
    if (est.S && !est.S.fin) { barra.hidden = false; pintarPregunta(); }
    else if (!est.S) { barra.hidden = true; $("zona-test").innerHTML = ""; }
  }

  /* ---------- eventos ---------- */
  raiz.addEventListener("click", (ev) => {
    const b = ev.target.closest("button");
    if (!b) return;
    const d = b.dataset;
    if (d.seccion) { if (est.seccion !== d.seccion) { est.seccion = d.seccion; if (est.S && !est.S.fin) est.S = null; if (est.S && est.S.fin) est.S = null; pintar(); } return; }
    if (d.tema) { est.temas = est.temas.includes(d.tema) ? est.temas.filter((x) => x !== d.tema) : [...est.temas, d.tema]; if (!est.temas.length) est.temas = [d.tema]; guardarAjustes(); pintarConfig(); return; }
    if (d.cant !== undefined) { est.cant = +d.cant; guardarAjustes(); pintarConfig(); return; }
    if (d.modo) { est.modo = d.modo; guardarAjustes(); pintarConfig(); return; }
    if (d.empezar) { empezar(d.empezar === "fallos" ? TODAS.filter((q) => fallos()[q.id]) : TODAS.filter((q) => est.temas.includes(q.tema))); return; }
    if (d.k !== undefined) { responder(+d.k); return; }
    if (b.id === "b-salir") { salir(); return; }
    if (d.final === "repetir") { est.S = { ...est.S, qs: est.S.qs.map((q) => ({ ...q, opts: azar(q.opts) })), i: 0, resp: {}, anotadas: new Set(), fin: false }; pintar(); window.scrollTo({ top: 0 }); return; }
    if (d.final === "falladas") {
      const S = est.S, malas = S.qs.filter((q, k) => S.resp[k] !== q.ok);
      est.S = { qs: azar(malas).map((q) => ({ ...q, opts: azar(q.opts) })), i: 0, resp: {}, anotadas: new Set(), fin: false }; pintar(); window.scrollTo({ top: 0 }); return;
    }
    if (d.final === "volver") { salir(); window.scrollTo({ top: 0 }); return; }
    if (b.id === "b-borrar") {
      if (d.seguro) { PROGRESO.borrar(ID); pintar(); }
      else { d.seguro = "1"; b.textContent = "Pulsa otra vez para borrarlo todo"; }
    }
  });
  barra.addEventListener("click", (ev) => {
    const b = ev.target.closest("button");
    if (!b || !est.S || est.S.fin) return;
    if (b.id === "b-ant" && est.S.i > 0) { est.S.i--; pintarPregunta(); window.scrollTo({ top: 0 }); }
    else if (b.id === "b-sig") avanzar();
  });
  document.addEventListener("keydown", (ev) => {
    if (!est.S || est.S.fin || est.seccion === "progreso" || ev.ctrlKey || ev.metaKey || ev.altKey) return;
    const k = { a: 0, b: 1, c: 2, d: 3, 1: 0, 2: 1, 3: 2, 4: 3 }[ev.key.toLowerCase()];
    if (k !== undefined) responder(k);
    else if (ev.key === "Enter" && !ev.target.closest("button")) { ev.preventDefault(); avanzar(); }
    else if (ev.key === "ArrowRight") avanzar();
    else if (ev.key === "ArrowLeft" && est.S.i > 0) { est.S.i--; pintarPregunta(); }
  });

  pintar();
})();
