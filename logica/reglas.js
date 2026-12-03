"use strict";
/* Reglas de inferencia de la deducción natural (Introducción a la Filosofía, ISET), el verificador de líneas y el
   buscador de pistas. El catálogo sigue la tabla de clase «Reglas de inferencia» (págs. 72-75), agrupada por
   conectivas como allí: negador, conjuntor, disyuntor, implicador y bicondicionador.

   Cada regla es uno o varios esquemas («formas») con metavariables A, B, C, D (en la guía salen como p, q, r, s):
   premisas ⊢ conclusión. Una línea está bien si las líneas que cita encajan (por unificación, formulas.js) en las
   premisas de alguna forma, en cualquier orden, y lo que se ha escrito encaja en la conclusión con esa sustitución.
     id        clave interna (la que se guarda en el progreso)
     siglas    la primera es la que sale en los botones; las demás se aceptan igual (IC = Prod…). Una sigla puede
               ser de dos reglas (Def. C.1 es la del conjuntor y la del implicador): vale la que encaje.
     grupo     conectiva a la que pertenece en la tabla de clase
     tipo      "basica" (en rojo en la tabla) o "derivada"
     dada      activa por defecto (ya explicada en clase)
     formas    [{ n: nombre de la forma, prem: [esquemas], conc: esquema, d: [qué es cada premisa] }]
               En d, {0} es el número de la línea que ocupa la premisa 0 («el antecedente de la {0}»).
     dosSentidos  la regla vale también al revés (definiciones, De Morgan)
               Estas y las conmutativas son de equivalencia: valen también sobre una parte de la fórmula.
     pide      lo que pide la regla, para los mensajes de error («MP pide una condicional y su antecedente»)
     limitar   en el buscador de pistas, solo construye fórmulas que salen en el ejercicio (Prod, Ad, EN…)
     supuesto  necesita subdeducciones (In/Abs, II/TD, Cas): segunda fase
   Las líneas de una deducción: { f: texto, regla: "MP", citas: [2, 4], premisa: bool, nivel: 0, supuesto: bool }.
   nivel y supuesto son para las subdeducciones (segunda fase): una línea de nivel 1 que abre un supuesto y las
   siguientes de nivel ≥ 1 forman un bloque que, al cerrarse, ya no se puede citar. */
