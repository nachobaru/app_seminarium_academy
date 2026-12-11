"use strict";
/* Datos del curso de griego: alfabeto, vocabulario con derivados, paradigmas (artículo, nombres, verbos) y frases.
   Todo el texto griego va en NFC. translit() pasa el griego a letras latinas (η → ē, ω → ō, acento agudo en la
   sílaba tónica), así que la transliteración no se escribe a mano: sale de la propia palabra. */

/* ---------- Alfabeto ---------- */
/* bloque: orden en que se aprenden (1 = las más fáciles). son: cómo suena; ojo: trampa para quien lee en latín. */
const LETRAS = [
  { m: "α", M: "Α", n: "alfa", t: "a", bloque: 1, son: "a de «casa»" },
  { m: "ε", M: "Ε", n: "épsilon", t: "e", bloque: 1, son: "e breve, como en «peso»" },
  { m: "ι", M: "Ι", n: "iota", t: "i", bloque: 1, son: "i de «sí»" },
  { m: "ο", M: "Ο", n: "ómicron", t: "o", bloque: 1, son: "o breve, como en «cosa»" },
  { m: "κ", M: "Κ", n: "kappa", t: "k", bloque: 1, son: "k de «casa» o «kilo»" },
  { m: "τ", M: "Τ", n: "tau", t: "t", bloque: 1, son: "t de «tela»" },
  { m: "ν", M: "Ν", n: "ni", t: "n", bloque: 1, son: "n de «nada»", ojo: "Parece una «v», pero es una N." },
  { m: "μ", M: "Μ", n: "mi", t: "m", bloque: 1, son: "m de «mano»" },
  { m: "β", M: "Β", n: "beta", t: "b", bloque: 2, son: "b de «boca»", ojo: "La mayúscula Β es una B." },
  { m: "δ", M: "Δ", n: "delta", t: "d", bloque: 2, son: "d de «dedo»", ojo: "La mayúscula Δ es un triángulo (de ahí «delta» de un río)." },
  { m: "λ", M: "Λ", n: "lambda", t: "l", bloque: 2, son: "l de «luna»" },
  { m: "π", M: "Π", n: "pi", t: "p", bloque: 2, son: "p de «pan»", ojo: "Como una puerta: es la P, no una N ni una H." },
  { m: "ρ", M: "Ρ", n: "ro", t: "r", bloque: 2, son: "r de «pero»", ojo: "Parece una «p», pero es una R." },
  { m: "σ", M: "Σ", n: "sigma", t: "s", bloque: 2, son: "s de «sol»", ojo: "Al final de palabra se escribe ς." },
  { m: "γ", M: "Γ", n: "gamma", t: "g", bloque: 3, son: "g de «gato»; ante γ, κ, ξ, χ suena n (ἄγγελος = «ángelos»)" },
  { m: "ζ", M: "Ζ", n: "dseta", t: "z", bloque: 3, son: "dz: una «d» seguida de «s»" },
  { m: "η", M: "Η", n: "eta", t: "ē", bloque: 3, son: "e larga (una «e» alargada)", ojo: "Parece una «n», pero es una E larga. La mayúscula Η es una H." },
  { m: "θ", M: "Θ", n: "zeta", t: "th", bloque: 3, son: "z de «zapato» (como la th inglesa de «think»)" },
  { m: "υ", M: "Υ", n: "ípsilon", t: "y", bloque: 3, son: "ü, como la u francesa de «lune»; si no te sale, una «i» o una «u» te sirven", ojo: "Parece una «v» pequeña, pero se parece más a nuestra «u». Se transcribe y (o u en diptongo)." },
  { m: "χ", M: "Χ", n: "ji", t: "ch", bloque: 3, son: "j suave, como en «jamón»", ojo: "Parece una «x», pero es una J. La X de verdad es ξ." },
  { m: "ξ", M: "Ξ", n: "xi", t: "x", bloque: 4, son: "ks, como la x de «examen»" },
  { m: "φ", M: "Φ", n: "fi", t: "ph", bloque: 4, son: "f de «fe»" },
  { m: "ψ", M: "Ψ", n: "psi", t: "ps", bloque: 4, son: "ps, como en «psicología»" },
  { m: "ω", M: "Ω", n: "omega", t: "ō", bloque: 4, son: "o larga (una «o» alargada)", ojo: "«Omega» significa «o grande»; ο es la «o pequeña» (ómicron)." },
];
const BLOQUES_LETRAS = [
  { id: 1, nombre: "Bloque 1", sub: "Las que ya conoces (α ε ι ο κ τ ν μ)" },
  { id: 2, nombre: "Bloque 2", sub: "β δ λ π ρ σ" },
  { id: 3, nombre: "Bloque 3", sub: "γ ζ η θ υ χ" },
  { id: 4, nombre: "Bloque 4", sub: "ξ φ ψ ω" },
];
const DIPTONGOS = [
  { g: "αι", t: "ai", son: "ai de «aire»", ej: "καί «y»" },
  { g: "ει", t: "ei", son: "ei de «reina»", ej: "εἰμί «soy»" },
  { g: "οι", t: "oi", son: "oi de «hoy»", ej: "οἶκος «casa»" },
  { g: "υι", t: "yi", son: "ü + i (poco frecuente)", ej: "υἱός «hijo»" },
  { g: "αυ", t: "au", son: "au de «causa»", ej: "αὐτός «él mismo»" },
  { g: "ευ", t: "eu", son: "eu de «Europa»", ej: "εὖ «bien»" },
  { g: "ου", t: "ou", son: "u española (una «u» larga)", ej: "οὐρανός «cielo»" },
  { g: "ηυ", t: "ēu", son: "e larga + u (raro)", ej: "ηὕρισκον" },
];
/* Primeras palabras para leer en voz alta: solo letras y diptongos, sin significado nuevo que memorizar */
const PARA_LEER = ["κόσμος", "θεός", "λόγος", "ἄγγελος", "φιλοσοφία", "ψυχή", "χρόνος", "ἀγάπη", "εὐαγγέλιον", "οὐρανός"];

