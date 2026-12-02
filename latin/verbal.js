"use strict";
/* Verbos latinos: vocabulario, desinencias y generador de formas.
   Basado en el ejercicio original de un compañero del Seminario; añade imperativo, deponentes, irregulares
   (sum, possum, eo, volo) y participios en femenino y neutro.
   Para añadir un verbo regular o deponente basta con una entrada en VERBOS. Después: node pruebas/formas.test.js */

const PERSONAS = ["1ª singular (yo)", "2ª singular (tú)", "3ª singular (él, ella)", "1ª plural (nosotros)", "2ª plural (vosotros)", "3ª plural (ellos, ellas)"];
const MODOS_PERSONALES = ["Indicativo", "Subjuntivo", "Imperativo"];
const MODOS_NOMINALES = ["Infinitivo", "Participio", "Gerundio", "Gerundivo", "Supino"];
const TIEMPOS = {
  Indicativo: ["Presente", "Imperfecto", "Futuro", "Perfecto", "Pluscuamperfecto", "Futuro perfecto"],
  Subjuntivo: ["Presente", "Imperfecto", "Perfecto", "Pluscuamperfecto"], Imperativo: ["Presente"],
  Infinitivo: ["Presente", "Perfecto", "Futuro"], Participio: ["Presente", "Perfecto", "Futuro"],
  Gerundio: ["Genitivo", "Dativo", "Acusativo", "Ablativo"], Gerundivo: [], Supino: ["I (-um)", "II (-u)"],
};
/* Modos en los que se pregunta la voz */
const CON_VOZ = ["Indicativo", "Subjuntivo", "Imperativo", "Infinitivo"];
const CONJUGACIONES = ["1ª", "2ª", "3ª", "4ª", "Mixta"];

const E6 = ["m", "s", "t", "mus", "tis", "nt"], EP = ["r", "ris", "tur", "mur", "mini", "ntur"], EO = ["o", "is", "it", "imus", "itis", "unt"];
const SUM_P = ["sum", "es", "est", "sumus", "estis", "sunt"], SUM_I = ["eram", "eras", "erat", "eramus", "eratis", "erant"],
  SUM_F = ["ero", "eris", "erit", "erimus", "eritis", "erunt"], SUM_QP = ["sim", "sis", "sit", "simus", "sitis", "sint"],
  SUM_QI = ["essem", "esses", "esset", "essemus", "essetis", "essent"];
const PRES_A = [["o", "as", "at", "amus", "atis", "ant"], ["eo", "es", "et", "emus", "etis", "ent"], ["o", "is", "it", "imus", "itis", "unt"], ["io", "is", "it", "imus", "itis", "iunt"], ["io", "is", "it", "imus", "itis", "iunt"]];
const PRES_P = [["or", "aris", "atur", "amur", "amini", "antur"], ["eor", "eris", "etur", "emur", "emini", "entur"], ["or", "eris", "itur", "imur", "imini", "untur"], ["ior", "iris", "itur", "imur", "imini", "iuntur"], ["ior", "eris", "itur", "imur", "imini", "iuntur"]];
const I4 = ["iam", "ias", "iat", "iamus", "iatis", "iant"], J4 = ["iar", "iaris", "iatur", "iamur", "iamini", "iantur"];
const SUBJ_A = [["em", "es", "et", "emus", "etis", "ent"], ["eam", "eas", "eat", "eamus", "eatis", "eant"], ["am", "as", "at", "amus", "atis", "ant"], I4, I4];
const SUBJ_P = [["er", "eris", "etur", "emur", "emini", "entur"], ["ear", "earis", "eatur", "eamur", "eamini", "eantur"], ["ar", "aris", "atur", "amur", "amini", "antur"], J4, J4];
const VOCAL = ["a", "e", "e", "ie", "ie"];                         // vocal de unión del tema de presente
const INF_PAS = ["ari", "eri", "i", "iri", "i"];
const IMPER = [["a", "ate"], ["e", "ete"], ["e", "ite"], ["i", "ite"], ["e", "ite"]];

