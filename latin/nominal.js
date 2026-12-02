"use strict";
/* Sustantivos y adjetivos latinos: vocabulario, terminaciones y generador de formas.
   Basado en el ejercicio original de un compañero del Seminario.
   Para añadir una palabra, añade una entrada a LEMAS_NOMINALES (ver el formato abajo) y pasa las pruebas
   (node pruebas/formas.test.js). */

const CASOS = ["Nominativo", "Vocativo", "Acusativo", "Genitivo", "Dativo", "Ablativo"];
const NUMEROS = ["Singular", "Plural"];
const GENEROS = { m: "Masculino", f: "Femenino", n: "Neutro" };
const FUNCION_CASO = {
  Nominativo: "sujeto de la oración", Vocativo: "llamada directa («¡Domine!»)",
  Acusativo: "complemento directo (también tras ad, in, per…)", Genitivo: "complemento del nombre: «de»",
  Dativo: "complemento indirecto: «a, para»", Ablativo: "«con, por, en, desde» (a menudo tras cum, in, ab, ex…)",
};
const GENITIVO_DECL = ["-ae", "-i", "-is", "-us", "-ei"];

/* Terminaciones por modelo: [singular, plural], cada una en orden nom., voc., ac., gen., dat., abl.
   Un hueco ('') es el nominativo/vocativo irregular de la 3ª, que se toma de la palabra. */
const TERMINACIONES = {
  d1: [["a", "a", "am", "ae", "ae", "a"], ["ae", "ae", "as", "arum", "is", "is"]],
  d2m: [["us", "e", "um", "i", "o", "o"], ["i", "i", "os", "orum", "is", "is"]],
  d2n: [["um", "um", "um", "i", "o", "o"], ["a", "a", "a", "orum", "is", "is"]],
  d3: [["", "", "em", "is", "i", "e"], ["es", "es", "es", "um", "ibus", "ibus"]],
  d3n: [["", "", "", "is", "i", "e"], ["a", "a", "a", "um", "ibus", "ibus"]],
  d3i: [["", "", "em", "is", "i", "e"], ["es", "es", "es", "ium", "ibus", "ibus"]],
  d3ni: [["", "", "", "is", "i", "i"], ["ia", "ia", "ia", "ium", "ibus", "ibus"]],
  d4: [["us", "us", "um", "us", "ui", "u"], ["us", "us", "us", "uum", "ibus", "ibus"]],
  d4n: [["u", "u", "u", "us", "u", "u"], ["ua", "ua", "ua", "uum", "ibus", "ibus"]],
  d5: [["es", "es", "em", "ei", "ei", "e"], ["es", "es", "es", "erum", "ebus", "ebus"]],
  a3f: [["is", "is", "em", "is", "i", "i"], ["es", "es", "es", "ium", "ibus", "ibus"]],
  a3nf: [["e", "e", "e", "is", "i", "i"], ["ia", "ia", "ia", "ium", "ibus", "ibus"]],
  a3: [["", "", "em", "is", "i", "i"], ["es", "es", "es", "ium", "ibus", "ibus"]],
  a3n: [["", "", "", "is", "i", "i"], ["ia", "ia", "ia", "ium", "ibus", "ibus"]],
};
/* Nombre del modelo, para las tablas y las pistas */
const NOMBRE_MODELO = {
  d1: "1ª declinación", d2m: "2ª declinación (masculino)", d2n: "2ª declinación (neutro)", d3: "3ª declinación",
  d3n: "3ª declinación (neutro)", d3i: "3ª declinación (tema en -i)", d3ni: "3ª declinación (neutro en -i)",
  d4: "4ª declinación", d4n: "4ª declinación (neutro)", d5: "5ª declinación",
  a3f: "3ª declinación (adjetivo)", a3nf: "3ª declinación (adjetivo neutro)", a3: "3ª declinación (adjetivo)", a3n: "3ª declinación (adjetivo neutro)",
};

/* Nominativo (y vocativo, y acusativo si es neutro) irregular: los n primeros casos del singular son la palabra tal cual */
const irr = (w, n) => { const o = {}; for (let i = 0; i < n; i++) o[i] = w; return o; };

/* Cada palabra: k (N sustantivo, A adjetivo), e (enunciado), m (significado), d (declinación, sustantivos),
   ds (declinaciones que usa, para el filtro), g: [[género, tema, modelo, irregulares?]].
   Las 19 primeras son las del ejercicio original, en el mismo orden (las pruebas lo comprueban). */
