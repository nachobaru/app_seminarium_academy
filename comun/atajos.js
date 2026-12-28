"use strict";
/* Atajos de teclado comunes (ordenador):
   - Ctrl+Intro (o ⌘+Intro) desde el cuadro de traducción o desde cualquier sitio: pulsa el botón principal («Comprobar» / «Siguiente»).
   - Debajo de los ejercicios con barra de acciones, una línea con las teclas (solo se ve con ratón y pantalla ancha).
   Intro, 1-4 y A-D los gestiona cada ejercicio, porque dependen de lo que se esté haciendo. */
(function () {
  document.addEventListener("keydown", (ev) => {
    if (ev.key !== "Enter" || !(ev.ctrlKey || ev.metaKey) || ev.altKey) return;
    const b = document.querySelector(".acciones .principal");
    if (!b || b.disabled) return;
    ev.preventDefault();
    b.click();
  });
  addEventListener("DOMContentLoaded", () => {
    const main = document.querySelector("main.con-barra, main:has(.acciones)") || (document.querySelector(".acciones") && document.querySelector("main"));
    if (!main || main.querySelector(".fa-pie, .atajos-ayuda")) return;
    const p = document.createElement("p");
    p.className = "atajos-ayuda";
    p.innerHTML = "Teclado: <kbd>Intro</kbd> comprueba y pasa a la siguiente · <kbd>Ctrl</kbd>+<kbd>Intro</kbd> desde el cuadro de traducción";
    main.appendChild(p);
  });
})();