/* ---------- Transliteración ---------- */
const _TR = { α: "a", β: "b", γ: "g", δ: "d", ε: "e", ζ: "z", η: "ē", θ: "th", ι: "i", κ: "k", λ: "l", μ: "m", ν: "n", ξ: "x", ο: "o", π: "p", ρ: "r", σ: "s", ς: "s", τ: "t", υ: "y", φ: "ph", χ: "ch", ψ: "ps", ω: "ō" };
const _VOC = "αεηιουω";
function translit(palabra) {
  const out = [];
  for (const w of String(palabra).normalize("NFC").split(/(\s+)/)) {
    if (!w.trim()) { out.push(w); continue; }
    // trozos: letra base + sus signos
    const nfd = w.normalize("NFD");
    const ts = [];
    for (const ch of nfd) {
      if (/[̀-ͯ]/.test(ch) && ts.length) ts[ts.length - 1].s.add(ch);
      else ts.push({ b: ch, s: new Set() });
    }
    let rough = false, res = "";
    ts.forEach((tk, i) => {
      const b = tk.b.toLowerCase(), cap = tk.b !== b;
      if (tk.s.has("̔")) rough = true;
      let t = _TR[b];
      if (t === undefined) { res += tk.b; return; }
      if (b === "υ" && i > 0 && "αεοη".includes(ts[i - 1].b.toLowerCase())) t = "u";
      if (b === "γ" && i + 1 < ts.length && "γκξχ".includes(ts[i + 1].b.toLowerCase())) t = "n";
      if (tk.s.has("\u0301") || tk.s.has("\u0300") || tk.s.has("\u0342")) t = t === "ē" ? "ḗ" : t === "ō" ? "ṓ" : t.replace(/[aeiouy]$/, (v) => v + "\u0301").normalize("NFC");
      if (tk.s.has("ͅ")) t += "i";
      if (cap && i === 0) t = t[0].toUpperCase() + t.slice(1);
      res += t;
    });
    if (rough) {
      const primera = ts[0].b.toLowerCase();
      if (primera === "ρ") res = res.replace(/^r/i, (m) => m + "h");
      else res = (/^[A-ZĒŌ]/.test(res) ? "H" + res[0].toLowerCase() + res.slice(1) : "h" + res);
    }
    out.push(res);
  }
  return out.join("");
}
/* Para comparar lo que escribe el alumno: sin signos, σ = ς, sin mayúsculas */
const sinSignos = (s) => String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/ς/g, "σ").toLowerCase().normalize("NFC");
const sinMacron = (s) => String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().normalize("NFC").trim();
/* σ al final de palabra se escribe ς */
const sigmaFinal = (s) => String(s).replace(/σ(?![\p{L}\p{M}])/gu, "ς");

