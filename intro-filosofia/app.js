"use strict";
/* Introducción a la Filosofía: aprender a redactar las respuestas del examen. El contenido está en contenido.json. Se llega por
   la dirección o con cinco toques en el escudo de la portada; queda recordada en ese dispositivo («academia.intro», que mira asignaturas.js).
   Cada página pone su vista en <body data-vista="…">: portada, fichas, dibujo, moldes, redactar, esquemas, vocabulario o simulacro. */
(function () {
  const zona = document.getElementById("intro"), vista = document.body.dataset.vista;
  const R = "intro-redactar", V = "intro-vocabulario", S = "intro-simulacro", E = "intro-esquemas", BORR = "academia.intro.borradores";
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const azar = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const leer = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };
  const poner = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* sin espacio o privado */ } };
  const arriba = () => window.scrollTo({ top: 0 });
  /* En el orden de las autoevaluaciones: la segunda empieza por el vocabulario (cinco apartados) y sigue con las preguntas */
  const BLOQUES = [["p1", "Autoevaluación 1"], ["voc", "Autoevaluación 2 · Vocabulario"], ["p2", "Autoevaluación 2 · Preguntas"], ["txt", "Textos"]];
  const APTO = 0.8;                                    // ideas que hay que tener para dar un nivel por superado
  let D, F;
  const ficha = (id) => F.get(id);
  const molde = (f) => D.moldes.find((m) => m.id === f.molde);
  const num = (f) => f.b === "p1" || f.b === "p2" ? f.id.split("-")[1] + ". " : "";
  const donde = (f) => BLOQUES.find((b) => b[0] === f.b)[1] + (f.sec ? " · " + apartado(f.sec) : "");
  const apartado = (sec) => { const l = [...new Set(D.fichas.map((f) => f.sec).filter(Boolean))]; return `${l.indexOf(sec) + 1}. ${sec}`; };
  const esquemasDe = (id) => (D.esquemas || []).filter((e) => e.f.includes(id));
  const largo = (f) => MOTOR.palabras(f.html.replace(/<[^>]+>/g, " "));

  async function entrar() {
    try {
      const r = await fetch("contenido.json");
      if (!r.ok) throw new Error("red");
      D = await r.json();
    } catch (e) { zona.innerHTML = `<p class="panel" role="alert">No se ha podido cargar el contenido. Comprueba la conexión.</p>`; return; }
    F = new Map(D.fichas.map((f) => [f.id, f]));
    VISTAS[vista]();
  }

  /* ---------- piezas comunes ---------- */
  const niveles = () => PROGRESO.ajustes(R).niveles || {};
  const puntos = (id) => { const n = niveles()[id] || 0; return `<span class="if-niv" role="img" aria-label="Nivel ${n} de 3">${[1, 2, 3].map((k) => `<i${k <= n ? ' class="si"' : ""}></i>`).join("")}</span>`; };
  const ojo = (f) => (f.ojo ? `<p class="if-ojo"><b>Ojo:</b> ${esc(f.ojo)}</p>` : "") + (f.duda ? `<p class="if-duda"><b>Por aclarar:</b> ${esc(f.duda)}</p>` : "");
  const chips = (l, c = "") => `<p class="if-chips">${l.map((x) => `<span class="${c}">${esc(x)}</span>`).join("")}</p>`;
  const texto = (id, abierto) => { const x = D.textos.find((t) => t.id === id); return x ? `<details class="panel"${abierto ? " open" : ""}><summary>Leer el texto <small>${esc(x.t)}</small></summary><div class="if-texto">${x.html}</div></details>` : ""; };
  const lista = (f, m) => `<ul class="if-marcar">${f.guion.map((g, i) => `<li><label><input type="checkbox" data-f="${f.id}" data-i="${i}"${m[i] ? " checked" : ""}><span>${esc(g.t)}</span></label></li>`).join("")}</ul>`;

  /* ---------- Teoría: las respuestas ----------
     Portada con las dos autoevaluaciones y los textos; cada una abre su lista (#autoevaluacion-1…). Al buscar se mira en todas.
     En el móvil las respuestas se despliegan en la misma lista. En el ordenador cada una se abre en su pantalla (#id), con la
     anterior y la siguiente; si se está viendo el esquema, al pasar de una a otra se sigue en el esquema. */
  function vFichas() {
    const pc = matchMedia("(min-width: 1000px)"), sinHacer = D.textos.filter((x) => x.tareas), tit = (f) => num(f) + esc(f.t);
    const L = [...BLOQUES.flatMap(([b]) => D.fichas.filter((f) => f.b === b)), ...sinHacer.map((x) => ({ id: "texto-" + x.id, b: "txt", t: x.t + " (sin responder)", x: x.id, enun: x }))];
    const PARTES = [{ id: "autoevaluacion-1", t: "Autoevaluación 1", b: ["p1"] }, { id: "autoevaluacion-2", t: "Autoevaluación 2", b: ["voc", "p2"] }, { id: "textos", t: "Textos", b: ["txt"] }];
    const parteDe = (f) => PARTES.find((p) => p.b.includes(f.b)), cuantas = (b, uno, varios) => { const k = L.filter((f) => f.b === b).length; return `${k} ${k === 1 ? uno : varios}`; };
    PARTES[0].d = cuantas("p1", "pregunta", "preguntas"); PARTES[1].d = `Vocabulario (${cuantas("voc", "término", "términos")}) y ${cuantas("p2", "pregunta", "preguntas")}`; PARTES[2].d = [...new Set(L.filter((f) => f.b === "txt").map((f) => f.t.split(/[:(]/)[0].trim()))].join(", ");
    let buscado = "", alto = 0, enEsquema = false, abierta = null, parte = null, buscando = false;
    const pinta = () => {
      const ps = MOTOR.norm(q.value).split(" ").filter(Boolean);
      if (!parte && !ps.length) {
        caja.innerHTML = `<nav class="if-partes" aria-label="Autoevaluaciones">${PARTES.map((p) => `<a href="#${p.id}"><span><b>${p.t}</b><small>${esc(p.d)}</small></span></a>`).join("")}</nav>`;
        return;
      }
      if (!ps.length && parte.id === "textos") { caja.innerHTML = D.textos.map(porTexto).join(""); return; }
      let n = 0, antes = "";
      caja.innerHTML = BLOQUES.filter(([b]) => ps.length || parte.b.includes(b)).map(([b, nom]) => {
        const l = L.filter((f) => f.b === b && ps.every((p) => f.busca.includes(p)));
        n += l.length;
        if (!l.length) return "";
        const [aut, sub] = nom.split(" · "), nueva = ps.length && aut !== antes; antes = aut;
        return (nueva ? `<h2 class="titulo-seccion">${aut}</h2>` : "") + (sub ? `<h3 class="if-sub">${sub}</h3>` : "") + `<div class="if-lista">` + l.map((f, i) => (f.sec && (!i || l[i - 1].sec !== f.sec) ? `<h4 class="lab">${esc(apartado(f.sec))}</h4>` : "") + entrada(f)).join("") + "</div>";
      }).join("") + (n ? "" : `<p class="suave">No hay ninguna respuesta con esas palabras.</p>`);
    };
    /* Cada texto con el original (en el móvil, plegado) y, al lado o debajo, sus preguntas numeradas */
    const porTexto = (x) => {
      const l = L.filter((f) => f.x === x.id), corto = (f) => { const c = f.enun ? "Comentario (sin responder)" : f.t.split(": ").slice(1).join(": ") || "Comentario del texto"; return c[0].toUpperCase() + c.slice(1); };
      return `<section class="if-por-texto" id="texto-de-${x.id}"><h3 class="if-sub">${esc(x.t)}</h3><p class="suave">Autoevaluación ${x.aut}</p><div class="if-dos">
        <details class="panel"${pc.matches ? " open" : ""}><summary>El texto</summary><div class="if-original">${x.html}</div></details>
        <div><p class="lab">${l.length > 1 ? "Preguntas" : "Pregunta"}</p><div class="if-lista">${l.map((f, i) => entrada(f, `${l.length > 1 ? `<i class="if-n">${i + 1}.</i>` : ""}<span>${esc(corto(f))}</span>`)).join("")}</div></div></div></section>`;
    };
    const entrada = (f, h = fila(f)) => pc.matches ? `<a href="#${f.id}">${h}</a>` : una(f, h);
    const fila = (f) => `${num(f) ? `<i class="if-n">${num(f).trim()}</i>` : ""}<span>${esc(f.t)}</span>`;
    const una = (f, h) => `<details class="if-ficha" id="f-${f.id}"><summary>${h}</summary>${f.enun ? enunciado(f.enun) : cuerpo(f)}</details>`;
    const cuerpo = (f) => `${esquemasDe(f.id).length ? `<div class="pestanas" role="group" aria-label="Cómo verla"><button type="button" data-ver="texto" aria-pressed="true">Respuesta</button><button type="button" data-ver="esquema" aria-pressed="false">Esquema</button></div><div data-esquema="${f.id}" hidden></div>` : ""}<div class="if-dos"><div>
      <p class="lab">Guion</p><ol class="if-guion">${f.guion.map((g) => `<li>${esc(g.t)}</li>`).join("")}</ol>${ojo(f)}
      <p class="lab">No pueden faltar</p>${chips(MOTOR.claves(f))}
      <p class="suave">Molde: <a href="moldes.html#${f.molde}">${esc(molde(f).t)}</a> · ${largo(f)} palabras</p>
      <a class="ch" href="redactar.html#${f.id}">Redactarla</a></div>
      <div class="if-resp"><p class="lab">Respuesta completa</p>${f.html}</div></div>`;
    const enunciado = (x) => `<p class="lab">Lo que pide el enunciado</p><ol>${x.tareas.map((t) => `<li>${esc(t)}</li>`).join("")}</ol><p class="if-duda"><b>Por aclarar:</b> ${esc(x.duda)}</p>`;
    for (const f of L) f.busca = MOTOR.norm(f.t + " " + (f.html || f.enun.html).replace(/<[^>]+>/g, " "));
    let q, caja;
    function listar() {
      abierta = null;
      zona.innerHTML = (parte ? `<a class="if-volver" href="#">‹ Las autoevaluaciones</a><h2 class="if-preg" tabindex="-1">${parte.t}</h2>` : "") + `<input type="search" class="if-buscar" placeholder="Buscar en todas las respuestas…" aria-label="Buscar en todas las respuestas"><div></div>`;
      q = zona.querySelector(".if-buscar"); caja = zona.lastChild; q.value = buscado;
      q.addEventListener("input", () => { buscado = q.value; pinta(); });
      pinta();
    }
    function una1(f) {
      const k = L.indexOf(f), otra = (d, t) => { const g = L[k + d]; return g ? `<a class="ch" href="#${g.id}" rel="${d < 0 ? "prev" : "next"}" title="${esc(num(g) + g.t)}">${t}</a>` : `<span class="ch" aria-disabled="true">${t}</span>`; };
      const pasos = `<span class="if-pasos">${otra(-1, "‹ Anterior")}${otra(1, "Siguiente ›")}</span>`;
      if (!abierta) { alto = scrollY; buscando = !!buscado && !!q; }
      const desde = buscando ? parte : parteDe(f), titDesde = buscando ? "Resultados de la búsqueda" : desde.t;
      abierta = f;
      zona.innerHTML = `<div class="if-cab"><a class="if-volver" href="#${desde ? desde.id : ""}">‹ ${titDesde}</a><span class="suave">${k + 1} de ${L.length}</span>${pasos}</div>
        <p class="suave if-donde">${esc(f.enun ? "Textos" : donde(f))}</p><h2 class="if-preg" tabindex="-1">${tit(f)}</h2>
        ${f.x ? texto(f.x, !!f.enun) : ""}<div class="panel if-ficha">${f.enun ? enunciado(f.enun) : cuerpo(f)}</div><div class="if-cab if-cab-pie">${pasos}</div>`;
      if (enEsquema) verEsquema(zona.querySelector("[data-ver=esquema]"));
      zona.querySelector(".if-preg").focus({ preventScroll: true });
    }
    function verEsquema(b) {
      if (!b) return;
      const d = b.closest(".if-ficha"), z = d.querySelector("[data-esquema]"), si = b.dataset.ver === "esquema";
      if (si && !z.firstChild) for (const e of esquemasDe(z.dataset.esquema)) {       // se pinta la primera vez que se pide
        z.insertAdjacentHTML("beforeend", `<section>${esquemasDe(z.dataset.esquema).length > 1 ? `<h3>${esc(e.t)}</h3>` : ""}${ESQUEMAS.html(e)}<p><a href="esquemas.html#${e.id}">Tápalo y recuerda</a></p></section>`);
        ESQUEMAS.unir(z.lastChild);
      }
      z.hidden = !si; d.querySelector(".if-dos").hidden = si;
      for (const x of b.parentElement.children) x.setAttribute("aria-pressed", x === b);
    }
    zona.addEventListener("click", (ev) => { const b = ev.target.closest("[data-ver]"); if (b) { verEsquema(b); enEsquema = b.dataset.ver === "esquema"; } });
    document.addEventListener("keydown", (ev) => {                                     // flechas: anterior y siguiente
      if (!abierta || ev.altKey || ev.ctrlKey || ev.metaKey || ev.shiftKey || ev.target.closest("input, textarea, select, dialog, [role=tab]")) return;
      const a = zona.querySelector(ev.key === "ArrowLeft" ? "a[rel=prev]" : ev.key === "ArrowRight" ? "a[rel=next]" : "x");
      if (a) { ev.preventDefault(); a.click(); }
    });
    const ir = () => {
      const h = location.hash.slice(1), f = L.find((x) => x.id === h);
      if (pc.matches && f) { una1(f); return arriba(); }
      const volvia = abierta, antes = parte;
      parte = f ? parteDe(f) : PARTES.find((p) => p.id === h) || null;
      if (volvia ? !buscando : antes !== parte) buscado = "";      // la búsqueda solo se conserva al volver de una respuesta
      listar();
      if (volvia && (buscando || parteDe(volvia) === parte)) window.scrollTo({ top: alto }); else if (!f && antes !== parte) arriba();
      const d = f && document.getElementById("f-" + f.id); if (d) { d.open = true; d.scrollIntoView(); }
    };
    addEventListener("hashchange", ir); ir();
    pc.addEventListener("change", ir);
  }

  /* ---------- Teoría: moldes ---------- */
  function vMoldes() {
    zona.innerHTML = D.moldes.map((m) => { const l = D.fichas.filter((f) => f.molde === m.id);
      return `<section class="panel if-molde" id="${m.id}"><h2>${esc(m.t)}</h2><p class="suave">${esc(m.cuando)}</p><ol>${m.pasos.map((p) => `<li>${esc(p)}</li>`).join("")}</ol>
        <p class="if-ojo"><b>Error típico:</b> ${esc(m.error)}</p>
        <details><summary>${l.length} respuestas con este molde</summary><ul>${l.map((f) => `<li><a href="fichas.html#${f.id}">${esc(f.t)}</a></li>`).join("")}</ul></details></section>`; }).join("");
    const e = location.hash && document.getElementById(location.hash.slice(1)); if (e) e.scrollIntoView();
  }

  /* ---------- Teoría: el dibujo ---------- */
  function vDibujo() {
    const B = D.dibujo; let z = "centro", tapado = false, vistas = new Set();
    function pinta(foco) {
      const x = B.zonas.find((y) => y.id === z);
      zona.innerHTML = `<div class="if-dos if-dib"><div class="if-mapa">${B.zonas.map((y) => `<button type="button" data-z="${y.id}" class="z-${y.id}" aria-pressed="${y.id === z}"><b>${esc(y.t)}</b><small>${esc(y.s)}</small></button>`).join("")}</div>
        <section class="panel" aria-live="polite"><div class="if-cab"><h2>${esc(x.t)}</h2><button type="button" class="ch mini" data-tapar aria-pressed="${tapado}">Ponme a prueba</button></div>
        ${tapado ? `<p class="suave">Di cada respuesta antes de tocarla.</p>` : ""}
        ${B.capas.filter(([k]) => x[k]).map(([k, n]) => `<p class="lab">${n}</p>${tapado && !vistas.has(z + k) ? `<button type="button" class="ch if-tapa" data-ver="${k}">Ver</button>` : `<p class="if-capa">${esc(x[k])}</p>`}`).join("")}
        <p class="lab">Preguntas que salen de aquí</p><ul>${x.ver.map((i) => `<li><a href="redactar.html#${i}">${esc(ficha(i).t)}</a></li>`).join("")}</ul></section></div>`;
      if (foco) zona.querySelector(foco)?.focus();
    }
    zona.addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b) return;
      if (b.dataset.z) { z = b.dataset.z; pinta(`[data-z="${z}"]`); }
      else if (b.dataset.ver) { vistas.add(z + b.dataset.ver); pinta(".if-tapa"); }
      else { tapado = !tapado; vistas = new Set(); pinta("[data-tapar]"); }
    });
    pinta();
  }

  /* ---------- Práctica: redactar ---------- */
  function vRedactar() {
    let filtro = "p1", f = null, nivel = 1, fase = "", marcas = [], mio = "";
    const NIV = ["Con guion", "Con claves", "En blanco"];
    const guardarBorrador = (t) => { const b = leer(BORR, {}); if (t.trim()) b[f.id] = t; else delete b[f.id]; poner(BORR, b); };
    function abrirFicha() {
      f = ficha(location.hash.slice(1)) || null; fase = "escribir"; marcas = [];
      if (f) nivel = Math.min(3, (niveles()[f.id] || 0) + 1);
      pinta(); arriba();
    }
    const enFiltro = (x) => filtro === "fallos" ? PROGRESO.de(R).fallos[x.id] : x.b === filtro;
    function pinta() { if (!f) inicio(); else if (fase === "escribir") escribir(); else comparar(); }
    function inicio() {
      const n = niveles(), fallos = Object.keys(PROGRESO.de(R).fallos).filter((i) => F.has(i)).length;
      if (filtro === "fallos" && !fallos) filtro = "p1";
      const l = D.fichas.filter(enFiltro), hechas = D.fichas.filter((x) => n[x.id] === 3).length;
      zona.innerHTML = `<div class="panel"><p style="margin:0"><b>${hechas} de ${D.fichas.length}</b> respuestas redactadas en blanco.</p>
        <p class="suave">Cada una tiene tres niveles: con el guion delante, solo con palabras clave y en blanco. Se supera un nivel al tener el 80 % de las ideas.</p>
        <button type="button" class="boton-grande" data-azar>Una al azar de esta lista</button></div>
        <div class="fila if-filtros">${[...BLOQUES, ...(fallos ? [["fallos", `Por repasar (${fallos})`]] : [])].map(([b, t]) => `<button type="button" class="ch mini" data-filtro="${b}" aria-pressed="${filtro === b}">${t}</button>`).join("")}</div>
        <div class="if-lista">${l.map((x) => `<a href="#${x.id}">${num(x) ? `<i class="if-n">${num(x).trim()}</i>` : ""}<span>${esc(x.t)}<small>${esc(molde(x).t)}</small></span>${puntos(x.id)}</a>`).join("")}</div>`;
    }
    const cab = () => `<a class="if-volver" href="#">‹ Todas las preguntas</a><p class="suave if-donde">${esc(donde(f))}</p><h2 class="if-preg">${esc(f.t)}</h2>`;
    function escribir() {
      const b = leer(BORR, {})[f.id] || "", m = molde(f);
      zona.innerHTML = `${cab()}<div class="pestanas" role="group" aria-label="Nivel de ayuda">${NIV.map((t, i) => `<button type="button" data-nivel="${i + 1}" aria-pressed="${nivel === i + 1}">${i + 1} · ${t}</button>`).join("")}</div>
        <div class="if-dos if-escribir"><div>${nivel === 1 ? `<div class="panel"><p class="lab">Guion</p><ol class="if-guion">${f.guion.map((g) => `<li>${esc(g.t)}</li>`).join("")}</ol></div>` : ""}
        ${nivel === 2 ? `<div class="panel"><p class="lab">Palabras clave</p>${chips(MOTOR.claves(f))}</div>` : ""}
        ${nivel < 3 ? `<div class="panel"><p class="lab">Molde: ${esc(m.t)}</p><ol class="if-guion">${m.pasos.map((p) => `<li>${esc(p)}</li>`).join("")}</ol></div>` : `<p class="suave">Sin ayuda, como en el examen.</p>`}
        ${f.x ? texto(f.x) : ""}</div>
        <div><textarea id="if-t" rows="12" aria-label="Tu respuesta" placeholder="Redacta aquí tu respuesta. También puedes escribirla en papel y pasar a comparar.">${esc(b)}</textarea>
        <p class="suave"><span id="if-n"></span> La respuesta modelo tiene ${largo(f)}.</p><button type="button" class="boton-grande" data-comparar>Comparar</button></div></div>`;
      const t = document.getElementById("if-t"), c = () => { const n = MOTOR.palabras(t.value); document.getElementById("if-n").textContent = `Llevas ${n} palabra${n === 1 ? "" : "s"}.`; };
      t.addEventListener("input", () => { c(); guardarBorrador(t.value); }); c();
    }
    function comparar() {
      const r = mio.trim() ? MOTOR.revisar(f, mio) : null;
      zona.innerHTML = `${cab()}<div class="if-dos"><div>
        ${r ? `<div class="panel"><p class="lab">Tu respuesta</p><p class="if-mio">${esc(mio)}</p>
          ${r.faltan.length ? `<p class="lab">No aparecen en tu texto</p>${chips(r.faltan, "no")}` : `<p class="t-bien"><b>Están todas las palabras clave.</b></p>`}
          ${r.dichas.length ? `<p class="lab">Sí aparecen</p>${chips(r.dichas, "si")}` : ""}<p class="suave">Solo se buscan las palabras: si lo has dicho bien de otra forma, también vale.</p></div>` : ""}
        <div class="panel"><p class="lab">Marca las ideas que tenías</p>${lista(f, marcas)}${ojo(f)}</div>
        <button type="button" class="boton-grande" data-guardar></button></div>
        <div class="panel if-resp"><p class="lab">Respuesta modelo</p>${f.html}</div></div>`;
      cuenta();
    }
    function cuenta() { zona.querySelector("[data-guardar]").textContent = `Guardar: ${marcas.filter(Boolean).length} de ${f.guion.length} ideas`; }
    function guardar() {
      const n = marcas.filter(Boolean).length, ok = n / f.guion.length >= APTO, a = PROGRESO.ajustes(R), antes = (a.niveles || {})[f.id] || 0;
      if (ok) PROGRESO.ajustes(R, { ...a, niveles: { ...a.niveles, [f.id]: Math.max(antes, nivel) } });
      PROGRESO.anotar(R, { acierto: ok, conPista: false, clave: f.id, cats: [["Molde", molde(f).t]] });
      if (ok) guardarBorrador("");
      const l = D.fichas.filter((x) => x.b === f.b), sig = l[(l.indexOf(f) + 1) % l.length];
      zona.innerHTML = `${cab()}<div class="panel if-fin"><p class="nota-grande">${n}<small>de ${f.guion.length} ideas</small></p>
        <p>${ok ? (nivel === 3 ? "<b>La tienes en blanco.</b>" : `<b>Nivel superado.</b> Prueba ahora con menos ayuda.`) : "Todavía no. Vuelve a leer el guion y repítela: tu texto sigue guardado."}</p></div>
        <div class="if-botones">${ok && nivel < 3 ? `<button type="button" class="boton-grande" data-nivel="${nivel + 1}">Pasar a «${NIV[nivel]}»</button>` : ok ? "" : `<button type="button" class="boton-grande" data-nivel="${nivel}">Repetirla</button>`}
        <a class="ch" href="#${sig.id}">Siguiente pregunta</a></div>`;
      arriba();
    }
    zona.addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b) return;
      if (b.dataset.filtro) { filtro = b.dataset.filtro; inicio(); }
      else if ("azar" in b.dataset) location.hash = azar(D.fichas.filter(enFiltro))[0].id;
      else if (b.dataset.nivel) { nivel = +b.dataset.nivel; fase = "escribir"; marcas = []; pinta(); }
      else if ("comparar" in b.dataset) { mio = document.getElementById("if-t").value; fase = "comparar"; pinta(); arriba(); }
      else if ("guardar" in b.dataset) guardar();
    });
    zona.addEventListener("change", (e) => { if (e.target.dataset.i) { marcas[+e.target.dataset.i] = e.target.checked; cuenta(); } });
    addEventListener("hashchange", abrirFicha);
    abrirFicha();
  }

  /* ---------- Práctica: esquemas tapados ---------- */
  function vEsquemas() {
    const L = D.esquemas || [], grupo = (e) => BLOQUES[e.aut === 1 ? 0 : e.sec === "Preguntas" ? 2 : e.sec === "Textos" ? 3 : 1][1];
    const grupos = [...new Set(L.map(grupo))], sabidos = () => PROGRESO.ajustes(E).sabidos || {}, fallados = () => { const x = PROGRESO.de(E).fallos; return L.filter((e) => x[e.id]); };
    let filtro = grupos[0], e = null;
    const enFiltro = (x) => filtro === "fallos" ? PROGRESO.de(E).fallos[x.id] : grupo(x) === filtro;
    function inicio() {
      const s = sabidos(), fa = fallados().length;
      if (filtro === "fallos" && !fa) filtro = grupos[0];
      zona.innerHTML = L.length ? `<div class="panel"><p style="margin:0"><b>${L.filter((x) => s[x.id]).length} de ${L.length}</b> esquemas sabidos.</p><button type="button" class="boton-grande" data-azar>Uno al azar de esta lista</button></div>
        <div class="fila if-filtros">${[...grupos.map((g) => [g, g]), ...(fa ? [["fallos", `Por repasar (${fa})`]] : [])].map(([g, t]) => `<button type="button" class="ch mini" data-filtro="${esc(g)}" aria-pressed="${filtro === g}">${esc(t)}</button>`).join("")}</div>
        <div class="if-lista">${L.filter(enFiltro).map((x) => `<a href="#${x.id}"><span>${esc(x.t)}${x.sec.includes(":") ? `<small>${esc(x.sec.split(": ")[1])}</small>` : ""}</span>${s[x.id] ? `<b class="t-bien">Sabido</b>` : ""}</a>`).join("")}</div>` : `<p class="panel">Todavía no hay esquemas en el contenido.</p>`;
    }
    function uno() {
      zona.innerHTML = `<a class="if-volver" href="#">‹ Todos los esquemas</a><p class="suave if-donde">${esc(grupo(e))}</p><h2 class="if-preg">${esc(e.t)}</h2>${ESQUEMAS.html(e, true)}<div class="esq-pie"></div>`;
      const pie = zona.lastChild; let c = null;
      ESQUEMAS.unir(zona);
      c = ESQUEMAS.tapar(zona, (n, t) => {
        pie.innerHTML = n ? `<div class="if-botones"><button type="button" class="boton-grande" data-todo>Destapar todo (quedan ${n} de ${t})</button></div>`
          : `<div class="if-botones"><button type="button" class="ch" data-r="0">Me ha faltado algo</button><button type="button" class="boton-grande" data-r="1">Lo tenía todo</button></div>`;
      });
      pie.addEventListener("click", (ev) => { if (ev.target.closest("[data-todo]")) c.todo(); });
    }
    function valorar(ok) {
      const a = PROGRESO.ajustes(E), s = { ...a.sabidos }, l = L.filter((x) => grupo(x) === grupo(e)), sig = l[(l.indexOf(e) + 1) % l.length];
      if (ok) s[e.id] = 1; else delete s[e.id];
      PROGRESO.ajustes(E, { ...a, sabidos: s });
      PROGRESO.anotar(E, { acierto: ok, conPista: false, clave: e.id, cats: [["Bloque", grupo(e)]] });
      location.hash = sig.id;
    }
    zona.addEventListener("click", (ev) => {
      const b = ev.target.closest("button"); if (!b) return;
      if (b.dataset.filtro) { filtro = b.dataset.filtro; inicio(); }
      else if ("azar" in b.dataset) location.hash = azar(L.filter(enFiltro))[0].id;
      else if (b.dataset.r) valorar(b.dataset.r === "1");
    });
    const ir = () => { e = L.find((x) => x.id === location.hash.slice(1)) || null; if (e) uno(); else inicio(); arriba(); };
    addEventListener("hashchange", ir); ir();
  }

  /* ---------- Práctica: vocabulario por contrastes ---------- */
  function vVocabulario() {
    const temas = [...new Set(D.contrastes.map((c) => c.b))], clave = (c) => c.b + ": " + c.t.map((t) => t.t).join(" / ");
    let tema = "Todos", cola = [], k = 0, ver = false, bien = 0;
    const empezar = (l) => { cola = azar(l); k = 0; bien = 0; ver = false; pinta(); };
    const delTema = () => D.contrastes.filter((c) => tema === "Todos" || c.b === tema);
    const fallados = () => { const x = PROGRESO.de(V).fallos; return D.contrastes.filter((c) => x[clave(c)]); };
    function pinta() {
      const c = cola[k], fa = fallados().length;
      const fil = `<div class="fila if-filtros">${["Todos", ...temas].map((t) => `<button type="button" class="ch mini" data-tema="${esc(t)}" aria-pressed="${t === tema}">${esc(t)}</button>`).join("")}${fa ? `<button type="button" class="ch mini" data-fallos aria-pressed="${tema === ""}">Por repasar (${fa})</button>` : ""}</div>`;
      if (!c) { zona.innerHTML = `${fil}<div class="panel if-fin"><p class="nota-grande">${bien}<small>de ${cola.length}</small></p><p>Grupos que sabías distinguir.</p></div><button type="button" class="boton-grande" data-otra>Otra vuelta</button>`; return; }
      zona.innerHTML = `${fil}<p class="suave">${k + 1} de ${cola.length} · ${esc(c.b)}</p><div class="ficha"><p class="lab">Define cada una en una frase y di en qué se diferencian</p>
        ${c.t.map((t) => `<div class="if-term"><h3>${esc(t.t)}</h3>${ver ? `<p>${esc(t.d)}</p>` : ""}</div>`).join("")}
        ${ver ? `<p class="if-ojo"><b>La diferencia:</b> ${esc(c.k)}</p>` : ""}</div>
        ${ver ? `<div class="if-botones"><button type="button" class="ch" data-r="0">No las distinguía</button><button type="button" class="boton-grande" data-r="1">Las tenía</button></div>` : `<button type="button" class="boton-grande" data-ver>Ver las definiciones</button>`}`;
    }
    zona.addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b) return;
      if (b.dataset.tema) { tema = b.dataset.tema; empezar(delTema()); }
      else if ("fallos" in b.dataset) { tema = ""; empezar(fallados()); }
      else if ("ver" in b.dataset) { ver = true; pinta(); }
      else if ("otra" in b.dataset) { if (!tema && !fallados().length) tema = "Todos"; empezar(tema ? delTema() : fallados()); }
      else if (b.dataset.r) {
        const ok = b.dataset.r === "1", c = cola[k];
        PROGRESO.anotar(V, { acierto: ok, conPista: false, clave: clave(c), cats: [["Bloque", c.b]] });
        if (ok) bien++;
        k++; ver = false; pinta(); arriba();
      }
    });
    empezar(delTema());
  }

  /* ---------- Práctica: simulacro en papel ---------- */
  function vSimulacro() {
    let s = PROGRESO.ajustes(S).examen || null, reloj = 0;     // el examen a medias se guarda: se puede cerrar la página
    if (s && !s.ids.every((i) => F.has(i))) s = null;
    const salvar = () => PROGRESO.ajustes(S, { ...PROGRESO.ajustes(S), examen: s });
    const quedan = () => Math.round((s.fin - Date.now()) / 1000);
    const hora = (t) => (t < 0 ? "+" : "") + Math.floor(Math.abs(t) / 60) + ":" + String(Math.abs(t) % 60).padStart(2, "0");
    const nota = () => { const p = s.ids.map((i) => (s.m[i] || []).filter(Boolean).length / ficha(i).guion.length); return Math.round((100 * p.reduce((a, b) => a + b, 0)) / p.length) / 10; };
    function pinta() {
      clearInterval(reloj);
      if (!s) {
        const a = PROGRESO.ajustes(S).conf || { n: 5, min: 60, b: ["p1", "p2"] };
        zona.innerHTML = `<form class="panel"><p style="margin-top:0">Escribe a mano, en papel y sin mirar nada. Al terminar corriges cada respuesta con su lista de ideas.</p>
          <div class="if-conf"><label>Preguntas <input type="number" id="s-n" min="1" max="20" value="${a.n}" required></label><label>Minutos <input type="number" id="s-min" min="5" max="240" value="${a.min}" required></label></div>
          <p class="lab">De dónde salen</p><div class="if-conf">${BLOQUES.map(([b, t]) => `<label><input type="checkbox" name="b" value="${b}"${a.b.includes(b) ? " checked" : ""}> ${t}</label>`).join("")}</div>
          <p class="t-mal" role="alert"></p><button class="boton-grande">Empezar</button></form>`;
        zona.querySelector("form").addEventListener("submit", (e) => {
          e.preventDefault();
          const b = [...zona.querySelectorAll("[name=b]:checked")].map((x) => x.value), n = +document.getElementById("s-n").value, min = +document.getElementById("s-min").value;
          if (!b.length) { zona.querySelector("[role=alert]").textContent = "Elige al menos un bloque."; return; }
          const ids = azar(D.fichas.filter((f) => b.includes(f.b))).slice(0, n).map((f) => f.id);
          PROGRESO.ajustes(S, { ...PROGRESO.ajustes(S), conf: { n, min, b } });
          s = { ids, fin: Date.now() + min * 60000, fase: "hacer", m: {} }; salvar(); pinta(); arriba();
        });
      } else if (s.fase === "hacer") {
        zona.innerHTML = `<div class="estado-examen if-reloj"><span>${s.ids.length} pregunta${s.ids.length === 1 ? "" : "s"}</span><span id="reloj"></span></div>
          <ol class="if-examen">${s.ids.map((i) => `<li class="panel"><b>${esc(ficha(i).t)}</b>${ficha(i).x ? texto(ficha(i).x) : ""}</li>`).join("")}</ol>
          <div class="if-botones"><button type="button" class="ch" data-dejar>Dejarlo</button><button type="button" class="boton-grande" data-corregir>He terminado: corregir</button></div>`;
        const r = document.getElementById("reloj"), t = () => { const q = quedan(); r.textContent = q >= 0 ? hora(q) : hora(q) + " de más"; r.classList.toggle("poco", q < 300); };
        t(); reloj = setInterval(t, 1000);
      } else {
        zona.innerHTML = s.ids.map((i, k) => { const f = ficha(i); return `<section class="panel"><h2 class="if-preg">${k + 1}. ${esc(f.t)}</h2><p class="lab">Marca las ideas que has escrito</p>${lista(f, s.m[i] || [])}${ojo(f)}
          <details><summary>Respuesta modelo</summary><div class="if-resp">${f.html}</div></details></section>`; }).join("") +
          `<div class="panel if-fin"><p class="nota-grande" id="s-nota"></p><p class="suave">Nota orientativa: solo cuenta las ideas que has marcado, no la redacción.</p></div><button type="button" class="boton-grande" data-cerrar>Guardar y terminar</button>`;
        pintaNota();
      }
    }
    const pintaNota = () => { document.getElementById("s-nota").innerHTML = `${String(nota()).replace(".", ",")}<small>sobre 10</small>`; };
    zona.addEventListener("change", (e) => { const d = e.target.dataset; if (d.f) { (s.m[d.f] = s.m[d.f] || [])[+d.i] = e.target.checked; salvar(); pintaNota(); } });
    zona.addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b) return;
      if ("corregir" in b.dataset) { s.fase = "corregir"; salvar(); pinta(); arriba(); }
      else if ("dejar" in b.dataset) { if (!b.dataset.seguro) { b.dataset.seguro = 1; b.textContent = "¿Seguro? Dejarlo"; return; } s = null; salvar(); pinta(); arriba(); }
      else if ("cerrar" in b.dataset) {
        const n = nota();
        for (const i of s.ids) { const f = ficha(i), ok = (s.m[i] || []).filter(Boolean).length / f.guion.length >= APTO; PROGRESO.anotar(S, { acierto: ok, conPista: false, clave: i, cats: [["Molde", molde(f).t]] }); }
        const num = s.ids.length; s = null; salvar();
        zona.innerHTML = `<div class="panel if-fin"><p class="nota-grande">${String(n).replace(".", ",")}<small>sobre 10</small></p><p>Simulacro de ${num} pregunta${num === 1 ? "" : "s"} guardado.</p></div><button type="button" class="boton-grande" data-nuevo>Hacer otro</button>`;
        arriba();
      } else if ("nuevo" in b.dataset) { pinta(); arriba(); }
    });
    pinta();
  }

  function vPortada() {
    const a = ASIGNATURAS.find((x) => x.id === "intro-filosofia");
    pintarTarjetas(document.getElementById("guias"), a.guias, "");
    pintarTarjetas(document.getElementById("practica-lista"), a.practica, "");
  }
  const VISTAS = { portada: vPortada, fichas: vFichas, moldes: vMoldes, dibujo: vDibujo, redactar: vRedactar, esquemas: vEsquemas, vocabulario: vVocabulario, simulacro: vSimulacro };
  if (!MARCA.iset) poner("academia.intro", 1);
  /* En ISET no sale. En la portada se quitan las pestañas (antes de que pestanas.js las monte) */
  if (MARCA.iset) { for (const s of document.querySelectorAll("[data-privado]")) s.remove(); zona.hidden = false; zona.innerHTML = `<p class="panel">Esta página no está disponible.</p>`; }
  else if (vista === "portada") vPortada();
  else entrar();
})();
