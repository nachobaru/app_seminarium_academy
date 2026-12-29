"use strict";
/* Asignaturas de la Academia y sus ejercicios. Para añadir una asignatura: una carpeta nueva (como latin/) y una
   entrada aquí. id de cada ejercicio = la clave con que guarda su progreso (comun/progreso.js). */
const ASIGNATURAS = [
  { id: "latin", nombre: "Latín", inicial: "L", desc: "Declinaciones y verbos: analizar y escribir formas, con pistas.", url: "latin/",
    guias: [
      { nombre: "Sustantivos y adjetivos", inicial: "N", desc: "Casos, declinaciones y cómo analizar una forma.", url: "teoria-sustantivos.html" },
      { nombre: "Verbos", inicial: "V", desc: "Tema, marca y desinencia; tiempos, modos y voces.", url: "teoria-verbos.html" },
      { nombre: "Pronombres", inicial: "P", desc: "Personales, demostrativos, relativo e indefinidos.", url: "teoria-pronombres.html" },
      { nombre: "Grados y numerales", inicial: "G", desc: "Comparativo, superlativo y números.", url: "teoria-grados.html" },
      { nombre: "Adverbios", inicial: "A", desc: "Cómo se forman, sus grados y los más frecuentes.", url: "teoria-adverbios.html" },
      { nombre: "Preposiciones", inicial: "Pr", desc: "Con acusativo, con ablativo y con los dos.", url: "teoria-preposiciones.html" },
      { nombre: "Conjunciones", inicial: "C", desc: "Coordinantes y subordinantes, con el modo que piden.", url: "teoria-conjunciones.html" },
      { nombre: "Sintaxis", inicial: "S", desc: "Usos de los casos, infinitivo, participio, ablativo absoluto y cómo traducir.", url: "teoria-sintaxis.html" },
    ],
    tablas: [
      { nombre: "Declinaciones", inicial: "D", desc: "Las cinco declinaciones y los adjetivos, con sus modelos.", url: "declinaciones.html" },
      { nombre: "Conjugaciones", inicial: "Cj", desc: "Las cuatro conjugaciones, la mixta, deponentes e irregulares.", url: "conjugaciones.html" },
    ],
    practica: [
      { id: "latin-sustantivos", nombre: "Sustantivos y adjetivos", inicial: "N", desc: "Caso, número y género de cada forma.", url: "sustantivos.html" },
      { id: "latin-verbos", nombre: "Tiempos verbales", inicial: "V", desc: "Persona, tiempo, modo y voz. Con deponentes e irregulares.", url: "verbos.html" },
      { id: "latin-traduccion", nombre: "Traducción guiada", inicial: "T", desc: "Frases cortas paso a paso: verbo, sujeto, complementos y traducción.", url: "traduccion.html" },
      { id: "latin-guiado", nombre: "Frases guiadas", inicial: "G", desc: "Paso a paso: verbo, sujeto, complementos y traducción. Pistas, explicación de cada fallo y botón Solución.", url: "guiado.html" },
      { id: "latin-completo", nombre: "Análisis completo", inicial: "A", desc: "Como en el examen: morfología, sintaxis y traducción de cada frase. Con pistas.", url: "completo.html" },
      { nombre: "Frases de clase", inicial: "F", desc: "Elige qué frase de clase analizar, ordenadas por el texto al que pertenecen.", url: "frases-clase.html" },
      { id: "latin-examen", nombre: "Modo examen", inicial: "E", desc: "3 o 5 frases sin pistas, con cronómetro y nota sobre 10.", url: "examen.html" },
    ] },
  { id: "griego", nombre: "Griego", inicial: "Γ", desc: "Introducción desde cero: alfabeto, sonidos, palabras que ya conoces, artículo, nombres, verbos y primeras frases.", url: "griego/",
    guias: [
      { nombre: "1 · El alfabeto", inicial: "α", desc: "Las 24 letras por bloques, las que engañan y el griego que ya ves en la iglesia.", url: "teoria-01-alfabeto.html" },
      { nombre: "2 · Cómo suena", inicial: "2", desc: "Pronunciación, vocales breves y largas, diptongos y lectura en voz alta.", url: "teoria-02-sonidos.html" },
      { nombre: "3 · Espíritus, acentos y puntuación", inicial: "3", desc: "Los signos del griego escrito, sin agobios.", url: "teoria-03-signos.html" },
      { nombre: "4 · Palabras que ya conoces", inicial: "4", desc: "Vocabulario con derivados en español, palabras compuestas, prefijos y griego para el oído.", url: "teoria-04-palabras.html" },
      { nombre: "5 · El artículo y los nombres", inicial: "5", desc: "Casos, artículo, primera y segunda declinación y preposiciones.", url: "teoria-05-nombres.html" },
      { nombre: "6 · El verbo: presente y εἰμί", inicial: "6", desc: "Presente de los verbos en -ω, el verbo ser, la negación y las palabras pequeñas.", url: "teoria-06-verbos.html" },
      { nombre: "7 · Primeras frases", inicial: "7", desc: "Método para traducir, frases analizadas y el primer versículo de Juan.", url: "teoria-07-frases.html" },
    ],
    practica: [
      { id: "griego-letras", nombre: "Reconoce las letras", inicial: "α", desc: "Nombre, sonido y mayúsculas de las 24 letras, por bloques.", url: "letras.html" },
      { id: "griego-escribir", nombre: "Escribe en griego", inicial: "✎", desc: "Teclado griego en pantalla: escribe letras y palabras y practica la lectura.", url: "escribir.html" },
      { id: "griego-palabras", nombre: "Palabras que ya conoces", inicial: "Pa", desc: "Más de ochenta palabras con su significado, su género y los derivados que usas en español.", url: "palabras.html" },
      { id: "griego-gramatica", nombre: "Gramática", inicial: "Gr", desc: "El artículo, los nombres, los verbos y las preposiciones: formas, casos y personas.", url: "gramatica.html" },
      { id: "griego-frases", nombre: "Primeras frases", inicial: "Fr", desc: "Elige la traducción u ordena las palabras de frases sencillas del Nuevo Testamento y de clase.", url: "frases.html" },
      { id: "griego-test", nombre: "Test", inicial: "T", desc: "Preguntas tipo examen de todo el curso, con corrección al momento o simulacro y repaso de falladas.", url: "test.html" },
    ] },
  { id: "logica", nombre: "Lógica", inicial: "Lg", desc: "Deducción natural con las reglas de clase.", url: "logica/",
    guias: [
      { nombre: "Reglas de inferencia", inicial: "R", desc: "Básicas, derivadas y con supuesto, con sus siglas y cómo buscar la deducción.", url: "teoria-reglas.html" },
    ],
    practica: [
      { id: "logica-deduccion", nombre: "Deducción natural", inicial: "⊢", desc: "Escribe los pasos con su regla y las líneas que usa. Con pistas y corrección.", url: "deduccion.html" },
      { id: "logica-examen", nombre: "Ejercicios Examen", inicial: "E", desc: "Los 61 ejercicios de las hojas de clase, de donde saldrán los del examen.", url: "examen.html" },
    ] },
  { id: "filosofia-antigua", nombre: "Historia de la Filosofía Antigua", inicial: "FA", desc: "De Aristóteles a Plotino: esquemas de repaso (con PDF) y test tipo examen.", url: "filosofia-antigua/",
    guias: [
      { nombre: "Aristóteles I", inicial: "A1", desc: "Vida y obra, causas, categorías, sustancia, acto y potencia, y Dios.", url: "teoria-aristoteles-1.html" },
      { nombre: "Aristóteles II", inicial: "A2", desc: "El alma, la ética, la política, la lógica, la retórica y la poética.", url: "teoria-aristoteles-2.html" },
      { nombre: "Estoicos y Epicuro", inicial: "E", desc: "Contexto helenístico, el estoicismo y Epicuro de Samos.", url: "teoria-helenismo.html" },
      { nombre: "Escepticismo", inicial: "Es", desc: "Pirrón, la Academia escéptica, Sexto Empírico y el balance de las escuelas helenísticas.", url: "teoria-escepticismo.html" },
      { nombre: "Roma y neoplatonismo", inicial: "R", desc: "Lucrecio, Séneca, la filosofía alejandrina y Plotino.", url: "teoria-roma.html" },
    ],
    practica: [
      { id: "filosofia-test", nombre: "Test", inicial: "T", desc: "Preguntas tipo examen por temas, con corrección al momento o simulacro, y repaso de falladas.", url: "test.html" },
    ] },
  { id: "mundo-biblia", nombre: "El Mundo de la Biblia", inicial: "MB", desc: "Las 30 preguntas en esquemas de repaso (con PDF) y test tipo examen.", url: "mundo-biblia/",
    guias: [
      { nombre: "Tema 1 · Fuentes y métodos", inicial: "1", desc: "Las fuentes del mundo bíblico, cómo contrastarlas y la estratigrafía.", url: "teoria-t1-fuentes.html" },
      { nombre: "Tema 2 · Contexto histórico y cultural", inicial: "2", desc: "Acontecimiento, memoria y relato; etapas del mundo bíblico y anacronismos.", url: "teoria-t2-contexto.html" },
      { nombre: "Tema 3 · Geografía del mundo bíblico", inicial: "3", desc: "Relieve, agua y rutas; el Creciente Fértil y el corredor siro-palestino.", url: "teoria-t3-geografia.html" },
      { nombre: "Tema 4 · Egipto y la Biblia", inicial: "4", desc: "Egipto y el Levante, alcance histórico del éxodo y la estela de Merneptah.", url: "teoria-t4-egipto.html" },
      { nombre: "Tema 5 · Mesopotamia y los grandes imperios", inicial: "5", desc: "Asiria, Babilonia y Persia; creación y diluvio frente a Mesopotamia.", url: "teoria-t5-mesopotamia.html" },
      { nombre: "Tema 6 · Canaán y el mundo siro-palestino", inicial: "6", desc: "El mosaico cultural de Canaán y los textos de Ugarit.", url: "teoria-t6-canaan.html" },
      { nombre: "Tema 7 · Orígenes y formación de Israel", inicial: "7", desc: "Modelos sobre la formación de Israel y precauciones con Saúl, David y Salomón.", url: "teoria-t7-origenes-israel.html" },
      { nombre: "Tema 8 · Monarquía, crisis y exilio", inicial: "8", desc: "Israel y Judá, profetismo y justicia social, y consecuencias del exilio.", url: "teoria-t8-monarquia-exilio.html" },
      { nombre: "Tema 9 · Judaísmo postexílico y Segundo Templo", inicial: "9", desc: "Yehud, el helenismo hasta los asmoneos, Qumrán y la diversidad judía.", url: "teoria-t9-postexilio.html" },
      { nombre: "Tema 10 · Instituciones del mundo bíblico", inicial: "10", desc: "Casa y parentesco, economía y esclavitud, templo, sinagoga y fiestas.", url: "teoria-t10-instituciones.html" },
      { nombre: "Tema 11 · El contexto grecorromano", inicial: "11", desc: "Judea, Galilea y Samaría; honor y patronazgo; la guerra del 66–70.", url: "teoria-t11-grecorromano.html" },
      { nombre: "Tema 12 · Arqueología bíblica y fuentes extrabíblicas", inicial: "12", desc: "Estelas de Merneptah, Mesá y Tel Dan; Senaquerib en 701 y la inscripción de Pilato.", url: "teoria-t12-arqueologia.html" },
      { nombre: "Método y fechas", inicial: "M", desc: "Cómo usar los esquemas, la pauta de respuesta y las 16 fechas que hay que saber.", url: "teoria-metodo-fechas.html" },
    ],
    practica: [
      { id: "biblia-estudio", nombre: "Aprender las 30 preguntas", inicial: "30", desc: "Cada pregunta, una a una: léela, recuérdala y compárala, huecos, ordenar ideas y repaso espaciado diario.", url: "estudio.html" },
      { id: "biblia-test", nombre: "Test", inicial: "T", desc: "Preguntas tipo examen por temas, con corrección al momento o simulacro, y repaso de falladas.", url: "test.html" },
    ] },
  { id: "musica", nombre: "Música", inicial: "Mu", desc: "Dos cursos: solfeo básico-medio y técnica de canto (voz masculina, canto coral y litúrgico).", url: "musica/",
    cursos: [
      { id: "solfeo", nombre: "Solfeo", inicial: "So", desc: "12 lecciones, ejercicios de lectura, ritmo y oído con sonido, teclado, metrónomo y test.", url: "solfeo.html",
        guias: [
        { nombre: "1 · El sonido y el pentagrama", inicial: "1", desc: "Cualidades del sonido, nombres de las notas, pentagrama, octavas y teclado.", url: "teoria-01-pentagrama.html" },
        { nombre: "2 · Las claves", inicial: "2", desc: "Clave de sol, de fa y de do: cómo se lee cada una.", url: "teoria-02-claves.html" },
        { nombre: "3 · Figuras y silencios", inicial: "3", desc: "Valores, equivalencias, plicas, barras y silencios.", url: "teoria-03-figuras.html" },
        { nombre: "4 · Compases", inicial: "4", desc: "Pulso, fracción, simples y compuestos, anacrusa.", url: "teoria-04-compases.html" },
        { nombre: "5 · Puntillo, ligadura y ritmo", inicial: "5", desc: "Puntillo, ligaduras, calderón, síncopa, contratiempo y tresillo.", url: "teoria-05-ritmo.html" },
        { nombre: "6 · Alteraciones", inicial: "6", desc: "Tono y semitono, ♯ ♭ ♮, enarmonía y escala cromática.", url: "teoria-06-alteraciones.html" },
        { nombre: "7 · Escala mayor y armaduras", inicial: "7", desc: "Patrón, grados, armaduras y círculo de quintas.", url: "teoria-07-escala-mayor.html" },
        { nombre: "8 · Escalas menores y modos", inicial: "8", desc: "Natural, armónica, melódica, relativas y modos gregorianos.", url: "teoria-08-escala-menor.html" },
        { nombre: "9 · Intervalos", inicial: "9", desc: "Número, cualidad, inversión, consonancia y trucos para el oído.", url: "teoria-09-intervalos.html" },
        { nombre: "10 · Acordes y armonía básica", inicial: "10", desc: "Tríadas, inversiones, cifrado, séptima de dominante y cadencias.", url: "teoria-10-acordes.html" },
        { nombre: "11 · Tempo, dinámica y carácter", inicial: "11", desc: "Términos de velocidad, intensidad, articulación y carácter.", url: "teoria-11-tempo-dinamica.html" },
        { nombre: "12 · Signos y cómo leer una partitura", inicial: "12", desc: "Repeticiones, da capo, coda, ornamentos y método de lectura.", url: "teoria-12-signos.html" },
      ],
      tablas: [
        { nombre: "Teclado", inicial: "Tc", desc: "Toca las notas, óyelas y míralas escritas en la pauta.", url: "teclado.html" },
        { nombre: "Metrónomo", inicial: "Mt", desc: "Tempo, acento del primer tiempo y marcar tempo con el dedo.", url: "metronomo.html" },
      ],
      practica: [
        { id: "musica-notas", nombre: "Leer notas", inicial: "N", desc: "¿Qué nota es? En clave de sol, fa y do, con o sin líneas adicionales.", url: "notas.html", grupo: "Leer y escribir" },
        { id: "musica-alteraciones", nombre: "Alteraciones", inicial: "♯", desc: "Sostenidos, bemoles y becuadros; notas enarmónicas.", url: "alteraciones.html", grupo: "Leer y escribir" },
        { id: "musica-figuras", nombre: "Figuras y silencios", inicial: "F", desc: "Nombre, duración y equivalencias.", url: "figuras.html", grupo: "Leer y escribir" },
        { id: "musica-compases", nombre: "Compases", inicial: "C", desc: "¿Está completo? ¿Qué figura falta? Clasifica el compás.", url: "compases.html", grupo: "Leer y escribir" },
        { id: "musica-armaduras", nombre: "Armaduras", inicial: "A", desc: "De la armadura a la tonalidad y al revés.", url: "armaduras.html", grupo: "Leer y escribir" },
        { id: "musica-tonalidades", nombre: "Tonalidades y grados", inicial: "T", desc: "Relativas, nota de cada grado y nombre de los grados.", url: "tonalidades.html", grupo: "Leer y escribir" },
        { id: "musica-intervalos", nombre: "Intervalos", inicial: "I", desc: "Número y cualidad de intervalos escritos.", url: "intervalos.html", grupo: "Leer y escribir" },
        { id: "musica-acordes", nombre: "Acordes", inicial: "Ac", desc: "Calidad, nombre e inversión de tríadas.", url: "acordes.html", grupo: "Leer y escribir" },
        { id: "musica-oido-intervalos", nombre: "Oído · Intervalos", inicial: "Oi", desc: "Escucha dos notas y di qué intervalo forman.", url: "oido-intervalos.html", grupo: "Oído" },
        { id: "musica-oido-acordes", nombre: "Oído · Acordes", inicial: "Oa", desc: "Mayor, menor, disminuido, aumentado y 7.ª de dominante.", url: "oido-acordes.html", grupo: "Oído" },
        { id: "musica-oido-escalas", nombre: "Oído · Escalas", inicial: "Oe", desc: "Mayor, menor natural, armónica y melódica.", url: "oido-escalas.html", grupo: "Oído" },
        { id: "musica-oido-ritmo", nombre: "Oído · Ritmo", inicial: "Or", desc: "Escucha un compás y elige cómo está escrito.", url: "oido-ritmo.html", grupo: "Oído" },
        { id: "musica-terminos", nombre: "Términos y signos", inicial: "Tm", desc: "Tempo, dinámica, carácter, articulación y repeticiones.", url: "terminos.html", grupo: "Vocabulario" },
        { id: "musica-test", nombre: "Test", inicial: "Ts", desc: "Preguntas tipo examen de las 12 lecciones, con corrección al momento o simulacro, y repaso de falladas.", url: "test.html", grupo: "Examen" },
      ]
      },
      { id: "canto", nombre: "Técnica de canto", inicial: "Tc", desc: "Respiración, apoyo, emisión, resonancia, registros y afinación para la voz masculina, con calentamientos guiados y canto litúrgico.", url: "canto/",
        guias: [
          { nombre: "1 · Cómo se produce la voz", inicial: "1", desc: "Los tres sistemas del instrumento: aire, pliegues vocales y resonadores.", url: "teoria-01-voz.html" },
          { nombre: "2 · Postura", inicial: "2", desc: "Pies, columna, cuello y mandíbula: la base de una voz libre.", url: "teoria-02-postura.html" },
          { nombre: "3 · La respiración", inicial: "3", desc: "Respiración costodiafragmática, ciclo de inspiración, pausa y espiración.", url: "teoria-03-respiracion.html" },
          { nombre: "4 · El apoyo", inicial: "4", desc: "Controlar la salida del aire sin empujar ni apretar la garganta.", url: "teoria-04-apoyo.html" },
          { nombre: "5 · Emisión y ataque", inicial: "5", desc: "Cómo empezar el sonido: ataque suave, legato y dinámica sin forzar.", url: "teoria-05-emision.html" },
          { nombre: "6 · Resonancia y colocación", inicial: "6", desc: "Faringe, boca y máscara: brillo y redondez de la voz.", url: "teoria-06-resonancia.html" },
          { nombre: "7 · Vocales y dicción", inicial: "7", desc: "Vocales puras, consonantes claras y pronunciación del latín eclesiástico.", url: "teoria-07-vocales.html" },
          { nombre: "8 · Registros y tipo de voz", inicial: "8", desc: "Voz de pecho, mixta y falsete; bajo, barítono y tenor; el pasaje.", url: "teoria-08-registros.html" },
          { nombre: "9 · Afinación y escucha", inicial: "9", desc: "Por qué se desafina, cómo corregirlo y cómo afinar en coro.", url: "teoria-09-afinacion.html" },
          { nombre: "10 · El calentamiento", inicial: "10", desc: "Por qué, cuánto y en qué orden; rutinas de 5 y 10 minutos.", url: "teoria-10-calentamiento.html" },
          { nombre: "11 · Higiene vocal", inicial: "11", desc: "Hidratación, descanso, hábitos que dañan y cuándo ir al médico.", url: "teoria-11-higiene.html" },
          { nombre: "12 · Canto coral y litúrgico", inicial: "12", desc: "Coro, schola, gregoriano, salmodia, micrófono y acústica de la iglesia.", url: "teoria-12-liturgico.html" },
          { nombre: "13 · Problemas frecuentes y plan de práctica", inicial: "13", desc: "Síntoma, causa y remedio; un plan de cuatro semanas.", url: "teoria-13-problemas.html" },
        ],
        tablas: [
          { id: "canto-calentamiento", nombre: "Calentamiento guiado", inicial: "Ca", desc: "Rutinas de 5 y 10 minutos con la nota de partida, el piano guía y el cronómetro.", url: "calentamiento.html" },
          { id: "canto-respiracion", nombre: "Respiración guiada", inicial: "Rg", desc: "Inspira, sostén y espira con un círculo que marca el ritmo; mide cuánto aguantas una «sss».", url: "respiracion.html" },
          { nombre: "Afinador de voz", inicial: "Af", desc: "Con el micrófono: qué nota cantas y cuántos cents te desvías; y tonos de referencia.", url: "afinador.html" },
        ],
        practica: [
          { id: "canto-latin", nombre: "Pronunciación del latín", inicial: "L", desc: "Cómo se dice cada palabra del canto litúrgico: c, g, sc, gn, ti, j, ae…", url: "latin.html", grupo: "Dicción" },
          { id: "canto-voces", nombre: "Tipos de voz y tesitura", inicial: "V", desc: "Bajo, barítono y tenor: rangos, registros y cómo se escriben.", url: "voces.html", grupo: "Conocer la voz" },
          { id: "canto-diagnostico", nombre: "Diagnóstico de problemas", inicial: "D", desc: "Voz cansada, agudos apretados, aire corto…: causa más probable y remedio.", url: "diagnostico.html", grupo: "Conocer la voz" },
          { id: "canto-oido-altura", nombre: "Oído · Agudo o grave", inicial: "Aa", desc: "Compara dos sonidos: ¿cuál es más agudo?", url: "oido-altura.html", grupo: "Oído y afinación" },
          { id: "canto-oido-afinacion", nombre: "Oído · ¿Afinado?", inicial: "Af", desc: "Dos notas: ¿la segunda está afinada, baja o alta?", url: "oido-afinacion.html", grupo: "Oído y afinación" },
          { id: "canto-test", nombre: "Test", inicial: "Ts", desc: "Preguntas tipo examen de las 13 lecciones, con corrección al momento o simulacro, y repaso de falladas.", url: "test.html", grupo: "Examen" },
        ] },
    ] },
];