/* ---------- Vocabulario: palabras que ya conoces ---------- */
/* [artículo, palabra, significado, derivados, tema]. El artículo da el género (ὁ m., ἡ f., τό n.). */
const TEMAS_VOC = [
  { id: "fe", nombre: "Iglesia y fe" },
  { id: "persona", nombre: "La persona" },
  { id: "mundo", nombre: "Mundo y ciencias" },
  { id: "verbos", nombre: "Verbos y adjetivos" },
];
const _V = (art, g, es, der, tema) => ({ art, g0: g, es, der, tema, g: (art ? art + " " : "") + g });
const VOCAB = [
  // Iglesia y fe
  _V("ὁ", "θεός", "Dios", "teología, ateo, teísta, entusiasmo", "fe"),
  _V("ὁ", "ἄγγελος", "mensajero, ángel", "ángel, arcángel, evangelio", "fe"),
  _V("τὸ", "εὐαγγέλιον", "buena noticia", "evangelio, evangelista, evangelizar", "fe"),
  _V("ἡ", "ἐκκλησία", "asamblea, iglesia", "iglesia, eclesial, eclesiástico", "fe"),
  _V("ὁ", "Χριστός", "el Ungido", "Cristo, cristiano, Cristóbal", "fe"),
  _V("ἡ", "ἀγάπη", "amor", "ágape", "fe"),
  _V("τὸ", "πνεῦμα", "soplo, espíritu", "neumático, neumonía, neuma", "fe"),
  _V("ἡ", "εὐχαριστία", "acción de gracias", "eucaristía, eucarístico", "fe"),
  _V("ὁ", "προφήτης", "profeta", "profeta, profecía, profético", "fe"),
  _V("ὁ", "ἀπόστολος", "enviado", "apóstol, apostólico, apostolado", "fe"),
  _V("ὁ", "ἐπίσκοπος", "vigilante, supervisor", "obispo, episcopal, episcopado", "fe"),
  _V("ὁ", "πρεσβύτερος", "anciano", "presbítero, presbiterio, presbiteriano", "fe"),
  _V("ὁ", "διάκονος", "servidor", "diácono, diaconía, diaconado", "fe"),
  _V("ὁ", "μάρτυς", "testigo", "mártir, martirio, martirologio", "fe"),
  _V("ὁ", "κλῆρος", "suerte, herencia", "clero, clérigo, clerical", "fe"),
  _V("ὁ", "λαός", "pueblo", "laico, laicado, laicismo", "fe"),
  _V("τὸ", "μυστήριον", "misterio", "misterio, místico, mistagogia", "fe"),
  _V("ὁ", "μοναχός", "solitario, monje", "monje, monacal, monasterio", "fe"),
  _V("ἡ", "ἔρημος", "desierto", "eremita, ermitaño, ermita", "fe"),
  _V("ἡ", "εἰρήνη", "paz", "irenismo, Irene", "fe"),
  _V("ἡ", "ἀνάστασις", "resurrección", "Anastasio, Anastasia", "fe"),
  _V("ὁ", "σωτήρ", "salvador", "soteriología", "fe"),
  _V("ὁ", "διάβολος", "calumniador, diablo", "diablo, diabólico", "fe"),
  _V("ἡ", "πίστις", "fe, confianza", "", "fe"),
  _V("ἡ", "ἁμαρτία", "error, pecado", "", "fe"),
  _V("τὸ", "βιβλίον", "libro", "Biblia, biblioteca, bibliografía", "fe"),
  _V("ὁ", "κύριος", "señor", "Kyrie (como en «Kyrie eleison»)", "fe"),
  _V("", "ἅγιος", "santo", "hagiografía, hagiógrafo", "fe"),
  _V("ἡ", "χάρις", "gracia, favor", "carisma, carismático, eucaristía", "fe"),
  _V("ἡ", "σάρξ", "carne", "sarcófago", "fe"),
  _V("ὁ", "ἄρτος", "pan", "", "fe"),
  // La persona
  _V("ὁ", "ἄνθρωπος", "hombre, ser humano", "antropología, filántropo, antropomorfo", "persona"),
  _V("ὁ", "ἀνήρ", "varón", "andrógino, Andrés", "persona"),
  _V("ἡ", "γυνή", "mujer", "ginecología, misógino", "persona"),
  _V("ὁ", "ἀδελφός", "hermano", "Filadelfia (ciudad del amor fraterno), adelfa", "persona"),
  _V("ὁ", "φίλος", "amigo", "filosofía, filántropo, Felipe", "persona"),
  _V("ἡ", "ψυχή", "alma, vida", "psicología, psique, psiquiatra", "persona"),
  _V("ἡ", "καρδία", "corazón", "cardiología, cardíaco", "persona"),
  _V("τὸ", "σῶμα", "cuerpo", "somático, psicosomático, cromosoma", "persona"),
  _V("ἡ", "κεφαλή", "cabeza", "cefalea, cefalópodo", "persona"),
  _V("τὸ", "ὄνομα", "nombre", "anónimo, sinónimo, onomástica", "persona"),
  _V("ὁ", "θάνατος", "muerte", "eutanasia, tanatorio", "persona"),
  _V("ἡ", "ζωή", "vida", "zoología, zoo", "persona"),
  _V("ὁ", "βίος", "vida", "biología, biografía, antibiótico", "persona"),
  _V("ἡ", "φωνή", "voz, sonido", "teléfono, fonética, sinfonía", "persona"),
  _V("ὁ", "ποιητής", "hacedor, poeta", "poeta, poesía, poético", "persona"),
  _V("ὁ", "διδάσκαλος", "maestro", "didáctica, didáctico", "persona"),
  _V("ὁ", "μαθητής", "discípulo", "matemáticas (misma raíz: aprender)", "persona"),
  _V("ὁ", "δοῦλος", "esclavo, siervo", "", "persona"),
  // Mundo y ciencias
  _V("ὁ", "κόσμος", "orden, mundo", "cosmos, cosmético, cosmopolita", "mundo"),
  _V("ὁ", "οὐρανός", "cielo", "Urano", "mundo"),
  _V("ἡ", "γῆ", "tierra", "geografía, geología, geometría", "mundo"),
  _V("τὸ", "ὕδωρ", "agua", "hidráulico, hidrógeno, deshidratar", "mundo"),
  _V("τὸ", "πῦρ", "fuego", "pirotecnia, pira, piromanía", "mundo"),
  _V("ὁ", "ἥλιος", "sol", "helio, heliocéntrico, heliotropo", "mundo"),
  _V("ὁ", "ἀστήρ", "estrella", "astro, astronauta, asterisco", "mundo"),
  _V("τὸ", "φῶς", "luz", "fotografía, fósforo, fotón", "mundo"),
  _V("ἡ", "θάλασσα", "mar", "talasoterapia", "mundo"),
  _V("ὁ", "οἶκος", "casa", "economía, ecología, ecuménico", "mundo"),
  _V("ἡ", "πόλις", "ciudad", "política, metrópoli, policía", "mundo"),
  _V("ἡ", "ὁδός", "camino", "éxodo, método, período", "mundo"),
  _V("ὁ", "ἵππος", "caballo", "hipódromo, hipopótamo, Felipe", "mundo"),
  _V("ὁ", "χρόνος", "tiempo", "cronología, crónica, cronómetro", "mundo"),
  _V("ἡ", "ἡμέρα", "día", "efímero, hemeroteca", "mundo"),
  _V("ἡ", "ἀρχή", "principio, mando", "arquetipo, monarquía, anarquía, arcángel", "mundo"),
  _V("ὁ", "νόμος", "ley", "economía, autonomía, astronomía", "mundo"),
  _V("ὁ", "δῆμος", "pueblo", "democracia, demagogo, epidemia", "mundo"),
  _V("τὸ", "ἔργον", "obra, trabajo", "energía, ergonomía, cirugía", "mundo"),
  _V("ἡ", "τέχνη", "arte, técnica", "técnica, tecnología, arquitecto", "mundo"),
  _V("ὁ", "λόγος", "palabra, razón", "lógica, prólogo, diálogo, epílogo", "mundo"),
  _V("ἡ", "σοφία", "sabiduría", "filosofía, sofisma, sofista", "mundo"),
  _V("ἡ", "ἀλήθεια", "verdad", "", "mundo"),
  // Verbos y adjetivos
  _V("", "λύω", "desato, suelto", "análisis, parálisis, catálisis", "verbos"),
  _V("", "γράφω", "escribo", "gráfico, ortografía, biografía", "verbos"),
  _V("", "λέγω", "digo, hablo", "léxico, dialecto", "verbos"),
  _V("", "ἀκούω", "oigo, escucho", "acústica, acústico", "verbos"),
  _V("", "βλέπω", "veo", "", "verbos"),
  _V("", "ἔχω", "tengo", "", "verbos"),
  _V("", "πιστεύω", "creo", "", "verbos"),
  _V("", "διδάσκω", "enseño", "didáctica", "verbos"),
  _V("", "ἄγω", "llevo, conduzco", "pedagogo, sinagoga, demagogo", "verbos"),
  _V("", "βαπτίζω", "sumerjo, bautizo", "bautizar, bautismo, baptisterio", "verbos"),
  _V("", "εἰμί", "soy, estoy", "ontología (de ὤν, «el que es»)", "verbos"),
  _V("", "καλός", "bello, bueno", "caligrafía, calidoscopio", "verbos"),
  _V("", "κακός", "malo", "cacofonía", "verbos"),
  _V("", "πολύς", "mucho", "polígono, políglota, politeísmo", "verbos"),
  _V("", "μέγας", "grande", "megáfono, megalito, megalómano", "verbos"),
  _V("", "μικρός", "pequeño", "micrófono, microscopio", "verbos"),
  _V("", "νέος", "nuevo", "neologismo, neófito, neolítico", "verbos"),
];
VOCAB.forEach((v, i) => { v.id = "v" + i; v.t = translit(v.g0); });

