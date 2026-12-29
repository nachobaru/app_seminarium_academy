# Academia · Seminarium

Sección académica de Seminarium (Seminario Metropolitano de Oviedo): ejercicios de práctica por asignaturas.
Se publica en https://nachobaru.github.io/app_seminarium_academy/ y se abre desde la pestaña «Apps» de Seminarium
(también dentro de la app Android). Sin servidor ni dependencias externas: HTML, CSS y JavaScript sin compilar.

## ISET Academy (segunda entrada)

El mismo contenido, con otra cara, para compañeros de clase que no usan Seminarium:
https://nachobaru.github.io/app_seminarium_academy/iset/

- Azul y oro, logo propio (`iset/logo.svg`, la cruz de SemiOvi que dio Nacho; de él salen `iset/icono-*.png`), sin botón de volver a Seminarium ni nada del Seminario.
- Se instala como app desde esa portada (`iset/manifest.webmanifest`) y se ve bien en el ordenador.
- Cómo funciona: `comun/marca.js` (en el `<head>` de todas las páginas) guarda en `academia.marca` por qué portada se
  entró: `iset/` pone «iset» y la portada de siempre lo quita. Con «iset», las páginas de dentro se pintan en azul
  (`:root[data-marca=iset]` en `comun/estilo.css`) y cambia los textos (subtítulo, «Volver a…», iconos).
- Contenido nuevo: se escribe una sola vez y sale en las dos. En textos que se pintan desde JS, para decir dónde se
  guarda el progreso, usar `${MARCA.aqui}` («en este móvil» / «en este dispositivo»).

## Demo oculta: Teoría del Conocimiento (`iset/pochi/`)

Demostración para el profesor en https://nachobaru.github.io/app_seminarium_academy/iset/pochi/ . No hay ningún enlace desde
Seminarium ni desde ISET Academy, no está en `sw.js` ni lleva `marca.js` (no cambia la entrada guardada) y tiene `noindex`.
Temas I-III de Rábade, redactados con palabras propias en `datos.js`. Menú de inicio con siete secciones: Conceptos (búsqueda y
etiquetas de tema, autor y asunto), Resúmenes, Mapas conceptuales (árboles con frases de unión, dibujados en SVG desde `MAPAS`),
Tablas de comparación, Test, Tarjetas y Preguntas de desarrollo. `node pruebas/pochi.test.js` valida los datos y que siga oculta.
Para publicarla de verdad habría que moverla a su asignatura como las demás.

## Asignatura sin anunciar: Introducción a la Filosofía (`intro-filosofia/`)

Para aprender a redactar las respuestas del examen: respuestas con guion, el dibujo del hombre y sus direcciones, moldes de
respuesta, Redactar en tres niveles, «Tápalo y recuerda», vocabulario por contrastes y simulacro en papel.

- No sale en ninguna lista y en ISET Academy no sale nunca. Se llega por su dirección o con cinco toques seguidos en el escudo de la
  portada; desde entonces ese dispositivo la recuerda (`academia.intro`). No lleva clave: basta con no enlazarla.
- Cambiar el contenido: editar `intro-filosofia/contenido.json`, pasar `node herramientas/revisar-intro.js` (comprueba, entre otras
  cosas, que las palabras exigidas en cada ficha están en su respuesta modelo) y subir `VERSION` en `sw.js`.
- Los 80 esquemas van en ese mismo contenido (`esquemas`, cada uno con sus fichas en `f`). Se meten con
  `node herramientas/unir-esquemas.js esquemas.json enlaces.json`. `esquemas.js` los pinta, une cada número del texto con su
  bloque y los tapa; salen en «Las respuestas» (botón Esquema) y en «Tápalo y recuerda» (`esquemas.html`, progreso `intro-esquemas`).
- «Las respuestas»: la portada enlaza las dos autoevaluaciones y los textos (`#autoevaluacion-1`, `#autoevaluacion-2`, `#textos`). En el móvil se despliegan en la lista; en el ordenador (desde 1000 px) la lista abre cada una en su pantalla
  (`fichas.html#id`), con anterior y siguiente (también con las flechas del teclado).
- `motor.js` busca las palabras clave en lo escrito (por raíces, sin tildes); `app.js` son las vistas. Progreso:
  `intro-redactar`, `intro-vocabulario`, `intro-simulacro`. `node pruebas/intro.test.js`.

## Qué hay

- **Latín** (`latin/`), basado en los ejercicios de un compañero del Seminario. Dos partes:
  - *Teoría*: guías para principiantes (sustantivos y verbos) y tablas de declinaciones y conjugaciones por modelos.
  - *Práctica*: sustantivos y adjetivos (caso, número y género) y tiempos verbales (persona, tiempo, modo y voz;
    con imperativo, deponentes e irregulares: sum, possum, eo, volo).
