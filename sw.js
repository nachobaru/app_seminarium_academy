// Guarda la Academia en el móvil para que abra sin conexión. Solo afecta a /app_seminarium_academy/.
// Al cambiar o añadir un fichero, añádelo aquí y sube VERSION.
const VERSION = "ac-42";
const FICHEROS = ["./", "index.html", "asignaturas.js", "icono-32.png", "icono-180.png", "icono-192.png",
  "comun/estilo.css", "comun/tema.js", "comun/progreso.js", "comun/practica.js", "comun/registro-sw.js", "comun/guia.js", "comun/favoritos.js", "comun/pestanas.js", "comun/atajos.js", "comun/shell.js", "comun/inicio.js", "comun/marca.js",
  "iset/", "iset/index.html", "iset/manifest.webmanifest", "iset/icono-32.png", "iset/icono-180.png", "iset/icono-192.png", "iset/icono-512.png",
  "fuentes/eb-garamond-400.woff2", "fuentes/eb-garamond-600.woff2", "fuentes/eb-garamond-400-italic.woff2",
  "latin/", "latin/index.html", "latin/sustantivos.html", "latin/verbos.html", "latin/teoria-sustantivos.html", "latin/teoria-verbos.html", "latin/teoria-pronombres.html", "latin/teoria-grados.html", "latin/teoria-adverbios.html", "latin/teoria-preposiciones.html", "latin/teoria-conjunciones.html", "latin/teoria-sintaxis.html", "latin/declinaciones.html", "latin/conjugaciones.html",
  "latin/nominal.js", "latin/verbal.js", "latin/sustantivos.js", "latin/verbos.js", "latin/traduccion.html", "latin/traduccion.js", "latin/frases.js", "latin/frases-clase.js", "latin/frases-clase.html", "latin/analisis.html", "latin/esquema.js", "latin/completo.html", "latin/examen.html", "latin/completo.js", "latin/guiado.html", "latin/guiado.js", "latin/declinaciones.js", "latin/conjugaciones.js",
  "logica/", "logica/index.html", "logica/deduccion.html", "logica/teoria-reglas.html", "logica/examen.html",
  "logica/formulas.js", "logica/reglas.js", "logica/ejercicios.js", "logica/deduccion.js", "logica/guia-reglas.js",
  "filosofia-antigua/", "filosofia-antigua/index.html", "filosofia-antigua/test.html", "filosofia-antigua/teoria-aristoteles-1.html", "filosofia-antigua/teoria-aristoteles-2.html", "filosofia-antigua/teoria-helenismo.html", "filosofia-antigua/teoria-roma.html", "filosofia-antigua/teoria-escepticismo.html",
  "filosofia-antigua/preguntas.js", "filosofia-antigua/test.js", "filosofia-antigua/pdf.js", "comun/lib/html2canvas.min.js", "comun/lib/jspdf.umd.min.js",
  "mundo-biblia/", "mundo-biblia/index.html", "mundo-biblia/test.html", "mundo-biblia/estudio.html", "mundo-biblia/estudio.js", "mundo-biblia/estudio-datos.js", "mundo-biblia/estudio.css", "mundo-biblia/teoria-t1-fuentes.html", "mundo-biblia/teoria-t2-contexto.html", "mundo-biblia/teoria-t3-geografia.html", "mundo-biblia/teoria-t4-egipto.html", "mundo-biblia/teoria-t5-mesopotamia.html", "mundo-biblia/teoria-t6-canaan.html", "mundo-biblia/teoria-t7-origenes-israel.html", "mundo-biblia/teoria-t8-monarquia-exilio.html", "mundo-biblia/teoria-t9-postexilio.html", "mundo-biblia/teoria-t10-instituciones.html", "mundo-biblia/teoria-t11-grecorromano.html", "mundo-biblia/teoria-t12-arqueologia.html", "mundo-biblia/teoria-metodo-fechas.html", "mundo-biblia/preguntas.js", "mundo-biblia/test.js", "mundo-biblia/pdf.js",
  "musica/", "musica/index.html", "musica/acordes.html", "musica/alteraciones.html", "musica/armaduras.html", "musica/audio.js", "musica/compases.html", "musica/ejercicios.js", "musica/figuras.html", "musica/intervalos.html", "musica/metronomo.html", "musica/metronomo.js", "musica/musica.css", "musica/notacion.js", "musica/notas.html", "musica/oido-acordes.html", "musica/oido-escalas.html", "musica/oido-intervalos.html", "musica/oido-ritmo.html", "musica/preguntas.js", "musica/quiz.js", "musica/teclado.html", "musica/teclado.js", "musica/teoria-01-pentagrama.html", "musica/teoria-02-claves.html", "musica/teoria-03-figuras.html", "musica/teoria-04-compases.html", "musica/teoria-05-ritmo.html", "musica/teoria-06-alteraciones.html", "musica/teoria-07-escala-mayor.html", "musica/teoria-08-escala-menor.html", "musica/teoria-09-intervalos.html", "musica/teoria-10-acordes.html", "musica/teoria-11-tempo-dinamica.html", "musica/teoria-12-signos.html", "musica/teoria.js", "musica/terminos.html", "musica/terminos.js", "musica/test.html", "musica/test.js", "musica/tonalidades.html", "fuentes/bravura-musica.woff2",
  "musica/solfeo.html", "musica/canto/", "musica/canto/afinador.html", "musica/canto/afinador.js", "musica/canto/calentamiento.html", "musica/canto/calentamiento.js", "musica/canto/canto.css", "musica/canto/diagnostico.html", "musica/canto/ejercicios.js", "musica/canto/index.html", "musica/canto/latin.html", "musica/canto/oido-afinacion.html", "musica/canto/oido-altura.html", "musica/canto/preguntas.js", "musica/canto/respiracion.html", "musica/canto/respiracion.js", "musica/canto/teoria-01-voz.html", "musica/canto/teoria-02-postura.html", "musica/canto/teoria-03-respiracion.html", "musica/canto/teoria-04-apoyo.html", "musica/canto/teoria-05-emision.html", "musica/canto/teoria-06-resonancia.html", "musica/canto/teoria-07-vocales.html", "musica/canto/teoria-08-registros.html", "musica/canto/teoria-09-afinacion.html", "musica/canto/teoria-10-calentamiento.html", "musica/canto/teoria-11-higiene.html", "musica/canto/teoria-12-liturgico.html", "musica/canto/teoria-13-problemas.html", "musica/canto/test.html", "musica/canto/test.js", "musica/canto/voces.html",
  "griego/", "griego/datos.js", "griego/escribir.html", "griego/escribir.js", "griego/frases.html", "griego/frases.js", "griego/gramatica.html", "griego/gramatica.js", "griego/griego.css", "griego/index.html", "griego/juego.js", "griego/letras.html", "griego/letras.js", "griego/palabras.html", "griego/palabras.js", "griego/preguntas.js", "griego/teoria-01-alfabeto.html", "griego/teoria-02-sonidos.html", "griego/teoria-03-signos.html", "griego/teoria-04-palabras.html", "griego/teoria-05-nombres.html", "griego/teoria-06-verbos.html", "griego/teoria-07-frases.html", "griego/test.html", "griego/test.js", "fuentes/eb-garamond-greek-400-italic.woff2", "fuentes/eb-garamond-greek-400.woff2", "fuentes/eb-garamond-greek-600.woff2", "fuentes/eb-garamond-greek-ext-400-italic.woff2", "fuentes/eb-garamond-greek-ext-400.woff2", "fuentes/eb-garamond-greek-ext-600.woff2", "fuentes/eb-garamond-latin-ext-400.woff2", "fuentes/eb-garamond-latin-ext-600.woff2"];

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