/* Palabras compuestas: se entienden sumando sus piezas */
const COMPUESTOS = [
  { es: "teología", partes: [["θεός", "Dios"], ["λόγος", "estudio, palabra"]], sig: "estudio sobre Dios" },
  { es: "filosofía", partes: [["φίλος", "amigo, amante"], ["σοφία", "sabiduría"]], sig: "amor a la sabiduría" },
  { es: "democracia", partes: [["δῆμος", "pueblo"], ["κράτος", "poder"]], sig: "poder del pueblo" },
  { es: "monarquía", partes: [["μόνος", "uno solo"], ["ἀρχή", "mando"]], sig: "mando de uno solo" },
  { es: "biografía", partes: [["βίος", "vida"], ["γράφω", "escribo"]], sig: "escritura de una vida" },
  { es: "psicología", partes: [["ψυχή", "alma"], ["λόγος", "estudio"]], sig: "estudio del alma" },
  { es: "geografía", partes: [["γῆ", "tierra"], ["γράφω", "escribo"]], sig: "descripción de la tierra" },
  { es: "antropología", partes: [["ἄνθρωπος", "hombre"], ["λόγος", "estudio"]], sig: "estudio del ser humano" },
  { es: "cronología", partes: [["χρόνος", "tiempo"], ["λόγος", "estudio"]], sig: "estudio del tiempo" },
  { es: "eucaristía", partes: [["εὖ", "bien"], ["χάρις", "gracia"]], sig: "buena gracia → acción de gracias" },
  { es: "evangelio", partes: [["εὖ", "bien"], ["ἄγγελος", "mensajero"]], sig: "buen mensaje" },
  { es: "autonomía", partes: [["αὐτός", "uno mismo"], ["νόμος", "ley"]], sig: "ley propia" },
  { es: "hipódromo", partes: [["ἵππος", "caballo"], ["δρόμος", "carrera"]], sig: "pista de carreras de caballos" },
  { es: "metrópoli", partes: [["μήτηρ", "madre"], ["πόλις", "ciudad"]], sig: "ciudad madre" },
];

