"use strict";
/* Ejercicios de Técnica de canto (cada uno es la configuración de crearQuiz, en ../quiz.js). */
const EJERCICIOS_CANTO = (function () {
  const op = (h, ok) => ({ h: esc(h), ok: !!ok });
  const unicos = (l) => { const v = new Set(); return l.filter((x) => (v.has(x) ? false : v.add(x))); };
  /* Pregunta de elegir: la correcta y tres de «otras» (sin repetir) */
  function cuatro(ok, otras) { const t = unicos(otras).filter((x) => x !== ok); return barajar([op(ok, true), ...barajar(t).slice(0, 3).map((x) => op(x, false))]); }
  const E = {};

  /* ===== Pronunciación del latín ===== */
  const LATIN = [
    ["caeli", "ché-li", "ká-e-li", "c ante e, i, ae, oe suena «ch» y ae suena «e»"],
    ["coelum", "ché-lum", "kó-e-lum", "c ante oe suena «ch» y oe suena «e»"],
    ["pacem", "pá-chem", "pá-kem", "c ante e suena «ch»"],
    ["cibus", "chí-bus", "sí-bus", "c ante i suena «ch»"],
    ["Cecilia", "che-chí-lia", "ke-kí-lia", "c ante e, i suena «ch»"],
    ["ecce", "ék-che", "ék-ke", "cc ante e suena «k» + «ch»"],
    ["ecclesia", "ek-klé-sia", "ek-ché-sia", "cc ante l suena «k»; c ante l no es «ch»"],
    ["excelsis", "ek-chél-sis", "ek-sél-sis", "x = «ks» y c ante e = «ch»"],
    ["circumdederunt", "chir-kum-de-dé-runt", "kir-kum-de-dé-runt", "c ante i = «ch»; c ante u = «k»"],
    ["angelus", "án-dye-lus", "án-je-lus", "g ante e, i suena «dy» (como en inglés gem)"],
    ["genitum", "dyé-ni-tum", "jé-ni-tum", "g ante e suena «dy»"],
    ["Agnus", "Á-ñus", "Ág-nus", "gn suena «ñ»"],
    ["Magnificat", "Ma-ñí-fi-kat", "Mag-ní-fi-kat", "gn suena «ñ»"],
    ["dignus", "dí-ñus", "díg-nus", "gn suena «ñ»"],
    ["lignum", "lí-ñum", "líg-num", "gn suena «ñ»"],
    ["Jesu", "Yé-su", "Jé-su", "j suena «y»"],
    ["justitia", "yus-tí-tsia", "jus-tí-sia", "j suena «y» y ti + vocal suena «tsi»"],
    ["judicare", "yu-di-ká-re", "ju-di-ká-re", "j suena «y»"],
    ["Jerusalem", "ye-ru-sá-lem", "je-ru-sá-lem", "j suena «y»"],
    ["ejus", "é-yus", "é-jus", "j suena «y»"],
    ["gratia", "grá-tsia", "grá-sia", "ti + vocal suena «tsi»"],
    ["scientia", "shién-tsia", "sién-sia", "sc ante e, i suena «sh» y ti + vocal suena «tsi»"],
    ["descendit", "de-shén-dit", "de-sén-dit", "sc ante e, i suena «sh»"],
    ["Christe", "Krís-te", "Chrís-te", "ch suena «k»"],
    ["Pascha", "Pás-ka", "Pás-cha", "ch suena «k»"],
    ["Michael", "Mí-ka-el", "Mí-cha-el", "ch suena «k»"],
    ["Philippus", "Fi-líp-pus", "Pi-lí-pus", "ph suena «f»"],
    ["thesaurus", "te-sáu-rus", "ze-sáu-rus", "th suena «t»"],
    ["mihi", "mí-ki", "mí-ji", "h suena «k» solo en mihi y nihil"],
    ["nihil", "ní-kil", "ní-hil", "h suena «k» solo en mihi y nihil"],
    ["hosanna", "o-sá-na", "jo-sá-na", "h no suena"],
    ["quoniam", "kuó-ni-am", "kó-ni-am", "qu suena «ku»"],
    ["quia", "kuí-a", "kí-a", "qu suena «ku»"],
    ["pax", "paks", "pas", "x suena «ks»"],
    ["lux", "luks", "lus", "x suena «ks»"],
    ["Zacharias", "dza-ká-rias", "za-chá-rias", "z suena «dz» y ch suena «k»"],
    ["Sanctae", "sánk-te", "sánk-ta-e", "ae suena «e»"],
    ["Alleluia", "a-le-lú-ya", "a-le-lú-i-a", "i entre vocales suena «y»"],
  ];
  E.latin = {
    id: "canto-latin",
    intro: "Elige cómo se pronuncia cada palabra en latín eclesiástico (pronunciación romana). Repasa la tabla de la lección 7. En las sílabas, la tónica va con tilde.",
    pool() {
      return LATIN.map(([pal, ok, err, regla]) => ({
        clave: pal, cats: [["Regla", regla.split(" y ")[0]]],
        hacer: () => ({
          enun: `¿Cómo se pronuncia «<i>${esc(pal)}</i>»?`,
          ops: cuatro(ok, [err, ...barajar(LATIN.filter((x) => x[0] !== pal).map((x) => x[1])).slice(0, 3)]),
          explica: `<b>${esc(pal)}</b> → <i>${esc(ok)}</i>: ${esc(regla)}.`,
        }),
      }));
    },
  };

  /* ===== preguntas fijas (ok + tres) ===== */
  const fijas = (lista, prefijo) => lista.map(([q, ok, mal, e], i) => ({
    clave: prefijo + i, cats: [["Tema", prefijo]],
    hacer: () => ({ enun: esc(q), ops: barajar([op(ok, true), ...mal.map((m) => op(m, false))]), explica: esc(e) }),
  }));

  E.voces = {
    id: "canto-voces",
    intro: "Tipos de voz masculina, tesitura y registros. Rangos orientativos con Do4 = Do central.",
    pool() {
      return fijas([
        ["Un cantor está cómodo del Sol2 al Do4 y su voz es oscura y profunda. ¿Qué voz es?", "Bajo", ["Barítono", "Tenor", "Contratenor"], "Bajo: rango Mi2–Mi4, tesitura cómoda Sol2–Do4."],
        ["Una voz cómoda del Do3 al Mi4, intermedia y la más frecuente, es…", "Barítono", ["Bajo", "Tenor", "Soprano"], "Barítono: rango La2–La4, tesitura cómoda Do3–Mi4."],
        ["Una voz clara y brillante, cómoda del Mi3 al La4, es…", "Tenor", ["Bajo", "Barítono", "Alto"], "Tenor: rango Do3–Do5, tesitura cómoda Mi3–La4."],
        ["¿Qué rango orientativo tiene un bajo?", "Mi2–Mi4", ["La2–La4", "Do3–Do5", "Do4–Do6"], "El bajo cubre aproximadamente dos octavas desde el Mi2."],
        ["¿Qué rango orientativo tiene un barítono?", "La2–La4", ["Mi2–Mi4", "Do3–Do5", "Re4–Re6"], "El barítono cubre aproximadamente La2–La4."],
        ["¿Qué rango orientativo tiene un tenor?", "Do3–Do5", ["Mi2–Mi4", "La2–La4", "Do2–Do4"], "El tenor llega más arriba que las otras voces masculinas."],
        ["Un tenor lee un Do5 escrito en clave de sol. ¿Qué nota suena?", "Do4", ["Do5", "Do3", "Sol4"], "El tenor suena una octava más grave de lo escrito en clave de sol."],
        ["¿Qué define mejor el tipo de voz?", "La tesitura cómoda y el timbre", ["La nota más aguda posible", "El volumen", "La edad"], "La tesitura es la zona donde la voz suena cómoda y bella, no los extremos."],
        ["¿Qué es el pasaje?", "La zona donde la voz cambia de mecanismo", ["La nota más aguda", "Una pausa para respirar", "El ataque de la nota"], "En la voz masculina está, aproximadamente, entre el Si♭3 y el Mi4."],
        ["Cerca del pasaje, ¿qué conviene?", "Aligerar y no empujar el pecho hacia arriba", ["Cantar más fuerte", "Cerrar la vocal", "Apretar el cuello"], "Aligerar evita el «gallo» y la fatiga."],
        ["¿Qué registro suena ligero, soplado y sin cuerpo en la voz masculina?", "Falsete", ["Voz de pecho", "Voz mixta", "Voz hablada"], "El falsete se produce con cierre ligero y suena sin la plenitud de cabeza."],
        ["¿Cómo se amplía el rango sin forzar?", "Medio tono cada día, con sirenas", ["Saltando a la nota alta", "Cantando fuerte", "Gritando"], "Se amplía poco a poco desde la zona cómoda."],
      ], "voces");
    },
  };

  /* ===== Diagnóstico de problemas ===== */
  const DIAG = [
    ["La voz se cansa o se pone ronca al cantar", "Exceso de presión o garganta apretada", "Calentar, bajar el volumen, soltar el cuello, beber agua y descansar"],
    ["Los agudos se aprietan o «se rompen»", "Empujar el pecho hacia arriba", "Aligerar, abrir la vocal, dar más aire y hacer sirenas"],
    ["Se acaba el aire antes de terminar la frase", "Inspiración superficial o fuga de aire", "Respiración baja, repartir el aire y ataque suave"],
    ["Desafino hacia abajo", "Falta de energía o de apoyo", "Postura alta, pensar la nota más arriba y apoyar"],
    ["Desafino hacia arriba", "Tensión y empuje", "Soltar mandíbula y cuello y bajar el volumen"],
    ["La voz suena nasal", "Velo del paladar bajo", "Bostezo, espacio atrás y la prueba de taparse la nariz"],
    ["Se oye aire en la voz («soplada»)", "Cierre insuficiente de los pliegues", "Ataque suave con «n» o «ng» y menos aire al empezar"],
    ["Los ataques suenan como golpes", "Golpe de glotis", "Suspensión pensando la nota y ataque con «m»"],
    ["La voz tiembla por los nervios", "Respiración alta y tensión", "Respiración baja, hombros sueltos y concentrarse en el texto"],
    ["En coro no se entiende el texto", "Consonantes tardías o poco marcadas", "Anticipar consonantes y cantar más despacio"],
    ["La voz suena «en la garganta»", "Lengua retraída y mandíbula tensa", "Lengua plana, mandíbula suelta y vocales más adelante"],
    ["Al subir se adelanta la barbilla", "Esfuerzo del cuello", "Nuca larga y pensar el agudo «arriba y atrás»"],
  ];
  E.diagnostico = {
    id: "canto-diagnostico",
    intro: "Un problema de voz casi nunca se arregla cantando más fuerte: hay que dar con la causa. Elige la causa más probable o el remedio.",
    filtros: [{ id: "que", nombre: "Qué preguntar", def: "ambas", opciones: [["ambas", "Causa y remedio"], ["causa", "Solo la causa"], ["remedio", "Solo el remedio"]] }],
    pool(f) {
      const que = f ? f.que : "ambas", r = [];
      DIAG.forEach(([s, c, m], i) => {
        if (que !== "remedio") r.push({ clave: "c" + i, cats: [["Pregunta", "Causa"]], hacer: () => ({ enun: `«${esc(s)}». ¿Cuál es la causa más probable?`, ops: cuatro(c, DIAG.map((x) => x[1])), explica: `<b>${esc(s)}</b>: ${esc(c)}. Remedio: ${esc(m.toLowerCase())}.` }) });
        if (que !== "causa") r.push({ clave: "r" + i, cats: [["Pregunta", "Remedio"]], hacer: () => ({ enun: `«${esc(s)}». ¿Qué conviene hacer?`, ops: cuatro(m, DIAG.map((x) => x[2])), explica: `<b>${esc(s)}</b>: causa probable, ${esc(c.toLowerCase())}. Remedio: ${esc(m.toLowerCase())}.` }) });
      });
      return r;
    },
  };

  /* ===== Oído ===== */
  const NOMS = ["Do", "Do♯", "Re", "Mi♭", "Mi", "Fa", "Fa♯", "Sol", "La♭", "La", "Si♭", "Si"];
  const nom = (m) => NOMS[m % 12] + (Math.floor(m / 12) - 1);
  const sonido = (ms, tempo) => () => MUS.tocarMidis(ms, { sep: 1.3, dur: 1.2, tempo: tempo || 70, timbre: "guia" });
  E.oidoAltura = {
    id: "canto-oido-altura",
    intro: "Escucha dos notas seguidas. ¿Cuál suena más aguda? Pulsa «Escuchar» las veces que quieras. Con el nivel fino, solo un semitono o un tono de diferencia.",
    filtros: [{ id: "dif", nombre: "Diferencia entre las notas", def: "grande", opciones: [["grande", "Grande (5.ª a 8.ª)"], ["medio", "Media (3 o 4 semitonos)"], ["fino", "Fina (semitono y tono)"]] }],
    pool(f) {
      const rango = { grande: [5, 12], medio: [3, 4], fino: [1, 2] }, r = [];
      const niveles = f ? [f.dif] : ["grande", "medio", "fino"];
      for (const n of niveles) for (let d = rango[n][0]; d <= rango[n][1]; d++) for (const dir of [1, -1]) {
        r.push({ clave: `${d}|${dir}`, cats: [["Diferencia", { grande: "Grande", medio: "Media", fino: "Fina" }[n]]], hacer: () => {
          const a = 43 + Math.floor(Math.random() * 14), b = a + d * dir;
          const ok = dir === 1 ? "La segunda" : "La primera";
          return { enun: "¿Cuál de las dos notas es más aguda?", auto: true, sonar: sonido([a, b]),
            ops: [op("La primera", ok === "La primera"), op("La segunda", ok === "La segunda"), op("Suenan igual", false)],
            explica: `${nom(a)} → ${nom(b)}: ${d === 1 ? "un semitono" : d + " semitonos"} ${dir === 1 ? "subiendo" : "bajando"}. La más aguda es la ${dir === 1 ? "segunda" : "primera"}.` };
        } });
      }
      return r;
    },
  };
  E.oidoAfinacion = {
    id: "canto-oido-afinacion",
    intro: "Escucha dos notas que deberían ser la misma. ¿La segunda está afinada, algo baja o algo alta? Un semitono son 100 cents; con 20 cents la diferencia es muy fina.",
    filtros: [{ id: "cents", nombre: "Desviación", def: "50", opciones: [["50", "Fácil: 50 cents"], ["30", "Media: 30 cents"], ["20", "Difícil: 20 cents"]] }],
    pool(f) {
      const niveles = f ? [f.cents] : ["50", "30", "20"], r = [];
      for (const c of niveles) for (const t of ["afinada", "baja", "alta"]) {
        r.push({ clave: `${c}|${t}`, cats: [["Desviación", c + " cents"]], hacer: () => {
          const a = 45 + Math.floor(Math.random() * 12), delta = t === "afinada" ? 0 : (t === "alta" ? 1 : -1) * c / 100;
          const ok = { afinada: "Afinada", baja: "Algo baja", alta: "Algo alta" }[t];
          return { enun: "¿Cómo está la segunda nota respecto a la primera?", auto: true, sonar: () => MUS.tocarMidis([a, a + delta], { sep: 1.6, dur: 1.5, tempo: 70, timbre: "guia" }),
            ops: ["Afinada", "Algo baja", "Algo alta"].map((x) => op(x, x === ok)),
            explica: t === "afinada" ? `Las dos notas eran la misma, ${nom(a)}.` : `La segunda estaba ${c} cents ${t === "alta" ? "por encima" : "por debajo"} de ${nom(a)}.` };
        } });
      }
      return r;
    },
  };
  return E;
})();