/* Verbos. tipo: reg (regular), dep (deponente), irr (irregular, con sus formas escritas abajo).
   Regulares: [raíz, enunciado (5 palabras), conjugación 0-4, significado]. Los 14 primeros son los del original, en orden. */
const reg = (r, en, k, m, extra) => ({ tipo: "reg", r, en, k, m, ...extra });
const dep = (r, en, k, m, S, infAct) => ({ tipo: "dep", r, en, k, m, S, infAct });
const VERBOS = [
  reg("am", ["amo", "amas", "amare", "amavi", "amatum"], 0, "amar"),
  reg("laud", ["laudo", "laudas", "laudare", "laudavi", "laudatum"], 0, "alabar"),
  reg("d", ["do", "das", "dare", "dedi", "datum"], 0, "dar"),
  reg("mon", ["moneo", "mones", "monere", "monui", "monitum"], 1, "advertir"),
  reg("ten", ["teneo", "tenes", "tenere", "tenui", "tentum"], 1, "tener, sujetar"),
  reg("vid", ["video", "vides", "videre", "vidi", "visum"], 1, "ver"),
  reg("reg", ["rego", "regis", "regere", "rexi", "rectum"], 2, "regir, gobernar"),
  reg("scrib", ["scribo", "scribis", "scribere", "scripsi", "scriptum"], 2, "escribir"),
  reg("dic", ["dico", "dicis", "dicere", "dixi", "dictum"], 2, "decir", { imp: ["dic", "dicite"] }),
  reg("mitt", ["mitto", "mittis", "mittere", "misi", "missum"], 2, "enviar"),
  reg("vinc", ["vinco", "vincis", "vincere", "vici", "victum"], 2, "vencer"),
  reg("aud", ["audio", "audis", "audire", "audivi", "auditum"], 3, "oír"),
  reg("sent", ["sentio", "sentis", "sentire", "sensi", "sensum"], 3, "sentir, percibir"),
  reg("cap", ["capio", "capis", "capere", "cepi", "captum"], 4, "tomar, capturar"),
  /* Deponentes: forma pasiva, significado activo. [raíz, enunciado (4 palabras), conjugación, significado, tema del participio, infinitivo «activo» teórico (para el imperfecto de subjuntivo)] */
  dep("hort", ["hortor", "hortaris", "hortari", "hortatus sum"], 0, "exhortar, animar", "hortat", "hortare"),
  dep("ver", ["vereor", "vereris", "vereri", "veritus sum"], 1, "temer, respetar", "verit", "verere"),
  dep("sequ", ["sequor", "sequeris", "sequi", "secutus sum"], 2, "seguir", "secut", "sequere"),
  dep("larg", ["largior", "largiris", "largiri", "largitus sum"], 3, "dar con generosidad", "largit", "largire"),
  dep("pat", ["patior", "pateris", "pati", "passus sum"], 4, "sufrir, padecer", "pass", "patere"),
  /* Irregulares */
  { tipo: "irr", id: "sum", en: ["sum", "es", "esse", "fui", "futurus"], cap: ["1ª pers.", "2ª pers.", "infinitivo", "perfecto", "part. futuro"], m: "ser, estar", temas: { P: 2, F: 3, S: 4 } },
  { tipo: "irr", id: "possum", en: ["possum", "potes", "posse", "potui"], m: "poder", temas: { P: 2, F: 3 } },
  { tipo: "irr", id: "eo", en: ["eo", "is", "ire", "ii", "itum"], m: "ir", temas: { P: 2, F: 3, S: 4 } },
  { tipo: "irr", id: "volo", en: ["volo", "vis", "velle", "volui"], m: "querer", temas: { P: 2, F: 3 } },
];
VERBOS.forEach((V, i) => {
  V.id = "v" + i;
  if (V.tipo === "reg") { V.cap = ["1ª pers.", "2ª pers.", "infinitivo", "perfecto", "supino"]; V.temas = { P: 2, F: 3, S: 4 }; }
  if (V.tipo === "dep") { V.cap = ["1ª pers.", "2ª pers.", "infinitivo", "perfecto"]; V.temas = { P: 2, S: 3 }; }
  if (!V.cap) V.cap = ["1ª pers.", "2ª pers.", "infinitivo", "perfecto"];
  V.grupo = V.tipo === "dep" ? "Deponentes" : V.tipo === "irr" ? "Irregulares" : CONJUGACIONES[V.k];
});

