"use strict";
/* Introducción a la Filosofía: contenido completo, que la asignatura no se anuncia a quien no ha entrado ni sale en ISET, y el
   buscador de palabras clave. */
const fs = require("fs"), path = require("path"), assert = require("assert");
const raiz = path.join(__dirname, ".."), dir = path.join(raiz, "intro-filosofia");
const MOTOR = require("../intro-filosofia/motor.js");
const lee = (f) => fs.readFileSync(path.join(raiz, f), "utf8");
(async () => {
  // Los ficheros previstos y el contenido completo
  const previstos = ["app.js", "contenido.json", "dibujo.html", "esquemas.css", "esquemas.html", "esquemas.js", "fichas.html", "index.html", "intro.css", "moldes.html", "motor.js", "redactar.html", "simulacro.html", "vocabulario.html"];
  assert.deepStrictEqual(fs.readdirSync(dir).sort(), previstos);
  require("../herramientas/revisar-intro.js");
  // Sale al entrar por su dirección o si el dispositivo ya la recuerda; si no, ni rastro, y nunca en ISET
  const lista = (marca, iset, ruta = "/") => {
    const ls = marca ? { [marca]: "1" } : {};
    const ids = new Function("localStorage", "MARCA", "location", lee("asignaturas.js") + "; return ASIGNATURAS.map((a) => a.id);")({ getItem: (k) => ls[k] || null }, { iset }, { pathname: ruta });
    return ids.includes("intro-filosofia");
  };
  assert(!lista(null, false) && lista("academia.intro", false) && lista("academia.clave", false));
  assert(lista(null, false, "/app_seminarium_academy/intro-filosofia/"));
  assert(!lista("academia.intro", true) && !lista(null, true, "/app_seminarium_academy/intro-filosofia/"));
  // Palabras clave: sin tildes, en otro género o número; no con otra palabra
  assert(MOTOR.esta("primeros principios", "capta el primer principio y los primeros principios"));
  assert(MOTOR.esta("demostrativo", "una ciencia demostrativa") && MOTOR.esta("Kantiana", "la crítica KANTIANA"));
  assert(!MOTOR.esta("fe", "la felicidad") && !MOTOR.esta("evidencia", "la certeza") && !MOTOR.esta("fe", ""));
  assert.deepStrictEqual(MOTOR.revisar({ guion: [{ c: ["fe", "razón"] }, { c: ["fe"] }] }, "La razón"), { dichas: ["razón"], faltan: ["fe"] });
  // Páginas en la caché sin conexión, sin indexar y enlazadas
  const sw = lee("sw.js"), asig = lee("asignaturas.js");
  for (const f of previstos) {
    assert(sw.includes(`"intro-filosofia/${f}"`), f + ": falta en sw.js");
    if (!f.endsWith(".html")) continue;
    assert(/name="robots" content="noindex"/.test(lee("intro-filosofia/" + f)), f + ": sin noindex");
    if (f !== "index.html") assert(asig.includes(`url: "${f}"`), f + ": falta en asignaturas.js");
  }
  console.log("Introducción a la Filosofía: contenido, visibilidad y palabras clave, todo correcto");
})().catch((e) => { console.error(e); process.exit(1); });
