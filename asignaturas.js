"use strict";
/* Asignaturas de la Academia y sus ejercicios. Para añadir una asignatura: una carpeta nueva (como latin/) y una
   entrada aquí. id de cada ejercicio = la clave con que guarda su progreso (comun/progreso.js). */
const ASIGNATURAS = [
  { id: "latin", nombre: "Latín", inicial: "L", desc: "Declinaciones y verbos: analizar y escribir formas, con pistas.", url: "latin/",
    teoria: [
      { nombre: "Guía: sustantivos y adjetivos", inicial: "N", desc: "Casos, declinaciones y cómo analizar una forma.", url: "teoria-sustantivos.html" },
      { nombre: "Guía: verbos", inicial: "V", desc: "Tema, marca y desinencia; tiempos, modos y voces.", url: "teoria-verbos.html" },
      { nombre: "Declinaciones", inicial: "D", desc: "Las cinco declinaciones y los adjetivos, con sus modelos.", url: "declinaciones.html" },
      { nombre: "Conjugaciones", inicial: "C", desc: "Las cuatro conjugaciones, la mixta, deponentes e irregulares.", url: "conjugaciones.html" },
    ],
    practica: [
      { id: "latin-sustantivos", nombre: "Sustantivos y adjetivos", inicial: "N", desc: "Caso, número y género de cada forma.", url: "sustantivos.html" },
      { id: "latin-verbos", nombre: "Tiempos verbales", inicial: "V", desc: "Persona, tiempo, modo y voz. Con deponentes e irregulares.", url: "verbos.html" },
    ] },
];

/* Pinta tarjetas con el avance guardado en este móvil */
function pintarTarjetas(caja, lista, base) {
  if (!caja || !Array.isArray(lista)) return;
  caja.innerHTML = lista.map((x) => {
    const ids = x.practica ? x.practica.map((e) => e.id) : x.id && x.id.includes("-") ? [x.id] : [];
    let n = 0, ok = 0, fallos = 0;
    for (const id of ids) { const p = PROGRESO.de(id); n += p.n; ok += p.ok; fallos += Object.keys(p.fallos).length; }
    const avance = n ? `${n} hecha${n > 1 ? "s" : ""} · ${Math.round((100 * ok) / n)} % acertadas${fallos ? ` · ${fallos} por repasar` : ""}` : "";
    return `<a class="tarjeta" href="${base}${x.url}"><div class="ico" aria-hidden="true">${x.inicial}</div><div><h2>${x.nombre}</h2><p>${x.desc}</p>${
      avance ? `<span class="avance">${avance}</span>` : ""}</div><span class="flecha" aria-hidden="true">›</span></a>`;
  }).join("");
}
