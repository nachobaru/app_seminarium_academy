"use strict";
/* Ejercicio: deducción natural. Se ven las premisas, la conclusión y los pasos previstos; el alumno escribe los
   pasos uno a uno, cada uno con su regla y las líneas que usa: «q   SD(1,4)».
   - Corregir al final (por defecto) o cada paso. Cada línea se corrige por las líneas que cita, aunque alguna
     anterior esté mal, como haría el profesor; se acepta cualquier deducción válida.
   - Pista graduada: qué regla, con qué líneas, el paso entero. Se calcula desde lo que lleva escrito el alumno.
   - Mismas secciones que los demás ejercicios (Practicar · Repasar fallos · Mi progreso) y el mismo progreso:
     clave = id del ejercicio, aciertos por regla («Regla|MP»).
   Usa formulas.js (FORMULAS), reglas.js (REGLAS) y ejercicios.js (EJERCICIOS y EJERCICIOS_EXAMEN).
   Dos bancos, cada uno con su progreso: el de práctica (deduccion.html) y los Ejercicios Examen de las hojas de clase
   (examen.html, <div id="practica" data-grupo="examen">). */
(function () {
  const EXAMEN = document.getElementById("practica").dataset.grupo === "examen";
  const ID = EXAMEN ? "logica-examen" : "logica-deduccion";
  const BANCO = EXAMEN ? EJERCICIOS_EXAMEN : EJERCICIOS;
  const F = FORMULAS, R = REGLAS;
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const SIMBOLOS = [["¬", "¬"], ["∧", " ∧ "], ["∨", " ∨ "], ["→", " → "], ["↔", " ↔ "], ["(", "("], [")", ")"]];
  const USABLES = R.CATALOGO.filter((Q) => !Q.supuesto);
  const pinta = (t) => { const r = F.probar(t); return r.f ? F.pintar(r.f) : t; };
  const sigla = (id) => R.POR_ID[id]?.sigla || id;
  const lista = (ns) => (ns.length < 2 ? String(ns[0]) : ns.slice(0, -1).join(", ") + " y " + ns[ns.length - 1]);

  const raiz = document.getElementById("practica");
  const g = PROGRESO.ajustes(ID);
  const est = {
    seccion: "practicar",
    modo: g.modo === "paso" ? "paso" : "final",
    activas: Array.isArray(g.activas) ? g.activas.filter((id) => R.POR_ID[id] && !R.POR_ID[id].supuesto) : [...R.DADAS],
    hechos: Array.isArray(g.hechos) ? g.hechos : [],
    teclado: !!g.teclado,
    sesion: { n: 0, ok: 0 },
    E: null, pasos: [], ed: null, pistas: 0, conPista: false, fallosPaso: false, res: null, hecho: false, anotado: false,
  };
  const repaso = () => est.seccion === "repaso";
  const guardarAjustes = () => PROGRESO.ajustes(ID, { modo: est.modo, activas: est.activas, hechos: est.hechos, teclado: est.teclado });
  const edVacio = () => ({ f: "", regla: "", citas: [], k: -1 });

  raiz.innerHTML = `
    <nav class="secciones" aria-label="Secciones del ejercicio">
      <button type="button" data-seccion="practicar">Practicar</button><button type="button" data-seccion="repaso">Repasar fallos <span id="n-fallos"></span></button><button type="button" data-seccion="progreso">Mi progreso</button>
    </nav>
    <div id="zona-ejercicio">
    <p class="suave" id="intro-repaso" hidden>Aquí vuelven los ejercicios que has fallado. Cada uno desaparece cuando lo haces bien y sin pistas.</p>
    <details class="panel" id="ajustes"><summary>Qué practicar <small id="resumen-filtros"></small></summary><div id="filtros"></div></details>
    <div class="dos-col">
    <div class="col-ded">
    <section class="ficha" id="ficha"><div id="ficha-in" aria-live="polite"></div>
      <ol class="deduccion" id="lineas" aria-label="Tu deducción"></ol>
      <p class="paso-n" id="paso-n"></p></section>
    <p class="marcador" id="marcador"></p>
    </div>
    <div class="col-ed"><div class="ed-fijo">
    <section class="panel editor" id="editor"></section>
    <div id="salida" aria-live="polite"></div>
    </div></div>
    </div>
    </div>
    <section class="panel" id="progreso" hidden><h3>Mi progreso</h3><div id="progreso-in"></div></section>`;
  // En pantallas anchas, la página se ensancha para poner el editor a la derecha de la deducción (ver estilo.css)
  raiz.closest("main")?.classList.add("main-ded");
  const barra = document.createElement("div");
  barra.className = "acciones";
  barra.innerHTML = `<div class="in"><button type="button" id="b-pista">Pista</button><button type="button" id="b-saltar">Otro</button><button type="button" class="principal" id="b-principal">Corregir</button></div>`;
  document.body.appendChild(barra);
  document.querySelector("main").classList.add("con-barra");
  const $ = (id) => document.getElementById(id);

  /* ---------- elegir ejercicio ---------- */
  const resolubles = () => BANCO.filter((E) => R.resoluble(E, est.activas));
  function bolsa() {
    if (repaso()) { const fa = PROGRESO.de(ID).fallos; return BANCO.filter((E) => fa[E.id]); }
    return resolubles();
  }
  /* El siguiente en orden (son de menos a más difícil); al empezar, el primero que no esté hecho */
  function siguiente(id) {
    const b = bolsa();
    let E = id ? b.find((x) => x.id === id) : null;
    if (!E && b.length) {
      const i = est.E ? BANCO.indexOf(est.E) : -1;
      E = (est.E ? b.find((x) => BANCO.indexOf(x) > i) || b[0] : b.find((x) => !est.hechos.includes(x.id)) || b[0]);
    }
    Object.assign(est, { E: E || null, pasos: [], ed: edVacio(), pistas: 0, conPista: false, fallosPaso: false, res: null, hecho: false, anotado: false });
    $("salida").innerHTML = "";
    pintar();
  }

  /* ---------- corregir ---------- */
  const lineasTodas = () => [...est.E.premisas.map((f) => ({ f, premisa: true })), ...est.pasos];
  const corregirTodo = () => R.corregir(est.E, est.pasos, { activas: est.activas });

  /* ---------- pintar ---------- */
  function pintarFiltros() {
    const chips = (clave, ops, sel) => `<div class="fila">${ops.map(([v, l, off]) =>
      `<button type="button" class="ch mini" data-${clave}="${esc(v)}" aria-pressed="${sel(v)}"${off ? " disabled" : ""}>${l}</button>`).join("")}</div>`;
    const grupo = (tipo) => USABLES.filter((Q) => Q.tipo === tipo).map((Q) => [Q.id, esc(Q.sigla)]);
    const ok = resolubles();
    $("filtros").innerHTML = `<div class="lab">Corrección</div>`
      + chips("modo", [["final", "Corregir al final"], ["paso", "Corregir cada paso"]], (v) => v === est.modo)
      + `<div class="lab">Reglas dadas</div><p class="suave" style="margin:0 0 4px">Marca las que llevamos en clase: solo saldrán ejercicios que se puedan hacer con ellas.</p>
      <p class="sub-lab">Básicas</p>${chips("regla-activa", grupo("basica"), (v) => est.activas.includes(v))}
      <p class="sub-lab">Derivadas</p>${chips("regla-activa", grupo("derivada"), (v) => est.activas.includes(v))}
      <p class="suave" style="margin:6px 0 0">Las de supuesto (In/Abs, TD, Cas) llegarán más adelante. <button type="button" class="boton-texto" data-reglas="clase">Volver a las de clase</button></p>
      <div class="lab">Ejercicio</div>`
      + (EXAMEN
        ? [...new Set(BANCO.map((E) => E.tema))].map((t) => `<p class="sub-lab">${esc(t)}</p>` + chips("ir", BANCO.map((E, i) => [E, i]).filter(([E]) => E.tema === t)
          .map(([E, i]) => [E.id, `${i + 1}${est.hechos.includes(E.id) ? " ✓" : ""}`, !ok.includes(E)]), (v) => est.E && v === est.E.id)).join("")
        : chips("ir", BANCO.map((E, i) => [E.id, `${i + 1}${est.hechos.includes(E.id) ? " ✓" : ""}`, !ok.includes(E)]), (v) => est.E && v === est.E.id))
      + `<p class="suave" style="margin:8px 0 0">Con estas reglas hay <b>${ok.length}</b> de ${BANCO.length} ejercicios. ✓ = hecho bien. Se guarda ${MARCA.aqui}.</p>`;
    const nd = est.activas.length, clase = nd === R.DADAS.length && R.DADAS.every((id) => est.activas.includes(id));
    $("resumen-filtros").textContent = `${est.modo === "paso" ? "Cada paso" : "Al final"} · ${clase ? "reglas de clase" : nd + " reglas"}`;
  }
  function pintarProgreso() {
    const p = PROGRESO.de(ID), nf = Object.keys(p.fallos).length;
    let h = p.n ? `<p>Has hecho <b>${p.n}</b> ejercicio${p.n > 1 ? "s" : ""} y acertado <b>${p.ok}</b>${p.pista ? ` (${p.pista} con pista)` : ""}. Mejor racha sin fallos ni pistas: <b>${p.mejor}</b>. Distintos hechos bien: <b>${est.hechos.length}</b> de ${BANCO.length}.</p>`
      : `<p class="suave">Aún no has practicado aquí. Lo que hagas se guarda ${MARCA.aqui}.</p>`;
    const filas = R.CATALOGO.map((Q) => [Q.sigla, ...(p.cats["Regla|" + Q.sigla] || [])]).filter((f) => f.length === 3);
    if (filas.length) {
      h += `<div class="lab">Por reglas</div><div class="barras">` + filas.map(([v, ok, n]) => {
        const pc = Math.round((100 * ok) / n), cl = n >= 3 ? (pc >= 80 ? "alta" : pc < 50 ? "baja" : "") : "";
        return `<div class="barra-fila"><span>${esc(v)}</span><span class="med"><i class="${cl}" style="width:${pc}%"></i></span><span>${ok}/${n}</span></div>`;
      }).join("") + `</div>`;
    }
    if (p.n) h += `<p class="suave">Cada barra cuenta las líneas hechas con esa regla que estaban bien, sin pista. ${nf ? `Tienes <b>${nf}</b> ejercicio${nf > 1 ? "s" : ""} para repasar.` : ""}</p>
      <button type="button" class="boton-texto" id="b-borrar">Borrar mi progreso</button>`;
    $("progreso-in").innerHTML = h;
  }
  /* Como en papel: la conclusión arriba a la derecha y, debajo de las premisas, los pasos seguidos (pintarLineas) */
  function pintarFicha() {
    const E = est.E, i = BANCO.indexOf(E);
    return `<div class="cab-ded"><p class="nivel-frase">Ejercicio ${i + 1} de ${BANCO.length}${E.clase ? " · de clase" : ""}${E.tema ? " · " + esc(E.tema) : ""}</p>
      <p class="concl" aria-label="Conclusión: ${esc(pinta(E.conclusion))}"><span class="num">⊢</span><span class="fml">${esc(pinta(E.conclusion))}</span></p></div>
      <ol class="premisas">${E.premisas.map((f, k) => `<li><span class="num">- ${k + 1}.</span><span class="fml">${esc(pinta(f))}</span></li>`).join("")}</ol>`;
  }
  /* ¿La última línea escrita ya es la conclusión? Entonces no hay más pasos que escribir: solo corregir. */
  function llegado() {
    const l = est.pasos[est.pasos.length - 1];
    if (!l) return false;
    const a = F.probar(l.f), b = F.probar(est.E.conclusion);
    return !!(a.f && b.f && F.igual(a.f, b.f));
  }
  function textoPaso() {
    const E = est.E, m = est.pasos.length;
    if (!est.hecho && est.ed.k < 0 && llegado()) return `Has llegado a la conclusión en ${m} paso${m === 1 ? "" : "s"} · pulsa «Corregir»`;
    const n = est.ed.k >= 0 ? est.ed.k + 1 : m + (est.hecho ? 0 : 1);
    return est.hecho ? `${m} paso${m === 1 ? "" : "s"} de ${E.pasos} previstos`
      : n > E.pasos ? `Paso ${n} · previstos ${E.pasos}` : `Paso ${n} de ${E.pasos}`;
  }
  /* Las líneas ya escritas, con su ✓/✗ si toca */
  function pintarLineas() {
    const P = est.E.premisas.length;
    const marcas = est.res ? est.res.lineas : est.modo === "paso" ? corregirTodo().lineas : null;
    $("lineas").start = P + 1;
    $("lineas").innerHTML = est.pasos.map((l, k) => {
      const m = marcas && marcas[k], editando = est.ed.k === k;
      return `<li class="linea${m ? (m.ok ? " ok" : " ko") : ""}${editando ? " editando" : ""}">
        <div class="fila-linea"><span class="num">${P + k + 1}.</span><span class="fml">${esc(pinta(l.f))}</span><span class="just">${esc(R.cita(l.regla, l.citas))}</span>${
          est.hecho ? "" : `<button type="button" class="mini-b" data-editar="${k}" aria-label="Editar la línea ${P + k + 1}">✎</button><button type="button" class="mini-b" data-borrar="${k}" aria-label="Borrar la línea ${P + k + 1}">✕</button>`}</div>${
        m ? `<p class="expl">${m.ok ? "✓" : "✗"} ${esc(m.ok ? "Bien." : m.msg)}</p>` : ""}</li>`;
    }).join("") + huecos();
    $("lineas").hidden = !$("lineas").children.length;
    actualizarHueco();
  }
  /* Como en la hoja: los huecos de los pasos previstos que faltan. El primero se va rellenando con lo que se escribe
     en el editor; si hacen falta más pasos que los previstos, siempre queda un hueco más. */
  function huecos() {
    // Si ya se ha escrito la conclusión, no queda ningún hueco (ni uno de más)
    if (est.hecho || llegado()) return "";
    const P = est.E.premisas.length, n = est.pasos.length, hasta = Math.max(est.E.pasos, n + 1);
    let h = "";
    for (let k = n; k < hasta; k++) {
      const actual = k === n && est.ed.k < 0;
      // En el último hueco, la conclusión en gris: es adonde hay que llegar
      const meta = k === hasta - 1 ? ` data-meta="${esc(pinta(est.E.conclusion))}"` : "";
      h += `<li class="linea hueco${actual ? " actual" : ""}"${actual ? ' data-hueco="1"' : ""}><div class="fila-linea"><span class="num">${P + k + 1}.</span><span class="fml"${actual ? ' id="hueco-f"' : ""}${meta}></span><span class="just"${actual ? ' id="hueco-j"' : ""}></span></div></li>`;
    }
    return h;
  }
  function actualizarHueco() {
    const hf = $("hueco-f"), hj = $("hueco-j");
    if (!hf) return;
    const ed = est.ed, l = ed.f.trim() ? F.probar(ed.f) : null;
    hf.textContent = l && l.f ? F.pintar(l.f) : ed.f;
    hj.textContent = ed.regla || ed.citas.length ? R.cita(ed.regla || "?", ed.citas) : "";
  }
  /* Las variables del ejercicio en la botonera (al menos cinco: si faltan, se completan con p, q, r, s, t) */
  function variables() {
    const v = new Set();
    for (const t of [...est.E.premisas, est.E.conclusion]) for (const x of F.subformulas(F.leer(t))) if (x.t === "var") v.add(x.n);
    for (const x of F.VARIABLES) if (v.size < 5) v.add(x);
    return [...v].sort();
  }
  function pintarEditor() {
    const ed = est.ed, P = est.E.premisas.length;
    const num = ed.k >= 0 ? P + ed.k + 1 : P + est.pasos.length + 1;
    const lectura = ed.f.trim() ? F.probar(ed.f) : null;
    const reglas = USABLES.filter((Q) => est.activas.includes(Q.id));
    const elegida = ed.regla ? R.buscarRegla(ed.regla) : null;
    $("editor").innerHTML = `
      <div class="lab">${ed.k >= 0 ? `Editando la línea ${num}` : `Línea ${num}`}</div>
      <div class="escribir-f"><input id="f-in" value="${esc(ed.f)}" placeholder="Escribe la fórmula" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Fórmula de la línea ${num}"${est.teclado ? "" : ' inputmode="none"'}>
        <button type="button" class="mini-b teclado" id="b-teclado" aria-pressed="${est.teclado}" aria-label="${est.teclado ? "Quitar" : "Usar"} el teclado del móvil">⌨</button></div>
      <p class="lectura${lectura && lectura.error ? " t-mal" : ""}">${!lectura ? "Toca los botones o escribe: «y», «o», «->», «<->», «no»." : lectura.error ? esc(lectura.error) : "Se lee: " + esc(F.pintar(lectura.f))}</p>
      <div class="botonera">${SIMBOLOS.map(([s, v]) => `<button type="button" class="tecla op" data-tecla="${esc(v)}">${s}</button>`).join("")}${
        variables().map((v) => `<button type="button" class="tecla var" data-tecla="${v}">${v}</button>`).join("")}<button type="button" class="tecla borrar" data-tecla="⌫" aria-label="Borrar">⌫</button></div>
      <div class="lab">Regla</div>
      <div class="fila">${reglas.map((Q) => `<button type="button" class="ch mini" data-regla="${esc(Q.sigla)}" aria-pressed="${!!elegida && elegida.R === Q}" title="${esc(Q.nombre)}">${esc(Q.sigla)}</button>`).join("")}</div>
      <div class="lab">Líneas que usa${elegida ? ` <span class="pide">· ${esc(elegida.R.sigla)} usa ${elegida.R.n === 1 ? "una" : elegida.R.n}</span>` : ""}</div>
      <div class="fila">${Array.from({ length: num - 1 }, (_, i) => i + 1).map((n) => {
        const o = ed.citas.indexOf(n);
        return `<button type="button" class="ch mini num-l${n <= P ? " premisa" : ""}" data-cita="${n}" aria-pressed="${o >= 0}">${n}</button>`;
      }).join("")}</div>
      <p class="just-prev">${ed.regla || ed.citas.length ? `<span class="fml">${esc(lectura && lectura.f ? F.pintar(lectura.f) : ed.f || "…")}</span> <b>${esc(R.cita(ed.regla || "?", ed.citas))}</b>` : ""}</p>
      <div class="fila botones-ed"><button type="button" class="boton-grande" id="b-anadir">${ed.k >= 0 ? "Guardar la línea" : "Añadir paso"}</button>${
        ed.k >= 0 ? '<button type="button" class="ch" id="b-cancelar">Cancelar</button>' : ""}</div>`;
    $("editor").hidden = est.hecho || (est.ed.k < 0 && llegado());
    actualizarHueco();
  }
  function pintar() {
    pintarFiltros(); pintarProgreso();
    const p = PROGRESO.de(ID), nf = Object.keys(p.fallos).length;
    for (const b of raiz.querySelectorAll("[data-seccion]")) b.setAttribute("aria-current", b.dataset.seccion === est.seccion ? "page" : "false");
    $("n-fallos").textContent = nf ? `(${nf})` : "";
    const enProgreso = est.seccion === "progreso";
    $("zona-ejercicio").hidden = enProgreso; $("progreso").hidden = !enProgreso; barra.hidden = enProgreso;
    $("ajustes").hidden = repaso(); $("intro-repaso").hidden = !repaso();
    if (!est.E) {
      $("ficha").className = "ficha";
      $("paso-n").textContent = "";
      $("ficha-in").innerHTML = `<p class="significado" style="font-size:1rem">${repaso() ? "No tienes ejercicios por repasar. ¡Bien! Lo que falles en «Practicar» aparecerá aquí." : "No hay ejercicios que se puedan hacer solo con las reglas marcadas en «Qué practicar»."}</p>`;
      $("lineas").innerHTML = ""; $("editor").hidden = true; $("marcador").innerHTML = "";
      $("b-principal").disabled = $("b-pista").disabled = $("b-saltar").disabled = true;
      return;
    }
    const bien = est.res && est.res.todasBien && est.res.llega;
    $("ficha").className = "ficha logica" + (est.res ? (bien ? " bien" : " mal") : "");
    $("ficha-in").innerHTML = pintarFicha();
    $("paso-n").textContent = textoPaso();
    $("marcador").innerHTML = (est.sesion.n ? `<span>Esta vez: <b>${est.sesion.ok}</b> de <b>${est.sesion.n}</b></span>` : "") + (p.racha > 1 ? `<span>Racha: <b>${p.racha}</b></span>` : "");
    pintarLineas();
    pintarEditor();
    $("b-principal").disabled = $("b-saltar").disabled = false;
    $("b-principal").disabled = !est.hecho && !est.pasos.length;
    $("b-pista").disabled = est.hecho || est.pistas >= 3;
    $("b-principal").textContent = est.hecho ? "Siguiente →" : est.res ? "Corregir otra vez" : "Corregir";
    $("b-principal").classList.toggle("siguiente", est.hecho);
  }

  /* ---------- escribir la fórmula ---------- */
  let cursor = null;
  function teclear(v) {
    const inp = $("f-in"), t = inp.value;
    let a = cursor ? cursor[0] : t.length, b = cursor ? cursor[1] : t.length;
    if (v === "⌫") {
      // Borra el signo anterior y los espacios que lo rodean («p ∧ » → «p»)
      if (a === b) { while (a > 0 && t[a - 1] === " ") a--; a = Math.max(0, a - 1); while (a > 0 && t[a - 1] === " ") a--; }
      est.ed.f = t.slice(0, a) + t.slice(b);
      cursor = [a, a];
    } else {
      let ins = v;
      if (ins.startsWith(" ") && (a === 0 || /\s$/.test(t.slice(0, a)))) ins = ins.trimStart();
      est.ed.f = t.slice(0, a) + ins + t.slice(b);
      cursor = [a + ins.length, a + ins.length];
    }
    pintarEditor();
    const n = $("f-in"), [c0, c1] = cursor; // el foco cambia «cursor»: se guarda antes
    if (!est.teclado || document.activeElement === inp) { n.focus({ preventScroll: true }); n.setSelectionRange(c0, c1); cursor = [c0, c1]; }
  }

  /* ---------- añadir, editar y borrar líneas ---------- */
  function anadir() {
    const ed = est.ed;
    if (!ed.f.trim()) { aviso("Escribe la fórmula de la línea."); return; }
    const l = { f: F.probar(ed.f).f ? F.pintar(F.leer(ed.f)) : ed.f, regla: ed.regla, citas: [...ed.citas] };
    const k = ed.k >= 0 ? ed.k : est.pasos.length;
    if (ed.k >= 0) est.pasos[k] = l; else est.pasos.push(l);
    est.ed = edVacio(); est.pistas = 0; cursor = null;
    if (est.res) est.res = null; // se ha cambiado algo: hay que volver a corregir
    $("salida").innerHTML = "";
    if (est.modo === "paso") {
      const r = corregirTodo();
      if (!r.lineas[k].ok) est.fallosPaso = true;
      if (r.todasBien && r.llega) { corregir(); return; }
    }
    pintar();
    requestAnimationFrame(() => $("editor").scrollIntoView({ behavior: suave(), block: "nearest" }));
  }
  function borrar(k) {
    const num = est.E.premisas.length + k + 1;
    est.pasos.splice(k, 1);
    // Las citas de las líneas de después se renumeran; las que señalaban a la borrada se quitan
    for (const l of est.pasos) l.citas = l.citas.filter((c) => c !== num).map((c) => (c > num ? c - 1 : c));
    if (est.ed.k === k) est.ed = edVacio(); else if (est.ed.k > k) est.ed.k--;
    est.ed.citas = est.ed.citas.filter((c) => c !== num).map((c) => (c > num ? c - 1 : c));
    est.res = null; $("salida").innerHTML = "";
    pintar();
  }
  const suave = () => (matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth");
  const aviso = (m) => { $("salida").innerHTML = `<div class="caja mal"><p>${esc(m)}</p></div>`; };

  /* ---------- corregir ---------- */
  function corregir() {
    const r = corregirTodo();
    est.res = r;
    const bien = r.todasBien && r.llega, malas = r.lineas.filter((x) => !x.ok).length, E = est.E;
    let h;
    if (bien) {
      h = `<p><b>${est.fallosPaso ? "Deducción correcta" : est.conPista ? "Bien" : "¡Deducción correcta!"}</b>${est.conPista ? ", con pista" : ""}${est.fallosPaso ? ", aunque algún paso salió mal antes de arreglarlo" : ""}. `
        + (r.usados > E.pasos ? `Has usado ${r.usados} pasos y estaban previstos ${E.pasos}: vale, pero se puede más corto.` : r.usados < E.pasos ? `¡En ${r.usados} pasos, menos de los ${E.pasos} previstos!` : `${r.usados} pasos, los previstos.`) + "</p>";
    } else {
      const partes = [];
      if (malas) partes.push(`<b>${malas} línea${malas > 1 ? "s" : ""} con fallo</b> (marcada${malas > 1 ? "s" : ""} con ✗).`);
      if (!r.llega) partes.push(r.conclusionEn ? `La conclusión ya sale en la línea ${r.conclusionEn}: la deducción tiene que terminar ahí.` : `La última línea no es la conclusión, «${esc(pinta(E.conclusion))}».`);
      else if (malas) partes.push("La última línea sí es la conclusión.");
      if (r.usados > E.pasos) partes.push(`Llevas ${r.usados} pasos (previstos ${E.pasos}).`);
      h = `<p>${partes.join(" ")}</p><p class="suave">Puedes arreglarlo y corregir otra vez${est.anotado ? "" : "; este ejercicio volverá en «Repasar fallos»"}.</p>`;
    }
    if (!est.anotado) {
      est.anotado = true;
      const acierto = bien && !est.fallosPaso;
      est.sesion.n++; if (acierto) est.sesion.ok++;
      PROGRESO.anotar(ID, { acierto, conPista: est.conPista, clave: E.id, cats: [] });
      // Aciertos por regla: cada línea cuenta para su regla (bien y sin pista)
      const p = PROGRESO.de(ID);
      for (const x of r.lineas) {
        if (!x.id) continue;
        const k = "Regla|" + sigla(x.id), c = p.cats[k] || [0, 0];
        c[1]++; if (x.ok && !est.conPista) c[0]++; p.cats[k] = c;
      }
      PROGRESO.guardar(ID, p);
    }
    if (bien) {
      est.hecho = true;
      if (!est.fallosPaso && !est.hechos.includes(E.id)) { est.hechos.push(E.id); guardarAjustes(); }
      const ref = E.solucion.map(([f, s, c], k) => `<li value="${E.premisas.length + k + 1}"><span class="fml">${esc(pinta(f))}</span> <span class="just">${esc(R.cita(s, c))}</span></li>`).join("");
      h += `<details class="referencia"><summary>Ver la solución de referencia</summary><ol class="deduccion corta">${ref}</ol></details>`;
    }
    $("salida").innerHTML = `<div class="caja ${bien ? "bien" : "mal"}">${h}</div>`;
    pintar();
    requestAnimationFrame(() => $(bien ? "ficha" : "lineas").scrollIntoView({ behavior: suave(), block: "nearest" }));
  }

  /* ---------- pistas: 1) qué regla, 2) con qué líneas, 3) el paso entero ---------- */
  function pista() {
    if (est.hecho || est.pistas >= 3) return;
    const E = est.E, P = E.premisas.length;
    const hechas = R.deducidas(E.premisas, est.pasos, { activas: est.activas });
    const meta = F.leer(E.conclusion);
    const malas = est.pasos.map((_, k) => P + k + 1).filter((n) => !hechas.some((x) => x.n === n));
    let lineas = [];
    const ya = hechas.find((x) => F.igual(x.f, meta));
    if (ya) {
      lineas = [ya.n === P + est.pasos.length ? "Ya has llegado a la conclusión: pulsa «Corregir»." : `La conclusión ya sale en la línea ${ya.n}: borra lo que hay detrás y corrige.`];
      est.pistas = 3;
    } else {
      const plan = R.buscarPlan(hechas, meta, est.activas);
      if (!plan || !plan.length) lineas = ["Con lo que llevas y las reglas marcadas no encuentro cómo seguir. Revisa las líneas o marca más reglas en «Qué practicar»."];
      else {
        const x = plan[0], Q = R.POR_ID[x.id];
        est.pistas++; est.conPista = true;
        lineas = [`Usa ${Q.sigla}: ${Q.nombre.charAt(0).toLowerCase() + Q.nombre.slice(1)}.`];
        if (est.pistas >= 2) lineas.push(`${Q.sigla} con ${x.citas.length === 1 ? "la línea" : "las líneas"} ${lista(x.citas)}.`);
        if (est.pistas >= 3) {
          lineas.push(`El paso es: ${F.pintar(x.f)}   ${R.cita(Q.sigla, x.citas)}. Te lo dejo escrito: pulsa «${est.ed.k >= 0 ? "Guardar la línea" : "Añadir paso"}».`);
          est.ed = { f: F.pintar(x.f), regla: Q.sigla, citas: [...x.citas], k: est.ed.k };
        }
        if (malas.length) lineas.push(`Ojo: ${malas.length === 1 ? "la línea" : "las líneas"} ${lista(malas)} no ${malas.length === 1 ? "está bien deducida" : "están bien deducidas"}; la pista sigue sin ${malas.length === 1 ? "ella" : "ellas"}.`);
      }
    }
    pintar();
    $("salida").innerHTML = `<div class="caja">${lineas.map((l) => `<p>${esc(l)}</p>`).join("")}</div>`;
    requestAnimationFrame(() => $("salida").scrollIntoView({ behavior: suave(), block: "nearest" }));
  }

  /* ---------- eventos ---------- */
  raiz.addEventListener("click", (ev) => {
    const b = ev.target.closest("button");
    if (!b) {
      // Tocar el hueco que toca rellenar lleva al editor
      if (ev.target.closest("[data-hueco]")) requestAnimationFrame(() => $("editor").scrollIntoView({ behavior: suave(), block: "nearest" }));
      return;
    }
    const d = b.dataset;
    if (d.seccion) {
      if (est.seccion === d.seccion) return;
      est.seccion = d.seccion;
      if (est.seccion === "progreso") pintar(); else { est.E = null; siguiente(); }
      window.scrollTo(0, 0); return;
    }
    if (d.modo) { est.modo = d.modo; guardarAjustes(); pintar(); return; }
    if (d.reglaActiva) {
      est.activas = est.activas.includes(d.reglaActiva) ? est.activas.filter((x) => x !== d.reglaActiva) : [...est.activas, d.reglaActiva];
      guardarAjustes();
      if (!est.E || !R.resoluble(est.E, est.activas)) siguiente(); else pintar();
      return;
    }
    if (d.reglas === "clase") { est.activas = [...R.DADAS]; guardarAjustes(); siguiente(est.E && est.E.id); return; }
    if (d.ir) { siguiente(d.ir); $("ajustes").open = false; return; }
    if (b.id === "b-borrar") {
      if (d.seguro) { PROGRESO.borrar(ID); est.hechos = []; guardarAjustes(); pintar(); } else { d.seguro = "1"; b.textContent = "Pulsa otra vez para borrarlo todo"; }
      return;
    }
    if (est.hecho || !est.E) return;
    if (d.tecla) { teclear(d.tecla); return; }
    if (b.id === "b-teclado") {
      est.teclado = !est.teclado; guardarAjustes(); pintarEditor();
      const n = $("f-in"), c = cursor; n.focus(); if (c) { n.setSelectionRange(c[0], c[1]); cursor = c; }
      return;
    }
    if (d.regla) { est.ed.regla = est.ed.regla && R.buscarRegla(est.ed.regla)?.R === R.buscarRegla(d.regla)?.R ? "" : d.regla; pintarEditor(); return; }
    if (d.cita) {
      const n = +d.cita, c = est.ed.citas;
      est.ed.citas = c.includes(n) ? c.filter((x) => x !== n) : [...c, n];
      pintarEditor(); return;
    }
    if (b.id === "b-anadir") { anadir(); return; }
    if (b.id === "b-cancelar") { est.ed = edVacio(); cursor = null; pintar(); return; }
    if (d.editar !== undefined) {
      const k = +d.editar, l = est.pasos[k];
      est.ed = { f: l.f, regla: l.regla, citas: [...l.citas], k }; cursor = null;
      pintar();
      requestAnimationFrame(() => $("editor").scrollIntoView({ behavior: suave(), block: "nearest" }));
      return;
    }
    if (d.borrar !== undefined) { borrar(+d.borrar); return; }
  });
  raiz.addEventListener("input", (ev) => {
    if (ev.target.id !== "f-in") return;
    est.ed.f = ev.target.value;
    cursor = [ev.target.selectionStart, ev.target.selectionEnd];
    // Solo se repinta la lectura, para no perder el foco mientras se escribe
    const r = est.ed.f.trim() ? F.probar(est.ed.f) : null, p = raiz.querySelector(".lectura");
    p.className = "lectura" + (r && r.error ? " t-mal" : "");
    p.textContent = !r ? "Toca los botones o escribe: «y», «o», «->», «<->», «no»." : r.error ? r.error : "Se lee: " + F.pintar(r.f);
    actualizarHueco();
  });
  for (const t of ["keyup", "click", "select", "focus"]) raiz.addEventListener(t, (ev) => {
    if (ev.target.id === "f-in") cursor = [ev.target.selectionStart, ev.target.selectionEnd];
  }, true);
  raiz.addEventListener("keydown", (ev) => {
    if (ev.target.id === "f-in" && ev.key === "Enter") { ev.preventDefault(); anadir(); }
  });
  $("b-pista").addEventListener("click", pista);
  $("b-saltar").addEventListener("click", () => siguiente());
  $("b-principal").addEventListener("click", () => (est.hecho ? siguiente() : corregir()));
  siguiente();
})();