/* Asignatura sin anunciar: se llega por su dirección o con cinco toques en el escudo de la portada. Desde entonces ese dispositivo
   la recuerda («academia.intro») y la enseña en sus listas; a los demás no les sale, y en ISET Academy nunca.
   «academia.clave» es la marca de cuando se abría con clave. */
if (typeof localStorage !== "undefined" && !(typeof MARCA !== "undefined" && MARCA.iset)) try {
  if (location.pathname.includes("/intro-filosofia/") || localStorage.getItem("academia.intro") || localStorage.getItem("academia.clave")) ASIGNATURAS.push({ id: "intro-filosofia", nombre: "Introducción a la Filosofía", inicial: "IF", desc: "Aprender a redactar las respuestas del examen.", url: "intro-filosofia/",
    guias: [
      { nombre: "Las respuestas", inicial: "R", desc: "Las preguntas, el vocabulario y los textos, con guion, respuesta completa y avisos.", url: "fichas.html" },
      { nombre: "El dibujo", inicial: "D", desc: "El hombre y sus cuatro direcciones, con lo que responde cada saber.", url: "dibujo.html" },
      { nombre: "Moldes de respuesta", inicial: "M", desc: "Los pasos para contestar según el tipo de pregunta.", url: "moldes.html" },
    ],
    practica: [
      { id: "intro-redactar", nombre: "Redactar", inicial: "✎", desc: "En tres niveles: con guion, con palabras clave y en blanco. Comparas con la respuesta modelo.", url: "redactar.html" },
      { id: "intro-esquemas", nombre: "Tápalo y recuerda", inicial: "E", desc: "El esquema de cada respuesta con los bloques tapados: di lo que va en cada uno y compruébalo.", url: "esquemas.html" },
      { id: "intro-vocabulario", nombre: "Vocabulario por contrastes", inicial: "V", desc: "Define nociones que se confunden y di en qué se diferencian.", url: "vocabulario.html" },
      { id: "intro-simulacro", nombre: "Simulacro", inicial: "S", desc: "Preguntas al azar con reloj, para contestar en papel y corregir por ideas.", url: "simulacro.html" },
    ] });
} catch (e) { /* sin almacenamiento */ }

