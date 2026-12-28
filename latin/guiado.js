"use strict";
/* Frases guiadas: cada frase se resuelve por pasos, y no se pasa al siguiente hasta acertar el anterior.
   1) el verbo (o los verbos), 2) el sujeto (los dos pasos se saltan en las frases sin verbo), 3) la función de cada complemento, 4) la traducción.
   - Pasos 1 y 2: se tocan las palabras en la frase y cada toque se corrige al momento.
   - Paso 3: se elige la función de cada grupo; si falla, se explica por qué y se vuelve a intentar.
   - Pistas escalonadas (suave, concreta, solución) y botón «Solución», que muestra la frase resuelta entera.
   - Las explicaciones salen de la morfología de cada frase (campo «mo» de frases.js y frases-clase.js).
   Entran todas las frases (FRASES y FRASES_CLASE). Progreso en «latin-guiado», con las mismas secciones que los demás ejercicios. */
(function () {
  const ID = "latin-guiado";
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const barajar = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const NIVELES = [["1", "Oraciones simples"], ["2", "Preposiciones y pasiva"], ["3", "Ablativo absoluto e infinitivo"], ["4", "Frases de clase"]];
  const TODAS = FRASES.concat(FRASES_CLASE);
  const FN = Object.fromEntries([["V", { n: "Verbo", d: "forma personal que concuerda con el sujeto." }], ["S", { n: "Sujeto", d: "va en nominativo y concuerda con el verbo." }],
    ...FUNCIONES.map(([k, n, , d]) => [k, { n, d }])]);
  const CAT = Object.fromEntries(CATEGORIAS);
  const etq = (k, v) => (RASGO_OPCIONES[k].find((x) => x[0] === v) || [, v])[1];
  const textoMorfo = (m) => [CAT[m.cat], ...Object.entries(m.r).map(([k, v]) => etq(k, v).toLowerCase())].join(", ");
  const caso = (m) => (m && m.r.caso ? etq("caso", m.r.caso).toLowerCase() : "");
  /* Qué suele ser cada caso, y en qué caso va cada función (para explicar los fallos) */
  const CASO_FN = { nom: "sujeto o atributo", voc: "vocativo", ac: "complemento directo, circunstancial o sujeto de una oración de infinitivo", gen: "complemento del nombre",
    dat: "complemento indirecto", abl: "circunstancial, agente o ablativo absoluto", loc: "circunstancial de lugar" };
  const CASO_DE = { CD: ["ac"], CI: ["dat"], CN: ["gen"], AT: ["nom"], VOC: ["voc"], AG: ["abl"], AA: ["abl"], CC: ["abl", "ac", "loc"], INF: ["ac"] };
  const PASO = { verbo: "Verbo", sujeto: "Sujeto", comp: "Complementos", trad: "Traducción" };
  const NOMINALES = ["N", "A", "Pr", "Pt", "Inf", "Ger"];

  const raiz = document.getElementById("practica");
  const guardado = PROGRESO.ajustes(ID);
  const est = { seccion: "practicar", niveles: Array.isArray(guardado.niveles) ? guardado.niveles : [], recientes: [], sesion: { n: 0, ok: 0 }, pedida: false, F: null };
  const repaso = () => est.seccion === "repaso";

  raiz.innerHTML = `
    <nav class="secciones" aria-label="Secciones del ejercicio">
      <button type="button" data-seccion="practicar">Practicar</button><button type="button" data-seccion="repaso">Repasar fallos <span id="n-fallos"></span></button><button type="button" data-seccion="progreso">Mi progreso</button>
    </nav>
    <div id="zona-ejercicio">
    <p class="suave" id="intro-repaso" hidden>Aquí vuelven las frases que no te han salido limpias (con la solución, o con más de dos fallos). Cada una desaparece cuando la haces bien y sin pistas.</p>
    <details class="panel" id="ajustes"><summary>Qué practicar <small id="resumen-filtros"></small></summary><div id="filtros"></div></details>
    <div class="col-izq"><section class="ficha" id="ficha" aria-live="polite"></section>
    <div id="hechos"></div></div>
    <div class="col-der"><section class="paso-trad" id="paso"></section>
    <div id="salida" aria-live="polite"></div></div>
    </div>
    <section class="panel" id="progreso" hidden><h3>Mi progreso</h3><div id="progreso-in"></div></section>`;
  const barra = document.createElement("div");
  barra.className = "acciones";
  barra.innerHTML = `<div class="in"><button type="button" id="b-pista">Pista</button><button type="button" id="b-solucion">Solución</button><button type="button" id="b-saltar">Otra</button><button type="button" class="principal" id="b-principal">Comprobar</button></div>`;
  document.body.appendChild(barra);
  document.querySelector("main").classList.add("con-barra");
  const $ = (id) => document.getElementById(id);

  /* ---------- elegir frase ---------- */
  function bolsa() {
    if (repaso()) { const fa = PROGRESO.de(ID).fallos; return TODAS.filter((F) => fa[F.id]); }
    return TODAS.filter((F) => !est.niveles.length || est.niveles.includes(String(F.n)));
  }
  function siguiente() {
    const b = bolsa();
    $("salida").innerHTML = ""; $("hechos").innerHTML = "";
    if (!b.length) { est.F = null; pintar(); return; }
    const nuevas = b.filter((F) => !est.recientes.includes(F.id));
    const pedida = !est.pedida && TODAS.find((x) => x.id === new URLSearchParams(location.search).get("f"));
    est.pedida = true;
    const F = pedida || barajar(nuevas.length ? nuevas : b)[0];
    est.recientes = [F.id, ...est.recientes].slice(0, Math.min(8, Math.floor(b.length / 2)));
    const A = analizarFrase(F), M = F.mo.map(leerMorfo), P = A.palabras, G = A.grupos;
    const verbos = P.map((p, i) => (p.f === "V" ? i : -1)).filter((i) => i >= 0), sujetos = P.map((p, i) => (p.f === "S" ? i : -1)).filter((i) => i >= 0);
    Object.assign(est, { F, A, M, verbos, sujetos, hecho: false, solucion: false, k: 0, hallados: new Set(), lab: {}, ko: null, malas: new Set(), errPaso: 0, pistas: 0, escrito: "", res: [], errores: 0, pistasTot: 0,
      pasos: [...(verbos.length ? [{ t: "verbo" }, { t: "sujeto" }] : []), ...G.map((g, i) => ({ t: "comp", g: i })).filter((p) => !["V", "S"].includes(G[p.g].f)), { t: "trad" }] });
    pintar();
  }

  /* ---------- pintar ---------- */
  function pintarFiltros() {
    $("filtros").innerHTML = `<div class="lab">Nivel</div><div class="fila">${NIVELES.map(([v, l]) =>
      `<button type="button" class="ch mini" data-nivel="${v}" aria-pressed="${est.niveles.includes(v)}">${v} · ${esc(l)}</button>`).join("")}</div>
      <p class="suave" style="margin:8px 0 0">Sin nada marcado, entran todas. Se guarda ${MARCA.aqui}.</p>`;
    $("resumen-filtros").textContent = est.niveles.length ? "Nivel " + [...est.niveles].sort().join(", ") : "Todo";
  }
  function pintarProgreso() {
    const p = PROGRESO.de(ID), nf = Object.keys(p.fallos).length;
    let h = p.n ? `<p>Has hecho <b>${p.n}</b> frase${p.n > 1 ? "s" : ""} y acertado <b>${p.ok}</b>${p.pista ? ` (${p.pista} con pista)` : ""}. Mejor racha sin fallos ni pistas: <b>${p.mejor}</b>.</p>`
      : `<p class="suave">Aún no has practicado aquí. Lo que hagas se guarda ${MARCA.aqui}.</p>`;
    const orden = { Paso: Object.values(PASO), Nivel: NIVELES.map(([v]) => "Nivel " + v) };
    for (const g of ["Paso", "Nivel"]) {
      const filas = orden[g].map((v) => [v, ...(p.cats[g + "|" + v] || [])]).filter((f) => f.length === 3);
      if (!filas.length) continue;
      h += `<div class="lab">${g === "Paso" ? "Por pasos (a la primera y sin pistas)" : "Por nivel"}</div><div class="barras">` + filas.map(([v, ok, n]) => {
        const pc = Math.round((100 * ok) / n), cl = n >= 3 ? (pc >= 80 ? "alta" : pc < 50 ? "baja" : "") : "";
        return `<div class="barra-fila"><span>${esc(v)}</span><span class="med"><i class="${cl}" style="width:${pc}%"></i></span><span>${ok}/${n}</span></div>`;
      }).join("") + `</div>`;
    }
    if (p.n) h += `<p class="suave">${nf ? `Tienes <b>${nf}</b> frase${nf > 1 ? "s" : ""} para repasar.` : ""}</p><button type="button" class="boton-texto" id="b-borrar">Borrar mi progreso</button>`;
    $("progreso-in").innerHTML = h;
  }
  const etiqueta = (g) => (g.f === "V" ? "Verbo" : g.f === "S" ? "Sujeto" : g.f === "CC" && g.sub ? "CC " + g.sub : g.f === "AA" ? "Abl. abs." : g.f === "INF" ? "Or. inf." : g.f === "VOC" ? "Vocativo" : g.f);
  function pintarFrase() {
    const { palabras, grupos } = est.A, P = est.pasos[est.k], actual = !est.hecho && P && P.t === "comp" ? P.g : -1;
    const tocable = !est.hecho && P && (P.t === "verbo" || P.t === "sujeto");
    return `<p class="frase">${palabras.map((p, i) => {
      const hecha = est.hallados.has(i) || est.lab[i];
      return `<button type="button" class="pal${hecha ? " hecha" : ""}${p.g === actual ? " actual" : ""}${est.ko === i ? " ko" : ""}" data-p="${i}"${tocable ? "" : ` tabindex="-1"`}>${esc(p.w)}${est.lab[i] ? `<small>${esc(est.lab[i])}</small>` : ""}</button>${p.punt ? `<span class="punt">${esc(p.punt)}</span>` : ""}`;
    }).join("")}</p>`;
  }
  function pintarPaso() {
    const P = est.pasos[est.k], G = est.A.grupos;
    const cab = (t) => `<div class="lab">Paso ${est.k + 1} de ${est.pasos.length} · ${t}</div>`;
    const chips = (clave, ops, extra = "") => `<div class="fila${extra}">${ops.map(([v, l, off]) => `<button type="button" class="ch" data-${clave}="${esc(v)}" aria-pressed="false"${off ? " disabled" : ""}>${esc(l)}</button>`).join("")}</div>`;
    if (P.t === "verbo") {
      const faltan = est.verbos.filter((i) => !est.hallados.has(i)).length;
      return cab("El verbo") + `<p class="pregunta">Toca ${est.verbos.length > 1 ? `los <b>verbos</b> de la frase (quedan ${faltan})` : `el <b>verbo</b> de la frase`}. Cada toque se corrige al momento.</p>`;
    }
    if (P.t === "sujeto") {
      const faltan = est.sujetos.filter((i) => !est.hallados.has(i)).length;
      return cab("El sujeto") + `<p class="pregunta">Toca ${est.sujetos.length > 1 ? `los <b>sujetos</b> (quedan ${faltan})` : `el <b>sujeto</b>`}. Si no está escrito, elige «No aparece».</p>` + chips("omitido", [["1", "No aparece: va en el verbo"]]);
    }
    if (P.t === "comp") return cab("Los complementos") + `<p class="pregunta">¿Qué función tiene <b class="lat">${esc(G[P.g].texto)}</b>?</p>`
      + chips("f", FUNCIONES.filter((x) => x[2] <= est.F.n).map(([k, n]) => [k, n, est.malas.has(k)]));
    return cab("La traducción") + `<p class="pregunta">Escribe tu traducción de la frase entera y pulsa «Comprobar» para compararla.</p>
      <textarea id="escrito" rows="3" placeholder="Tu traducción" aria-label="Tu traducción">${esc(est.escrito)}</textarea>`;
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
      $("paso").innerHTML = ""; $("hechos").innerHTML = "";
      $("b-principal").disabled = $("b-pista").disabled = $("b-saltar").disabled = $("b-solucion").disabled = true;
      return;
    }
    const acierto = est.hecho && !est.solucion && est.errores <= 2;
    $("ficha").className = "ficha" + (est.hecho ? (acierto ? " bien" : " mal") : "");
    $("ficha").innerHTML = `<p class="nivel-frase">Nivel ${est.F.n} · ${esc(NIVELES[est.F.n - 1][1])}${est.sesion.n ? ` · esta vez ${est.sesion.ok} de ${est.sesion.n}` : ""}</p>${pintarFrase()}`
      + (est.hecho ? `<p class="trad-final">${esc(est.F.es)}</p>` : "");
    $("paso").innerHTML = est.hecho ? "" : pintarPaso();
    const trad = !est.hecho && est.pasos[est.k].t === "trad";
    $("b-saltar").disabled = false;
    $("b-solucion").disabled = est.hecho;
    $("b-pista").disabled = est.hecho || est.pistas >= pistasDe().length;
    $("b-principal").disabled = !est.hecho && !trad;
    $("b-principal").textContent = est.hecho ? "Siguiente →" : "Comprobar";
    $("b-principal").classList.toggle("siguiente", est.hecho);
  }

  /* ---------- explicaciones y resúmenes ---------- */
  const w = (i) => `«${esc(est.A.palabras[i].w)}»`;
  const lema = (i) => (est.M[i] ? est.M[i].lema : "");
  /* Palabra «cabeza» de un grupo (la que lleva el caso): primero sustantivo, adjetivo, pronombre… */
  const cabeza = (g) => g.idx.find((i) => est.M[i] && NOMINALES.includes(est.M[i].cat)) ?? g.idx.find((i) => est.M[i]) ?? null;
  const prepDe = (g) => g.idx.find((i) => est.M[i] && est.M[i].cat === "Prep");
  function malVerbo(i) {
    const m = est.M[i];
    let t = `${w(i)} no es el verbo`;
    if (!m) t += `: acompaña a otra palabra.`;
    else if (m.cat === "Inf") t += `: es un infinitivo, no una forma personal.`;
    else if (m.cat === "Pt") t += `: es un participio, que se comporta como adjetivo.`;
    else t += `: es ${textoMorfo(m).toLowerCase()}.`;
    return t + ` El verbo lleva una desinencia personal (-o, -s, -t, -mus, -tis, -nt) y concuerda con el sujeto.`;
  }
  function malSujeto(i) {
    const f = est.A.palabras[i].f, m = est.M[i], c = caso(m);
    if (f === "V") return `${w(i)} es el verbo, no el sujeto. El sujeto es quien realiza la acción y va en nominativo.`;
    let t = `${w(i)} no es el sujeto.`;
    if (c && m.r.caso !== "nom") t += ` Está en ${c}, y el sujeto va en nominativo. Aquí hace de ${FN[f].n.toLowerCase()}.`;
    else if (c) t += ` Está en nominativo, pero aquí hace de ${FN[f].n.toLowerCase()}: ${FN[f].d}`;
    else if (m) t += ` Es ${CAT[m.cat].toLowerCase()}: no puede ser sujeto.`;
    else t += ` Acompaña a otra palabra.`;
    return t;
  }
  function malComp(c, gi) {
    const g = est.A.grupos[gi], h = cabeza(g), m = h != null ? est.M[h] : null, cs = caso(m), exige = CASO_DE[c] || [], pr = prepDe(g);
    let t = `No es ${FN[c].n.toLowerCase()}. ${FN[c].n}: ${FN[c].d}`;
    if (cs && exige.length && !exige.includes(m.r.caso)) t += ` Pero ${w(h)} está en ${cs}.`;
    else if (cs) t += ` ${w(h)} está en ${cs}, que encaja con varias funciones: mira también el sentido y el verbo.`;
    if (pr != null && c !== "CC" && c !== "AG") t += ` Lleva la preposición ${w(pr)}: preposición + caso suele dar un circunstancial.`;
    return t;
  }
  const quien = () => est.verbos.map((i) => w(i)).join(" y ");
  function resumenPaso(P) {
    const G = est.A.grupos;
    if (P.t === "verbo") return `<b>Verbo:</b> ` + est.verbos.map((i) => `${w(i)}${est.M[i] ? `, ${esc(textoMorfo(est.M[i]).toLowerCase())} (de ${esc(lema(i))})` : ""}`).join("; ") + `.`;
    if (P.t === "sujeto") return est.sujetos.length ? `<b>Sujeto:</b> ` + est.sujetos.map((i) => `${w(i)}${est.M[i] ? `, ${esc(textoMorfo(est.M[i]).toLowerCase())}` : ""}`).join("; ") + `; concuerda con el verbo.`
      : `<b>Sujeto:</b> no está escrito; lo da la desinencia de ${quien()}.`;
    if (P.t === "comp") { const g = G[P.g], h = cabeza(g), c = h != null ? caso(est.M[h]) : "";
      return `<b>«${esc(g.texto)}»:</b> ${esc(FN[g.f].n.toLowerCase())}${g.sub ? " de " + esc(g.sub) : ""}${c ? ` (${c})` : ""}; ${esc(FN[g.f].d)}`; }
    return `<b>Traducción:</b> «${esc(est.F.es)}»` + (est.F.propuesta ? `<br><span class="suave">Es una propuesta: no es literalmente la de tus apuntes de clase.</span>` : "")
      + (est.escrito ? `<br>Tú escribiste: «${esc(est.escrito)}». Compárala con la de arriba.` : "") + (est.F.nota ? `<br><span class="suave">${esc(est.F.nota)}</span>` : "");
  }

  /* ---------- pistas (suave → concreta → solución) ---------- */
  function pistasDe() {
    const P = est.pasos[est.k], G = est.A.grupos;
    if (!P || est.hecho) return [];
    if (P.t === "verbo") { const f = est.verbos.find((i) => !est.hallados.has(i));
      return ["Busca una forma con desinencia personal: -o/-m, -s, -t, -mus, -tis, -nt (en pasiva -r, -tur, -ntur…). Suele estar al final de la oración.",
        est.M[f] ? `El verbo que buscas es de la familia de «${esc(est.M[f].lema)}».` : "Es una palabra que va junto a otra forma verbal.", "Te lo marco y te explico por qué."]; }
    if (P.t === "sujeto") { const noms = est.A.palabras.filter((p, i) => est.M[i] && est.M[i].r.caso === "nom").length, v = est.M[est.verbos[0]];
      return [`El sujeto va en nominativo y concuerda con el verbo${v && v.r.numero ? ` (aquí, ${etq("numero", v.r.numero).toLowerCase()})` : ""}.`,
        noms ? `Hay ${noms} palabra${noms > 1 ? "s" : ""} en nominativo en la frase: no todas son sujeto.` : "En esta frase no hay ningún nominativo: ¿dónde queda el sujeto?",
        "Te lo marco y te explico por qué."]; }
    if (P.t === "comp") { const g = G[P.g], h = cabeza(g), m = h != null ? est.M[h] : null, pr = prepDe(g);
      return [pr != null ? `Fíjate en la preposición ${w(pr)} y en el caso de lo que la sigue.` : m ? `Fíjate en la terminación de ${w(h)}: ¿qué caso es?` : `Piensa en qué aporta «${esc(g.texto)}» a la frase.`,
        m ? `${w(h)} está en ${caso(m) || CAT[m.cat].toLowerCase()}${m.r.caso ? `: con ese caso suele ser ${CASO_FN[m.r.caso] || "otra función"}` : ""}.` : `Función: ${esc(FN[g.f].d)}`,
        "Te la marco y te explico por qué."]; }
    return ["Traduce por partes: primero cada verbo con su sujeto, luego los complementos, y al final júntalo con sentido.",
      (est.verbos.length ? `Verbo${est.verbos.length > 1 ? "s" : ""}: ${est.verbos.map((i) => est.M[i] ? esc(est.M[i].lema) : w(i)).join(", ")}. ${est.sujetos.length ? "Sujeto: " + est.sujetos.map(w).join(", ") + "." : "El sujeto va en la desinencia del verbo."}` : "Esta frase no tiene verbo: son vocativos y complementos que se traducen uno tras otro."),
      "Te enseño la traducción."];
  }
  function pista() {
    const l = pistasDe();
    if (est.pistas >= l.length) return;
    est.pistas++; est.pistasTot++;
    const P = est.pasos[est.k], G = est.A.grupos;
    if (est.pistas < l.length) { pintar(); $("salida").innerHTML = `<div class="caja">${l.slice(0, est.pistas).map((x) => `<p>${x}</p>`).join("")}</div>`; return; }
    // Última pista: se resuelve el paso (o una palabra del paso) con su explicación
    if (P.t === "verbo" || P.t === "sujeto") {
      const dest = P.t === "verbo" ? est.verbos : est.sujetos, i = dest.find((x) => !est.hallados.has(x));
      est.hallados.add(i); est.lab[i] = P.t === "verbo" ? "Verbo" : "Sujeto"; est.pistas = 0;
      $("salida").innerHTML = `<div class="caja"><p>${w(i)} es ${P.t === "verbo" ? "un verbo" : "el sujeto"}${est.M[i] ? `: ${esc(textoMorfo(est.M[i]).toLowerCase())}` : ""}.</p></div>`;
      if (dest.every((x) => est.hallados.has(x))) cerrarPaso(true); else pintar();
      return;
    }
    if (P.t === "comp") { $("salida").innerHTML = ""; est.lab[G[P.g].idx[G[P.g].idx.length - 1]] = etiqueta(G[P.g]); cerrarPaso(true); return; }
    est.escrito = $("escrito")?.value.trim() || ""; $("salida").innerHTML = ""; cerrarPaso(true);
  }

  /* ---------- avanzar ---------- */
  function cerrarPaso(conPista) {
    const P = est.pasos[est.k], G = est.A.grupos;
    est.res.push({ t: P.t, ok: est.errPaso === 0 && !conPista, pista: conPista });
    if (P.t === "verbo") est.verbos.forEach((i) => (est.lab[i] = "Verbo"));
    if (P.t === "sujeto") est.sujetos.forEach((i) => (est.lab[i] = "Sujeto"));
    if (P.t === "comp") est.lab[G[P.g].idx[G[P.g].idx.length - 1]] = etiqueta(G[P.g]);
    $("hechos").insertAdjacentHTML("beforeend", `<div class="caja bien"><p>✓ ${resumenPaso(P)}</p></div>`);
    est.k++; est.pistas = 0; est.malas = new Set(); est.errPaso = 0; est.ko = null;
    if (est.k >= est.pasos.length) terminar(false); else { $("salida").innerHTML = ""; pintar(); }
    requestAnimationFrame(() => (est.hecho ? $("ficha") : $("paso")).scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "nearest" }));
  }
  function fallo(html, ko = null) {
    est.errores++; est.errPaso++; est.ko = ko;
    pintar();
    $("salida").innerHTML = `<div class="caja mal"><p>✗ ${html}</p></div>`;
  }
  function tocarPalabra(i) {
    const P = est.pasos[est.k];
    if (est.hallados.has(i) || est.hecho) return;
    const dest = P.t === "verbo" ? est.verbos : P.t === "sujeto" ? est.sujetos : null;
    if (!dest) return;
    if (!dest.includes(i)) return fallo(P.t === "verbo" ? malVerbo(i) : malSujeto(i), i);
    est.hallados.add(i); est.ko = null; est.lab[i] = P.t === "verbo" ? "Verbo" : "Sujeto";
    if (dest.every((x) => est.hallados.has(x))) { $("salida").innerHTML = ""; cerrarPaso(est.pistas > 0); } else { $("salida").innerHTML = `<div class="caja bien"><p>✓ ${w(i)}. Sigue: quedan más.</p></div>`; pintar(); }
  }
  function elegirFuncion(c) {
    const P = est.pasos[est.k], g = est.A.grupos[P.g];
    if (c === g.f) return cerrarPaso(est.pistas > 0);
    est.malas.add(c);
    fallo(malComp(c, P.g));
  }
  function omitido() {
    if (est.sujetos.length) return fallo(`El sujeto sí aparece en la frase: busca un nominativo que concuerde con ${quien()}.`);
    cerrarPaso(est.pistas > 0);
  }
  function comprobarTrad() {
    est.escrito = $("escrito").value.trim();
    if (!est.escrito) { $("salida").innerHTML = `<div class="caja mal"><p>Escribe tu traducción antes de compararla. Si te atascas, usa «Pista».</p></div>`; return; }
    cerrarPaso(est.pistas > 0);
  }
  function terminar(porSolucion) {
    est.hecho = true; est.solucion = porSolucion;
    const acierto = !porSolucion && est.errores <= 2, conPista = est.pistasTot > 0;
    est.sesion.n++; if (acierto) est.sesion.ok++;
    PROGRESO.anotar(ID, { acierto, conPista, clave: est.F.id, cats: [["Nivel", "Nivel " + est.F.n]] });
    const p = PROGRESO.de(ID);
    for (const r of est.res) { const k = "Paso|" + PASO[r.t], c = p.cats[k] || [0, 0]; c[1]++; if (r.ok) c[0]++; p.cats[k] = c; }
    PROGRESO.guardar(ID, p);
    $("salida").innerHTML = `<div class="caja ${acierto ? "bien" : "mal"}"><p>${porSolucion ? "<b>Frase resuelta.</b> Esta frase volverá en «Repasar fallos»."
      : acierto ? (conPista ? "<b>Bien</b>, con alguna pista." : est.errores ? `<b>Bien</b>, con ${est.errores} fallo${est.errores > 1 ? "s" : ""}.` : "<b>¡Perfecta!</b> Todos los pasos a la primera.")
      : `<b>${est.errores} fallos.</b> Esta frase volverá en «Repasar fallos».`}</p></div>`;
    pintar();
  }

  /* ---------- solución: la frase hecha entera ---------- */
  function solucion() {
    if (est.hecho) return;
    const { palabras, grupos } = est.A, G = grupos;
    const filas = palabras.map((p, i) => {
      const m = est.M[i], g = G[p.g], f = FN[g.f];
      return `<tr><th><span class="lat">${esc(p.w)}</span></th><td>${m ? esc(textoMorfo(m)) + `<span>de ${esc(m.lema)}</span>` : `<span>va con la palabra anterior</span>`}</td><td>${esc(f.n)}${g.sub ? " de " + esc(g.sub) : ""}</td></tr>`;
    }).join("");
    $("hechos").insertAdjacentHTML("beforeend", `<div class="caja"><p><b>Solución</b></p><div class="tabla ancha"><table class="usos"><caption>Análisis de la frase</caption><tr><th>Palabra</th><td><b>Morfología</b></td><td><b>Función</b></td></tr>${filas}</table></div>
      <p><b>Traducción:</b> «${esc(est.F.es)}»</p>${est.F.propuesta ? `<p class="suave">Es una propuesta: no es literalmente la de tus apuntes de clase.</p>` : ""}${est.F.nota ? `<p class="suave">${esc(est.F.nota)}</p>` : ""}</div>`);
    palabras.forEach((p, i) => { est.hallados.add(i); });
    for (const g of G) est.lab[g.idx[g.idx.length - 1]] = etiqueta(g);
    est.res.push(...est.pasos.slice(est.k).map((P) => ({ t: P.t, ok: false, pista: true })));
    est.k = est.pasos.length - 1;
    terminar(true);
    requestAnimationFrame(() => $("hechos").lastElementChild.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "nearest" }));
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
    if (b.id === "b-borrar") { if (d.seguro) { PROGRESO.borrar(ID); pintar(); } else { d.seguro = "1"; b.textContent = "Pulsa otra vez para borrarlo todo"; } return; }
    if (est.hecho || !est.F) return;
    if (d.p !== undefined) tocarPalabra(+d.p);
    else if (d.omitido) omitido();
    else if (d.f) elegirFuncion(d.f);
  });
  raiz.addEventListener("input", (ev) => { if (ev.target.id === "escrito") est.escrito = ev.target.value; });
  $("b-pista").addEventListener("click", pista);
  $("b-solucion").addEventListener("click", solucion);
  $("b-saltar").addEventListener("click", () => { siguiente(); window.scrollTo(0, 0); });
  $("b-principal").addEventListener("click", () => { if (est.hecho) { siguiente(); window.scrollTo(0, 0); } else if (est.pasos[est.k].t === "trad") comprobarTrad(); });
  // En el ordenador: Intro pasa a la siguiente frase cuando ya está resuelta (Ctrl+Intro, desde comun/atajos.js, comprueba la traducción)
  document.addEventListener("keydown", (ev) => {
    if (ev.key !== "Enter" || ev.ctrlKey || ev.metaKey || !est.hecho || est.seccion === "progreso" || ev.target.closest?.("textarea, input, select, summary, button")) return;
    ev.preventDefault(); $("b-principal").click();
  });
  siguiente();
})();