/* ---------- Gramática: casos, artículo, nombres, verbos ---------- */
const CASOS = ["nominativo", "genitivo", "dativo", "acusativo"];
const CASOS_USO = {
  nominativo: "el sujeto (y lo que se dice del sujeto): ὁ ἄνθρωπος «el hombre»",
  genitivo: "«de»: pertenencia o procedencia: τοῦ ἀνθρώπου «del hombre»",
  dativo: "«a, para» (complemento indirecto) y lugar o medio: τῷ ἀνθρώπῳ «al hombre»",
  acusativo: "el complemento directo: τὸν ἄνθρωπον «al hombre» (lo que recibe la acción)",
  vocativo: "para llamar a alguien: ἄνθρωπε «¡hombre!» (casi siempre igual al nominativo)",
};
const NUMEROS = ["singular", "plural"];
const GENEROS = ["masculino", "femenino", "neutro"];
/* Artículo: ART[caso][número] = [masc, fem, neutro] */
const ART = {
  nominativo: { singular: ["ὁ", "ἡ", "τό"], plural: ["οἱ", "αἱ", "τά"] },
  genitivo: { singular: ["τοῦ", "τῆς", "τοῦ"], plural: ["τῶν", "τῶν", "τῶν"] },
  dativo: { singular: ["τῷ", "τῇ", "τῷ"], plural: ["τοῖς", "ταῖς", "τοῖς"] },
  acusativo: { singular: ["τόν", "τήν", "τό"], plural: ["τούς", "τάς", "τά"] },
};
/* Modelos de nombre: forma[caso][número]. 1.ª declinación (femeninos en -α, -η y masculinos en -ης) y 2.ª (-ος, -ον) */
const NOMBRES = [
  { id: "chora", g0: "χώρα", art: "ἡ", es: "país, región", decl: "1.ª", gen: "femenino", tipo: "femenino en -α",
    f: { nominativo: ["χώρα", "χῶραι"], genitivo: ["χώρας", "χωρῶν"], dativo: ["χώρᾳ", "χώραις"], acusativo: ["χώραν", "χώρας"] } },
  { id: "time", g0: "τιμή", art: "ἡ", es: "honor", decl: "1.ª", gen: "femenino", tipo: "femenino en -η",
    f: { nominativo: ["τιμή", "τιμαί"], genitivo: ["τιμῆς", "τιμῶν"], dativo: ["τιμῇ", "τιμαῖς"], acusativo: ["τιμήν", "τιμάς"] } },
  { id: "prophetes", g0: "προφήτης", art: "ὁ", es: "profeta", decl: "1.ª", gen: "masculino", tipo: "masculino en -ης",
    f: { nominativo: ["προφήτης", "προφῆται"], genitivo: ["προφήτου", "προφητῶν"], dativo: ["προφήτῃ", "προφήταις"], acusativo: ["προφήτην", "προφήτας"] } },
  { id: "logos", g0: "λόγος", art: "ὁ", es: "palabra", decl: "2.ª", gen: "masculino", tipo: "masculino en -ος",
    f: { nominativo: ["λόγος", "λόγοι"], genitivo: ["λόγου", "λόγων"], dativo: ["λόγῳ", "λόγοις"], acusativo: ["λόγον", "λόγους"] } },
  { id: "adelphos", g0: "ἀδελφός", art: "ὁ", es: "hermano", decl: "2.ª", gen: "masculino", tipo: "masculino en -ος (acento en la última)",
    f: { nominativo: ["ἀδελφός", "ἀδελφοί"], genitivo: ["ἀδελφοῦ", "ἀδελφῶν"], dativo: ["ἀδελφῷ", "ἀδελφοῖς"], acusativo: ["ἀδελφόν", "ἀδελφούς"] } },
  { id: "ergon", g0: "ἔργον", art: "τὸ", es: "obra", decl: "2.ª", gen: "neutro", tipo: "neutro en -ον",
    f: { nominativo: ["ἔργον", "ἔργα"], genitivo: ["ἔργου", "ἔργων"], dativo: ["ἔργῳ", "ἔργοις"], acusativo: ["ἔργον", "ἔργα"] } },
];
/* Verbos en -ω, presente de indicativo activo: raíz con su acento + desinencias */
const PERSONAS = [
  { id: "1s", n: "yo", p: "1.ª persona del singular" }, { id: "2s", n: "tú", p: "2.ª persona del singular" }, { id: "3s", n: "él/ella", p: "3.ª persona del singular" },
  { id: "1p", n: "nosotros", p: "1.ª persona del plural" }, { id: "2p", n: "vosotros", p: "2.ª persona del plural" }, { id: "3p", n: "ellos/ellas", p: "3.ª persona del plural" },
];
const DESINENCIAS = ["ω", "εις", "ει", "ομεν", "ετε", "ουσιν"];
const VERBOS = [
  { g0: "λύω", raiz: "λύ", es: ["desato", "desatas", "desata", "desatamos", "desatáis", "desatan"] },
  { g0: "λέγω", raiz: "λέγ", es: ["digo", "dices", "dice", "decimos", "decís", "dicen"] },
  { g0: "γράφω", raiz: "γράφ", es: ["escribo", "escribes", "escribe", "escribimos", "escribís", "escriben"] },
  { g0: "ἀκούω", raiz: "ἀκού", es: ["oigo", "oyes", "oye", "oímos", "oís", "oyen"] },
  { g0: "πιστεύω", raiz: "πιστεύ", es: ["creo", "crees", "cree", "creemos", "creéis", "creen"] },
  { g0: "ἔχω", raiz: "ἔχ", es: ["tengo", "tienes", "tiene", "tenemos", "tenéis", "tienen"] },
  { g0: "βλέπω", raiz: "βλέπ", es: ["veo", "ves", "ve", "vemos", "veis", "ven"] },
  { g0: "διδάσκω", raiz: "διδάσκ", es: ["enseño", "enseñas", "enseña", "enseñamos", "enseñáis", "enseñan"] },
  { g0: "ἄγω", raiz: "ἄγ", es: ["llevo", "llevas", "lleva", "llevamos", "lleváis", "llevan"] },
];
VERBOS.forEach((v) => { v.formas = DESINENCIAS.map((d) => (v.raiz + d).normalize("NFC")); });
const EIMI = { g0: "εἰμί", formas: ["εἰμί", "εἶ", "ἐστίν", "ἐσμέν", "ἐστέ", "εἰσίν"], es: ["soy", "eres", "es", "somos", "sois", "son"] };
const PREPOSICIONES = [
  { g: "ἐν", caso: "dativo", es: "en", ej: "ἐν τῷ οἴκῳ «en la casa»" },
  { g: "εἰς", caso: "acusativo", es: "a, hacia, en (con movimiento)", ej: "εἰς τὴν πόλιν «a la ciudad»" },
  { g: "ἐκ", caso: "genitivo", es: "de, desde dentro", ej: "ἐκ τοῦ οὐρανοῦ «desde el cielo»" },
  { g: "ἀπό", caso: "genitivo", es: "de, desde (alejándose)", ej: "ἀπὸ τῆς πόλεως «desde la ciudad»" },
  { g: "σύν", caso: "dativo", es: "con (en compañía de)", ej: "σὺν τῷ κυρίῳ «con el Señor»" },
  { g: "πρός", caso: "acusativo", es: "hacia, junto a", ej: "πρὸς τὸν θεόν «hacia Dios»" },
];