/* Asignaturas que cada persona oculta en su dispositivo («academia.ocultas»: lista de id). Solo afecta a las portadas, la barra
   lateral y el buscador; ASIGNATURAS sigue entera (las páginas de dentro la usan) y la asignatura oculta se abre por su dirección. */
const OCULTAS = (function () {
  const CLAVE = "academia.ocultas";
  const leer = () => { try { const l = JSON.parse(localStorage.getItem(CLAVE)); return Array.isArray(l) ? l : []; } catch (e) { return []; } };
  return {
    esta: (id) => leer().includes(id),
    poner(ids, oculto) {
      const l = leer().filter((x) => !ids.includes(x));
      if (oculto) l.push(...ids);
      try { localStorage.setItem(CLAVE, JSON.stringify(l)); } catch (e) { /* sin espacio o privado */ }
    },
    alternar(id) {
      const l = leer(), i = l.indexOf(id);
      if (i >= 0) l.splice(i, 1); else l.push(id);
      try { localStorage.setItem(CLAVE, JSON.stringify(l)); } catch (e) { /* sin espacio o privado */ }
    },
  };
})();
const asignaturasVisibles = () => ASIGNATURAS.filter((a) => !OCULTAS.esta(a.id));

/* «Elegir asignaturas» en la portada: casillas para ocultar o volver a mostrar cada una. Al cambiar se recarga la página
   (así la barra lateral, el Inicio y las tarjetas quedan igual) y el panel sigue abierto. */
