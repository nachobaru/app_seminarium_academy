"use strict";
/* Dos entradas, un mismo contenido:
   - Academia · Seminarium (raíz, granate y oro), la que se abre desde Seminarium;
   - ISET Academy (iset/, azul y oro), para compañeros de clase de fuera de casa: sin Seminarium ni nada del Seminario.
   La entrada por la que se ha llegado se guarda en «academia.marca» ("iset" o nada) y las páginas de dentro se pintan
   según ella. Se carga en el <head>, antes de pintar, para que no se vean los colores de la otra.
   En la de Seminarium se aplica además el color elegido allí (Granate, Azul o Verde: «seminarium.paleta»). */
const MARCA = (function () {
  const CLAVE = "academia.marca", raiz = document.documentElement;
  const script = document.currentScript, entrada = script && script.dataset.entrada; // solo en las dos portadas
  let id = "";
  try {
    if (entrada === "iset") localStorage.setItem(CLAVE, "iset");
    else if (entrada === "seminarium") localStorage.removeItem(CLAVE);
    id = localStorage.getItem(CLAVE) === "iset" ? "iset" : "";
  } catch (e) { id = entrada === "iset" ? "iset" : ""; }
  const iset = id === "iset";
  if (iset) raiz.dataset.marca = "iset";
  // Color elegido en Ajustes de Seminarium (Granate, Azul o Verde): solo en la Academia de Seminarium, no en ISET
  if (!iset) try {
    const p = localStorage.getItem("seminarium.paleta");
    if (p === "azul" || p === "verde") {
      raiz.dataset.paleta = p;
      const meta = document.querySelector('meta[name="theme-color"]');
      if (meta) meta.content = p === "azul" ? "#324376" : "#33663c";
    }
  } catch (e) { /* nada */ }
  // Ruta a la raíz de la Academia, desde la carpeta de este script (comun/)
  const base = script ? new URL("../", script.src).href : "";

  if (iset) {
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = "#1b3564";
    document.addEventListener("DOMContentLoaded", () => {
      // Iconos y logo
      for (const l of document.querySelectorAll('link[rel="icon"], link[rel="apple-touch-icon"]')) {
        l.href = base + "iset/" + (l.rel === "icon" ? "icono-32.png" : "icono-180.png");
      }
      for (const img of document.querySelectorAll("img.logo")) img.src = base + "iset/icono-192.png";
      // «Volver a Academia» lleva a la portada de ISET Academy
      for (const a of document.querySelectorAll("a.volver-a")) {
        if (new URL(a.getAttribute("href"), location.href).href === base) {
          a.href = base + "iset/";
          const b = a.querySelector("b"); if (b) b.textContent = "ISET Academy";
        }
      }
      // Textos con Seminarium o el Seminario
      for (const p of document.querySelectorAll(".marca p")) p.textContent = p.textContent.replace("Academia · Seminarium", "ISET Academy");
      for (const p of document.querySelectorAll(".suave")) p.textContent = p.textContent.replace("en este móvil", MARCA.aqui);
      document.title = document.title.replace(/ · Academia$/, " · ISET Academy");
    });
  }
  /* Escritorio (1000 px o más): marco con barra lateral, buscador y panel (comun/shell.js). Se activa también si se ensancha la ventana.
     La demo oculta de Teoría del Conocimiento (iset/pochi) tiene su propio diseño. */
  // Dentro del cajón de consulta (un iframe) la página va sin cabecera ni marco
  let embebida = false;
  try { embebida = window.self !== window.top; } catch (e) { embebida = true; }
  if (embebida) raiz.classList.add("embebida");
  if (!embebida && !/\/iset\/pochi\//.test(location.pathname)) {
    const mq = matchMedia("(min-width: 1000px)");
    let cargado = false;
    const pc = () => {
      raiz.classList.toggle("pc", mq.matches);
      if (mq.matches && !cargado && script) {
        cargado = true;
        const s = document.createElement("script");
        s.src = base + "comun/shell.js?v=9";
        document.head.appendChild(s);
      }
    };
    pc();
    mq.addEventListener("change", pc);
  }
  return {
    iset,
    nombre: iset ? "ISET Academy" : "Academia",
    // Dónde se guarda el progreso, para los textos: en ISET se usa sobre todo en ordenador
    aqui: iset ? "en este dispositivo" : "en este móvil",
  };
})();