const REGLAS = (function () {
  const F = typeof FORMULAS !== "undefined" ? FORMULAS : require("./formulas.js");
  const L = (t) => F.leer(t, { meta: true });
  const GRUPOS = [["negador", "Negador ¬"], ["conjuntor", "Conjuntor ∧"], ["disyuntor", "Disyuntor ∨"], ["implicador", "Implicador →"], ["bicondicionador", "Bicondicionador ↔"]];

  const CATALOGO = [
    /* ---------- negador ¬ ---------- */
    { id: "IN", siglas: ["In", "Abs"], grupo: "negador", nombre: "Introducción del negador o reducción al absurdo", tipo: "basica", supuesto: true,
      pide: "una subdeducción que parte del supuesto p y llega a una contradicción q ∧ ¬q",
      guia: "Supuesto p … q ∧ ¬q ⊢ ¬p", formas: [] },
    { id: "DN", siglas: ["DN"], grupo: "negador", nombre: "Doble negación", tipo: "basica", dada: true, limitar: true,
      pide: "una doble negación, o una fórmula a la que ponérsela",
      // La tabla pone ¬¬p ⊢ p; en los ejercicios de clase también se pone (s ⊢ ¬¬s)
      formas: [{ n: "quitar", prem: ["¬¬A"], conc: "A", d: ["una doble negación"] }, { n: "poner", prem: ["A"], conc: "¬¬A", d: ["una fórmula"] }] },
    { id: "EN", siglas: ["EN"], grupo: "negador", nombre: "Eliminación del negador", tipo: "basica", dada: true, limitar: true,
      pide: "una fórmula y su negación",
      formas: [{ prem: ["A", "¬A"], conc: "B", d: ["una fórmula", "la negación de la {0}"] }] },
    { id: "DM1", siglas: ["DM 1", "DM"], grupo: "negador", nombre: "Distributiva del negador (De Morgan 1)", tipo: "derivada", dosSentidos: true, limitar: true,
      pide: "una conjunción negada, ¬(p ∧ q), o una disyunción de negaciones, ¬p ∨ ¬q",
      formas: [{ prem: ["¬(A ∧ B)"], conc: "¬A ∨ ¬B" }] },
    { id: "DM2", siglas: ["DM 2", "DM"], grupo: "negador", nombre: "Distributiva del negador (De Morgan 2)", tipo: "derivada", dosSentidos: true, limitar: true,
      pide: "una disyunción negada, ¬(p ∨ q), o una conjunción de negaciones, ¬p ∧ ¬q",
      formas: [{ prem: ["¬(A ∨ B)"], conc: "¬A ∧ ¬B" }] },

    /* ---------- conjuntor ∧ ---------- */
    { id: "IC", siglas: ["Prod", "IC"], grupo: "conjuntor", nombre: "Introducción del conjuntor o ley del producto", tipo: "basica", dada: true, limitar: true,
      pide: "los dos miembros de la conjunción, cada uno en su línea",
      formas: [{ prem: ["A", "B"], conc: "A ∧ B", d: ["una fórmula", "una fórmula"] }] },
    { id: "EC", siglas: ["Simp", "EC"], grupo: "conjuntor", nombre: "Eliminación del conjuntor o ley de simplificación", tipo: "basica", dada: true,
      pide: "una conjunción, de la que se saca uno de sus miembros",
      formas: [{ n: "EC 1", prem: ["A ∧ B"], conc: "A", d: ["una conjunción"] }, { n: "EC 2", prem: ["A ∧ B"], conc: "B", d: ["una conjunción"] }] },
    { id: "CC", siglas: ["CC"], grupo: "conjuntor", nombre: "Conmutativa del conjuntor", tipo: "derivada", dada: true,
      pide: "una conjunción",
      formas: [{ prem: ["A ∧ B"], conc: "B ∧ A", d: ["una conjunción"] }] },
    { id: "DefC1", siglas: ["Def. C.1"], grupo: "conjuntor", nombre: "Definición del conjuntor por ¬ y →", tipo: "derivada", dosSentidos: true, limitar: true,
      pide: "una conjunción p ∧ q, o su equivalente ¬(p → ¬q)",
      formas: [{ prem: ["A ∧ B"], conc: "¬(A → ¬B)" }] },
    { id: "DefC2", siglas: ["Def. C.2"], grupo: "conjuntor", nombre: "Definición del conjuntor por ¬ y ∨", tipo: "derivada", dosSentidos: true, limitar: true,
      pide: "una conjunción p ∧ q, o su equivalente ¬(¬p ∨ ¬q)",
      formas: [{ prem: ["A ∧ B"], conc: "¬(¬A ∨ ¬B)" }] },

    /* ---------- disyuntor ∨ ---------- */
    { id: "ID", siglas: ["Ad", "ID"], grupo: "disyuntor", nombre: "Introducción del disyuntor o ley de adición", tipo: "basica", dada: true, limitar: true,
      pide: "uno de los miembros de la disyunción",
      // La tabla solo pone p ⊢ p ∨ q, pero en los ejercicios de clase se añade por los dos lados (q ⊢ p ∨ q)
      formas: [{ n: "ID 1", prem: ["A"], conc: "A ∨ B", d: ["una fórmula"] }, { n: "ID 2", prem: ["A"], conc: "B ∨ A", d: ["una fórmula"] }] },
    { id: "ED", siglas: ["ED"], grupo: "disyuntor", nombre: "Eliminación del disyuntor", tipo: "basica", dada: true,
      pide: "una disyunción con los dos miembros iguales, p ∨ p",
      formas: [{ prem: ["A ∨ A"], conc: "A", d: ["una disyunción con los dos miembros iguales"] }] },
    { id: "Cas", siglas: ["Cas"], grupo: "disyuntor", nombre: "Casos", tipo: "derivada", supuesto: true,
      pide: "una disyunción y dos subdeducciones, una desde cada miembro, que llegan a lo mismo",
      guia: "p ∨ q; supuesto p … r; supuesto q … r ⊢ r", formas: [] },
    { id: "CD", siglas: ["CD"], grupo: "disyuntor", nombre: "Conmutativa del disyuntor", tipo: "derivada", dada: true,
      pide: "una disyunción",
      formas: [{ prem: ["A ∨ B"], conc: "B ∨ A", d: ["una disyunción"] }] },
    { id: "SD", siglas: ["SD"], grupo: "disyuntor", nombre: "Silogismo disyuntivo", tipo: "derivada", dada: true,
      pide: "una disyunción y la negación de uno de sus miembros",
      // %A: la contradictoria (¬A, o u si A es ¬u), como en los ejercicios de clase: w ∨ ¬u, u ⊢ w
      formas: [{ n: "SD 1", prem: ["A ∨ B", "%A"], conc: "B", d: ["una disyunción", "la negación del primer miembro de la {0}"] },
        { n: "SD 2", prem: ["A ∨ B", "%B"], conc: "A", d: ["una disyunción", "la negación del segundo miembro de la {0}"] }] },
    { id: "Dil1", siglas: ["Dil. C.1", "Dil.1"], grupo: "disyuntor", nombre: "Dilema constructivo simple", tipo: "derivada",
      pide: "una disyunción y dos condicionales, una desde cada miembro, con el mismo consecuente",
      formas: [{ prem: ["A ∨ B", "A → C", "B → C"], conc: "C", d: ["una disyunción", "una condicional desde el primer miembro de la {0}", "una condicional desde el segundo miembro de la {0}, con el mismo consecuente que la {1}"] }] },
    { id: "Dil2", siglas: ["Dil. D.1", "Dil.2"], grupo: "disyuntor", nombre: "Dilema destructivo simple", tipo: "derivada",
      pide: "una disyunción de dos negaciones, ¬p ∨ ¬q, y dos condicionales con el mismo antecedente, r → p y r → q",
      formas: [{ prem: ["¬A ∨ ¬B", "C → A", "C → B"], conc: "¬C", d: ["una disyunción de dos negaciones", "una condicional cuyo consecuente se niega en el primer miembro de la {0}", "una condicional con el mismo antecedente que la {1} y cuyo consecuente se niega en el segundo miembro de la {0}"] }] },
    { id: "Dil3", siglas: ["Dil. C.2", "Dil.3"], grupo: "disyuntor", nombre: "Dilema constructivo compuesto", tipo: "derivada",
      pide: "una disyunción y dos condicionales, una desde cada miembro",
      formas: [{ prem: ["A ∨ B", "A → C", "B → D"], conc: "C ∨ D", d: ["una disyunción", "una condicional desde el primer miembro de la {0}", "una condicional desde el segundo miembro de la {0}"] }] },
    { id: "Dil4", siglas: ["Dil. D.2", "Dil.4"], grupo: "disyuntor", nombre: "Dilema destructivo compuesto", tipo: "derivada",
      pide: "una disyunción de dos negaciones, ¬p ∨ ¬q, y dos condicionales, r → p y s → q",
      formas: [{ prem: ["¬A ∨ ¬B", "C → A", "D → B"], conc: "¬C ∨ ¬D", d: ["una disyunción de dos negaciones", "una condicional cuyo consecuente se niega en el primer miembro de la {0}", "una condicional cuyo consecuente se niega en el segundo miembro de la {0}"] }] },
    { id: "DefD1", siglas: ["Def. D.1"], grupo: "disyuntor", nombre: "Definición del disyuntor por ¬ y →", tipo: "derivada", dosSentidos: true, limitar: true,
      pide: "una disyunción p ∨ q, o su equivalente ¬p → q",
      formas: [{ prem: ["A ∨ B"], conc: "¬A → B" }] },
    { id: "DefD2", siglas: ["Def. D.2"], grupo: "disyuntor", nombre: "Definición del disyuntor por ¬ y ∧", tipo: "derivada", dosSentidos: true, limitar: true,
      pide: "una disyunción p ∨ q, o su equivalente ¬(¬p ∧ ¬q)",
      formas: [{ prem: ["A ∨ B"], conc: "¬(¬A ∧ ¬B)" }] },

    /* ---------- implicador → ---------- */
    { id: "EI", siglas: ["MP", "EI"], grupo: "implicador", nombre: "Eliminación del implicador o modus ponens", tipo: "basica", dada: true,
      pide: "una condicional y su antecedente",
      formas: [{ prem: ["A → B", "A"], conc: "B", d: ["una condicional", "el antecedente de la {0}"] }] },
    { id: "II", siglas: ["TD", "II"], grupo: "implicador", nombre: "Introducción del implicador o teorema de la deducción", tipo: "basica", supuesto: true,
      pide: "una subdeducción que parte del supuesto p y llega a q",
      guia: "Supuesto p … q ⊢ p → q", formas: [] },
    { id: "MT", siglas: ["MT"], grupo: "implicador", nombre: "Modus tollens", tipo: "derivada", dada: true,
      pide: "una condicional y la negación de su consecuente",
      formas: [{ prem: ["A → B", "%B"], conc: "%A", d: ["una condicional", "la negación del consecuente de la {0}"] }] },
    { id: "Sil", siglas: ["Sil"], grupo: "implicador", nombre: "Transitiva del implicador o silogismo", tipo: "derivada", dada: true,
      pide: "dos condicionales encadenadas (p → q y q → r)",
      formas: [{ prem: ["A → B", "B → C"], conc: "A → C", d: ["una condicional", "una condicional cuyo antecedente sea el consecuente de la {0}"] }] },
    { id: "Df1", siglas: ["Df. 1", "Def. C.1"], grupo: "implicador", nombre: "Definición del implicador por ¬ y ∧", tipo: "derivada", dosSentidos: true, limitar: true,
      pide: "una condicional p → q, o su equivalente ¬(p ∧ ¬q)",
      formas: [{ prem: ["A → B"], conc: "¬(A ∧ ¬B)" }] },
    { id: "Df2", siglas: ["Df. 2", "Def. C.2"], grupo: "implicador", nombre: "Definición del implicador por ¬ y ∨", tipo: "derivada", dosSentidos: true, limitar: true,
      pide: "una condicional p → q, o su equivalente ¬p ∨ q",
      formas: [{ prem: ["A → B"], conc: "¬A ∨ B" }] },

    /* ---------- bicondicionador ↔ ---------- */
    { id: "IB", siglas: ["IB", "ICO"], grupo: "bicondicionador", nombre: "Introducción del bicondicionador", tipo: "basica", dada: true,
      pide: "dos condicionales inversas (p → q y q → p)",
      formas: [{ prem: ["A → B", "B → A"], conc: "A ↔ B", d: ["una condicional", "la condicional inversa de la {0}"] }] },
    { id: "EB", siglas: ["EB", "ECO"], grupo: "bicondicionador", nombre: "Eliminación del bicondicionador", tipo: "basica", dada: true,
      pide: "una bicondicional",
      formas: [{ n: "EB 1", prem: ["A ↔ B"], conc: "A → B", d: ["una bicondicional"] }, { n: "EB 2", prem: ["A ↔ B"], conc: "B → A", d: ["una bicondicional"] }] },
    { id: "CB", siglas: ["Conm. B", "CB"], grupo: "bicondicionador", nombre: "Ley conmutativa del bicondicionador", tipo: "derivada", dada: true,
      pide: "una bicondicional",
      formas: [{ prem: ["A ↔ B"], conc: "B ↔ A", d: ["una bicondicional"] }] },
    { id: "TB", siglas: ["Trans. B", "TB"], grupo: "bicondicionador", nombre: "Ley transitiva del bicondicionador", tipo: "derivada", dada: true,
      pide: "dos bicondicionales encadenadas (p ↔ q y q ↔ r)",
      formas: [{ prem: ["A ↔ B", "B ↔ C"], conc: "A ↔ C", d: ["una bicondicional", "una bicondicional que empiece por el segundo miembro de la {0}"] }] },
  ];

  /* Prepara el catálogo: lee los esquemas y añade la forma al revés de las que valen en los dos sentidos */
  for (const R of CATALOGO) {
    const formas = [];
    for (const fo of R.formas) {
      const x = { n: fo.n || "", prem: fo.prem.map(L), conc: L(fo.conc), d: fo.d || [] };
      formas.push(x);
      if (R.dosSentidos && !F.unificar(x.conc, x.prem[0]) /* las conmutativas ya son simétricas */) {
        formas.push({ n: (fo.n ? fo.n + ", " : "") + "al revés", prem: [x.conc], conc: x.prem[0], d: [] });
      }
    }
    R.formas = formas;
    R.n = formas.length ? formas[0].prem.length : 0;
    // Las de equivalencia (definiciones, De Morgan, conmutativas) valen también dentro de una fórmula: (s ∨ r) → p ⊢ (r ∨ s) → p
    R.equivalencia = !!R.dosSentidos || ["CC", "CD", "CB"].includes(R.id);
    R.sigla = R.siglas[0];
  }
  const POR_ID = Object.fromEntries(CATALOGO.map((R) => [R.id, R]));
  const DADAS = CATALOGO.filter((R) => R.dada).map((R) => R.id);

  /* «SD 2», «sd2», «Conm. B», «MP»… → { R, forma } (forma: índice si se ha escrito un número, si no null) */
  const norm = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[\s.]/g, "");
  const ALIAS = new Map(); // sigla → [reglas] (casi siempre una; Def. C.1 y Def. C.2 son dos)
  for (const R of CATALOGO) for (const s of new Set([R.id, ...R.siglas].map(norm))) ALIAS.set(s, [...(ALIAS.get(s) || []), R]);
  /* Devuelve { R, todas, forma }: R la primera regla con esa sigla, todas las que la tienen */
  function buscarRegla(sigla) {
    const s = norm(sigla);
    if (ALIAS.has(s)) return { R: ALIAS.get(s)[0], todas: ALIAS.get(s), forma: null };
    const m = s.match(/^(.*?)(\d)$/);
    if (m && ALIAS.has(m[1]) && ALIAS.get(m[1]).length === 1) {
      const R = ALIAS.get(m[1])[0], k = +m[2] - 1;
      // Solo cuentan los números de las formas con nombre («SD 1», «EB 2»…)
      const conNumero = R.formas.filter((f) => /\d$/.test(f.n));
      if (k >= 0 && k < conNumero.length) return { R, todas: [R], forma: R.formas.indexOf(conNumero[k]) };
      return { R, todas: [R], forma: null };
    }
    return null;
  }
  /* Cómo se escribe la cita: «MP(2,4)» */
  const cita = (sigla, citas) => `${sigla}(${(citas || []).join(",")})`;
  const lista = (ns) => (ns.length < 2 ? String(ns[0]) : ns.slice(0, -1).join(", ") + " y " + ns[ns.length - 1]);
  const lasLineas = (ns) => (ns.length === 1 ? `la línea ${ns[0]}` : `las líneas ${lista(ns)}`);

  function permutaciones(a) {
    if (a.length <= 1) return [a];
    const r = [];
    a.forEach((x, i) => { for (const p of permutaciones([...a.slice(0, i), ...a.slice(i + 1)])) r.push([x, ...p]); });
    return r;
  }

  /* Una línea j se puede citar desde la i si está antes y no está dentro de un supuesto ya cerrado */
  function accesible(lineas, j, i) {
    if (j >= i) return false;
    const nj = lineas[j].nivel || 0;
    for (let k = j + 1; k <= i; k++) {
      const nk = lineas[k].nivel || 0;
      if (nk < nj || (nj > 0 && nk === nj && lineas[k].supuesto)) return false;
    }
    return true;
  }

  /* Lee (y guarda) la fórmula de cada línea */
  function leerLinea(l) {
    if (l._texto !== l.f) { l._texto = l.f; const r = F.probar(l.f); l._f = r.f || null; l._error = r.error || null; }
    return l._f;
  }

  /* Encaja las fórmulas citadas en las premisas de las formas. Devuelve el mejor intento:
     { completo: [{ s, forma, orden }], mejor: { k, forma, orden } } (k = premisas que encajan en el mejor intento) */
  function encajar(R, citadas, soloForma) {
    const completo = [];
    let mejor = { k: -1 };
    const formas = R.formas.map((fo, i) => [fo, i]).filter(([, i]) => soloForma === null || soloForma === undefined || i === soloForma);
    const ordenes = permutaciones(citadas.map((_, i) => i));
    for (const [fo, fi] of formas) {
      for (const orden of ordenes) {
        let s = {}, k = 0;
        for (; k < fo.prem.length; k++) { s = F.unificar(fo.prem[k], citadas[orden[k]], s); if (!s) break; }
        if (k === fo.prem.length) completo.push({ s, forma: fi, orden });
        if (k > mejor.k) mejor = { k, forma: fi, orden };
      }
    }
    return { completo, mejor };
  }

  /* Lo que sale de g por una forma de R (sin metavariables libres) */
  function aplicar(R, g) {
    const r = [];
    for (const fo of R.formas) { const s = F.unificar(fo.prem[0], g); if (s) r.push(...conclusiones(fo.conc, s)); }
    return r.filter((x) => !F.tieneMeta(x));
  }
  /* Conclusiones de una forma con la sustitución s. Con %A salen ¬A y, si A es ¬X, también X. */
  function conclusiones(conc, s) {
    const c = F.sustituir(conc, s);
    return conc.t === "contra" && c.a.t === "no" ? [c, c.a.a] : [c];
  }
  /* ¿Sale b de a cambiando una sola parte interior por su equivalente según R? */
  function porReemplazo(R, a, b) {
    if (!a || !b || a.t !== b.t || a.t === "var") return false;
    const dentro = (x, y) => aplicar(R, x).some((z) => F.igual(z, y)) || porReemplazo(R, x, y);
    if (a.t === "no") return dentro(a.a, b.a);
    return (F.igual(a.a, b.a) && dentro(a.b, b.b)) || (F.igual(a.b, b.b) && dentro(a.a, b.a));
  }
  /* Todas las fórmulas que salen de f cambiando una parte interior por su equivalente */
  function reescrituras(R, f) {
    if (f.t === "var") return [];
    const hijo = (x) => [...aplicar(R, x), ...reescrituras(R, x)];
    if (f.t === "no") return hijo(f.a).map((a) => ({ t: "no", a }));
    return [...hijo(f.a).map((a) => ({ t: f.t, a, b: f.b })), ...hijo(f.b).map((b) => ({ t: f.t, a: f.a, b }))];
  }

  /* Comprueba la línea i (índice en lineas, que incluye las premisas). Como el profesor: se mira solo si sale de
     las líneas que cita, aunque alguna de ellas esté mal.
     opciones.activas: ids de las reglas que se pueden usar (sin él, todas las que no son de supuesto).
     Devuelve { ok, msg, id } (id: la regla usada, si se ha reconocido). */
  function comprobarLinea(lineas, i, opciones = {}) {
    const l = lineas[i], num = i + 1;
    if (l.premisa) return { ok: true, msg: "Premisa." };
    const f = leerLinea(l);
    if (!String(l.f || "").trim()) return { ok: false, msg: "Falta la fórmula." };
    if (!f) return { ok: false, msg: "La fórmula no se puede leer: " + l._error };
    if (!l.regla) return { ok: false, msg: "Falta la regla." };
    const b = buscarRegla(l.regla);
    if (!b) return { ok: false, msg: `No conozco la regla «${l.regla}».` };
    // Si la sigla es de varias reglas, vale la que encaje; si ninguna, se explica con la primera
    const intentos = b.todas.map((R) => conRegla(lineas, i, f, R, b.forma, opciones));
    return intentos.find((x) => x.ok) || intentos[0];
  }

  function conRegla(lineas, i, f, R, soloForma, opciones) {
    const l = lineas[i], num = i + 1, sig = l.regla, b = { forma: soloForma };
    if (R.supuesto) return { ok: false, id: R.id, msg: `${R.sigla} necesita subdeducciones con supuesto: llegará en una segunda fase.` };
    if (opciones.activas && !opciones.activas.includes(R.id)) return { ok: false, id: R.id, msg: `${sig} no está entre las reglas dadas (puedes marcarla en «Qué practicar»).` };
    const citas = l.citas || [];
    if (citas.length !== R.n) {
      return { ok: false, id: R.id, msg: `${sig} usa ${R.n === 1 ? "una línea" : R.n + " líneas"}: ${R.pide}. ${citas.length ? `Has citado ${citas.length === 1 ? "una" : citas.length}.` : "No has citado ninguna."}` };
    }
    for (const c of citas) {
      if (!Number.isInteger(c) || c < 1 || c > lineas.length) return { ok: false, id: R.id, msg: `La línea ${c} no existe.` };
      if (c >= num) return { ok: false, id: R.id, msg: c === num ? "Una línea no se puede citar a sí misma." : `La línea ${c} va después: solo se pueden citar líneas anteriores.` };
      if (!accesible(lineas, c - 1, i)) return { ok: false, id: R.id, msg: `La línea ${c} está dentro de un supuesto ya cerrado y no se puede citar.` };
      if (!leerLinea(lineas[c - 1])) return { ok: false, id: R.id, msg: `La línea ${c} no se puede leer, así que no sirve para ${sig}.` };
    }
    const citadas = citas.map((c) => lineas[c - 1]._f);
    const { completo, mejor } = encajar(R, citadas, b.forma);

    // ¿Sale lo escrito con alguna de las formas que encajan?
    if (completo.some((x) => F.unificar(R.formas[x.forma].conc, f, x.s))) return { ok: true, id: R.id, msg: "Bien." };
    if (R.equivalencia && citadas.length === 1 && porReemplazo(R, citadas[0], f)) return { ok: true, id: R.id, msg: "Bien." };

    let msg;
    if (completo.length) {
      const da = [...new Set(completo.map((x) => F.pintar(F.sustituir(R.formas[x.forma].conc, x.s), "…")))];
      msg = da.length === 1 && da[0] === "…" ? `${sig} no da eso.`
        : `Con ${lasLineas(citas)}, ${sig} da ${da.map((x) => `«${x}»`).join(" o ")}, no «${F.pintar(f)}».`;
    } else {
      // No encajan las premisas: se explica con el intento que más ha avanzado
      const fo = R.formas[mejor.forma], k = Math.max(mejor.k, 0), orden = mejor.orden;
      const linea = (j) => citas[orden[j]];
      const desc = (fo.d[k] || "").replace(/\{(\d)\}/g, (_, j) => String(linea(+j)));
      if (k === 0 && citas.length > 1) msg = `${sig} pide ${R.pide}; ${desc ? `ninguna de las líneas ${lista(citas)} es ${desc}` : `las líneas ${lista(citas)} no tienen esa forma`}.`;
      else msg = `${sig} pide ${R.pide}; la línea ${linea(k)} no es ${desc || "de la forma que pide"}.`;
      if (b.forma !== null && b.forma !== undefined) {
        // Ha escrito un número de forma («SD1»): ¿era la otra?
        const otra = encajar(R, citadas, null).completo.find((x) => F.unificar(R.formas[x.forma].conc, f, x.s));
        if (otra) msg = `Eso es ${R.formas[otra.forma].n.replace(" ", "")}, no ${sig}.`;
      }
    }
    // ¿Sale con las mismas líneas por otra regla de las dadas? Se dice, como haría el profesor
    const otras = CATALOGO.filter((Q) => Q !== R && !Q.supuesto && Q.n === citas.length && (!opciones.activas || opciones.activas.includes(Q.id)));
    const vale = otras.find((Q) => encajar(Q, citadas).completo.some((x) => F.unificar(Q.formas[x.forma].conc, f, x.s)));
    if (vale) msg += ` (Con esas líneas sí sale por ${vale.sigla}.)`;
    return { ok: false, id: R.id, msg };
  }

  /* Corrige una deducción entera.
     El ejercicio: { premisas: textos, conclusion: texto, pasos: los previstos }; pasos: [{ f, regla, citas }].
     Devuelve { lineas: [{ ok, msg, id }] (solo los pasos), todasBien, llega (la última línea es la conclusión),
     conclusionEn (número de la primera línea que es la conclusión, o 0), usados, previstos }. */
  function corregir({ premisas, conclusion, pasos: previstos }, pasos, opciones = {}) {
    const lineas = [...premisas.map((f) => ({ f, premisa: true })), ...pasos];
    const res = pasos.map((_, k) => comprobarLinea(lineas, premisas.length + k, opciones));
    const meta = F.leer(conclusion);
    const ultima = pasos.length ? leerLinea(pasos[pasos.length - 1]) : null;
    const llega = !!ultima && F.igual(ultima, meta) && !(pasos[pasos.length - 1].nivel > 0);
    const en = pasos.findIndex((p) => { const x = leerLinea(p); return x && F.igual(x, meta); });
    return { lineas: res, todasBien: res.every((r) => r.ok), llega, conclusionEn: en < 0 ? 0 : premisas.length + en + 1, usados: pasos.length, previstos };
  }

  /* Líneas de verdad deducidas: bien y citando solo líneas de verdad deducidas (para las pistas) */
  function deducidas(premisas, pasos, opciones) {
    const lineas = [...premisas.map((f) => ({ f, premisa: true })), ...pasos];
    const ok = lineas.map(() => false);
    lineas.forEach((l, i) => { ok[i] = l.premisa || (comprobarLinea(lineas, i, opciones).ok && (l.citas || []).every((c) => ok[c - 1])); });
    return lineas.map((l, i) => (ok[i] ? { f: leerLinea(l), n: i + 1 } : null)).filter(Boolean);
  }

  /* ---------- buscador de pistas ----------
     Desde lo ya deducido, busca un camino corto hasta el objetivo con las reglas activas. Las reglas que construyen
     (Prod, Ad, EN…) solo hacen fórmulas que salen en el ejercicio (subfórmulas y sus negaciones); las demás, nada
     más grande que lo que hay en el ejercicio. Devuelve los pasos [{ f, id, sigla, citas }] en orden, donde una cita
     es un número de línea (ya escrita) o { paso: k } (un paso anterior del plan); o null si no encuentra camino. */
  function buscarPlan(conocidas, objetivo, activas = DADAS, { rondas = 14, maximo = 400 } = {}) {
    const meta = typeof objetivo === "string" ? F.leer(objetivo) : objetivo;
    const sub = [];
    for (const x of [...conocidas.map((c) => c.f), meta]) sub.push(...F.subformulas(x));
    const U = new Map();
    for (const x of sub) { U.set(F.clave(x), x); const n = { t: "no", a: x }; U.set(F.clave(n), n); }
    const tope = Math.max(...sub.map(F.tamano)) + 2;
    const sabe = new Map(); // clave → { f, coste, n?, de?: { id, padres: [claves] } }
    for (const c of conocidas) if (!sabe.has(F.clave(c.f))) sabe.set(F.clave(c.f), { f: c.f, coste: 0, n: c.n });
    const reglas = activas.map((id) => POR_ID[id]).filter((R) => R && !R.supuesto);
    const kMeta = F.clave(meta);
    for (let ronda = 0; ronda < rondas; ronda++) {
      let cambio = false;
      const todas = [...sabe.values()];
      const anotar = (R, salen, padres) => {
        for (const r of salen) {
          const kr = F.clave(r);
          if ((R.limitar && !U.has(kr)) || F.tamano(r) > tope) continue;
          const coste = 1 + padres.reduce((a, p) => a + p.coste, 0);
          const ya = sabe.get(kr);
          if (ya && ya.coste <= coste) continue;
          if (!ya && sabe.size >= maximo) continue;
          if (padres.some((p) => F.clave(p.f) === kr)) continue;
          sabe.set(kr, { f: r, coste, de: { id: R.id, padres: padres.map((p) => F.clave(p.f)) } });
          cambio = true;
        }
      };
      for (const R of reglas) {
        for (const fo of R.formas) {
          // Recorre las combinaciones de fórmulas conocidas que encajan premisa a premisa
          const ir = (k, s, padres) => {
            if (k === fo.prem.length) {
              const salen = [];
              for (const c of conclusiones(fo.conc, s)) salen.push(...(F.tieneMeta(c) ? [...U.values()].filter((u) => F.unificar(c, u)) : [c]));
              anotar(R, salen, padres);
              return;
            }
            for (const x of todas) { const s2 = F.unificar(fo.prem[k], x.f, s); if (s2) ir(k + 1, s2, [...padres, x]); }
          };
          ir(0, {}, []);
        }
        // Las de equivalencia, también sobre una parte de la fórmula
        if (R.equivalencia) for (const x of todas) anotar(R, reescrituras(R, x.f), [x]);
      }
      if (!cambio) break;
    }
    if (!sabe.has(kMeta)) return null;
    // Saca los pasos en orden (primero lo que necesitan los demás), sin repetir
    const pasos = [], hecho = new Map();
    const sacar = (k, enCamino = new Set()) => {
      const x = sabe.get(k);
      if (x.coste === 0) return x.n;
      if (hecho.has(k)) return { paso: hecho.get(k) };
      if (enCamino.has(k)) return null;
      enCamino.add(k);
      const citas = x.de.padres.map((p) => sacar(p, enCamino));
      pasos.push({ f: x.f, id: x.de.id, sigla: POR_ID[x.de.id].sigla, citas });
      hecho.set(k, pasos.length - 1);
      return { paso: pasos.length - 1 };
    };
    sacar(kMeta);
    return pasos;
  }

  /* ¿Se puede hacer el ejercicio con estas reglas? Con las de su solución, seguro; si no, se busca otro camino. */
  function resoluble(E, activas) {
    if (E.reglas.every((id) => activas.includes(id))) return true;
    return !!buscarPlan(E.premisas.map((f, i) => ({ f: F.leer(f), n: i + 1 })), E.conclusion, activas);
  }

  return { CATALOGO, GRUPOS, POR_ID, DADAS, buscarRegla, cita, comprobarLinea, corregir, deducidas, buscarPlan, resoluble, accesible, leerLinea };
})();

if (typeof module !== "undefined") module.exports = REGLAS;
