"use strict";
/* Descarga de los esquemas de El Mundo de la Biblia en PDF (A4 vertical), uno por tema o todos juntos.
   Se monta una copia limpia (fondo blanco, todo desplegado) a partir de las propias páginas de teoría, se pasa a imagen
   por bloques (html2canvas) y se coloca en las páginas sin partir un apartado por la mitad (jsPDF).
   Las dos librerías (comun/lib/) se cargan solo al pulsar el botón. La descarga es un <a download> con un Blob:
   es lo que la app Android sabe guardar en Descargas/Seminarium (como el PDF de Liturgia). */
const BIB_PDF = (function () {
  const ESQUEMAS = [
    { id: "t1", nombre: "Tema 1 · Fuentes y métodos", sub: "P1–P2", url: "teoria-t1-fuentes.html" },
    { id: "t2", nombre: "Tema 2 · Contexto histórico y cultural", sub: "P3–P4", url: "teoria-t2-contexto.html" },
    { id: "t3", nombre: "Tema 3 · Geografía del mundo bíblico", sub: "P5–P6", url: "teoria-t3-geografia.html" },
    { id: "t4", nombre: "Tema 4 · Egipto y la Biblia", sub: "P7–P8", url: "teoria-t4-egipto.html" },
    { id: "t5", nombre: "Tema 5 · Mesopotamia y los grandes imperios", sub: "P9–P10", url: "teoria-t5-mesopotamia.html" },
    { id: "t6", nombre: "Tema 6 · Canaán y el mundo siro-palestino", sub: "P11–P12", url: "teoria-t6-canaan.html" },
    { id: "t7", nombre: "Tema 7 · Orígenes y formación de Israel", sub: "P13–P14", url: "teoria-t7-origenes-israel.html" },
    { id: "t8", nombre: "Tema 8 · Monarquía, crisis y exilio", sub: "P15–P17", url: "teoria-t8-monarquia-exilio.html" },
    { id: "t9", nombre: "Tema 9 · Judaísmo postexílico y Segundo Templo", sub: "P18–P20", url: "teoria-t9-postexilio.html" },
    { id: "t10", nombre: "Tema 10 · Instituciones del mundo bíblico", sub: "P21–P23", url: "teoria-t10-instituciones.html" },
    { id: "t11", nombre: "Tema 11 · El contexto grecorromano", sub: "P24–P27", url: "teoria-t11-grecorromano.html" },
    { id: "t12", nombre: "Tema 12 · Arqueología bíblica y fuentes extrabíblicas", sub: "P28–P30", url: "teoria-t12-arqueologia.html" },
    { id: "t13", nombre: "Método y fechas", sub: "Cómo estudiar y fechas clave", url: "teoria-metodo-fechas.html" },
  ];
  const LIB = new URL("../comun/lib/", document.currentScript.src).href;
  const AQUI = new URL("./", document.currentScript.src).href;
  const A4 = { w: 210, h: 297, mx: 12, arriba: 14, abajo: 15 };
  const ANCHO = 720;                                           // px CSS del documento que se fotografía
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  let ocupado = false;

  function cargarScript(src) {
    return new Promise((ok, mal) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = () => mal(new Error(src)); document.head.appendChild(s); });
  }
  function bajar(blob, nombre) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = nombre;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  }

  /* Documento limpio de un tema: título y un .pdf-sec por apartado, dividido en bloques (.pdf-bloque) que no se parten. */
  async function montarTema(e) {
    const r = await fetch(AQUI + e.url);
    if (!r.ok) throw new Error(e.url);
    const art = new DOMParser().parseFromString(await r.text(), "text/html").querySelector("article.teoria");
    const tema = document.createElement("section");
    tema.className = "pdf-tema";
    const secs = [];
    for (const n of art.children) {
      if (n.tagName === "H2") secs.push({ h: n.textContent, nodos: [] });
      else if (secs.length) secs[secs.length - 1].nodos.push(n);
    }
    secs.forEach((s, k) => {
      const sec = document.createElement("div");
      sec.className = "pdf-sec";
      s.nodos.forEach((n, i) => {
        const b = document.createElement("div");
        b.className = "pdf-bloque";
        if (i === 0) {
          if (k === 0) b.insertAdjacentHTML("beforeend", `<div class="pdf-titulo"><h1>${esc(e.nombre)}</h1><p>${esc(e.sub)}</p></div>`);
          b.insertAdjacentHTML("beforeend", `<h2>${esc(s.h)}</h2>`);
        }
        b.appendChild(n.cloneNode(true));
        sec.appendChild(b);
      });
      tema.appendChild(sec);
    });
    tema.dataset.nombre = e.nombre;
    return tema;
  }

  async function generar(ids, estado) {
    const lista = ESQUEMAS.filter((e) => ids.includes(e.id));
    estado("Preparando el PDF…");
    if (!window.html2canvas) await cargarScript(LIB + "html2canvas.min.js");
    if (!window.jspdf) await cargarScript(LIB + "jspdf.umd.min.js");
    if (document.fonts && document.fonts.ready) await document.fonts.ready;
    const doc = document.createElement("div");
    doc.className = "pdf-doc";
    doc.setAttribute("aria-hidden", "true");
    doc.style.width = ANCHO + "px";
    for (const e of lista) doc.appendChild(await montarTema(e));
    document.body.appendChild(doc);
    try {
      const pdf = new jspdf.jsPDF({ unit: "mm", format: "a4" });
      const util = A4.w - 2 * A4.mx, alto = A4.h - A4.arriba - A4.abajo;
      const mmPorPx = util / ANCHO, altoPx = alto / mmPorPx;
      const etiquetas = [lista[0].nombre];                         // tema de cada página, para el pie
      let y = A4.arriba;
      const nuevaPagina = (tema) => { pdf.addPage(); etiquetas.push(tema); y = A4.arriba; };
      const bloques = [...doc.querySelectorAll(".pdf-tema")].flatMap((t) => [...t.querySelectorAll(".pdf-sec")].map((s) => ({ s, tema: t.dataset.nombre })));
      const total = doc.querySelectorAll(".pdf-bloque").length;
      let hechos = 0, temaActual = lista[0].nombre;
      const foto = async (el) => {
        const c = await html2canvas(el, { scale: 2, backgroundColor: "#ffffff", useCORS: true, logging: false });
        hechos++; estado(`Preparando el PDF… ${Math.min(100, Math.round((100 * hechos) / total))} %`);
        await new Promise((ok) => setTimeout(ok));                  // deja respirar al móvil
        return c;
      };
      const poner = (c, tema) => {
        const h = (c.height / c.width) * util;
        if (y + h > A4.h - A4.abajo + 0.01 && y > A4.arriba) nuevaPagina(tema);
        if (h <= A4.h - A4.abajo - y + 0.01) { pdf.addImage(c.toDataURL("image/jpeg", 0.85), "JPEG", A4.mx, y, util, h); y += h; return; }
        // Un bloque más alto que una página (raro): se corta en trozos
        let desde = 0;
        while (desde < c.height) {
          const disp = A4.h - A4.abajo - y, filas = Math.min(c.height - desde, Math.floor((disp / util) * c.width));
          const t = document.createElement("canvas");
          t.width = c.width; t.height = filas;
          t.getContext("2d").drawImage(c, 0, desde, c.width, filas, 0, 0, c.width, filas);
          const hh = (filas / c.width) * util;
          pdf.addImage(t.toDataURL("image/jpeg", 0.85), "JPEG", A4.mx, y, util, hh); y += hh; desde += filas;
          if (desde < c.height) nuevaPagina(tema);
        }
      };
      for (const { s, tema } of bloques) {
        if (tema !== temaActual) { temaActual = tema; nuevaPagina(tema); }
        if (s.offsetHeight <= altoPx) { poner(await foto(s), tema); continue; }
        for (const b of s.querySelectorAll(".pdf-bloque")) poner(await foto(b), tema);
      }
      // Pie de cada página
      const n = pdf.getNumberOfPages();
      for (let i = 1; i <= n; i++) {
        pdf.setPage(i);
        pdf.setFont("helvetica", "normal"); pdf.setFontSize(8.5); pdf.setTextColor(120, 110, 100);
        pdf.text(`El Mundo de la Biblia · ${etiquetas[i - 1]}`, A4.mx, A4.h - 8);
        pdf.text(`${i} / ${n}`, A4.w - A4.mx, A4.h - 8, { align: "right" });
      }
      return pdf.output("blob");
    } finally { doc.remove(); }
  }

  /* Botones [data-pdf="ar1"|"todos"] y un <p id="pdf-estado"> donde decir cómo va */
  async function pulsar(boton) {
    if (ocupado) return;
    const id = boton.dataset.pdf, cajas = document.getElementById("pdf-estado");
    const estado = (t) => { if (cajas) cajas.textContent = t; };
    const botones = [...document.querySelectorAll("[data-pdf]")];
    ocupado = true; botones.forEach((b) => (b.disabled = true));
    try {
      const todos = id === "todos";
      const blob = await generar(todos ? ESQUEMAS.map((e) => e.id) : [id], estado);
      const e = ESQUEMAS.find((x) => x.id === id);
      bajar(blob, todos ? "mundo-biblia-esquemas.pdf" : `mundo-biblia-${e.url.replace(/^teoria-|\.html$/g, "")}.pdf`);
      estado(window.SeminariumAndroid ? "PDF listo: se guarda en Descargas/Seminarium (si tu Android es antiguo, elige dónde guardarlo)." : "PDF descargado.");
    } catch (err) {
      estado("No se pudo preparar el PDF (hace falta conexión la primera vez). Vuelve a intentarlo.");
    } finally { ocupado = false; botones.forEach((b) => (b.disabled = false)); }
  }
  document.addEventListener("click", (ev) => { const b = ev.target.closest("[data-pdf]"); if (b) pulsar(b); });
  return { ESQUEMAS };
})();