- **Griego** (`griego/`), introducción al griego antiguo para quien empieza de cero (ni siquiera el alfabeto):
  - *Teoría*: siete guías (`teoria-01…07`, con índice y favoritos): alfabeto por bloques, pronunciación erasmiana, espíritus y acentos,
    palabras que ya conoces (con derivados en español), artículo y nombres de la 1.ª y 2.ª declinación, presente de los verbos en -ω y de εἰμί,
    y primeras frases (hasta Jn 1,1). Las páginas se generan con un script fuera del repo; los datos están en `datos.js`.
  - *Práctica*: Reconoce las letras, Escribe en griego (teclado griego en pantalla; en el ordenador, letras latinas → griego en código «beta»),
    Palabras que ya conoces, Gramática, Primeras frases y Test. Un solo motor (`juego.js`: rondas de 10, pistas, repaso de fallos, progreso
    en `griego-*`); cada juego solo define sus preguntas. `translit()` saca la transcripción del propio griego.
  - Fuente: EB Garamond con griego monotónico y politónico (`fuentes/eb-garamond-greek-*`, `-greek-ext-*`) y vocales con macrón
    (`-latin-ext-*`); solo se descargan si la página los usa. `node pruebas/griego.test.js` valida datos, frases, test y caché.
- **Lógica** (`logica/`):
  - *Teoría*: guía de reglas de inferencia (básicas, derivadas y con supuesto), sacada del catálogo de `reglas.js`.
  - *Práctica*: deducción natural (banco propio) y «Ejercicios Examen» (`examen.html`, los 61 de las hojas de clase,
    en `EJERCICIOS_EXAMEN`). Mismo motor: se escriben los pasos con su regla y líneas, p. ej. `SD(1,4)`; corrección al
    final o cada paso, pista graduada y cualquier deducción válida. «Reglas dadas» elige con qué reglas se practica.
- **Historia de la Filosofía Antigua** (`filosofia-antigua/`), de «Test y esquemas - Filosofía Antigua» (Aristóteles I y II, estoicos y Epicuro, escepticismo, Roma y Plotino, según los PowerPoints de clase):
  - *Teoría*: cinco esquemas de repaso (`teoria-*.html`, con índice y favoritos como las demás guías) y botón para descargarlos en PDF
    (uno o los cinco). `pdf.js` monta una copia clara de las páginas, la pasa a imagen (`comun/lib/`: html2canvas y jsPDF, solo se
    cargan al pulsar) y descarga con un `<a download>`: en la app Android se guarda en Descargas/Seminarium.
  - *Práctica*: Test (`test.html`, 315 preguntas en `preguntas.js`) por temas y cantidad, «corrige al momento» o simulacro, repaso de falladas
    y progreso por tema (`filosofia-test`). Preguntas nuevas, siempre al final de su tema. `node pruebas/filosofia.test.js` valida el banco.
- **El Mundo de la Biblia** (`mundo-biblia/`), de «El Mundo de la Biblia — Esquemas de las 30 preguntas» (PDF de Nacho, a partir de las respuestas del profesor):
  - *Teoría*: 13 esquemas (uno por tema de las 30 preguntas más «Método y fechas»), con índice, apartados plegables, favoritos y botón de PDF
    (uno o todos; mismo `pdf.js` que Filosofía Antigua). Cada pregunta P1–P30 es un apartado con sus ideas en orden y su «Frase clave».
  - *Práctica*: Test (`test.html`, `preguntas.js`) por temas, hecho solo con lo que dice el PDF; progreso `biblia-test`.
    `node pruebas/biblia.test.js` valida el banco y que cada esquema está en `sw.js`, `pdf.js` y `asignaturas.js`.
  - *Práctica*: **Aprender las 30 preguntas** (`estudio.html`, `estudio.js`, `estudio-datos.js`, `estudio.css`): cada P1–P30 con cuatro modos
    (Leer · Recordar y comparar con autovaloración · Huecos con palabras elegidas del propio esquema · Ordenar las ideas) y repaso espaciado
    (cajas de 0, 1, 3, 7, 15 y 30 días; «Hoy toca» = lo que vence + 3 nuevas al día). Progreso en `academia.v1` → `biblia-estudio` (ajustes).
    `estudio-datos.js` se genera de los esquemas `teoria-t*.html` (no tiene contenido propio); si cambian, regenerarlo. La prueba comprueba que coincide.
- Cada ejercicio tiene tres secciones: **Practicar**, **Repasar fallos** y **Mi progreso**.
- Dos modos en cada ejercicio: **Analizar** (te dan la forma) y **Escribir** (te piden la forma y la escribes).
- **Progreso guardado en el móvil** (`localStorage`, clave `academia.v1`): aciertos por caso, tiempo, conjugación…,
  racha, y los fallos, que vuelven en «Repasar fallos» hasta acertarlos sin pista.
