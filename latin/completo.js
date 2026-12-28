"use strict";
/* Análisis completo de una frase, como en el examen: 1) morfología de cada palabra, 2) sintaxis (se «pinta» la función
   de cada palabra, como subrayando en papel), 3) traducción propia, que se compara con la buena y se autoevalúa.
   Dos páginas usan este fichero (según data-modo de #completo):
   - práctica (completo.html): una frase cada vez, pistas opcionales, corrección al acabar cada fase, repaso de fallos.
   - examen (examen.html): 3 o 5 frases seguidas, sin pistas ni corrección hasta el final, cronómetro opcional,
     nota sobre 10 por fase y global, y hoja de resultados. Lo suspendido pasa al repaso de la práctica.
   Las frases y su análisis están en frases.js. */
(function () {
  const raiz = document.getElementById("completo");
  const EXAMEN = raiz.dataset.modo === "examen";
  const ID = "latin-completo", ID_EX = "latin-examen";
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const barajar = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const nota = (x) => (x == null ? "–" : (Math.round(x * 10) / 10).toLocaleString("es-ES"));
  const NIVELES = [["1", "Oraciones simples"], ["2", "Preposiciones y pasiva"], ["3", "Ablativo absoluto e infinitivo"], ["4", "Frases de clase"]];
  const TODAS = FRASES.concat(FRASES_CLASE);
  const FASES = ["Morfología", "Sintaxis", "Traducción"];
  const FN = Object.fromEntries([["V", "Verbo"], ["S", "Sujeto"], ...FUNCIONES.map(([k, n]) => [k, n])]);
  const FN_CORTA = { V: "Verbo", S: "Sujeto", CD: "CD", CI: "CI", CN: "CN", AT: "Atrib.", CC: "CC", VOC: "Voc.", AG: "Agente", AA: "Abl. abs.", INF: "Or. inf.", APOS: "Apos.", NX: "Nexo" };
  const CAT = Object.fromEntries(CATEGORIAS);
  const etq = (k, v) => (RASGO_OPCIONES[k].find((x) => x[0] === v) || [, v])[1];
  const textoMorfo = (m) => [CAT[m.cat], ...Object.entries(m.r).map(([k, v]) => etq(k, v).toLowerCase())].join(", ");
  const abrev = (m) => (Object.keys(m.r).length ? Object.values(m.r).join(" ") : CAT[m.cat]);

  /* ---------- una frase en curso ---------- */
  function nuevaFrase(F) {
    const A = analizarFrase(F);
    return { F, A, M: F.mo.map(leerMorfo), fase: 0, cur: F.mo.findIndex((x) => x !== "+"), pincel: null,
      m: {}, s: {}, t: "", auto: null, corr: [false, false, false], pistas: 0, pm: {}, conPista: new Set(), pt: 0 };
  }
  const morfables = (S) => S.M.map((m, i) => (m ? i : -1)).filter((i) => i >= 0);
  /* Grupos de rasgos que se piden para una palabra según la categoría elegida */
  const gruposDe = (S, i) => { const r = S.m[i], M = S.M[i]; return !r || !r.cat ? [] : r.cat === M.cat ? Object.keys(M.r) : RASGOS[r.cat]; };
  const completa = (S, i) => { const r = S.m[i]; return !!r && !!r.cat && gruposDe(S, i).every((k) => r.r[k]); };
  /* Puntos: la categoría y cada rasgo valen 1; con la categoría mal, los rasgos no cuentan */
  function puntosPalabra(S, i) {
    const M = S.M[i], r = S.m[i] || { r: {} }, total = 1 + Object.keys(M.r).length;
    if (r.cat !== M.cat) return [0, total];
    return [1 + Object.keys(M.r).filter((k) => r.r[k] === M.r[k]).length, total];
  }
  function notas(S) {
    const pm = morfables(S).map((i) => puntosPalabra(S, i)), okM = pm.reduce((a, x) => a + x[0], 0), totM = pm.reduce((a, x) => a + x[1], 0);
    const P = S.A.palabras, okS = P.filter((p, i) => S.s[i] === p.f).length;
    const m = (10 * okM) / totM, s = (10 * okS) / P.length, t = S.auto == null ? null : 10 * S.auto;
    return { m, s, t, g: t == null ? null : (m + s + t) / 3, okM, totM, okS, totS: P.length };
  }

  /* ---------- pintar las piezas ---------- */
  function htmlFrase(S, conCorreccion) {
    const f = S.fase;
    return `<p class="frase">${S.A.palabras.map((p, i) => {
      let cls = "pal", lab = "", pulsada = false, off = false;
      if (f === 0) {
        if (!S.M[i]) { off = true; lab = "↖"; cls += " sigue"; }
        else {
          pulsada = S.cur === i;
          if (completa(S, i)) { cls += " hecha"; lab = abrev(S.m[i]); }
          if (conCorreccion) { const [o, t] = puntosPalabra(S, i); cls += o === t ? " ok" : " ko"; }
        }
      } else if (f === 1) {
        const x = S.s[i];
        if (x) { cls += " hecha"; lab = FN_CORTA[x]; }
        if (S.conPista.has(i)) cls += " con-pista";
        if (conCorreccion) cls += x === p.f ? " ok" : " ko";
      } else off = true;
      return `<button type="button" class="${cls}" data-p="${i}" aria-pressed="${pulsada}"${off ? " disabled" : ""}>${esc(p.w)}${lab ? `<small>${esc(lab)}</small>` : ""}</button>${p.punt ? `<span class="punt">${esc(p.punt)}</span>` : ""}`;
    }).join("")}</p>`;
  }
  const chips = (attr, ops, actual, mini = true) => `<div class="fila">${ops.map(([v, l]) =>
    `<button type="button" class="ch${mini ? " mini" : ""}" data-${attr}="${esc(v)}" aria-pressed="${actual === v}">${esc(l)}</button>`).join("")}</div>`;
  function htmlPanel(S) {
    const F = S.F;
    if (S.fase === 0) {
      const i = S.cur, M = S.M[i], r = S.m[i] || { r: {} };
      let h = `<p class="pregunta">Analiza <b class="lat">${esc(S.A.palabras[i].w)}</b>${S.pm[i] ? ` <span class="suave">(de ${esc(M.lema)})</span>` : ""}. Toca otra palabra para cambiar.</p>`;
      h += `<div class="lab">Categoría</div>` + chips("cat", CATEGORIAS, r.cat);
      for (const k of gruposDe(S, i)) h += `<div class="lab">${RASGO_TITULO[k]}</div><div class="fila">${RASGO_OPCIONES[k].map(([v, l]) =>
        `<button type="button" class="ch mini" data-rasgo="${k}" data-val="${v}" aria-pressed="${r.r[k] === v}">${esc(l)}</button>`).join("")}</div>`;
      return h;
    }
    if (S.fase === 1) return `<p class="pregunta">Elige una función y toca las palabras que la tienen (como si subrayaras). Las preposiciones van con su grupo.</p>`
      + chips("pincel", [["V", "Verbo"], ["S", "Sujeto"], ...FUNCIONES.filter((x) => x[2] <= F.n).map(([k, n]) => [k, n])], S.pincel);
    return `<p class="pregunta">Escribe tu traducción. ${EXAMEN ? "La compararás con la buena al final." : "Luego la comparas con la buena."}</p>
      <textarea id="escrito" rows="3" placeholder="Tu traducción" aria-label="Tu traducción"${S.corr[2] ? " readonly" : ""}>${esc(S.t)}</textarea>`;
  }
  /* Corrección de cada fase */
  function corrMorf(S) {
    const filas = morfables(S).map((i) => {
      const M = S.M[i], r = S.m[i], [o, t] = puntosPalabra(S, i), w = S.A.palabras[i].w + (S.M[i + 1] === null ? " " + S.A.palabras[i + 1].w : "")
        + (S.M[i + 1] === null && S.M[i + 2] === null ? " " + S.A.palabras[i + 2].w : "");
      const tuya = !r || !r.cat ? "sin responder" : [CAT[r.cat], ...gruposDe(S, i).filter((k) => r.r[k]).map((k) => {
        const bien = r.cat === M.cat && r.r[k] === M.r[k]; return `<span class="${bien ? "" : "t-mal"}">${esc(etq(k, r.r[k]).toLowerCase())}</span>`; })].join(", ");
      return `<tr><th>${o === t ? "✓" : "✗"} <span class="lat">${esc(w)}</span></th><td>${esc(textoMorfo(M))}<span>de ${esc(M.lema)}</span>${o === t ? "" : `<span class="t-mal">Tú: ${r && r.cat && r.cat !== M.cat ? `<b>${esc(CAT[r.cat])}</b>` : tuya}</span>`}</td></tr>`;
    }).join("");
    return `<div class="tabla ancha"><table class="usos"><caption>Morfología</caption>${filas}</table></div>`;
  }
  function corrSint(S) {
    const P = S.A.palabras;
    const filas = S.A.grupos.map((g) => {
      const ok = g.idx.every((i) => S.s[i] === g.f), tuyas = [...new Set(g.idx.map((i) => S.s[i]))];
      const nom = FN[g.f] + (g.sub ? " de " + g.sub : "");
      return `<tr><th>${ok ? "✓" : "✗"} <span class="lat">${esc(g.texto)}</span></th><td>${esc(nom)}${ok ? "" : `<span class="t-mal">Tú: ${tuyas.map((x) => (x ? FN[x] : "sin marcar")).join(" / ")}</span>`}</td></tr>`;
    }).join("");
    const esquema = typeof ESQUEMA !== "undefined" ? `<div class="lab" style="margin-top:12px">Esquema</div>${ESQUEMA.sintaxis(S.F)}` : "";
    return `<div class="tabla ancha"><table class="usos"><caption>Sintaxis</caption>${filas}</table></div>${esquema}`;
  }
  function corrTrad(S, conAuto) {
    return `<div class="caja"><p><b>Traducción:</b> «${esc(S.F.es)}»</p>${S.F.propuesta ? `<p class="suave">Esta traducción es una propuesta: no es literalmente la de tus apuntes de clase.</p>` : ""}${S.t ? `<p>Tú: «${esc(S.t)}»</p>` : `<p class="t-mal">No escribiste traducción.</p>`}${S.F.nota ? `<p class="suave">${esc(S.F.nota)}</p>` : ""}${
      conAuto ? `<div class="lab">¿Cómo te ha salido?</div>` + chips("auto", [["1", "Bien"], ["0.5", "Regular"], ["0", "Mal"]], S.auto == null ? null : String(S.auto), false) : ""}</div>`;
  }

  /* ---------- pistas (solo en práctica) ---------- */
  function pista(S) {
    S.pistas++;
    if (S.fase === 0) {
      const i = S.cur, M = S.M[i], n = (S.pm[i] || 0) + 1; S.pm[i] = n;
      if (n === 2) S.m[i] = { cat: M.cat, r: { ...(S.m[i] && S.m[i].cat === M.cat ? S.m[i].r : {}) } };
      if (n >= 3) S.m[i] = { cat: M.cat, r: { ...M.r } };
      return n === 1 ? `Es de «${M.lema}».` : n === 2 ? `Es ${CAT[M.cat].toLowerCase()}.` : `Es ${textoMorfo(M).toLowerCase()}.`;
    }
    if (S.fase === 1) {
      const i = S.A.palabras.findIndex((p, k) => S.s[k] !== p.f);
      if (i < 0) return "Ya está todo bien marcado.";
      const p = S.A.palabras[i]; S.s[i] = p.f; S.conPista.add(i);
      return `«${p.w}»: ${FN[p.f]}.`;
    }
    S.pt++;
    if (!S.F.malas) return S.F.nota || "Traduce por cláusulas: primero cada verbo con su sujeto, luego los complementos.";
    if (S.pt === 1) return `El verbo se traduce «${S.F.v[0]}».` + (S.F.nota ? " " + S.F.nota : "");
    return "Una de estas es la buena: " + barajar([S.F.es, ...S.F.malas]).map((x) => `«${x}»`).join(" · ");
  }
  const pistasLibres = (S) => (S.fase === 0 ? (S.pm[S.cur] || 0) < 3 : S.fase === 1 ? S.A.palabras.some((p, k) => S.s[k] !== p.f) : S.pt < 2);

  /* ---------- tocar la frase y las fichas ---------- */
  function tocar(S, d) {
    if (d.p !== undefined) {
      const i = +d.p;
      if (S.fase === 0 && S.M[i]) S.cur = i;
      else if (S.fase === 1) { if (!S.pincel) return "Elige primero una función."; S.s[i] = S.s[i] === S.pincel ? undefined : S.pincel; S.conPista.delete(i); }
      return true;
    }
    if (d.cat) { const r = S.m[S.cur]; S.m[S.cur] = r && r.cat === d.cat ? r : { cat: d.cat, r: {} }; avanzar(S); return true; }
    if (d.rasgo) { (S.m[S.cur] = S.m[S.cur] || { r: {} }).r[d.rasgo] = d.val; avanzar(S); return true; }
    if (d.pincel) { S.pincel = d.pincel; return true; }
    return false;
  }
  /* Al completar una palabra, pasa a la siguiente sin hacer */
  function avanzar(S) {
    if (!completa(S, S.cur)) return;
    const L = morfables(S), k = L.indexOf(S.cur);
    const sig = [...L.slice(k + 1), ...L.slice(0, k)].find((i) => !completa(S, i));
    if (sig !== undefined) S.cur = sig;
  }
  const faltan = (S) => (S.fase === 0 ? morfables(S).filter((i) => !completa(S, i)).length : S.fase === 1 ? S.A.palabras.filter((p, i) => !S.s[i]).length : 0);

  const $ = (id) => document.getElementById(id);
  const barra = document.createElement("div");
  barra.className = "acciones";
  document.body.appendChild(barra);
  document.querySelector("main").classList.add("con-barra");
  const fasesHtml = (S) => `<ol class="fases">${FASES.map((f, i) => `<li class="${i === S.fase ? "actual" : i < S.fase ? "hecha" : ""}">${f}</li>`).join("")}</ol>`;
  const subir = (el) => requestAnimationFrame(() => el && el.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "nearest" }));
  const guardarTexto = (S) => { const t = $("escrito"); if (t && S.fase === 2) S.t = t.value.trim(); };

  /* Anota una frase terminada en el progreso de la práctica (también las del examen) */
  function anotar(S, conPista) {
    const n = notas(S), acierto = n.g >= 7;
    PROGRESO.anotar(ID, { acierto, conPista, clave: S.F.id, cats: [["Nivel", "Nivel " + S.F.n]] });
    const p = PROGRESO.de(ID);
    for (const [k, ok, tot] of [["Morfología", n.okM, n.totM], ["Sintaxis", n.okS, n.totS], ["Traducción", S.auto, 1]]) {
      const c = p.cats["Fase|" + k] || [0, 0]; c[0] += ok; c[1] += tot; p.cats["Fase|" + k] = c;
    }
    p.notas = (p.notas || 0) + n.g;
    PROGRESO.guardar(ID, p);
  }

  /* ================= PRÁCTICA ================= */
  function practica() {
    const aj = PROGRESO.ajustes(ID);
    const est = { seccion: "practicar", niveles: Array.isArray(aj.niveles) ? aj.niveles : [], recientes: [], S: null, aviso: "" };
    raiz.innerHTML = `
      <nav class="secciones" aria-label="Secciones del ejercicio">
        <button type="button" data-seccion="practicar">Practicar</button><button type="button" data-seccion="repaso">Repasar fallos <span id="n-fallos"></span></button><button type="button" data-seccion="progreso">Mi progreso</button>
      </nav>
      <div id="zona-ejercicio">
      <p class="suave" id="intro-repaso" hidden>Aquí vuelven las frases que te han salido por debajo de 7. Cada una desaparece cuando la sacas con 7 o más sin pistas.</p>
      <details class="panel" id="ajustes"><summary>Qué practicar <small id="resumen-filtros"></small></summary><div id="filtros"></div></details>
      <div id="fases"></div>
      <div class="col-izq"><section class="ficha" id="ficha" aria-live="polite"></section></div>
      <div class="col-der"><section class="paso-trad" id="paso"></section>
      <div id="salida" aria-live="polite"></div>
      <div id="hechos"></div></div>
      </div>
      <section class="panel" id="progreso" hidden><h3>Mi progreso</h3><div id="progreso-in"></div></section>`;
    barra.innerHTML = `<div class="in"><button type="button" id="b-pista">Pista</button><button type="button" id="b-saltar">Otra frase</button><button type="button" class="principal" id="b-principal">Comprobar</button></div>`;
    const repaso = () => est.seccion === "repaso";
    if (new URLSearchParams(location.search).get("f")) { const e = document.querySelector(".enlace-teoria"); if (e) e.insertAdjacentHTML("afterbegin", `<a href="frases-clase.html">← Elegir otra frase de clase</a> · <a href="analisis.html?f=${encodeURIComponent(new URLSearchParams(location.search).get("f"))}">Ver el análisis en esquema</a> · `); }
    function bolsa() {
      if (repaso()) { const fa = PROGRESO.de(ID).fallos; return TODAS.filter((F) => fa[F.id]); }
      return TODAS.filter((F) => !est.niveles.length || est.niveles.includes(String(F.n)));
    }
    function siguiente() {
      const b = bolsa();
      $("salida").innerHTML = ""; $("hechos").innerHTML = "";
      if (!b.length) { est.S = null; pintar(); return; }
      const nuevas = b.filter((F) => !est.recientes.includes(F.id));
      const pedida = !est.pedida && TODAS.find((x) => x.id === new URLSearchParams(location.search).get("f"));
      est.pedida = true;
      const F = pedida || barajar(nuevas.length ? nuevas : b)[0];
      est.recientes = [F.id, ...est.recientes].slice(0, Math.min(8, Math.floor(b.length / 2)));
      est.S = nuevaFrase(F);
      pintar();
    }
    function pintarProgreso() {
      const p = PROGRESO.de(ID), nf = Object.keys(p.fallos).length;
      let h = p.n ? `<p>Has analizado <b>${p.n}</b> frase${p.n > 1 ? "s" : ""}, con una nota media de <b>${nota((p.notas || 0) / p.n)}</b>. Con 7 o más: <b>${p.ok}</b>${p.pista ? ` (${p.pista} con pista)` : ""}.</p>`
        : `<p class="suave">Aún no has practicado aquí. Lo que hagas (también en el modo examen) se guarda ${MARCA.aqui}.</p>`;
      for (const [g, tit, orden] of [["Fase", "Por fases (aciertos)", FASES], ["Nivel", "Por nivel (frases con 7 o más sin pista)", NIVELES.map(([v]) => "Nivel " + v)]]) {
        const filas = orden.map((v) => [v, ...(p.cats[g + "|" + v] || [])]).filter((f) => f.length === 3);
        if (!filas.length) continue;
        h += `<div class="lab">${tit}</div><div class="barras">` + filas.map(([v, ok, n]) => {
          const pc = Math.round((100 * ok) / n), cl = n >= 3 ? (pc >= 80 ? "alta" : pc < 50 ? "baja" : "") : "";
          return `<div class="barra-fila"><span>${esc(v)}</span><span class="med"><i class="${cl}" style="width:${pc}%"></i></span><span>${pc}%</span></div>`;
        }).join("") + `</div>`;
      }
      if (p.n) h += `<p class="suave">${nf ? `Tienes <b>${nf}</b> frase${nf > 1 ? "s" : ""} para repasar.` : ""}</p><button type="button" class="boton-texto" id="b-borrar">Borrar mi progreso</button>`;
      $("progreso-in").innerHTML = h;
    }
    function pintar() {
      $("filtros").innerHTML = `<div class="lab">Nivel</div><div class="fila">${NIVELES.map(([v, l]) =>
        `<button type="button" class="ch mini" data-nivel="${v}" aria-pressed="${est.niveles.includes(v)}">${v} · ${esc(l)}</button>`).join("")}</div>
        <p class="suave" style="margin:8px 0 0">Sin nada marcado, entran todas. Se guarda ${MARCA.aqui}.</p>`;
      $("resumen-filtros").textContent = est.niveles.length ? "Nivel " + [...est.niveles].sort().join(", ") : "Todo";
      pintarProgreso();
      const nf = Object.keys(PROGRESO.de(ID).fallos).length;
      for (const b of raiz.querySelectorAll("[data-seccion]")) b.setAttribute("aria-current", b.dataset.seccion === est.seccion ? "page" : "false");
      $("n-fallos").textContent = nf ? `(${nf})` : "";
      const enProgreso = est.seccion === "progreso";
      $("zona-ejercicio").hidden = enProgreso; $("progreso").hidden = !enProgreso; barra.hidden = enProgreso;
      $("ajustes").hidden = repaso(); $("intro-repaso").hidden = !repaso();
      const S = est.S;
      if (!S) {
        $("ficha").className = "ficha"; $("fases").innerHTML = ""; $("paso").innerHTML = "";
        $("ficha").innerHTML = `<p class="significado" style="font-size:1rem">${repaso() ? "No tienes frases por repasar. ¡Bien! Las que te salgan por debajo de 7 aparecerán aquí." : "No hay frases con lo que has elegido en «Qué practicar»."}</p>`;
        $("b-principal").disabled = $("b-pista").disabled = $("b-saltar").disabled = true;
        return;
      }
      const corr = S.corr[S.fase], fin = S.fase === 2 && S.auto != null;
      $("fases").innerHTML = fasesHtml(S);
      $("ficha").className = "ficha" + (fin ? (notas(S).g >= 7 ? " bien" : " mal") : "");
      $("ficha").innerHTML = `<p class="nivel-frase">Nivel ${S.F.n} · ${esc(NIVELES[S.F.n - 1][1])}</p>${htmlFrase(S, corr)}`;
      $("paso").innerHTML = corr && S.fase < 2 ? "" : htmlPanel(S);
      const bp = $("b-principal");
      bp.disabled = S.fase === 2 && S.corr[2] && S.auto == null;
      bp.textContent = !corr ? "Comprobar" : S.fase === 0 ? "Sintaxis →" : S.fase === 1 ? "Traducción →" : "Siguiente frase →";
      bp.classList.toggle("siguiente", corr);
      $("b-pista").disabled = corr || !pistasLibres(S);
      $("b-saltar").disabled = false;
    }
    function principal() {
      const S = est.S;
      if (!S) return;
      guardarTexto(S);
      if (!S.corr[S.fase]) {
        const f = faltan(S);
        if (f && S.fase < 2) { $("salida").innerHTML = `<div class="caja mal"><p>Te falta${f > 1 ? "n" : ""} ${f} palabra${f > 1 ? "s" : ""}. Complétala${f > 1 ? "s" : ""} antes de comprobar.</p></div>`; subir($("salida")); return; }
        if (S.fase === 2 && !S.t) { $("salida").innerHTML = `<div class="caja mal"><p>Escribe tu traducción antes de compararla.</p></div>`; return; }
        S.corr[S.fase] = true;
        const n = notas(S);
        $("salida").innerHTML = "";
        if (S.fase === 0) $("hechos").insertAdjacentHTML("beforeend", `<div class="caja ${n.okM === n.totM ? "bien" : "mal"}"><p><b>Nota: ${nota(n.m)}</b> (${n.okM} de ${n.totM} rasgos)</p>${corrMorf(S)}</div>`);
        if (S.fase === 1) $("hechos").insertAdjacentHTML("beforeend", `<div class="caja ${n.okS === n.totS ? "bien" : "mal"}"><p><b>Nota: ${nota(n.s)}</b> (${n.okS} de ${n.totS} palabras)</p>${corrSint(S)}</div>`);
        if (S.fase === 2) $("salida").innerHTML = corrTrad(S, true);
        pintar(); subir(S.fase === 2 ? $("salida") : $("hechos").lastElementChild);
        return;
      }
      if (S.fase < 2) { S.fase++; $("salida").innerHTML = ""; pintar(); window.scrollTo(0, 0); return; }
      siguiente(); window.scrollTo(0, 0);
    }
    function autoevaluar(v) {
      const S = est.S, primera = S.auto == null;
      S.auto = +v;
      const n = notas(S);
      if (primera) anotar(S, S.pistas > 0);
      $("salida").innerHTML = corrTrad(S, true) + `<div class="caja ${n.g >= 7 ? "bien" : "mal"}"><p><b>Nota de la frase: ${nota(n.g)}</b> · morfología ${nota(n.m)} · sintaxis ${nota(n.s)} · traducción ${nota(n.t)}${S.pistas ? ` · con ${S.pistas} pista${S.pistas > 1 ? "s" : ""}` : ""}</p>${
        n.g < 7 ? "<p>Esta frase volverá en «Repasar fallos».</p>" : ""}</div>`;
      for (const b of $("salida").querySelectorAll("[data-auto]")) b.disabled = true;
      pintar();
    }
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
      const S = est.S;
      if (!S) return;
      if (d.auto !== undefined) { if (S.auto == null) autoevaluar(d.auto); return; }
      if (S.corr[S.fase]) return;
      const r = tocar(S, d);
      if (typeof r === "string") { $("salida").innerHTML = `<div class="caja"><p>${esc(r)}</p></div>`; return; }
      if (r) { if (S.fase < 2) $("salida").innerHTML = ""; pintar(); }
    });
    raiz.addEventListener("input", (ev) => { if (ev.target.id === "escrito" && est.S) est.S.t = ev.target.value.trim(); });
    $("b-pista").addEventListener("click", () => {
      const S = est.S; if (!S || S.corr[S.fase] || !pistasLibres(S)) return;
      guardarTexto(S);
      const t = pista(S); avanzar(S); pintar();
      $("salida").innerHTML = `<div class="caja"><p>${esc(t)}</p></div>`;
    });
    $("b-saltar").addEventListener("click", () => { siguiente(); window.scrollTo(0, 0); });
    $("b-principal").addEventListener("click", principal);
    siguiente();
  }

  /* ================= EXAMEN ================= */
  function examen() {
    const aj = PROGRESO.ajustes(ID_EX);
    const est = { n: aj.n || 3, niveles: Array.isArray(aj.niveles) ? aj.niveles : [], min: aj.min ?? 0, lista: [], k: 0, fin: 0, reloj: null, terminado: false, guardado: false };
    function preparar() {
      clearInterval(est.reloj);
      barra.hidden = true;
      const hist = PROGRESO.de(ID_EX).historial || [];
      const op = (attr, ops, act) => `<div class="fila">${ops.map(([v, l]) => `<button type="button" class="ch" data-${attr}="${v}" aria-pressed="${String(act) === String(v)}">${esc(l)}</button>`).join("")}</div>`;
      raiz.innerHTML = `<section class="panel">
        <h3 style="margin-top:0">Preparar el examen</h3>
        <p class="suave">Como en el examen: en cada frase, primero la morfología de cada palabra, luego la sintaxis y al final la traducción. Sin pistas ni corrección hasta el final.</p>
        <div class="lab">Frases</div>${op("num", [[3, "3 frases"], [5, "5 frases"]], est.n)}
        <div class="lab">Nivel</div><div class="fila">${NIVELES.map(([v, l]) => `<button type="button" class="ch mini" data-nivel="${v}" aria-pressed="${est.niveles.includes(v)}">${v} · ${esc(l)}</button>`).join("")}</div>
        <p class="suave" style="margin:6px 0 0">Sin nivel marcado, entran todos.</p>
        <div class="lab">Cronómetro</div>${op("min", [[0, "Sin tiempo"], [15, "15 min"], [30, "30 min"], [45, "45 min"]], est.min)}
        <p style="margin:16px 0 0"><button type="button" class="boton-grande" id="b-empezar">Empezar el examen</button></p>
      </section>${hist.length ? `<section class="panel"><h3 style="margin-top:0">Tus últimos exámenes</h3><div class="barras">${hist.map((x) =>
        `<div class="barra-fila"><span>${esc(new Date(x.f).toLocaleDateString("es-ES", { day: "numeric", month: "short" }))} · ${x.n} fr.</span><span class="med"><i class="${x.nota >= 8 ? "alta" : x.nota < 5 ? "baja" : ""}" style="width:${x.nota * 10}%"></i></span><span>${nota(x.nota)}</span></div>`).join("")}</div></section>` : ""}`;
    }
    function empezar() {
      PROGRESO.ajustes(ID_EX, { n: est.n, niveles: est.niveles, min: est.min });
      let b = TODAS.filter((F) => !est.niveles.length || est.niveles.includes(String(F.n)));
      est.lista = barajar(b).slice(0, est.n).sort((x, y) => x.n - y.n).map(nuevaFrase);
      est.k = 0; est.terminado = false; est.guardado = false;
      est.fin = est.min ? Date.now() + est.min * 60000 : 0;
      raiz.innerHTML = `<p class="estado-examen"><span id="donde"></span><span id="reloj"></span></p><div id="fases"></div>
        <section class="ficha" id="ficha"></section><section class="paso-trad" id="paso"></section><div id="salida" aria-live="polite"></div>`;
      barra.innerHTML = `<div class="in"><button type="button" id="b-terminar">Terminar</button><button type="button" class="principal" id="b-principal">Siguiente</button></div>`;
      barra.hidden = false;
      $("b-principal").addEventListener("click", principal);
      $("b-terminar").addEventListener("click", (ev) => {
        const b = ev.currentTarget;
        if (b.dataset.seguro) terminar(); else { b.dataset.seguro = "1"; b.textContent = "¿Seguro? Pulsa otra vez"; setTimeout(() => { if (b.isConnected) { delete b.dataset.seguro; b.textContent = "Terminar"; } }, 4000); }
      });
      if (est.fin) { est.reloj = setInterval(tic, 1000); tic(); }
      pintar(); window.scrollTo(0, 0);
    }
    function tic() {
      const q = Math.max(0, Math.round((est.fin - Date.now()) / 1000)), r = $("reloj");
      if (r) { r.textContent = `⏱ ${Math.floor(q / 60)}:${String(q % 60).padStart(2, "0")}`; r.classList.toggle("poco", q < 120); }
      if (!q) terminar();
    }
    function pintar() {
      const S = est.lista[est.k];
      $("donde").textContent = `Frase ${est.k + 1} de ${est.lista.length} · ${FASES[S.fase]}`;
      $("fases").innerHTML = fasesHtml(S);
      $("ficha").className = "ficha";
      $("ficha").innerHTML = htmlFrase(S, false);
      $("paso").innerHTML = htmlPanel(S);
      const ultima = est.k === est.lista.length - 1;
      $("b-principal").textContent = S.fase === 0 ? "Sintaxis →" : S.fase === 1 ? "Traducción →" : ultima ? "Terminar y corregir" : "Siguiente frase →";
    }
    function principal() {
      const S = est.lista[est.k];
      guardarTexto(S);
      const f = faltan(S);
      if (f && !$("salida").dataset.avisado) {
        $("salida").dataset.avisado = "1";
        $("salida").innerHTML = `<div class="caja"><p>Te falta${f > 1 ? "n" : ""} ${f} palabra${f > 1 ? "s" : ""}. Pulsa otra vez para seguir igualmente.</p></div>`; return;
      }
      $("salida").innerHTML = ""; delete $("salida").dataset.avisado;
      if (S.fase < 2) S.fase++;
      else if (est.k < est.lista.length - 1) est.k++;
      else return terminar();
      pintar(); window.scrollTo(0, 0);
    }
    function terminar() {
      if (est.terminado) return;
      est.terminado = true; clearInterval(est.reloj);
      const S = est.lista[est.k]; if (S) guardarTexto(S);
      barra.hidden = true;
      resultados();
    }
    function resultados() {
      const L = est.lista, N = L.map(notas), todas = L.every((S) => S.auto != null);
      const media = (k) => N.reduce((a, n) => a + (n[k] ?? 0), 0) / N.length;
      // Lo que más se falla: rasgos de morfología y funciones de sintaxis
      const fallos = {};
      const suma = (k) => (fallos[k] = (fallos[k] || 0) + 1);
      for (const S of L) {
        for (const i of morfables(S)) { const M = S.M[i], r = S.m[i] || { r: {} }; if (r.cat !== M.cat) suma("Categoría"); else for (const k of Object.keys(M.r)) if (r.r[k] !== M.r[k]) suma(RASGO_TITULO[k]); }
        S.A.palabras.forEach((p, i) => { if (S.s[i] !== p.f) suma(FN[p.f]); });
      }
      const top = Object.entries(fallos).sort((a, b) => b[1] - a[1]).slice(0, 5);
      raiz.innerHTML = `<section class="ficha ${todas ? (media("g") >= 5 ? "bien" : "mal") : ""}">
        <p class="nivel-frase">Resultado del examen</p>
        <p class="nota-grande">${todas ? nota(media("g")) : "…"}<small>/ 10</small></p>
        <p class="significado">Morfología ${nota(media("m"))} · Sintaxis ${nota(media("s"))} · Traducción ${todas ? nota(media("t")) : "pendiente"}</p>
        ${todas ? "" : `<p class="pedido">Compara cada traducción con la buena y di cómo te ha salido para tener la nota final.</p>`}
      </section>
      ${top.length ? `<div class="caja"><p><b>Lo que más has fallado:</b> ${top.map(([k, n]) => `${esc(k)} (${n})`).join(", ")}.</p></div>` : `<div class="caja bien"><p>Morfología y sintaxis sin un solo fallo.</p></div>`}
      ${L.map((S, j) => `<details class="panel resultado"${S.auto == null ? " open" : ""}><summary>Frase ${j + 1}${N[j].g == null ? " · falta tu autoevaluación" : ` · <small>${nota(N[j].g)}</small>`}<span class="lat">${esc(S.F.la.replace(/\/[A-Z]+(\.[a-zñáéíóú]+)?/g, ""))}</span></summary>
        <p class="suave">Morfología ${nota(N[j].m)} · Sintaxis ${nota(N[j].s)} · Traducción ${nota(N[j].t)}</p>
        <div data-frase="${j}">${corrTrad(S, true)}</div>${corrMorf(S)}${corrSint(S)}</details>`).join("")}
      ${est.guardado ? `<p class="suave">Guardado en tu progreso. Las frases por debajo de 7 están en «Repasar fallos» de Análisis completo.</p>` : ""}
      <p><button type="button" class="boton-grande" id="b-otro">Hacer otro examen</button></p>`;
      raiz.querySelectorAll("[data-frase]").forEach((c) => { const S = L[+c.dataset.frase]; if (S.auto != null) c.querySelectorAll("[data-auto]").forEach((b) => (b.disabled = est.guardado)); });
      if (todas && !est.guardado) {
        est.guardado = true;
        L.forEach((S) => anotar(S, false));
        const p = PROGRESO.de(ID_EX);
        p.historial = [{ f: new Date().toISOString(), nota: Math.round(media("g") * 10) / 10, n: L.length }, ...(p.historial || [])].slice(0, 10);
        PROGRESO.guardar(ID_EX, p);
        resultados();
      }
    }
    raiz.addEventListener("click", (ev) => {
      const b = ev.target.closest("button");
      if (!b) return;
      const d = b.dataset;
      if (d.num) { est.n = +d.num; preparar(); return; }
      if (d.min !== undefined) { est.min = +d.min; preparar(); return; }
      if (d.nivel) { est.niveles = est.niveles.includes(d.nivel) ? est.niveles.filter((x) => x !== d.nivel) : [...est.niveles, d.nivel]; preparar(); return; }
      if (b.id === "b-empezar") { empezar(); return; }
      if (b.id === "b-otro") { preparar(); window.scrollTo(0, 0); return; }
      if (d.auto !== undefined) { const c = b.closest("[data-frase]"); if (c && !est.guardado) { est.lista[+c.dataset.frase].auto = +d.auto; const y = scrollY; resultados(); window.scrollTo(0, y); } return; }
      if (est.terminado) return;
      const S = est.lista[est.k];
      const r = tocar(S, d);
      if (typeof r === "string") { $("salida").innerHTML = `<div class="caja"><p>${esc(r)}</p></div>`; return; }
      if (r) pintar();
    });
    raiz.addEventListener("input", (ev) => { if (ev.target.id === "escrito" && !est.terminado) est.lista[est.k].t = ev.target.value.trim(); });
    preparar();
  }

  if (EXAMEN) examen(); else practica();
})();
