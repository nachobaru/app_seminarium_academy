// Guarda la Academia en el móvil para que abra sin conexión. Solo afecta a /app_seminarium_academy/.
// Al cambiar o añadir un fichero, añádelo aquí y sube VERSION.
const VERSION = "ac-30";
const FICHEROS = ["./", "index.html", "asignaturas.js", "icono-32.png", "icono-180.png", "icono-192.png",
  "comun/estilo.css", "comun/tema.js", "comun/progreso.js", "comun/practica.js", "comun/registro-sw.js", "comun/guia.js", "comun/favoritos.js", "comun/marca.js",
  "iset/", "iset/index.html", "iset/manifest.webmanifest", "iset/icono-32.png", "iset/icono-180.png", "iset/icono-192.png", "iset/icono-512.png",
  "fuentes/eb-garamond-400.woff2", "fuentes/eb-garamond-600.woff2", "fuentes/eb-garamond-400-italic.woff2",
  "latin/", "latin/index.html", "latin/sustantivos.html", "latin/verbos.html", "latin/teoria-sustantivos.html", "latin/teoria-verbos.html", "latin/teoria-pronombres.html", "latin/teoria-grados.html", "latin/teoria-adverbios.html", "latin/teoria-preposiciones.html", "latin/teoria-conjunciones.html", "latin/teoria-sintaxis.html", "latin/declinaciones.html", "latin/conjugaciones.html",
  "latin/nominal.js", "latin/verbal.js", "latin/sustantivos.js", "latin/verbos.js", "latin/traduccion.html", "latin/traduccion.js", "latin/frases.js", "latin/frases-clase.js", "latin/frases-clase.html", "latin/completo.html", "latin/examen.html", "latin/completo.js", "latin/guiado.html", "latin/guiado.js", "latin/declinaciones.js", "latin/conjugaciones.js",
  "logica/", "logica/index.html", "logica/deduccion.html", "logica/teoria-reglas.html", "logica/examen.html",
  "logica/formulas.js", "logica/reglas.js", "logica/ejercicios.js", "logica/deduccion.js", "logica/guia-reglas.js",
  "filosofia-antigua/", "filosofia-antigua/index.html", "filosofia-antigua/test.html", "filosofia-antigua/teoria-aristoteles-1.html", "filosofia-antigua/teoria-aristoteles-2.html", "filosofia-antigua/teoria-helenismo.html", "filosofia-antigua/teoria-roma.html", "filosofia-antigua/teoria-escepticismo.html",
  "filosofia-antigua/preguntas.js", "filosofia-antigua/test.js", "filosofia-antigua/pdf.js", "comun/lib/html2canvas.min.js", "comun/lib/jspdf.umd.min.js",
  "mundo-biblia/", "mundo-biblia/index.html", "mundo-biblia/test.html", "mundo-biblia/teoria-t1-fuentes.html", "mundo-biblia/teoria-t2-contexto.html", "mundo-biblia/teoria-t3-geografia.html", "mundo-biblia/teoria-t4-egipto.html", "mundo-biblia/teoria-t5-mesopotamia.html", "mundo-biblia/teoria-t6-canaan.html", "mundo-biblia/teoria-t7-origenes-israel.html", "mundo-biblia/teoria-t8-monarquia-exilio.html", "mundo-biblia/teoria-t9-postexilio.html", "mundo-biblia/teoria-t10-instituciones.html", "mundo-biblia/teoria-t11-grecorromano.html", "mundo-biblia/teoria-t12-arqueologia.html", "mundo-biblia/teoria-metodo-fechas.html", "mundo-biblia/preguntas.js", "mundo-biblia/test.js", "mundo-biblia/pdf.js"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FICHEROS)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys()
    .then((k) => Promise.all(k.filter((x) => x.startsWith("ac-") && x !== VERSION).map((x) => caches.delete(x))))
    .then(() => self.clients.claim()));
});

// Primero la red (para recibir mejoras); sin conexión, la copia guardada. Solo lo de esta app.
// «no-cache» pregunta siempre al servidor si hay versión nueva: así nunca se mezclan ficheros viejos y nuevos.
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin || !url.pathname.startsWith(new URL("./", location).pathname)) return;
  e.respondWith(fetch(e.request, { cache: "no-cache" })
    .then((r) => { const copia = r.clone(); caches.open(VERSION).then((c) => c.put(e.request, copia)); return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true })));
});
