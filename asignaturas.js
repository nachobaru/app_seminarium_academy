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
  { id: "logica", nombre: "Lógica", inicial: "Lg", desc: "Introducción a la Filosofía: deducción natural con las reglas de clase.", url: "logica/",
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
      { id: "biblia-test", nombre: "Test", inicial: "T", desc: "Preguntas tipo examen por temas, con corrección al momento o simulacro, y repaso de falladas.", url: "test.html" },
    ] },
];

/* Pinta tarjetas con el avance guardado en este móvil */
function pintarTarjetas(caja, lista, base) {
  if (!caja || !Array.isArray(lista)) return;
  caja.innerHTML = lista.map((x) => {
    const ids = x.practica ? x.practica.map((e) => e.id) : x.id && x.id.includes("-") ? [x.id] : [];
    let n = 0, fallos = 0;
    for (const id of ids) { const p = PROGRESO.de(id); n += p.n; fallos += Object.keys(p.fallos).length; }
    // Solo «hechas» y «por repasar»: el porcentaje de aciertos queda en «Mi progreso»
    const avance = n ? `${n} hecha${n > 1 ? "s" : ""}${fallos ? ` · ${fallos} por repasar` : ""}` : "";
    return `<a class="tarjeta" href="${base}${x.url}"><div><h2>${x.nombre}</h2><p>${x.desc}</p>${
      avance ? `<span class="avance">${avance}</span>` : ""}</div><span class="flecha" aria-hidden="true">›</span></a>`;
  }).join("");
}