function pintarGestor(caja) {
  if (!caja) return;
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  let abierto = false;
  try { abierto = sessionStorage.getItem("academia.gestor") === "1"; } catch (e) { /* nada */ }
  // Todas son de 2.º de Filosofía menos Música: así quien no cursa ese año las oculta de una vez
  const grupos = [["2.º de Filosofía", ASIGNATURAS.filter((a) => a.id !== "musica")], ["Música", ASIGNATURAS.filter((a) => a.id === "musica")]].filter(([, l]) => l.length);
  const ocultas = ASIGNATURAS.filter((a) => OCULTAS.esta(a.id)).length;
  caja.innerHTML = `<details class="gestor"${abierto ? " open" : ""}><summary>Elegir asignaturas${ocultas ? ` · ${ocultas} oculta${ocultas > 1 ? "s" : ""}` : ""}</summary>
    <p class="suave">Quita la marca a las que no quieras ver. Solo cambia en este dispositivo y puedes volver a mostrarlas aquí.</p>
    ${grupos.map(([nombre, l]) => `<div class="gestor-grupo"><b>${esc(nombre)}</b>
      <button type="button" data-grupo="${esc(l.map((a) => a.id).join(","))}" data-oculto="${l.every((a) => OCULTAS.esta(a.id)) ? "0" : "1"}">${l.every((a) => OCULTAS.esta(a.id)) ? "Mostrar todas" : "Ocultar todas"}</button></div>
      ${l.map((a) => `<label class="gestor-fila"><input type="checkbox" data-id="${esc(a.id)}"${OCULTAS.esta(a.id) ? "" : " checked"}> <span>${esc(a.nombre)}</span></label>`).join("")}`).join("")}
    ${asignaturasVisibles().length ? "" : '<p class="suave">Ahora mismo no ves ninguna asignatura.</p>'}</details>`;
  const det = caja.querySelector("details");
  det.addEventListener("toggle", () => { try { sessionStorage.setItem("academia.gestor", det.open ? "1" : "0"); } catch (e) { /* nada */ } });
  caja.addEventListener("change", (e) => {
    const c = e.target.closest("input[data-id]");
    if (!c) return;
    OCULTAS.alternar(c.dataset.id);
    location.reload();
  });
  caja.addEventListener("click", (e) => {
    const b = e.target.closest("button[data-grupo]");
    if (!b) return;
    OCULTAS.poner(b.dataset.grupo.split(","), b.dataset.oculto === "1");
    location.reload();
  });
}

