"use strict";
/* Estudio de las 30 preguntas de El Mundo de la Biblia (datos en estudio-datos.js): cada pregunta se puede leer, recordar
   y comparar con la respuesta, rellenar con huecos y reordenar; y un repaso espaciado (cajas de Leitner) dice cada día qué
   preguntas tocan. Progreso en este dispositivo (comun/progreso.js, ejercicio «biblia-estudio», dentro de ajustes). */
(function () {
  const ID = "biblia-estudio";
  const P = BIB_PREGUNTAS;
  const INT = [0, 1, 3, 7, 15, 30];                 // días hasta el siguiente repaso según la caja (0 = hoy otra vez)
  const NUEVAS = 3;                                  // preguntas nuevas que se añaden cada día a «Hoy toca»
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const azar = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const raiz = $("estudio");

  /* ---------- fechas y progreso ---------- */
  const fecha = (d) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  const hoy = () => fecha(new Date());
  const mas = (f, n) => { const d = new Date(f + "T00:00:00"); d.setDate(d.getDate() + n); return fecha(d); };
  const entre = (a, b) => Math.round((new Date(b + "T00:00:00") - new Date(a + "T00:00:00")) / 864e5);
  const datos = () => { const a = PROGRESO.ajustes(ID); return { cards: a.cards || {}, nuevasHoy: a.nuevasHoy && a.nuevasHoy.f === hoy() ? a.nuevasHoy : { f: hoy(), n: [] } }; };
  const guardar = (d) => PROGRESO.ajustes(ID, d);
  const carta = (n) => datos().cards["p" + n] || null;
  const MOMENTOS = ["Otra vez", "Difícil", "Bien", "Fácil"];
  function nuevaCaja(c, nota) {
    if (nota === 0) return 0;
    if (nota === 1) return Math.max(1, c);
    return Math.min(5, c + (nota === 3 ? 2 : 1));
  }
  const diasHasta = (c, nota) => { const k = nuevaCaja(c, nota); return nota === 1 ? Math.max(1, Math.round(INT[k] / 2)) : INT[k]; };
  const lenguaje = (d) => d === 0 ? "hoy" : d === 1 ? "mañana" : "en " + d + " días";
  function valorar(n, nota, extra) {
    const d = datos(), c0 = d.cards["p" + n] || { c: 0, n: 0, m: {} };
    const c = nuevaCaja(c0.c, nota), dias = diasHasta(c0.c, nota);
    d.cards["p" + n] = { ...c0, c, v: mas(hoy(), dias), u: hoy(), n: c0.n + 1, m: { ...c0.m, ...(extra || {}) } };
    guardar(d);
    return dias;
  }
  function anotarModo(n, modo, nota) {            // guarda cuánto salió en un modo sin tocar el calendario
    const d = datos(), c0 = d.cards["p" + n];
    if (!c0) return;
    c0.m = { ...c0.m, [modo]: nota };
    guardar(d);
  }
  const estado = (n) => { const c = carta(n); return !c ? "nueva" : c.v <= hoy() ? "toca" : c.c >= 4 ? "dominada" : "al-dia"; };
  const hechasHoy = () => P.filter((q) => { const c = carta(q.n); return c && c.u === hoy(); }).length;
  function colaHoy(conNuevas) {
    const d = datos();
    const toca = P.filter((q) => { const c = d.cards["p" + q.n]; return c && c.v <= hoy(); }).sort((a, b) => d.cards["p" + a.n].v.localeCompare(d.cards["p" + b.n].v) || a.n - b.n).map((q) => q.n);
    const ya = d.nuevasHoy.n;                       // las nuevas de hoy que se eligieron y aún no están vistas
    const nuevas = P.filter((q) => !d.cards["p" + q.n]).map((q) => q.n);
    const pend = nuevas.filter((n) => ya.includes(n));
    const resto = nuevas.filter((n) => !ya.includes(n));
    return { toca, pend, resto, tomar: conNuevas && !ya.length ? resto.slice(0, NUEVAS) : [] };
  }

  /* ---------- texto y huecos ---------- */
  const norm = (s) => String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9ñ]+/g, "");
  function lev(a, b) { const m = a.length, n = b.length, d = Array.from({ length: m + 1 }, (_, i) => [i]); for (let j = 1; j <= n; j++) d[0][j] = j; for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return d[m][n]; }
  const igual = (a, b) => { a = norm(a); b = norm(b); return !!a && (a === b || (b.length >= 6 && lev(a, b) <= 1)); };
  const PARADA = new Set("también además porque cuando aunque mediante después siempre incluso ejemplo algunas muchos mismo mismos todas todos cuanto hacia entonces cualquier distintas distintos varias varios según sobre entre desde durante primera primero segunda otros otras ellos estas estos tiene tienen pueden puede hacer debe deben".split(" "));
  const PAL = /[\p{L}\d][\p{L}\d-]*/gu;
  /* Frase con huecos: elige las palabras más «de examen» (cifras, nombres propios, palabras largas), nunca las de relleno */
  function frase(texto, cuantos) {
    const toks = []; let m; PAL.lastIndex = 0;
    while ((m = PAL.exec(texto))) toks.push({ w: m[0], i: m.index });
    const cand = toks.map((t, k) => {
      const dig = /\d/.test(t.w), mayus = k > 0 && /^\p{Lu}/u.test(t.w) && !/^(Los|Las|El|La|Un|Una|En|Es|Se)$/.test(t.w);
      const largo = t.w.length;
      if (/^[A-Z]\d+$/.test(t.w) || PARADA.has(t.w.toLowerCase()) || (!dig && largo < 6)) return null;
      return { k, s: (dig ? 4 : 0) + (mayus ? 3 : 0) + (largo >= 9 ? 2 : largo >= 7 ? 1 : 0) + largo / 100 };
    }).filter(Boolean).sort((a, b) => b.s - a.s);
    const el = [];
    for (const c of cand) { if (el.length < cuantos && el.every((e) => Math.abs(e.k - c.k) > 2)) el.push(c); }
    const hs = new Set(el.map((e) => e.k)); const partes = []; let ult = 0;
    toks.forEach((t, k) => { if (hs.has(k)) { partes.push({ txt: texto.slice(ult, t.i) }, { hueco: t.w }); ult = t.i + t.w.length; } });
    partes.push({ txt: texto.slice(ult) });
    return partes;
  }
  const primera = (s) => { const p = s.split(/(?<=[a-zñáéíóú]{3,}\.)\s+(?=\p{Lu}|\p{Ll})/u)[0]; return p.length > 230 ? p.slice(0, 230).replace(/\s+\S*$/, "") + "…" : p; };
  function frasesHuecos(q) {
    const fr = [];
    for (const id of q.ideas) {
      let t = id.t || "";
      if (t.replace(/[:.\s]+$/, "").length < 30 && id.sub) t = (t + " " + id.sub.slice(0, 2).join(" ")).trim();
      if (!t) continue;
      const pf = frase(primera(t), 2);
      if (pf.some((x) => x.hueco)) fr.push({ etq: id.etq || "", partes: pf });
    }
    if (q.clave) fr.push({ etq: "Frase clave", partes: frase(q.clave, 3) });
    return fr;
  }
  const etiqueta = (id) => id.etq || (id.t.includes(":") ? id.t.split(":")[0] : id.t.split(" ").slice(0, 7).join(" ") + (id.t.split(" ").length > 7 ? "…" : "")).replace(/[:.]+$/, "");
  function fuentesOrden(q) {
    const f = [];
    if (q.ideas.length >= 3) f.push({ nombre: "Ideas del esquema", items: q.ideas.map(etiqueta) });
    for (const id of q.ideas) if (id.sub && id.sub.length >= 3 && (id.sub.length >= 4 || q.ideas.length < 3)) f.push({ nombre: etiqueta(id), items: id.sub.map((s) => s.includes(":") && s.split(":")[0].length < 60 ? s.split(":")[0] : s) });
    return f;
  }

  /* ---------- vistas ---------- */
  const est = { vista: "inicio", n: 0, modo: "leer", cola: null, tema: "todos", ord: 0, S: {} };
  const titulo = (q) => `P${q.n}. ${esc(q.titulo)}`;
  const tipoTxt = (q) => q.tipo === "B" ? "Respuesta breve" : "Pregunta de desarrollo";

  function vistaInicio() {
    const d = datos(), cola = colaHoy(true), toca = cola.toca.length, pend = cola.pend.length;
    const dom = P.filter((q) => estado(q.n) === "dominada").length, vistas = P.filter((q) => carta(q.n)).length;
    const temas = [...new Map(P.map((q) => [q.tema, q.tn])).entries()];
    const totalHoy = toca + pend + cola.tomar.length;
    raiz.innerHTML = `
      <div class="panel es-hoy">
        <div class="es-cifras"><div><b>${vistas}</b><small>vistas de 30</small></div><div><b>${dom}</b><small>bien aprendidas</small></div><div><b>${toca}</b><small>tocan hoy</small></div></div>
        <div class="fa-barra" role="progressbar" aria-label="Preguntas bien aprendidas" aria-valuemin="0" aria-valuemax="30" aria-valuenow="${dom}"><i style="width:${dom / 30 * 100}%"></i></div>
        ${totalHoy ? `<button type="button" class="boton-grande" data-sesion="1">Hoy toca: ${totalHoy} pregunta${totalHoy === 1 ? "" : "s"}${toca ? ` (${toca} de repaso${cola.tomar.length + pend ? " + nuevas" : ""})` : " (nuevas)"}</button>`
          : `<p style="margin:10px 0 0"><b class="t-bien">Hoy has terminado.</b> ${cola.resto.length ? "Si quieres, empieza ya más preguntas nuevas." : "No queda nada pendiente: vuelve mañana."}</p>`}
        ${cola.resto.length && !totalHoy ? `<button type="button" class="ch" data-sesion="mas">Seguir con ${Math.min(NUEVAS, cola.resto.length)} nuevas</button>` : ""}
        <p class="suave" style="margin:10px 0 0">Cada día: las que tocan repasar y ${NUEVAS} nuevas. Si recuerdas bien, la pregunta vuelve más tarde (1, 3, 7, 15 y 30 días); si fallas, vuelve hoy.</p>
      </div>
      <h2 class="titulo-seccion">Las 30 preguntas</h2>
      <div class="fila es-leyenda"><span class="es-pt nueva"></span>nueva <span class="es-pt al-dia"></span>en marcha <span class="es-pt toca"></span>toca <span class="es-pt dominada"></span>aprendida</div>
      <div class="fila" role="group" aria-label="Filtrar por tema"><button type="button" class="ch mini" data-tema="todos" aria-pressed="${est.tema === "todos"}">Todos</button>${temas.map(([id, nom]) => `<button type="button" class="ch mini" data-tema="${id}" aria-pressed="${est.tema === id}">${esc(nom.replace(/^Tema (\d+)\. .*/, "T$1").replace(/^Método.*/, "Método"))}</button>`).join("")}</div>
      <div class="es-lista">${P.filter((q) => est.tema === "todos" || q.tema === est.tema).map((q) => { const c = carta(q.n), e = estado(q.n); return `<button type="button" class="es-fila ${e}" data-p="${q.n}"><span class="es-num">P${q.n}</span><span class="es-tit">${esc(q.titulo)}<small>${tipoTxt(q)}${c ? ` · ${c.v <= hoy() ? "toca repasarla" : "próximo repaso " + lenguaje(entre(hoy(), c.v))}` : " · sin empezar"}</small></span><span class="es-pt ${e}" aria-hidden="true"></span></button>`; }).join("")}</div>
      ${vistas ? `<p class="pie"><button type="button" class="boton-texto" data-borrar="1">Borrar mi progreso de estudio</button></p>` : ""}`;
  }

  const cab = (q, extra) => `<a href="#" class="es-volver" data-inicio="1">‹ Las 30 preguntas</a>
    <div class="panel es-cabecera"><p class="suave" style="margin:0">${esc(q.tn)} · ${tipoTxt(q)}${extra || ""}</p><h2 style="margin:4px 0 0">${titulo(q)}</h2></div>`;
  function pestanas(q) {
    const ord = fuentesOrden(q).length;
    const m = [["leer", "Leer"], ["recordar", "Recordar"], ["huecos", "Huecos"], ["ordenar", "Ordenar"]].filter(([k]) => k !== "ordenar" || ord);
    return `<div class="pestanas" role="group" aria-label="Cómo estudiarla">${m.map(([k, t]) => `<button type="button" data-modo="${k}" aria-pressed="${est.modo === k}">${t}</button>`).join("")}</div>`;
  }
  function respuesta(q) {
    return `${q.tabla ? q.tabla : ""}<ol class="es-ideas">${q.ideas.map((id) => `<li>${id.etq ? `<b>${esc(id.etq)}:</b> ` : ""}${esc(id.t)}${id.sub ? `<ul>${id.sub.map((s) => `<li>${esc(s)}</li>`).join("")}</ul>` : ""}</li>`).join("")}</ol>
      ${q.clave ? `<p class="clave"><b>Frase clave:</b> ${esc(q.clave)}</p>` : ""}`;
  }
  function resumenCarta(q) {
    const c = carta(q.n);
    if (!c) return `<p class="suave">Aún no la has valorado: al terminar «Recordar» (o un modo con nota) entra en tu repaso.</p>`;
    const m = c.m || {}, ps = [["recordar", "Recordar"], ["huecos", "Huecos"], ["ordenar", "Orden"]].filter(([k]) => m[k] !== undefined).map(([k, t]) => `${t} ${Math.round(m[k] * 100)} %`);
    return `<p class="suave">${c.v <= hoy() ? "Toca repasarla hoy." : "Próximo repaso " + lenguaje(entre(hoy(), c.v)) + "."} Repasada ${c.n} ${c.n === 1 ? "vez" : "veces"}${ps.length ? " · último: " + ps.join(" · ") : ""}.</p>`;
  }

  function vistaPregunta() {
    const q = P.find((x) => x.n === est.n);
    let html = est.cola ? `<p class="suave es-cola">Repaso de hoy · pregunta <b>${est.cola.k + 1}</b> de ${est.cola.q.length} · <button type="button" class="boton-texto" data-inicio="1">Salir</button></p><div class="fa-barra"><i style="width:${(est.cola.k) / est.cola.q.length * 100}%"></i></div>` + `<div class="panel es-cabecera"><p class="suave" style="margin:0">${esc(q.tn)} · ${tipoTxt(q)}${carta(q.n) ? "" : " · nueva"}</p><h2 style="margin:4px 0 0">${titulo(q)}</h2></div>`
      : cab(q);
    if (!est.cola) html += pestanas(q);
    raiz.innerHTML = html + `<div id="es-modo"></div>`;
    const m = est.cola ? "recordar" : est.modo;
    ({ leer: modoLeer, recordar: modoRecordar, huecos: modoHuecos, ordenar: modoOrdenar })[m](q, $("es-modo"));
  }

  function modoLeer(q, c) {
    c.innerHTML = `<div class="panel es-respuesta">${respuesta(q)}</div>${resumenCarta(q)}
      <button type="button" class="boton-grande" data-modo="recordar">Ahora, sin mirar: recordarla</button>`;
  }

  /* Recordar y comparar: se piensa (o escribe) la respuesta, se compara idea por idea y se valora */
  function modoRecordar(q, c) {
    const S = est.S;
    if (S.n !== q.n || S.modo !== "recordar") est.S = Object.assign({ n: q.n, modo: "recordar", ver: false, marcas: [], texto: "" });
    const s = est.S;
    if (!s.ver) {
      c.innerHTML = `<div class="panel"><p style="margin:0 0 8px">Contesta <b>sin mirar</b>: ${q.tipo === "B" ? "una respuesta breve, con las ideas principales." : "con orden, como en el examen: ideas principales, matices y ejemplos."} Puedes escribirla o decirla en voz alta.</p>
        <textarea id="es-texto" rows="6" placeholder="Escribe aquí lo que recuerdes (opcional; no se guarda)…" aria-label="Tu respuesta">${esc(s.texto)}</textarea>
        <button type="button" class="boton-grande" data-comparar="1">Comparar con la respuesta</button></div>`;
      return;
    }
    const hay = s.marcas.filter(Boolean).length, tot = q.ideas.length + (q.clave ? 1 : 0), prop = hay / tot;
    const sug = prop >= .85 ? 2 : prop >= .5 ? 1 : 0;
    const c0 = carta(q.n) ? carta(q.n).c : 0;
    c.innerHTML = `${s.texto.trim() ? `<div class="panel"><p class="suave" style="margin:0 0 4px">Lo que has escrito</p><p style="margin:0;white-space:pre-wrap">${esc(s.texto)}</p></div>` : ""}
      <div class="panel es-respuesta"><p class="suave" style="margin:0 0 6px">Marca cada idea que tenías:</p>
      ${q.tabla || ""}
      <ol class="es-ideas es-marcar">${q.ideas.map((id, k) => `<li><label><input type="checkbox" data-idea="${k}" ${s.marcas[k] ? "checked" : ""}> <span>${id.etq ? `<b>${esc(id.etq)}:</b> ` : ""}${esc(id.t)}${id.sub ? `<ul>${id.sub.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}</span></label></li>`).join("")}</ol>
      ${q.clave ? `<label class="clave es-clave"><input type="checkbox" data-idea="${q.ideas.length}" ${s.marcas[q.ideas.length] ? "checked" : ""}> <span><b>Frase clave:</b> ${esc(q.clave)}</span></label>` : ""}</div>
      <p class="suave" style="margin:6px 0">Tenías <b>${hay}</b> de ${tot}. ¿Cómo lo valoras?</p>
      <div class="es-notas">${MOMENTOS.map((t, k) => `<button type="button" class="ch${k === sug ? " sugerida" : ""}" data-nota="${k}">${t}<small>${lenguaje(diasHasta(c0, k))}</small></button>`).join("")}</div>`;
  }
  function terminarValoracion(q, nota, modo, score) {
    const dias = valorar(q.n, nota, modo ? { [modo]: score } : null);
    est.S = {};
    if (est.cola) {
      if (nota === 0) est.cola.q.push(q.n);
      est.cola.k++;
      if (est.cola.k >= est.cola.q.length) return vistaFinSesion();
      est.n = est.cola.q[est.cola.k]; return vistaPregunta();
    }
    raiz.innerHTML = `${cab(q)}<div class="panel" style="text-align:center"><p style="margin:0"><b>${MOMENTOS[nota]}.</b> La verás ${lenguaje(dias)}.</p></div>
      <div class="fa-final"><button type="button" class="boton-grande" data-modo="leer">Ver la respuesta</button><button type="button" class="ch" data-inicio="1">Volver a las 30</button></div>`;
  }

  /* Huecos: se escriben las palabras que faltan (sin tildes ni mayúsculas) */
  function modoHuecos(q, c) {
    if (est.S.n !== q.n || est.S.modo !== "huecos") est.S = { n: q.n, modo: "huecos", fr: frasesHuecos(q), comp: false, r: [] };
    const s = est.S;
    let k = 0;
    c.innerHTML = `<div class="panel"><p style="margin:0 0 8px" class="suave">Completa las palabras que faltan. Da igual la mayúscula o la tilde.</p>
      ${s.fr.map((f) => `<p class="es-frase">${f.etq ? `<small>${esc(f.etq)}</small>` : ""}${f.partes.map((p) => { if (!p.hueco) return esc(p.txt); const i = k++; const r = s.r[i]; return `<input type="text" class="es-hueco${s.comp ? (r.ok ? " bien" : " mal") : ""}" data-h="${i}" size="${Math.max(4, p.hueco.length)}" value="${esc(r ? r.v : "")}" ${s.comp ? "readonly" : ""} autocapitalize="off" autocomplete="off" spellcheck="false" aria-label="Hueco ${i + 1}">${s.comp && !r.ok ? `<span class="es-sol">${esc(p.hueco)}</span>` : ""}`; }).join("")}</p>`).join("")}</div>
      <div class="fa-final">${s.comp ? `<button type="button" class="boton-grande" data-huecos="repetir">Repetir</button>` : `<button type="button" class="boton-grande" data-huecos="comprobar">Comprobar</button>`}<button type="button" class="ch" data-modo="recordar">Pasar a «Recordar»</button></div>`;
  }
  function comprobarHuecos(q) {
    const s = est.S, hs = []; s.fr.forEach((f) => f.partes.forEach((p) => { if (p.hueco) hs.push(p.hueco); }));
    const r = hs.map((h, i) => { const v = (raiz.querySelector(`[data-h="${i}"]`) || {}).value || ""; return { v, ok: igual(v, h) }; });
    s.r = r; s.comp = true;
    const sc = r.filter((x) => x.ok).length / r.length;
    anotarModo(q.n, "huecos", sc);
    modoHuecos(q, $("es-modo"));
    $("es-modo").insertAdjacentHTML("afterbegin", `<div class="caja ${sc >= .8 ? "bien" : "mal"}"><p><b class="${sc >= .8 ? "t-bien" : "t-mal"}">${r.filter((x) => x.ok).length} de ${r.length}.</b> ${sc >= .8 ? "Muy bien." : "Repasa lo que has fallado (en rojo, la palabra correcta)."}</p></div>`);
  }

  /* Ordenar: se coloca cada idea en su sitio con las flechas */
  function modoOrdenar(q, c) {
    const fu = fuentesOrden(q);
    if (!fu.length) { c.innerHTML = `<p class="suave">Esta pregunta no tiene una lista que ordenar.</p>`; return; }
    if (est.ord >= fu.length) est.ord = 0;
    if (est.S.n !== q.n || est.S.modo !== "ordenar" || est.S.ord !== est.ord) {
      let o, intentos = 0; const base = fu[est.ord].items.map((_, i) => i);
      do { o = azar(base); intentos++; } while (o.every((v, i) => v === i) && intentos < 20);
      est.S = { n: q.n, modo: "ordenar", ord: est.ord, orden: o, comp: false };
    }
    const s = est.S, items = fu[est.ord].items;
    c.innerHTML = `<div class="panel">${fu.length > 1 ? `<div class="fila" role="group" aria-label="Qué ordenar">${fu.map((f, i) => `<button type="button" class="ch mini" data-ord="${i}" aria-pressed="${i === est.ord}">${esc(f.nombre)}</button>`).join("")}</div>` : ""}
      <p class="suave" style="margin:8px 0">Ponlas en el orden del esquema: ${esc(fu[est.ord].nombre)}.</p>
      <ol class="es-orden">${s.orden.map((v, pos) => `<li class="${s.comp ? (v === pos ? "bien" : "mal") : ""}"><span class="es-txt">${esc(items[v])}</span>${s.comp ? "" : `<span class="es-flechas"><button type="button" class="ch mini" data-mover="${pos}:-1" aria-label="Subir" ${pos === 0 ? "disabled" : ""}>↑</button><button type="button" class="ch mini" data-mover="${pos}:1" aria-label="Bajar" ${pos === items.length - 1 ? "disabled" : ""}>↓</button></span>`}</li>`).join("")}</ol></div>
      ${s.comp ? `<div class="caja"><p style="margin:0"><b>Orden correcto:</b></p><ol>${items.map((t) => `<li>${esc(t)}</li>`).join("")}</ol></div>` : ""}
      <div class="fa-final">${s.comp ? `<button type="button" class="boton-grande" data-ordenar="repetir">Repetir</button>` : `<button type="button" class="boton-grande" data-ordenar="comprobar">Comprobar</button>`}<button type="button" class="ch" data-modo="recordar">Pasar a «Recordar»</button></div>`;
  }

  function vistaFinSesion() {
    const n = est.cola.q.length; est.cola = null; est.S = {};
    raiz.innerHTML = `<div class="panel" style="text-align:center"><div class="nota-grande">✓</div><p style="margin:0"><b>Repaso de hoy terminado</b> (${n} ${n === 1 ? "pregunta" : "preguntas"}).</p></div>
      <div class="fa-final"><button type="button" class="boton-grande" data-inicio="1">Ver mi progreso</button></div>`;
    window.scrollTo({ top: 0 });
  }

  /* ---------- eventos ---------- */
  function ir(vista, n) { est.vista = vista; if (n) est.n = n; render(); window.scrollTo({ top: 0 }); }
  function render() { if (est.vista === "inicio") { est.cola = null; vistaInicio(); } else vistaPregunta(); }
  raiz.addEventListener("click", (e) => {
    const b = e.target.closest("button, a"); if (!b || !raiz.contains(b)) return;
    const q = P.find((x) => x.n === est.n);
    if (b.dataset.inicio) { e.preventDefault(); est.S = {}; est.cola = null; return ir("inicio"); }
    if (b.dataset.p) { est.modo = "leer"; est.S = {}; est.cola = null; return ir("pregunta", +b.dataset.p); }
    if (b.dataset.tema) { est.tema = b.dataset.tema; return vistaInicio(); }
    if (b.dataset.sesion) {
      const cola = colaHoy(true), d = datos();
      const mas = b.dataset.sesion === "mas", nuevas = mas ? cola.resto.slice(0, NUEVAS) : cola.tomar;
      const ids = mas ? nuevas : [...cola.toca, ...cola.pend, ...nuevas];
      if (!ids.length) return;
      d.nuevasHoy.n = [...new Set([...d.nuevasHoy.n, ...nuevas])]; guardar(d);
      est.cola = { q: ids, k: 0 }; est.S = {}; return ir("pregunta", ids[0]);
    }
    if (b.dataset.borrar) { if (confirm("¿Borrar todo tu progreso de estudio de las 30 preguntas?")) { PROGRESO.ajustes(ID, {}); vistaInicio(); } return; }
    if (b.dataset.modo) { est.modo = b.dataset.modo; est.S = {}; est.cola = null; return ir("pregunta", est.n); }
    if (b.dataset.comparar) { est.S.texto = ($("es-texto") || {}).value || ""; est.S.ver = true; est.S.marcas = []; return modoRecordar(q, $("es-modo")); }
    if (b.dataset.nota) {
      const nota = +b.dataset.nota, tot = q.ideas.length + (q.clave ? 1 : 0);
      return terminarValoracion(q, nota, "recordar", est.S.marcas.filter(Boolean).length / tot);
    }
    if (b.dataset.huecos === "comprobar") return comprobarHuecos(q);
    if (b.dataset.huecos === "repetir") { est.S = {}; return modoHuecos(q, $("es-modo")); }
    if (b.dataset.ord !== undefined) { est.ord = +b.dataset.ord; est.S = {}; return modoOrdenar(q, $("es-modo")); }
    if (b.dataset.mover) {
      const [p, dir] = b.dataset.mover.split(":").map(Number), o = est.S.orden, t = p + dir;
      [o[p], o[t]] = [o[t], o[p]]; return modoOrdenar(q, $("es-modo"));
    }
    if (b.dataset.ordenar === "comprobar") {
      const o = est.S.orden, sc = o.filter((v, i) => v === i).length / o.length; est.S.comp = true;
      anotarModo(q.n, "ordenar", sc);
      modoOrdenar(q, $("es-modo"));
      $("es-modo").insertAdjacentHTML("afterbegin", `<div class="caja ${sc === 1 ? "bien" : "mal"}"><p><b class="${sc === 1 ? "t-bien" : "t-mal"}">${o.filter((v, i) => v === i).length} de ${o.length} en su sitio.</b> ${sc === 1 ? "Orden perfecto." : "Mira el orden correcto debajo."}</p></div>`);
      return;
    }
    if (b.dataset.ordenar === "repetir") { est.S = {}; return modoOrdenar(q, $("es-modo")); }
  });
  raiz.addEventListener("change", (e) => {
    const i = e.target.dataset && e.target.dataset.idea;
    if (i !== undefined && e.target.type === "checkbox") {
      est.S.marcas[+i] = e.target.checked;
      const q = P.find((x) => x.n === est.n), tot = q.ideas.length + (q.clave ? 1 : 0), hay = est.S.marcas.filter(Boolean).length, prop = hay / tot;
      const sug = prop >= .85 ? 2 : prop >= .5 ? 1 : 0;
      raiz.querySelectorAll("[data-nota]").forEach((x) => x.classList.toggle("sugerida", +x.dataset.nota === sug));
      const p = raiz.querySelector(".es-notas").previousElementSibling; p.innerHTML = `Tenías <b>${hay}</b> de ${tot}. ¿Cómo lo valoras?`;
    }
  });
  raiz.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && e.target.classList.contains("es-hueco")) {
      e.preventDefault();
      const hs = [...raiz.querySelectorAll(".es-hueco")], k = hs.indexOf(e.target);
      if (k < hs.length - 1) hs[k + 1].focus(); else { const q = P.find((x) => x.n === est.n); comprobarHuecos(q); }
    }
  });
  render();
})();
