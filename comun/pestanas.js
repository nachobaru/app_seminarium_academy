"use strict";
/* Pestañas «Teoría» / «Práctica» de la página de cada asignatura. Cada grupo de tarjetas va en un
   <section data-pestana="Nombre" id="…">; este script crea la barra, muestra solo un grupo y recuerda la elección. */
(function () {
  const paneles = [...document.querySelectorAll("main > [data-pestana]")];
  if (paneles.length < 2) return;
  const clave = "academia.pestana";
  const ruta = location.pathname.replace(/index\.html$/, "");
  const leer = () => { try { return JSON.parse(localStorage.getItem(clave)) || {}; } catch (e) { return {}; } };
  const barra = document.createElement("div");
  barra.className = "pestanas pestanas-materia";
  barra.setAttribute("role", "tablist");
  const botones = paneles.map((p, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.setAttribute("role", "tab");
    // Número de páginas o ejercicios de cada pestaña (se ve en el ordenador)
    const total = p.querySelectorAll("a.tarjeta").length;
    b.innerHTML = `${p.dataset.pestana}${total ? ` <span class="n-pestana">${total}</span>` : ""}`;
    b.addEventListener("click", () => { mostrar(i); const m = leer(); m[ruta] = i; try { localStorage.setItem(clave, JSON.stringify(m)); } catch (e) { /* nada */ } });
    b.addEventListener("keydown", (e) => {
      const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (!d) return;
      const j = (i + d + paneles.length) % paneles.length;
      botones[j].click(); botones[j].focus(); e.preventDefault();
    });
    barra.appendChild(b);
    return b;
  });
  function mostrar(n) {
    paneles.forEach((p, i) => { p.hidden = i !== n; botones[i].setAttribute("aria-pressed", String(i === n)); botones[i].setAttribute("aria-selected", String(i === n)); });
  }
  paneles[0].before(barra);
  mostrar(Math.min(leer()[ruta] || 0, paneles.length - 1));
  /* Un enlace como «./#teoria» o «#esquemas» abre la pestaña donde está ese elemento */
  function porEnlace() {
    const id = decodeURIComponent(location.hash.slice(1));
    const el = id && document.getElementById(id);
    const i = el ? paneles.findIndex((p) => p === el || p.contains(el)) : -1;
    if (i >= 0) { mostrar(i); el.scrollIntoView(); }
  }
  addEventListener("hashchange", porEnlace);
  porEnlace();
})();