- **Qué practicar**: filtros por declinación, casos, conjugación, tiempos, voz o una palabra concreta.
- Modo claro/oscuro común a Seminarium (`seminarium.tema`) y funciona sin conexión (`sw.js`).
- **Música** (`musica/`), curso de solfeo básico-medio:
  - *Teoría*: 12 lecciones (`teoria-NN-*.html`, generadas con un script fuera del repo; las pautas van ya dibujadas en SVG y los botones «Escuchar» llevan el texto de notas en `data-sonar`): pentagrama, claves, figuras, compases, ritmo, alteraciones, escala mayor y armaduras, menores y modos, intervalos, acordes, tempo y dinámica, signos.
  - *Herramientas*: teclado (`teclado.html`) y metrónomo (`metronomo.html`).
  - *Práctica* (13 ejercicios + test): leer notas, alteraciones, figuras, compases, armaduras, tonalidades, intervalos, acordes, oído (intervalos, acordes, escalas, ritmo) y términos. Preguntas generadas al momento (`ejercicios.js`, motor `quiz.js`), progreso `musica-*`, repaso de fallos. Test de 100 preguntas (`preguntas.js`, `test.js`, progreso `musica-test`).
  - Motor propio sin librerías: `notacion.js` dibuja la pauta en SVG con la fuente Bravura (subconjunto en `fuentes/bravura-musica.woff2`, licencia OFL en `fuentes/OFL-Bravura.txt`; formato del texto de notas en la cabecera del fichero), `teoria.js` calcula intervalos, escalas, tonalidades y acordes, `audio.js` suena con Web Audio (sin ficheros).
  - `node pruebas/musica.test.js` genera miles de preguntas y comprueba que cada una tiene una sola respuesta correcta, el banco del test y que todo está en `sw.js` y `asignaturas.js`.

## Estructura

```
index.html            portada de la Academia (asignaturas)
iset/                 portada de ISET Academy, sus iconos y su manifiesto
asignaturas.js        lista de asignaturas y ejercicios
comun/                estilo, tema, marca (Seminarium / ISET), progreso y el motor de práctica (practica.js), comunes a todas las asignaturas
fuentes/              EB Garamond (licencia OFL)
latin/
  nominal.js          vocabulario y terminaciones de sustantivos y adjetivos
  verbal.js           verbos y generador de formas
  sustantivos.js      configuración del ejercicio (textos, pistas, corrección)
  verbos.js           ídem para los verbos
  traduccion.js       traducción guiada: verbo, sujeto, complementos y traducción, paso a paso
  guiado.js           frases guiadas: como la traducción guiada pero sin avanzar hasta acertar, con pistas escalonadas, explicación de cada fallo y botón Solución (todas las frases, también las de clase)
  frases.js           frases de la traducción guiada, con la función de cada palabra
  completo.js         análisis completo (morfología, sintaxis y traducción) y modo examen; lo usan completo.html y examen.html
  teoria-*.html       guías: sustantivos, verbos, pronombres, grados y numerales, adverbios, preposiciones, conjunciones
  (las guías usan comun/guia.js: índice, apartados plegables, progreso de lectura y favoritos en comun/favoritos.js)
  declinaciones.js    tablas de declinaciones (modelos)
  conjugaciones.js    tablas de conjugaciones (modelos)
logica/
  formulas.js         leer fórmulas (también «p y q -> no r»), pintarlas y compararlas por árbol
  reglas.js           catálogo de reglas (esquemas con A, B…), verificador de líneas y buscador de pistas
  ejercicios.js       banco de ejercicios con su solución de referencia
  deduccion.js        el ejercicio (deduccion.html)
  guia-reglas.js      tablas de la guía de reglas (teoria-reglas.html), a partir del catálogo
pruebas/              node pruebas/formas.test.js (latín) y node pruebas/logica.test.js (lógica)
sw.js                 caché sin conexión: al añadir o cambiar ficheros, súbele la VERSION (y la ?v= de las páginas)
```

## Añadir cosas

- **Una palabra o un verbo**: una entrada en `latin/nominal.js` o `latin/verbal.js` (el formato está explicado
  allí), y `node pruebas/formas.test.js`. Salen solos en los ejercicios y en las tablas.
- **Un ejercicio nuevo**: una página como `latin/sustantivos.html` que carga `comun/practica.js` y llama a
  `crearPractica({...})` con sus datos; y una línea en `asignaturas.js`.
- **Una asignatura nueva**: una carpeta como `latin/` y una entrada en `asignaturas.js`.

Las pruebas comparan las formas con las del ejercicio original (`pruebas/ref-*.json`), para que nada cambie sin querer.