/* Desinencia personal al final de una forma irregular escrita entera (sum → su·m, potest → potes·t) */
const DES = [/(o|m)$/, /s$/, /t$/, /mus$/, /tis$/, /nt$/];
function cortar(w, p) { const e = (w.match(DES[p]) || [""])[0]; return [w.slice(0, w.length - e.length), "", e]; }

/* Formas de un verbo: { i, m (modo), t (tiempo), v (voz), p (persona 0-5, -1 sin persona), g (Infectum, Perfectum,
   Formas nominales), tm (tema: P presente, F perfecto, S supino/participio), parts, w, alt (variantes de género),
   irr (forma irregular), fila (el tiempo entero, para las pistas) } */
function formasVerbales(i) {
  const V = VERBOS[i], L = [];
  const A = (m, t, v, g, tm, p, parts, sep = "", extra) => L.push({ i, m, t, v, p, g, tm, parts, sep, w: parts.join(sep), ...extra });
  const F = (m, t, v, g, tm, st, mk, en) => en.forEach((x, p) => A(m, t, v, g, tm, p, [st, mk, x]));
  const fila = (m, t, v, g, tm, lista) => lista.forEach((w, p) => A(m, t, v, g, tm, p, cortar(w, p), "", { irr: true, fila: lista }));
  const N = (m, t, v, tm, parts, alt) => A(m, t, v, "Formas nominales", tm, -1, parts, "", alt ? { alt } : undefined);
  // Participio + sum, con las variantes de femenino y neutro
  const Q = (S, m, t, v, aux) => aux.forEach((x, p) => A(m, t, v, "Perfectum", "S", p, [S + (p < 3 ? "us" : "i"), x], " ",
    { alt: p < 3 ? [[S + "a", x], [S + "um", x]] : [[S + "ae", x], [S + "a", x]] }));
  const PERF = ["i", "isti", "it", "imus", "istis", "erunt"], FPERF = ["o", "is", "it", "imus", "itis", "int"],
    QPERF = ["im", "is", "it", "imus", "itis", "int"], QPLUS = ["em", "es", "et", "emus", "etis", "ent"];
  const perfectum = (P, alt) => {
    F("Indicativo", "Perfecto", "Activa", "Perfectum", "F", P, "", PERF);
    F("Indicativo", "Pluscuamperfecto", "Activa", "Perfectum", "F", P, "era", E6);
    F("Indicativo", "Futuro perfecto", "Activa", "Perfectum", "F", P, "er", FPERF);
    F("Subjuntivo", "Perfecto", "Activa", "Perfectum", "F", P, "er", QPERF);
    F("Subjuntivo", "Pluscuamperfecto", "Activa", "Perfectum", "F", P, "iss", QPLUS);
    N("Infinitivo", "Perfecto", "Activa", "F", [P, "isse"]);
  };
  const gerundio = (st) => [["Genitivo", "i"], ["Dativo", "o"], ["Acusativo", "um"], ["Ablativo", "o"]].forEach(([t, x]) => N("Gerundio", t, "", "P", [st, "nd", x]));

  if (V.tipo === "reg" || V.tipo === "dep") {
    const k = V.k, r = V.r, v = VOCAL[k], sh = k < 2, fs = sh ? r + v : r + (k > 2 ? "i" : "");
    const D = V.tipo === "dep", S = D ? V.S : V.en[4].slice(0, -2), inf = D ? V.infAct : V.en[2];
    const pas = D ? "Deponente" : "Pasiva";
    if (!D) {
      F("Indicativo", "Presente", "Activa", "Infectum", "P", r, "", PRES_A[k]);
      F("Indicativo", "Imperfecto", "Activa", "Infectum", "P", r + v, "ba", E6);
      F("Indicativo", "Futuro", "Activa", "Infectum", "P", fs, sh ? "b" : "", sh ? EO : ["am", "es", "et", "emus", "etis", "ent"]);
      const P = V.en[3].slice(0, -1);
      perfectum(P);
      // el infinitivo de perfecto ya lo pone perfectum(); aquí los de subjuntivo activo
      F("Subjuntivo", "Presente", "Activa", "Infectum", "P", r, "", SUBJ_A[k]);
      F("Subjuntivo", "Imperfecto", "Activa", "Infectum", "P", inf, "", E6);
    }
    F("Indicativo", "Presente", pas, "Infectum", "P", r, "", PRES_P[k]);
    F("Indicativo", "Imperfecto", pas, "Infectum", "P", r + v, "ba", EP);
    F("Indicativo", "Futuro", pas, "Infectum", "P", fs, sh ? "b" : "", sh ? ["or", "eris", "itur", "imur", "imini", "untur"] : ["ar", "eris", "etur", "emur", "emini", "entur"]);
    Q(S, "Indicativo", "Perfecto", pas, SUM_P); Q(S, "Indicativo", "Pluscuamperfecto", pas, SUM_I); Q(S, "Indicativo", "Futuro perfecto", pas, SUM_F);
    F("Subjuntivo", "Presente", pas, "Infectum", "P", r, "", SUBJ_P[k]);
    F("Subjuntivo", "Imperfecto", pas, "Infectum", "P", inf, "", EP);
    Q(S, "Subjuntivo", "Perfecto", pas, SUM_QP); Q(S, "Subjuntivo", "Pluscuamperfecto", pas, SUM_QI);
    if (!D) {
      const im = V.imp ? [[V.imp[0]], [V.imp[1]]] : [[r, "", IMPER[k][0]], [r, "", IMPER[k][1]]];
      A("Imperativo", "Presente", "Activa", "Infectum", "P", 1, im[0], "", V.imp ? { irr: true } : undefined);
      A("Imperativo", "Presente", "Activa", "Infectum", "P", 4, im[1], "", V.imp ? { irr: true } : undefined);
      N("Infinitivo", "Presente", "Activa", "P", [inf]);
    }
    N("Infinitivo", "Presente", pas, "P", [r + INF_PAS[k]]);
    N("Infinitivo", "Perfecto", pas, "S", [S, "um esse"]);
    N("Infinitivo", "Futuro", D ? pas : "Activa", "S", [S, "urum esse"]);
    if (!D) N("Infinitivo", "Futuro", "Pasiva", "S", [S, "um iri"]);
    N("Participio", "Presente", "", "P", [r + v, "ns"]);
    N("Participio", "Perfecto", "", "S", [S, "us"], [[S, "a"], [S, "um"]]);
    N("Participio", "Futuro", "", "S", [S, "urus"], [[S, "ura"], [S, "urum"]]);
    gerundio(r + v);
    N("Gerundivo", "", "", "P", [r + v, "nd", "us"], [[r + v, "nd", "a"], [r + v, "nd", "um"]]);
    if (!D) { N("Supino", "I (-um)", "", "S", [S, "um"]); N("Supino", "II (-u)", "", "S", [S, "u"]); }
    return L;
  }

  const I = "Infectum", Ac = "Activa";
  const imperativo = (sg, pl) => { A("Imperativo", "Presente", Ac, I, "P", 1, [sg], "", { irr: true }); A("Imperativo", "Presente", Ac, I, "P", 4, [pl], "", { irr: true }); };
  if (V.id === "v19") {   // sum
    fila("Indicativo", "Presente", Ac, I, "P", SUM_P); fila("Indicativo", "Imperfecto", Ac, I, "P", SUM_I); fila("Indicativo", "Futuro", Ac, I, "P", SUM_F);
    perfectum("fu");
    fila("Subjuntivo", "Presente", Ac, I, "P", SUM_QP); fila("Subjuntivo", "Imperfecto", Ac, I, "P", SUM_QI);
    imperativo("es", "este");
    N("Infinitivo", "Presente", Ac, "P", ["esse"]); N("Infinitivo", "Futuro", Ac, "S", ["fut", "urum esse"]);
    N("Participio", "Futuro", "", "S", ["fut", "urus"], [["fut", "ura"], ["fut", "urum"]]);
  } else if (V.id === "v20") {   // possum
    fila("Indicativo", "Presente", Ac, I, "P", ["possum", "potes", "potest", "possumus", "potestis", "possunt"]);
    fila("Indicativo", "Imperfecto", Ac, I, "P", SUM_I.map((x) => "pot" + x)); fila("Indicativo", "Futuro", Ac, I, "P", SUM_F.map((x) => "pot" + x));
    perfectum("potu");
    fila("Subjuntivo", "Presente", Ac, I, "P", SUM_QP.map((x) => "pos" + x)); fila("Subjuntivo", "Imperfecto", Ac, I, "P", ["possem", "posses", "posset", "possemus", "possetis", "possent"]);
    N("Infinitivo", "Presente", Ac, "P", ["posse"]);
  } else if (V.id === "v21") {   // eo
    fila("Indicativo", "Presente", Ac, I, "P", ["eo", "is", "it", "imus", "itis", "eunt"]);
    F("Indicativo", "Imperfecto", Ac, I, "P", "i", "ba", E6); F("Indicativo", "Futuro", Ac, I, "P", "i", "b", EO);
    perfectum("i");
    fila("Subjuntivo", "Presente", Ac, I, "P", ["eam", "eas", "eat", "eamus", "eatis", "eant"]);
    F("Subjuntivo", "Imperfecto", Ac, I, "P", "ire", "", E6);
    imperativo("i", "ite");
    N("Infinitivo", "Presente", Ac, "P", ["ire"]); N("Infinitivo", "Futuro", Ac, "S", ["it", "urum esse"]);
    N("Participio", "Presente", "", "P", ["ie", "ns"]); N("Participio", "Futuro", "", "S", ["it", "urus"], [["it", "ura"], ["it", "urum"]]);
    gerundio("eu"); N("Supino", "I (-um)", "", "S", ["it", "um"]);
  } else if (V.id === "v22") {   // volo
    fila("Indicativo", "Presente", Ac, I, "P", ["volo", "vis", "vult", "volumus", "vultis", "volunt"]);
    F("Indicativo", "Imperfecto", Ac, I, "P", "vole", "ba", E6); F("Indicativo", "Futuro", Ac, I, "P", "vol", "", ["am", "es", "et", "emus", "etis", "ent"]);
    perfectum("volu");
    fila("Subjuntivo", "Presente", Ac, I, "P", ["velim", "velis", "velit", "velimus", "velitis", "velint"]);
    F("Subjuntivo", "Imperfecto", Ac, I, "P", "velle", "", E6);
    N("Infinitivo", "Presente", Ac, "P", ["velle"]); N("Participio", "Presente", "", "P", ["vole", "ns"]);
  }
  return L;
}
const FORMAS_VERBALES = VERBOS.map((_, i) => formasVerbales(i));

if (typeof module !== "undefined") module.exports = { PERSONAS, TIEMPOS, CON_VOZ, MODOS_PERSONALES, MODOS_NOMINALES, CONJUGACIONES, VERBOS, FORMAS_VERBALES };
