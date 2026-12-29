"use strict";
/* Esquemas de Introducción a la Filosofía: el texto de la respuesta con números y, debajo, el mismo texto desgajado en bloques.
   Los datos van cifrados con el resto (contenido.json → «esquemas»). Aquí solo se pintan, se une cada número con su bloque
   y, en «Tápalo y recuerda», se tapan los bloques. Lo usa app.js. */
const ESQUEMAS = (function () {
  const html = (e, tapado) => {
    const texto = `<div class="esq-texto">${e.texto}</div>`;
    return `<div class="esq">${tapado ? `<details class="esq-ayuda"><summary>Ver el texto</summary>${texto}</details>` : texto}<div class="esq-dibujo">${e.esquema}</div>${e.nota}</div>`;
  };
  const numeros = (r) => [...r.querySelectorAll(".esq-dibujo i")].filter((i) => /^\d+$/.test(i.textContent));
  const caja = (i) => i.closest("h2") ? i.closest(".col") : i.closest("h3") ? i.closest(".bl") : i.closest("tr") || i.closest(".c, .m, .bl");
  const marcar = (n, ir) => { n.classList.remove("esq-foco"); void n.offsetWidth; n.classList.add("esq-foco"); if (ir) n.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); };

  /* Tocar un número del texto lleva a su bloque, y al revés */
  function unir(r) {
    const arriba = new Map([...r.querySelectorAll(".esq-texto sup")].map((s) => [s.textContent, s]));
    const enlazar = (n, titulo, ir) => {
      n.setAttribute("role", "button"); n.tabIndex = 0; n.setAttribute("aria-label", titulo);
      n.addEventListener("click", ir);
      n.addEventListener("keydown", (ev) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); ir(); } });
    };
    for (const i of numeros(r)) {
      const s = arriba.get(i.textContent), c = caja(i);
      if (!s || !c) continue;
      enlazar(s, `Ir al bloque ${i.textContent}`, () => marcar(c, true));
      enlazar(i, `Ir al punto ${i.textContent} del texto`, () => { const d = s.closest("details"); if (d) d.open = true; marcar(s, true); });
    }
  }

  /* Lo que se tapa de cada número: todo su bloque menos el rótulo. Un bloque con números dentro se tapa por partes. */
  function huecos(r) {
    const h = [];
    for (const i of numeros(r)) {
      const c = caja(i), rot = i.closest("h2, h3, .k, td, th") || i.parentElement;
      if (!c) continue;
      if (rot.matches("h2")) { for (const b of c.querySelectorAll(":scope > .bl")) if (!numeros2(b).length) h.push([...b.childNodes]); }
      else if (c.matches("tr")) { for (const t of c.children) if (!t.contains(i)) h.push([...t.childNodes]); }
      else h.push([...c.childNodes].filter((n) => !n.contains(i)));
    }
    return h.filter((l) => l.some((n) => n.textContent.trim()));
  }
  const numeros2 = (b) => [...b.querySelectorAll("i")].filter((i) => /^\d+$/.test(i.textContent));
  function tapar(r, alCambiar) {
    const l = huecos(r).map((nodos) => {
      const t = document.createElement("div"), d = document.createElement("div"), b = document.createElement("button");
      t.className = "esq-tapa"; b.type = "button"; b.textContent = "Ver"; d.inert = true;
      nodos[0].before(t); d.append(...nodos); t.append(d, b);
      b.addEventListener("click", () => { abrir(t); alCambiar(quedan(), l.length); });
      return t;
    });
    const abrir = (t) => { t.firstChild.inert = false; t.classList.add("visto"); t.querySelector(":scope > button")?.remove(); };
    const quedan = () => l.filter((t) => !t.classList.contains("visto")).length;
    alCambiar(quedan(), l.length);
    return { todo() { l.forEach(abrir); alCambiar(0, l.length); } };
  }
  return { html, unir, tapar };
})();