/* ---------- Frases ---------- */
/* tokens: [griego, significado] palabra a palabra. mal: tres traducciones falsas con trampa. nivel 1 = sujeto + verbo + objeto;
   2 = con «ser», preposiciones o genitivo. */
const FRASES = [
  { nivel: 1, g: "ὁ ἄνθρωπος γράφει τὸν λόγον.", es: "El hombre escribe la palabra.",
    tokens: [["ὁ", "el"], ["ἄνθρωπος", "hombre"], ["γράφει", "escribe"], ["τὸν", "la"], ["λόγον", "palabra"]],
    mal: ["La palabra escribe al hombre.", "Los hombres escriben la palabra.", "El hombre oye la palabra."],
    nota: "ἄνθρωπος está en nominativo (sujeto); λόγον, en acusativo (complemento directo)." },
  { nivel: 1, g: "ὁ προφήτης ἀκούει τὸν λόγον.", es: "El profeta oye la palabra.",
    tokens: [["ὁ", "el"], ["προφήτης", "profeta"], ["ἀκούει", "oye"], ["τὸν", "la"], ["λόγον", "palabra"]],
    mal: ["La palabra oye al profeta.", "Los profetas oyen la palabra.", "El profeta dice la palabra."],
    nota: "ἀκούει es 3.ª del singular: un solo sujeto." },
  { nivel: 1, g: "οἱ ἀδελφοὶ ἀκούουσιν τὸν προφήτην.", es: "Los hermanos oyen al profeta.",
    tokens: [["οἱ", "los"], ["ἀδελφοὶ", "hermanos"], ["ἀκούουσιν", "oyen"], ["τὸν", "al"], ["προφήτην", "profeta"]],
    mal: ["El hermano oye a los profetas.", "Los profetas oyen a los hermanos.", "Los hermanos ven al profeta."],
    nota: "οἱ ἀδελφοί es plural nominativo; τὸν προφήτην, singular acusativo." },
  { nivel: 1, g: "ὁ διδάσκαλος διδάσκει τοὺς μαθητάς.", es: "El maestro enseña a los discípulos.",
    tokens: [["ὁ", "el"], ["διδάσκαλος", "maestro"], ["διδάσκει", "enseña"], ["τοὺς", "a los"], ["μαθητάς", "discípulos"]],
    mal: ["Los discípulos enseñan al maestro.", "El maestro enseña al discípulo.", "Los maestros enseñan a los discípulos."],
    nota: "τοὺς μαθητάς es acusativo plural: los discípulos reciben la enseñanza." },
  { nivel: 1, g: "ὁ δοῦλος λύει τὸν ἵππον.", es: "El esclavo suelta el caballo.",
    tokens: [["ὁ", "el"], ["δοῦλος", "esclavo"], ["λύει", "suelta"], ["τὸν", "el"], ["ἵππον", "caballo"]],
    mal: ["El caballo suelta al esclavo.", "Los esclavos sueltan el caballo.", "El esclavo ve el caballo."],
    nota: "El orden sujeto-verbo-objeto es frecuente, pero lo que manda son los casos." },
  { nivel: 1, g: "ὁ κύριος ἔχει τὸν ἄρτον.", es: "El Señor tiene el pan.",
    tokens: [["ὁ", "el"], ["κύριος", "Señor"], ["ἔχει", "tiene"], ["τὸν", "el"], ["ἄρτον", "pan"]],
    mal: ["El pan tiene al Señor.", "Los señores tienen el pan.", "El Señor come el pan."],
    nota: "" },
  { nivel: 1, g: "ὁ ἀπόστολος βλέπει τὸ φῶς.", es: "El apóstol ve la luz.",
    tokens: [["ὁ", "el"], ["ἀπόστολος", "apóstol"], ["βλέπει", "ve"], ["τὸ", "la"], ["φῶς", "luz"]],
    mal: ["La luz ve al apóstol.", "Los apóstoles ven la luz.", "El apóstol oye la luz."],
    nota: "φῶς es neutro, así que su artículo es τό. Nominativo y acusativo del neutro se escriben igual: el verbo y el orden ayudan." },
  { nivel: 1, g: "οἱ μαθηταὶ γράφουσιν ἐν τῷ βιβλίῳ.", es: "Los discípulos escriben en el libro.",
    tokens: [["οἱ", "los"], ["μαθηταὶ", "discípulos"], ["γράφουσιν", "escriben"], ["ἐν", "en"], ["τῷ", "el"], ["βιβλίῳ", "libro"]],
    mal: ["El discípulo escribe en los libros.", "Los discípulos leen el libro.", "Los libros escriben en el discípulo."],
    nota: "ἐν pide dativo: τῷ βιβλίῳ." },
  { nivel: 2, g: "ὁ θεὸς ἀγάπη ἐστίν.", es: "Dios es amor.",
    tokens: [["ὁ", "el"], ["θεὸς", "Dios"], ["ἀγάπη", "amor"], ["ἐστίν", "es"]],
    mal: ["El amor es Dios.", "Dios tiene amor.", "Los dioses son amor."],
    nota: "(1 Jn 4,8) El sujeto lleva artículo (ὁ θεός); el atributo, no (ἀγάπη)." },
  { nivel: 2, g: "ἐγώ εἰμι ὁ ἄρτος τῆς ζωῆς.", es: "Yo soy el pan de la vida.",
    tokens: [["ἐγώ", "yo"], ["εἰμι", "soy"], ["ὁ", "el"], ["ἄρτος", "pan"], ["τῆς", "de la"], ["ζωῆς", "vida"]],
    mal: ["Tú eres el pan de la vida.", "Yo soy la vida del pan.", "Yo tengo el pan de la vida."],
    nota: "(Jn 6,35) τῆς ζωῆς es genitivo: «de la vida»." },
  { nivel: 2, g: "ὁ ἄνθρωπος ἐν τῷ οἴκῳ ἐστίν.", es: "El hombre está en la casa.",
    tokens: [["ὁ", "el"], ["ἄνθρωπος", "hombre"], ["ἐν", "en"], ["τῷ", "la"], ["οἴκῳ", "casa"], ["ἐστίν", "está"]],
    mal: ["El hombre va a la casa.", "La casa está en el hombre.", "Los hombres están en la casa."],
    nota: "εἰμί significa «ser» y también «estar». οἶκος es masculino, aunque en español «casa» sea femenino." },
  { nivel: 2, g: "οἱ μαθηταὶ πιστεύουσιν ἐν τῷ κυρίῳ.", es: "Los discípulos creen en el Señor.",
    tokens: [["οἱ", "los"], ["μαθηταὶ", "discípulos"], ["πιστεύουσιν", "creen"], ["ἐν", "en"], ["τῷ", "el"], ["κυρίῳ", "Señor"]],
    mal: ["El discípulo cree en los señores.", "Los discípulos oyen al Señor.", "El Señor cree en los discípulos."],
    nota: "" },
  { nivel: 2, g: "ἀκούομεν τὸν λόγον τοῦ θεοῦ.", es: "Oímos la palabra de Dios.",
    tokens: [["ἀκούομεν", "oímos"], ["τὸν", "la"], ["λόγον", "palabra"], ["τοῦ", "de"], ["θεοῦ", "Dios"]],
    mal: ["Oís la palabra de Dios.", "Dios oye nuestra palabra.", "Decimos la palabra de Dios."],
    nota: "-ομεν es «nosotros», por eso no hace falta decir ἡμεῖς. τοῦ θεοῦ es genitivo." },
  { nivel: 2, g: "ὁ προφήτης λέγει τῷ λαῷ.", es: "El profeta habla al pueblo.",
    tokens: [["ὁ", "el"], ["προφήτης", "profeta"], ["λέγει", "habla"], ["τῷ", "al"], ["λαῷ", "pueblo"]],
    mal: ["El pueblo habla al profeta.", "Los profetas hablan al pueblo.", "El profeta ve al pueblo."],
    nota: "λέγω se construye con dativo de persona: τῷ λαῷ «al pueblo»." },
  { nivel: 2, g: "ὁ ἀδελφὸς ἄγει τὸν ἵππον εἰς τὴν πόλιν.", es: "El hermano lleva el caballo a la ciudad.",
    tokens: [["ὁ", "el"], ["ἀδελφὸς", "hermano"], ["ἄγει", "lleva"], ["τὸν", "el"], ["ἵππον", "caballo"], ["εἰς", "a"], ["τὴν", "la"], ["πόλιν", "ciudad"]],
    mal: ["El hermano lleva la ciudad al caballo.", "Los hermanos llevan el caballo a la ciudad.", "El hermano lleva el caballo desde la ciudad."],
    nota: "εἰς + acusativo: movimiento hacia un sitio." },
  { nivel: 2, g: "οὐκ ἔχω ἄρτον.", es: "No tengo pan.",
    tokens: [["οὐκ", "no"], ["ἔχω", "tengo"], ["ἄρτον", "pan"]],
    mal: ["Tengo pan.", "No tienes pan.", "No tenemos pan."],
    nota: "οὐ pasa a οὐκ ante vocal con espíritu suave (ἔχω lleva espíritu suave)." },
  { nivel: 2, g: "γράφετε ἐν τῷ βιβλίῳ.", es: "Escribís en el libro.",
    tokens: [["γράφετε", "escribís"], ["ἐν", "en"], ["τῷ", "el"], ["βιβλίῳ", "libro"]],
    mal: ["Escribo en el libro.", "Escriben en los libros.", "Leéis en el libro."],
    nota: "-ετε es siempre «vosotros»." },
  { nivel: 2, g: "ἡ ἀλήθεια ἐν τῷ λόγῳ ἐστίν.", es: "La verdad está en la palabra.",
    tokens: [["ἡ", "la"], ["ἀλήθεια", "verdad"], ["ἐν", "en"], ["τῷ", "la"], ["λόγῳ", "palabra"], ["ἐστίν", "está"]],
    mal: ["La palabra está en la verdad.", "Las verdades están en la palabra.", "La verdad dice la palabra."],
    nota: "" },
  { nivel: 2, g: "ὁ ἀπόστολος λέγει τὸν λόγον τοῦ κυρίου.", es: "El apóstol dice la palabra del Señor.",
    tokens: [["ὁ", "el"], ["ἀπόστολος", "apóstol"], ["λέγει", "dice"], ["τὸν", "la"], ["λόγον", "palabra"], ["τοῦ", "del"], ["κυρίου", "Señor"]],
    mal: ["El Señor dice la palabra del apóstol.", "Los apóstoles dicen la palabra del Señor.", "El apóstol oye la palabra del Señor."],
    nota: "τοῦ κυρίου es genitivo: «del Señor»." },
  { nivel: 2, g: "ὁ ἄγγελος ἐκ τοῦ οὐρανοῦ λέγει τὸν λόγον.", es: "El ángel dice la palabra desde el cielo.",
    tokens: [["ὁ", "el"], ["ἄγγελος", "ángel"], ["ἐκ", "desde"], ["τοῦ", "el"], ["οὐρανοῦ", "cielo"], ["λέγει", "dice"], ["τὸν", "la"], ["λόγον", "palabra"]],
    mal: ["El ángel dice la palabra al cielo.", "El cielo dice la palabra al ángel.", "Los ángeles dicen la palabra desde el cielo."],
    nota: "ἐκ pide genitivo: τοῦ οὐρανοῦ." },
  { nivel: 2, g: "ἡ ἀγάπη τοῦ θεοῦ ἐν τῇ καρδίᾳ ἐστίν.", es: "El amor de Dios está en el corazón.",
    tokens: [["ἡ", "el"], ["ἀγάπη", "amor"], ["τοῦ", "de"], ["θεοῦ", "Dios"], ["ἐν", "en"], ["τῇ", "el"], ["καρδίᾳ", "corazón"], ["ἐστίν", "está"]],
    mal: ["El amor del corazón está en Dios.", "Los amores de Dios están en el corazón.", "El amor de Dios ve el corazón."],
    nota: "ἀγάπη y καρδία son femeninos: ἡ y τῇ." },
  { nivel: 2, g: "ὁ ποιητὴς γράφει τὰ ἔργα.", es: "El poeta escribe las obras.",
    tokens: [["ὁ", "el"], ["ποιητὴς", "poeta"], ["γράφει", "escribe"], ["τὰ", "las"], ["ἔργα", "obras"]],
    mal: ["Las obras escriben al poeta.", "Los poetas escriben la obra.", "El poeta ve las obras."],
    nota: "Los neutros plurales (ἔργα) llevan τά." },
  { nivel: 2, g: "οἱ προφῆται λέγουσιν ἐν τῇ ἐκκλησίᾳ.", es: "Los profetas hablan en la iglesia.",
    tokens: [["οἱ", "los"], ["προφῆται", "profetas"], ["λέγουσιν", "hablan"], ["ἐν", "en"], ["τῇ", "la"], ["ἐκκλησίᾳ", "iglesia"]],
    mal: ["El profeta habla en las iglesias.", "Los profetas oyen en la iglesia.", "La iglesia habla a los profetas."],
    nota: "" },
];