/* Pinta tarjetas con el avance guardado en este móvil. En el ordenador (CSS, desde 1000 px) las tarjetas se sustituyen por una
   tabla (ejercicios: hechas, aciertos y fallos por repasar) o un listado (teoría y cursos), que se pintan aquí mismo. */
function pintarTarjetas(caja, lista, base) {
  if (!caja || !Array.isArray(lista)) return;
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const idsDe = (x) => x.cursos ? x.cursos.flatMap((c) => c.practica.map((e) => e.id)) : x.practica ? x.practica.map((e) => e.id) : x.id && x.id.includes("-") ? [x.id] : [];
  const filas = lista.map((x) => {
    let n = 0, ok = 0, fallos = 0;
    const ids = idsDe(x);
    for (const id of ids) { const p = PROGRESO.de(id); n += p.n; ok += p.ok; fallos += Object.keys(p.fallos).length; }
    return { x, n, ok, fallos, ids };
  });
  caja.innerHTML = filas.map(({ x, n, fallos }) => {
    // Solo «hechas» y «por repasar»: el porcentaje de aciertos queda en «Mi progreso»
    const avance = n ? `${n} hecha${n > 1 ? "s" : ""}${fallos ? ` · ${fallos} por repasar` : ""}` : "";
    return `<a class="tarjeta" href="${base}${x.url}"><div><h2>${x.nombre}</h2><p>${x.desc}</p>${
      avance ? `<span class="avance">${avance}</span>` : ""}</div><span class="flecha" aria-hidden="true">›</span></a>`;
  }).join("");
  // Versión de ordenador: solo en las listas de una asignatura (no en la portada, que tiene su propio panel)
  const antes = caja.nextElementSibling;
  if (antes && antes.classList.contains("lista-pc")) antes.remove();
  if (!/^(guias|tablas-lista|practica-lista|cursos|pr-\d+)$/.test(caja.id)) return;
  const tabla = /^(practica-lista|pr-\d+)$/.test(caja.id);
  const cuerpo = tabla
    ? `<table class="tabla-pc"><thead><tr><th scope="col">Ejercicio</th><th scope="col" class="num">Hechas</th><th scope="col">Aciertos</th><th scope="col" class="num">Por repasar</th></tr></thead><tbody>${
      filas.map(({ x, n, ok, fallos }) => { const pc = n ? Math.round((100 * ok) / n) : 0;
        return `<tr><td><a href="${base}${x.url}"><b>${esc(x.nombre)}</b></a><small>${esc(x.desc)}</small></td><td class="num">${n || "–"}</td>`
          + `<td>${n ? `<span class="barra-pc"><i style="width:${pc}%"></i></span><span class="pc">${pc} %</span>` : "–"}</td><td class="num${fallos ? " pend" : ""}">${fallos || "–"}</td></tr>`; }).join("")}</tbody></table>`
    : `<ul class="lista-simple">${filas.map(({ x, n, fallos }) => { const av = n ? `${n} hecha${n > 1 ? "s" : ""}${fallos ? ` · <span class="pend">${fallos} por repasar</span>` : ""}` : "";
        return `<li><a href="${base}${x.url}"><span class="t"><b>${esc(x.nombre)}</b><small>${esc(x.desc)}</small></span>${av ? `<span class="av">${av}</span>` : ""}<span class="fl" aria-hidden="true">›</span></a></li>`; }).join("")}</ul>`;
  caja.classList.add("con-lista");
  caja.insertAdjacentHTML("afterend", `<div class="lista-pc">${cuerpo}</div>`);
}
