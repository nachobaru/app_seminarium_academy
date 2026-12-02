"use strict";
/* Ejercicio: traducción guiada. Una frase corta se traduce siguiendo la receta de la guía de sintaxis:
   1) el verbo y su traducción, 2) el sujeto, 3) la función de cada complemento, 4) la traducción entera.
   Cada paso se corrige al momento; la frase cuenta como acertada si salen bien todos los pasos sin pistas.
   Mismas secciones que los demás ejercicios (Practicar · Repasar fallos · Mi progreso) y el mismo progreso guardado. */
(function () {
  const ID = "latin-traduccion";
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const barajar = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const NIVELES = [["1", "Oraciones simples"], ["2", "Preposiciones y pasiva"], ["3", "Ablativo absoluto e infinitivo"]];
  /* Funciones de los complementos: [clave, nombre, desde qué nivel se ofrece, cómo reconocerla] */
  const FUNCIONES = [
    ["CD", "Complemento directo", 1, "va en acusativo y recibe la acción del verbo."],
    ["CI", "Complemento indirecto", 1, "va en dativo: «a quién» o «para quién»."],
    ["CN", "Complemento del nombre", 1, "va en genitivo y completa a un sustantivo («de…»)."],
    ["AT", "Atributo", 1, "va en nominativo con el verbo sum y dice cómo es el sujeto."],
    ["CC", "Circunstancial", 1, "dice dónde, cuándo, cómo o con qué: preposición o ablativo (y algunos acusativos y locativos)."],
    ["VOC", "Vocativo", 1, "es la persona a la que se habla; va entre comas."],
    ["AG", "Agente", 2, "en una oración pasiva, quién hace la acción: a, ab + ablativo («por…»)."],
    ["AA", "Ablativo absoluto", 3, "un sustantivo y un participio (o dos sustantivos) en ablativo que no conciertan con nada de la oración."],
    ["INF", "Oración de infinitivo", 3, "sujeto en acusativo y verbo en infinitivo, tras un verbo de decir, saber, ver o creer («que…»)."],
  ];
  const FN = Object.fromEntries(FUNCIONES.map(([k, n, , d]) => [k, { n, d }]));
  const PERSONA = { "1singular": "yo", "2singular": "tú", "3singular": "él o ella", "1plural": "nosotros", "2plural": "vosotros", "3plural": "ellos" };
  const PASO = { verbo: "Verbo", sujeto: "Sujeto", comp: "Complementos", trad: "Traducción" };

  const raiz = document.getElementById("practica");
  const guardado = PROGRESO.ajustes(ID);
  const est = {
    seccion: "practicar", niveles: Array.isArray(guardado.niveles) ? guardado.niveles : [], recientes: [], sesion: { n: 0, ok: 0 },
    F: null, A: null, pasos: [], k: 0, sel: {}, res: [], pistas: 0, quitada: null, escrito: "", hecho: false,
  };
  const repaso = () => est.seccion === "repaso";

  raiz.innerHTML = `
    <nav class="secciones" aria-label="Secciones del ejercicio">
      <button type="button" data-seccion="practicar">Practicar</button><button type="button" data-seccion="repaso">Repasar fallos <span id="n-fallos"></span></button><button type="button" data-seccion="progreso">Mi progreso</button>
    </nav>
    <div id="zona-ejercicio">
    <p class="suave" id="intro-repaso" hidden>Aquí vuelven las frases que has fallado. Cada una desaparece cuando la haces entera bien y sin pistas.</p>
    <details class="panel" id="ajustes"><summary>Qué practicar <small id="resumen-filtros"></small></summary><div id="filtros"></div></details>
    <section class="ficha" id="ficha" aria-live="polite"></section>
    <p class="marcador" id="marcador"></p>
    <div id="hechos"></div>
    <section class="paso-trad" id="paso"></section>
    <div id="salida" aria-live="polite"></div>
    </div>
    <section class="panel" id="progreso" hidden><h3>Mi progreso</h3><div id="progreso-in"></div></section>`;
  const barra = document.createElement("div");
  barra.className = "acciones";
  barra.innerHTML = `<div class="in"><button type="button" id="b-pista">Pista</button><button type="button" id="b-saltar">Otra frase</button><button type="button" class="principal" id="b-principal">Comprobar</button></div>`;
  document.body.appendChild(barra);
  document.querySelector("main").classList.add("con-barra");
  const $ = (id) => document.getElementById(id);

  /* ---------- elegir frase ---------- */
  function bolsa() {
    if (repaso()) { const fa = PROGRESO.de(ID).fallos; return FRASES.filter((F) => fa[F.id]); }
    return FRASES.filter((F) => !est.niveles.length || est.niveles.includes(String(F.n)));
  }
  function siguiente() {
    const b = bolsa();
    Object.assign(est, { k: 0, sel: {}, res: [], pistas: 0, quitada: null, escrito: "", hecho: false });
    $("salida").innerHTML = ""; $("hechos").innerHTML = "";
    if (!b.length) { est.F = null; pintar(); return; }
    const nuevas = b.filter((F) => !est.recientes.includes(F.id));
    est.F = barajar(nuevas.length ? nuevas : b)[0];
    est.recientes = [est.F.id, ...est.recientes].slice(0, Math.min(8, Math.floor(b.length / 2)));
    est.A = analizarFrase(est.F);
    const G = est.A.grupos;
    est.gV = G.findIndex((g) => g.f === "V"); est.gS = G.findIndex((g) => g.f === "S");
    est.opV = barajar(est.F.v); est.opT = barajar([est.F.es, ...est.F.malas]);
    est.pasos = [{ t: "verbo" }, { t: "sujeto" }, ...G.map((g, i) => ({ t: "comp", g: i })).filter((p) => !["V", "S"].includes(G[p.g].f)), { t: "trad" }];
    pintar();
  }

  /* ---------- pintar ---------- */
  function pintarFiltros() {
    $("filtros").innerHTML = `<div class="lab">Nivel</div><div class="fila">${NIVELES.map(([v, l]) =>
      `<button type="button" class="ch mini" data-nivel="${v}" aria-pressed="${est.niveles.includes(v)}">${v} · ${esc(l)}</button>`).join("")}</div>
      <p class="suave" style="margin:8px 0 0">Sin nada marcado, entran todas. Se guarda en este móvil.</p>`;
    $("resumen-filtros").textContent = est.niveles.length ? "Nivel " + [...est.niveles].sort().join(", ") : "Todo";
  }
  function pintarProgreso() {
    const p = PROGRESO.de(ID), nf = Object.keys(p.fallos).length;
    let h = p.n ? `<p>Has hecho <b>${p.n}</b> frase${p.n > 1 ? "s" : ""} y acertado <b>${p.ok}</b>${p.pista ? ` (${p.pista} con pista)` : ""}. Mejor racha sin fallos ni pistas: <b>${p.mejor}</b>.</p>`
      : `<p class="suave">Aún no has practicado aquí. Lo que hagas se guarda en este móvil.</p>`;
    const orden = { Paso: Object.values(PASO), Nivel: NIVELES.map(([v]) => "Nivel " + v) };
    for (const g of ["Paso", "Nivel"]) {
      const filas = orden[g].map((v) => [v, ...(p.cats[g + "|" + v] || [])]).filter((f) => f.length === 3);
      if (!filas.length) continue;
      h += `<div class="lab">${g === "Paso" ? "Por pasos" : "Por nivel"}</div><div class="barras">` + filas.map(([v, ok, n]) => {
        const pc = Math.round((100 * ok) / n), cl = n >= 3 ? (pc >= 80 ? "alta" : pc < 50 ? "baja" : "") : "";
        return `<div class="barra-fila"><span>${esc(v)}</span><span class="med"><i class="${cl}" style="width:${pc}%"></i></span><span>${ok}/${n}</span></div>`;
      }).join("") + `</div>`;
    }
    if (p.n) h += `<p class="suave">Las barras cuentan solo lo acertado sin pista. ${nf ? `Tienes <b>${nf}</b> frase${nf > 1 ? "s" : ""} para repasar.` : ""}</p>
      <button type="button" class="boton-texto" id="b-borrar">Borrar mi progreso</button>`;
    $("progreso-in").innerHTML = h;
  }
  /* Qué grupos ya están resueltos (para ponerles su etiqueta en la frase) */
  function resueltos() {
    const r = new Set();
    est.pasos.slice(0, est.k).forEach((p) => { if (p.t === "verbo") r.add(est.gV); else if (p.t === "sujeto" && est.gS >= 0) r.add(est.gS); else if (p.t === "comp") r.add(p.g); });
    return r;
  }
  const etiqueta = (g) => (g.f === "V" ? "Verbo" : g.f === "S" ? "Sujeto" : g.f === "CC" && g.sub ? "CC " + g.sub : g.f === "AA" ? "Abl. abs." : g.f === "INF" ? "Or. inf." : g.f === "VOC" ? "Vocativo" : g.f);
  function pintarFrase() {
    const { palabras, grupos } = est.A, P = est.pasos[est.k], hechos = resueltos();
    const tocable = !est.hecho && P && (P.t === "verbo" || P.t === "sujeto");
    const elegido = P && P.t === "verbo" ? est.sel.g : P && P.t === "sujeto" ? est.sel.g : null;
    return `<p class="frase">${palabras.map((p, i) => {
      const g = grupos[p.g], hecho = hechos.has(p.g), actual = P && P.t === "comp" && P.g === p.g && !est.hecho;
      const ultima = g.idx[g.idx.length - 1] === i;
      return `<button type="button" class="pal${hecho ? " hecha" : ""}${actual ? " actual" : ""}" data-p="${i}" aria-pressed="${elegido === p.g}"${tocable ? "" : " tabindex=\"-1\""}>${esc(p.w)}${
        hecho && ultima ? `<small>${esc(etiqueta(g))}</small>` : ""}</button>${p.punt ? `<span class="punt">${esc(p.punt)}</span>` : ""}`;
    }).join("")}</p>`;
  }
  function pintarPaso() {
    const P = est.pasos[est.k], F = est.F, G = est.A.grupos;
    const cab = (t) => `<div class="lab">Paso ${est.k + 1} de ${est.pasos.length} · ${t}</div>`;
    const chips = (clave, ops, actual, extra = "") => `<div class="fila${extra}">${ops.map(([v, l, off]) =>
      `<button type="button" class="ch" data-${clave}="${esc(v)}" aria-pressed="${actual === v}"${off ? " disabled" : ""}>${esc(l)}</button>`).join("")}</div>`;
    if (P.t === "verbo") return cab("El verbo") + `<p class="pregunta">Toca el <b>verbo principal</b> en la frase y elige cómo se traduce.</p>`
      + chips("v", est.opV.map((v) => [v, v]), est.sel.v);
    if (P.t === "sujeto") return cab("El sujeto") + `<p class="pregunta">Toca el <b>sujeto</b> de «${esc(G[est.gV].texto)}». Si no está escrito, elige «No aparece».</p>`
      + chips("omitido", [["1", "No aparece: va en el verbo"]], est.sel.g === "omitido" ? "1" : "");
    if (P.t === "comp") return cab("Los complementos") + `<p class="pregunta">¿Qué función tiene <b class="lat">${esc(G[P.g].texto)}</b>?</p>`
      + chips("f", FUNCIONES.filter((x) => x[2] <= F.n).map(([k, n]) => [k, n]), est.sel.f);
    return cab("La traducción") + `<p class="pregunta">Escribe tu traducción si quieres (para compararla) y elige la correcta.</p>
      <textarea id="escrito" rows="2" placeholder="Tu traducción (opcional)" aria-label="Tu traducción">${esc(est.escrito)}</textarea>`
      + chips("t", est.opT.map((t) => [t, t, t === est.quitada]), est.sel.t, " columna");
  }
  function pintar() {
    pintarFiltros(); pintarProgreso();
    const p = PROGRESO.de(ID), nf = Object.keys(p.fallos).length;
    for (const b of raiz.querySelectorAll("[data-seccion]")) b.setAttribute("aria-current", b.dataset.seccion === est.seccion ? "page" : "false");
    $("n-fallos").textContent = nf ? `(${nf})` : "";
    const enProgreso = est.seccion === "progreso";
    $("zona-ejercicio").hidden = enProgreso; $("progreso").hidden = !enProgreso; barra.hidden = enProgreso;
    $("ajustes").hidden = repaso(); $("intro-repaso").hidden = !repaso();
    if (!est.F) {
      $("ficha").className = "ficha";
      $("ficha").innerHTML = `<p class="significado" style="font-size:1rem">${repaso() ? "No tienes frases por repasar. ¡Bien! Lo que falles en «Practicar» aparecerá aquí." : "No hay frases con lo que has elegido en «Qué practicar»."}</p>`;
      $("paso").innerHTML = ""; $("marcador").innerHTML = ""; $("hechos").innerHTML = "";
      $("b-principal").disabled = $("b-pista").disabled = $("b-saltar").disabled = true;
      return;
    }
    const acierto = est.hecho && est.res.every((r) => r.ok);
    $("ficha").className = "ficha" + (est.hecho ? (acierto ? " bien" : " mal") : "");
    $("ficha").innerHTML = `<p class="nivel-frase">Nivel ${est.F.n} · ${esc(NIVELES[est.F.n - 1][1])}</p>${pintarFrase()}`
      + (est.hecho ? `<p class="trad-final">${esc(est.F.es)}</p>` : "");
    $("marcador").innerHTML = (est.sesion.n ? `<span>Esta vez: <b>${est.sesion.ok}</b> de <b>${est.sesion.n}</b></span>` : "") + (p.racha > 1 ? `<span>Racha: <b>${p.racha}</b></span>` : "");
    $("paso").innerHTML = est.hecho ? "" : pintarPaso();
    $("b-principal").disabled = $("b-saltar").disabled = false;
    $("b-pista").disabled = est.hecho || est.pistas >= pistasDe().length;
    $("b-principal").textContent = est.hecho ? "Siguiente →" : "Comprobar";
    $("b-principal").classList.toggle("siguiente", est.hecho);
  }

  /* ---------- pistas ---------- */
  function personaDe() { const m = est.F.va.match(/(\d)ª persona del (singular|plural)/); return m ? PERSONA[m[1] + m[2]] : ""; }
  function pistasDe() {
    const P = est.pasos[est.k], G = est.A.grupos;
    if (!P || est.hecho) return [];
    if (P.t === "verbo") return ["Busca una forma personal: acaba en -o/-m, -s, -t, -mus, -tis, -nt (en pasiva -r, -ris, -tur, -mur, -mini, -ntur). Suele ir al final.",
      `El verbo es «${G[est.gV].texto}»: ${est.F.va}.`];
    if (P.t === "sujeto") return ["El sujeto va en nominativo y concierta con el verbo: si el verbo está en singular, el sujeto también.",
      est.gS >= 0 ? `El sujeto es «${G[est.gS].texto}».` : `Ningún nominativo concierta con el verbo: el sujeto es «${personaDe()}», por la desinencia.`];
    if (P.t === "comp") { const g = G[P.g]; return [`Pista: esta función ${FN[g.f].d}`, `Es: ${FN[g.f].n}${g.sub ? " de " + g.sub : ""}.`]; }
    return [`Junta lo que ya sabes: verbo «${est.F.v[0]}»${est.gS >= 0 ? `, sujeto «${G[est.gS].texto}»` : ""}. Fíjate en quién hace la acción y sobre quién recae.`,
      "Quito una de las traducciones equivocadas."];
  }
  function pista() {
    const l = pistasDe();
    if (est.pistas >= l.length) return;
    est.pistas++;
    if (est.pasos[est.k].t === "trad" && est.pistas === 2) { est.quitada = est.F.malas[Math.floor(Math.random() * 2)]; if (est.sel.t === est.quitada) delete est.sel.t; }
    pintar();
    $("salida").innerHTML = `<div class="caja">${l.slice(0, est.pistas).map((x) => `<p>${esc(x)}</p>`).join("")}</div>`;
  }

  /* ---------- comprobar ---------- */
  function comprobar() {
    const P = est.pasos[est.k], F = est.F, G = est.A.grupos, s = est.sel;
    const falta = (m) => { $("salida").innerHTML = `<div class="caja mal"><p>${m}</p></div>`; };
    let ok, txt;
    if (P.t === "verbo") {
      if (s.g === undefined) return falta("Toca primero el verbo en la frase.");
      if (!s.v) return falta("Elige también cómo se traduce el verbo.");
      const bienG = s.g === est.gV, bienV = s.v === F.v[0];
      ok = bienG && bienV;
      txt = `<b>Verbo:</b> «${esc(G[est.gV].texto)}», ${esc(F.va)}. Se traduce «${esc(F.v[0])}».`
        + (!bienG ? ` Tocaste «${esc(G[s.g].texto)}», que no es el verbo principal.` : "") + (bienG && !bienV ? ` Elegiste «${esc(s.v)}».` : "");
    } else if (P.t === "sujeto") {
      if (s.g === undefined) return falta("Toca el sujeto en la frase o elige «No aparece».");
      ok = est.gS >= 0 ? s.g === est.gS : s.g === "omitido";
      txt = est.gS >= 0 ? `<b>Sujeto:</b> «${esc(G[est.gS].texto)}», en nominativo, concierta con «${esc(G[est.gV].texto)}».`
        : `<b>Sujeto:</b> no está escrito; lo da la desinencia de «${esc(G[est.gV].texto)}»: ${esc(personaDe())}.`;
      if (!ok) txt += s.g === "omitido" ? " Sí aparece en la frase." : ` «${esc(G[s.g].texto)}» no es el sujeto.`;
    } else if (P.t === "comp") {
      if (!s.f) return falta("Elige una función.");
      const g = G[P.g];
      ok = s.f === g.f;
      txt = `<b>«${esc(g.texto)}»:</b> ${esc(FN[g.f].n.toLowerCase())}${g.sub ? " de " + esc(g.sub) : ""}; ${esc(FN[g.f].d)}` + (ok ? "" : ` Elegiste ${esc(FN[s.f].n.toLowerCase())}.`);
    } else {
      est.escrito = $("escrito").value.trim();
      if (!s.t) return falta("Elige una de las traducciones.");
      ok = s.t === F.es;
      txt = `<b>Traducción:</b> «${esc(F.es)}»` + (ok ? "" : `. Elegiste «${esc(s.t)}».`)
        + (est.escrito ? `<br>Tú escribiste: «${esc(est.escrito)}». Compárala con la de arriba.` : "") + (F.nota ? `<br><span class="suave">${esc(F.nota)}</span>` : "");
    }
    est.res.push({ t: P.t, ok, pista: est.pistas > 0 });
    $("hechos").insertAdjacentHTML("beforeend", `<div class="caja ${ok ? "bien" : "mal"}"><p>${ok ? "✓" : "✗"} ${txt}</p></div>`);
    $("salida").innerHTML = "";
    est.sel = {}; est.pistas = 0; est.k++;
    if (est.k >= est.pasos.length) terminar();
    pintar();
    requestAnimationFrame(() => (est.hecho ? $("ficha") : $("paso")).scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "nearest" }));
  }
  function terminar() {
    est.hecho = true;
    const acierto = est.res.every((r) => r.ok), conPista = est.res.some((r) => r.pista);
    est.sesion.n++; if (acierto) est.sesion.ok++;
    PROGRESO.anotar(ID, { acierto, conPista, clave: est.F.id, cats: [["Nivel", "Nivel " + est.F.n]] });
    const p = PROGRESO.de(ID);
    for (const r of est.res) { const k = "Paso|" + PASO[r.t], c = p.cats[k] || [0, 0]; c[1]++; if (r.ok && !r.pista) c[0]++; p.cats[k] = c; }
    PROGRESO.guardar(ID, p);
    const malos = est.res.filter((r) => !r.ok).length;
    $("salida").innerHTML = `<div class="caja ${acierto ? "bien" : "mal"}"><p>${acierto ? (conPista ? "<b>Bien</b>, con alguna pista." : "<b>¡Perfecta!</b> Todos los pasos bien.")
      : `<b>${malos} paso${malos > 1 ? "s" : ""} con fallo.</b> Esta frase volverá en «Repasar fallos».`}</p></div>`;
  }

  /* ---------- eventos ---------- */
  raiz.addEventListener("click", (ev) => {
    const b = ev.target.closest("button");
    if (!b) return;
    const d = b.dataset;
    if (d.seccion) {
      if (est.seccion === d.seccion) return;
      est.seccion = d.seccion; est.recientes = [];
      if (est.seccion === "progreso") pintar(); else siguiente();
      window.scrollTo(0, 0); return;
    }
    if (d.nivel) { est.niveles = est.niveles.includes(d.nivel) ? est.niveles.filter((x) => x !== d.nivel) : [...est.niveles, d.nivel]; PROGRESO.ajustes(ID, { niveles: est.niveles }); est.recientes = []; siguiente(); return; }
    if (b.id === "b-borrar") {
      if (d.seguro) { PROGRESO.borrar(ID); pintar(); } else { d.seguro = "1"; b.textContent = "Pulsa otra vez para borrarlo todo"; }
      return;
    }
    if (est.hecho || !est.F) return;
    const P = est.pasos[est.k];
    if (d.p !== undefined) { if (P.t === "verbo" || P.t === "sujeto") { est.sel.g = est.A.palabras[+d.p].g; pintar(); } return; }
    if (d.omitido) est.sel.g = "omitido";
    else if (d.v) est.sel.v = d.v;
    else if (d.f) est.sel.f = d.f;
    else if (d.t) { est.escrito = $("escrito")?.value || ""; est.sel.t = d.t; }
    else return;
    pintar();
  });
  raiz.addEventListener("input", (ev) => { if (ev.target.id === "escrito") est.escrito = ev.target.value; });
  $("b-pista").addEventListener("click", pista);
  $("b-saltar").addEventListener("click", siguiente);
  $("b-principal").addEventListener("click", () => (est.hecho ? siguiente() : comprobar()));
  document.addEventListener("keydown", (ev) => {
    if (ev.key !== "Enter" || est.seccion === "progreso" || ev.target.closest?.("textarea, input, select, summary, button")) return;
    ev.preventDefault(); $("b-principal").click();
  });
  siguiente();
})();
