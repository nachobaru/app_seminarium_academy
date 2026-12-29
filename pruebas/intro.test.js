"use strict";
/* Introducción a la Filosofía (asignatura privada). Aquí no está la clave, así que se prueba lo que no la necesita: que el contenido
   publicado está cifrado, que la asignatura solo sale con clave y nunca en ISET, y el buscador de palabras clave. */
const fs = require("fs"), path = require("path"), assert = require("assert");
const raiz = path.join(__dirname, ".."), dir = path.join(raiz, "intro-filosofia");
const MOTOR = require("../intro-filosofia/motor.js");
const lee = (f) => fs.readFileSync(path.join(raiz, f), "utf8");
(async () => {
  // Nada sin cifrar: solo los ficheros previstos, y el de datos con los cuatro campos del cifrado
  const previstos = ["app.js", "contenido.cifrado.json", "dibujo.html", "esquemas.css", "esquemas.html", "esquemas.js", "fichas.html", "index.html", "intro.css", "moldes.html", "motor.js", "redactar.html", "simulacro.html", "vocabulario.html"];
  assert.deepStrictEqual(fs.readdirSync(dir).sort(), previstos);
  const c = JSON.parse(lee("intro-filosofia/contenido.cifrado.json"));
  assert.deepStrictEqual(Object.keys(c).sort(), ["datos", "iv", "sal", "v"]);
  assert(/^[A-Za-z0-9+/=]+$/.test(c.datos) && c.datos.length > 50000, "contenido cifrado vacío o en claro");
  await assert.rejects(MOTOR.descifrar(c, "AAAA-AAAA-AAAA-AAAA"));
  // Ida y vuelta, escribiendo la clave de cualquier manera
  const d = await MOTOR.cifrar("prueba ñ é", "ABCD-EFGH-JKMN-PQRS");
  assert.strictEqual(await MOTOR.descifrar(d, " abcd efgh jkmnpqrs"), "prueba ñ é");
  // Visible solo con clave, y nunca en ISET
  const lista = (clave, iset) => new Function("localStorage", "MARCA", lee("asignaturas.js") + "; return ASIGNATURAS.map((a) => a.id);")({ getItem: () => clave }, { iset });
  assert(lista("X", false).includes("intro-filosofia"));
  assert(!lista(null, false).includes("intro-filosofia") && !lista("X", true).includes("intro-filosofia"));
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
  console.log("Introducción a la Filosofía: contenido cifrado, visibilidad y palabras clave, todo correcto");
})().catch((e) => { console.error(e); process.exit(1); });
