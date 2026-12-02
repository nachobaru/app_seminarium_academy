"use strict";
/* Guarda la Academia en el móvil para que funcione sin conexión (sw.js, en la raíz de la Academia) */
if ("serviceWorker" in navigator) navigator.serviceWorker.register(document.currentScript.dataset.sw || "sw.js").catch(() => {});