const LEMAS_NOMINALES = [
  { k: "N", e: ["rosa", "rosae", "f."], m: "rosa", d: 1, g: [["f", "ros", "d1"]] },
  { k: "N", e: ["puella", "puellae", "f."], m: "niña", d: 1, g: [["f", "puell", "d1"]] },
  { k: "N", e: ["dominus", "domini", "m."], m: "señor", d: 2, g: [["m", "domin", "d2m"]] },
  { k: "N", e: ["ager", "agri", "m."], m: "campo", d: 2, g: [["m", "agr", "d2m", irr("ager", 2)]] },
  { k: "N", e: ["bellum", "belli", "n."], m: "guerra", d: 2, g: [["n", "bell", "d2n"]] },
  { k: "N", e: ["rex", "regis", "m."], m: "rey", d: 3, g: [["m", "reg", "d3", irr("rex", 2)]] },
  { k: "N", e: ["miles", "militis", "m."], m: "soldado", d: 3, g: [["m", "milit", "d3", irr("miles", 2)]] },
  { k: "N", e: ["nomen", "nominis", "n."], m: "nombre", d: 3, g: [["n", "nomin", "d3n", irr("nomen", 3)]] },
  { k: "N", e: ["corpus", "corporis", "n."], m: "cuerpo", d: 3, g: [["n", "corpor", "d3n", irr("corpus", 3)]] },
  { k: "N", e: ["civis", "civis", "m./f."], m: "ciudadano", d: 3, g: [["m", "civ", "d3i", irr("civis", 2)]] },
  { k: "N", e: ["mare", "maris", "n."], m: "mar", d: 3, g: [["n", "mar", "d3ni", irr("mare", 3)]] },
  { k: "N", e: ["manus", "manus", "f."], m: "mano", d: 4, g: [["f", "man", "d4"]] },
  { k: "N", e: ["exercitus", "exercitus", "m."], m: "ejército", d: 4, g: [["m", "exercit", "d4"]] },
  { k: "N", e: ["cornu", "cornus", "n."], m: "cuerno", d: 4, g: [["n", "corn", "d4n"]] },
  { k: "N", e: ["res", "rei", "f."], m: "cosa", d: 5, g: [["f", "r", "d5"]] },
  { k: "N", e: ["dies", "diei", "m."], m: "día", d: 5, g: [["m", "di", "d5"]] },
  { k: "A", e: ["bonus", "bona", "bonum"], c: ["masculino", "femenino", "neutro"], m: "bueno", ds: [1, 2],
    dx: "1ª clase: masculino y neutro como la 2ª declinación, femenino como la 1ª", g: [["m", "bon", "d2m"], ["f", "bon", "d1"], ["n", "bon", "d2n"]] },
  { k: "A", e: ["fortis", "forte"], c: ["masc. y fem.", "neutro"], m: "fuerte", ds: [3],
    dx: "2ª clase: se declina como la 3ª declinación", g: [["m", "fort", "a3f"], ["f", "fort", "a3f"], ["n", "fort", "a3nf"]] },
  { k: "A", e: ["felix", "felicis"], c: ["nominativo", "genitivo"], m: "feliz", ds: [3],
    dx: "2ª clase: se declina como la 3ª declinación", g: [["m", "felic", "a3", irr("felix", 2)], ["f", "felic", "a3", irr("felix", 2)], ["n", "felic", "a3n", irr("felix", 3)]] },
  /* Añadidas */
  { k: "N", e: ["puer", "pueri", "m."], m: "niño", d: 2, g: [["m", "puer", "d2m", irr("puer", 2)]] },
  { k: "N", e: ["magister", "magistri", "m."], m: "maestro", d: 2, g: [["m", "magistr", "d2m", irr("magister", 2)]] },
  { k: "N", e: ["templum", "templi", "n."], m: "templo", d: 2, g: [["n", "templ", "d2n"]] },
  { k: "N", e: ["lex", "legis", "f."], m: "ley", d: 3, g: [["f", "leg", "d3", irr("lex", 2)]] },
  { k: "N", e: ["urbs", "urbis", "f."], m: "ciudad", d: 3, g: [["f", "urb", "d3i", irr("urbs", 2)]] },
  { k: "N", e: ["flumen", "fluminis", "n."], m: "río", d: 3, g: [["n", "flumin", "d3n", irr("flumen", 3)]] },
  { k: "N", e: ["animal", "animalis", "n."], m: "animal", d: 3, g: [["n", "animal", "d3ni", irr("animal", 3)]] },
  { k: "N", e: ["senatus", "senatus", "m."], m: "senado", d: 4, g: [["m", "senat", "d4"]] },
  { k: "A", e: ["pulcher", "pulchra", "pulchrum"], c: ["masculino", "femenino", "neutro"], m: "hermoso", ds: [1, 2],
    dx: "1ª clase: masculino y neutro como la 2ª declinación (como ager), femenino como la 1ª", g: [["m", "pulchr", "d2m", irr("pulcher", 2)], ["f", "pulchr", "d1"], ["n", "pulchr", "d2n"]] },
  { k: "A", e: ["acer", "acris", "acre"], c: ["masculino", "femenino", "neutro"], m: "agudo, enérgico", ds: [3],
    dx: "2ª clase, de tres terminaciones: se declina como la 3ª declinación", g: [["m", "acr", "a3f", irr("acer", 2)], ["f", "acr", "a3f"], ["n", "acr", "a3nf"]] },
  { k: "A", e: ["ingens", "ingentis"], c: ["nominativo", "genitivo"], m: "enorme", ds: [3],
    dx: "2ª clase: se declina como la 3ª declinación", g: [["m", "ingent", "a3", irr("ingens", 2)], ["f", "ingent", "a3", irr("ingens", 2)], ["n", "ingent", "a3n", irr("ingens", 3)]] },
];
LEMAS_NOMINALES.forEach((L, i) => { L.id = "n" + i; if (!L.ds) L.ds = [L.d]; });

/* Todas las formas de cada palabra: { i (palabra), c (caso), n (número), g (género, solo adjetivos), w, parts, ty } */
function formasNominales(i) {
  const L = LEMAS_NOMINALES[i], R = [];
  L.g.forEach(([gn, st, ty, ov]) => {
    for (let n = 0; n < 2; n++) for (let c = 0; c < 6; c++) {
      const o = n === 0 && ov && ov[c], t = TERMINACIONES[ty][n][c], w = o || st + t;
      R.push({ i, c, n, g: L.k === "A" ? gn : "", w, parts: o ? [w] : [st, t], ty });
    }
  });
  return R;
}
const FORMAS_NOMINALES = LEMAS_NOMINALES.map((_, i) => formasNominales(i));

if (typeof module !== "undefined") module.exports = { CASOS, NUMEROS, GENEROS, TERMINACIONES, LEMAS_NOMINALES, FORMAS_NOMINALES };
