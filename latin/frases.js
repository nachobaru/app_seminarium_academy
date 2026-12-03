"use strict";
/* Frases para la traducción guiada. Cada palabra lleva su función tras una barra:
     V verbo · S sujeto · CD complemento directo · CI complemento indirecto · CN complemento del nombre
     AT atributo · CC circunstancial (CC.lugar, CC.tiempo…) · AG agente · VOC vocativo
     AA ablativo absoluto · INF oración de infinitivo
   Las palabras seguidas con la misma marca forman un grupo (cum duce, a militibus).
   mo: análisis morfológico de cada palabra, «enunciado|categoría:rasgos» (ver RASGOS abajo); «+» = va con la anterior (scripta est).
   v: traducciones del verbo, la buena primero · va: su análisis · es: la traducción · malas: dos traducciones equivocadas.
   Nivel 1: oraciones simples · 2: preposiciones, pasiva y ablativos · 3: ablativo absoluto e infinitivo. */
const FRASES = [
  // ---------- Nivel 1 ----------
  { id: "puella-rosam", n: 1, la: "Puella/S rosam/CD nautae/CI dat/V.", v: ["da", "daba", "dio", "dan"], va: "3ª persona del singular, presente de indicativo activo de do, dare",
    mo: ["puella, -ae|N:nom.sg.f", "rosa, -ae|N:ac.sg.f", "nauta, -ae|N:dat.sg.m", "do, das, dare, dedi, datum|V:3.sg.pres.ind.act"],
    es: "La niña da una rosa al marinero.", malas: ["El marinero da una rosa a la niña.", "La niña da las rosas de los marineros."] },
  { id: "agricola-terram", n: 1, la: "Agricola/S terram/CD arat/V.", v: ["ara", "aró", "araba", "aran"], va: "3ª persona del singular, presente de indicativo activo de aro, arare",
    mo: ["agricola, -ae|N:nom.sg.m", "terra, -ae|N:ac.sg.f", "aro, -as, -are, -avi, -atum|V:3.sg.pres.ind.act"],
    es: "El agricultor ara la tierra.", malas: ["Los agricultores aran la tierra.", "El agricultor aró las tierras."] },
  { id: "magister-fabulas", n: 1, la: "Magister/S pueris/CI fabulas/CD narrat/V.", v: ["cuenta", "contaba", "cuentan", "contará"], va: "3ª persona del singular, presente de indicativo activo de narro, narrare",
    mo: ["magister, -tri|N:nom.sg.m", "puer, -eri|N:dat.pl.m", "fabula, -ae|N:ac.pl.f", "narro, -as, -are, -avi, -atum|V:3.sg.pres.ind.act"],
    es: "El maestro cuenta fábulas a los niños.", malas: ["Los niños cuentan fábulas al maestro.", "El maestro cuenta la fábula de los niños."] },
  { id: "dominus-servum", n: 1, la: "Dominus/S servum/CD laudat/V.", v: ["alaba", "alabó", "alaban", "alabará"], va: "3ª persona del singular, presente de indicativo activo de laudo, laudare",
    mo: ["dominus, -i|N:nom.sg.m", "servus, -i|N:ac.sg.m", "laudo, -as, -are, -avi, -atum|V:3.sg.pres.ind.act"],
    es: "El señor alaba al esclavo.", malas: ["El esclavo alaba al señor.", "Los señores alaban a los esclavos."] },
  { id: "templa-deorum", n: 1, la: "Templa/S deorum/CN pulchra/AT sunt/V.", v: ["son", "eran", "es", "serán"], va: "3ª persona del plural, presente de indicativo de sum, esse",
    mo: ["templum, -i|N:nom.pl.n", "deus, -i|N:gen.pl.m", "pulcher, -chra, -chrum|A:nom.pl.n", "sum, es, esse, fui|V:3.pl.pres.ind"],
    es: "Los templos de los dioses son hermosos.", malas: ["Los dioses de los templos son hermosos.", "El templo del dios es hermoso."] },
  { id: "servi-equos", n: 1, la: "Servi/S domini/CN equos/CD curant/V.", v: ["cuidan", "cuida", "cuidaban", "cuidarán"], va: "3ª persona del plural, presente de indicativo activo de curo, curare",
    mo: ["servus, -i|N:nom.pl.m", "dominus, -i|N:gen.sg.m", "equus, -i|N:ac.pl.m", "curo, -as, -are, -avi, -atum|V:3.pl.pres.ind.act"],
    es: "Los esclavos del señor cuidan los caballos.", malas: ["El señor cuida los caballos de los esclavos.", "Los caballos del señor cuidan a los esclavos."] },
  { id: "discipuli-audite", n: 1, la: "Discipuli/VOC, audite/V verba/CD magistri/CN!", v: ["escuchad", "escuchan", "escuchaban", "escucha"], va: "2ª persona del plural, imperativo presente de audio, audire",
    mo: ["discipulus, -i|N:voc.pl.m", "audio, -is, -ire, -ivi, -itum|V:2.pl.pres.imp.act", "verbum, -i|N:ac.pl.n", "magister, -tri|N:gen.sg.m"],
    es: "Alumnos, escuchad las palabras del maestro.", malas: ["Los alumnos escuchan las palabras del maestro.", "Maestro, escucha las palabras de los alumnos."] },
  { id: "amicis-litteras", n: 1, la: "Amicis/CI litteras/CD scribo/V.", v: ["escribo", "escribe", "escribí", "escribiré"], va: "1ª persona del singular, presente de indicativo activo de scribo, scribere",
    mo: ["amicus, -i|N:dat.pl.m", "litterae, -arum|N:ac.pl.f", "scribo, -is, -ere, scripsi, scriptum|V:1.sg.pres.ind.act"],
    es: "Escribo una carta a mis amigos.", malas: ["Mis amigos me escriben una carta.", "Escribo las cartas de mis amigos."], nota: "Litterae, en plural, significa «carta»." },
  { id: "romani-bella", n: 1, la: "Romani/S multa/CD bella/CD gerebant/V.", v: ["hacían", "hacen", "hicieron", "harán"], va: "3ª persona del plural, imperfecto de indicativo activo de gero, gerere",
    mo: ["Romanus, -i|N:nom.pl.m", "multus, -a, -um|A:ac.pl.n", "bellum, -i|N:ac.pl.n", "gero, -is, -ere, gessi, gestum|V:3.pl.impf.ind.act"],
    es: "Los romanos hacían muchas guerras.", malas: ["Muchas guerras hacían a los romanos.", "El romano hizo muchas guerras."], nota: "Bellum gerere: «hacer la guerra»." },
  { id: "da-mihi", n: 1, la: "Da/V mihi/CI librum/CD.", v: ["da (tú)", "da (él)", "das", "daba"], va: "2ª persona del singular, imperativo presente de do, dare",
    mo: ["do, das, dare, dedi, datum|V:2.sg.pres.imp.act", "ego, mei|Pr:dat.sg", "liber, -bri|N:ac.sg.m"],
    es: "Dame el libro.", malas: ["Me da el libro.", "Le doy el libro."] },
  { id: "deus-mundum", n: 1, la: "Deus/S mundum/CD creavit/V.", v: ["creó", "crea", "creaba", "creará"], va: "3ª persona del singular, perfecto de indicativo activo de creo, creare",
    mo: ["deus, -i|N:nom.sg.m", "mundus, -i|N:ac.sg.m", "creo, -as, -are, -avi, -atum|V:3.sg.perf.ind.act"],
    es: "Dios creó el mundo.", malas: ["El mundo creó a Dios.", "Dios crea los mundos."] },
  { id: "vita-brevis", n: 1, la: "Vita/S brevis/AT est/V.", v: ["es", "era", "fue", "son"], va: "3ª persona del singular, presente de indicativo de sum, esse",
    mo: ["vita, -ae|N:nom.sg.f", "brevis, -e|A:nom.sg.f", "sum, es, esse, fui|V:3.sg.pres.ind"],
    es: "La vida es breve.", malas: ["Las vidas son breves.", "La vida fue breve."] },

  // ---------- Nivel 2 ----------
  { id: "milites-castra", n: 2, la: "Milites/S cum/CC.compañía duce/CC.compañía in/CC.dirección castra/CC.dirección redeunt/V.", v: ["vuelven", "vuelve", "volvían", "volverán"], va: "3ª persona del plural, presente de indicativo de redeo, redire (compuesto de eo)",
    mo: ["miles, -itis|N:nom.pl.m", "cum|Prep", "dux, ducis|N:abl.sg.m", "in|Prep", "castra, -orum|N:ac.pl.n", "redeo, -is, -ire, -ii, -itum|V:3.pl.pres.ind"],
    es: "Los soldados vuelven al campamento con su general.", malas: ["El general vuelve con los soldados al campamento.", "Los soldados vuelven del campamento sin el general."] },
  { id: "urbs-capitur", n: 2, la: "Urbs/S a/AG militibus/AG capitur/V.", v: ["es tomada", "toma", "fue tomada", "toman"], va: "3ª persona del singular, presente de indicativo pasivo de capio, capere",
    mo: ["urbs, urbis|N:nom.sg.f", "a, ab|Prep", "miles, -itis|N:abl.pl.m", "capio, -is, -ere, cepi, captum|V:3.sg.pres.ind.pas"],
    es: "La ciudad es tomada por los soldados.", malas: ["La ciudad toma a los soldados.", "Los soldados son tomados por la ciudad."] },
  { id: "puer-amatur", n: 2, la: "Puer/S a/AG matre/AG amatur/V.", v: ["es amado", "ama", "era amado", "amará"], va: "3ª persona del singular, presente de indicativo pasivo de amo, amare",
    mo: ["puer, -eri|N:nom.sg.m", "a, ab|Prep", "mater, -tris|N:abl.sg.f", "amo, -as, -are, -avi, -atum|V:3.sg.pres.ind.pas"],
    es: "El niño es amado por su madre.", malas: ["El niño ama a su madre.", "La madre es amada por el niño."] },
  { id: "prima-luce", n: 2, la: "Prima/CC.tiempo luce/CC.tiempo hostes/S oppidum/CD oppugnaverunt/V.", v: ["atacaron", "atacan", "atacaban", "atacarán"], va: "3ª persona del plural, perfecto de indicativo activo de oppugno, oppugnare",
    mo: ["primus, -a, -um|A:abl.sg.f", "lux, lucis|N:abl.sg.f", "hostis, -is|N:nom.pl.m", "oppidum, -i|N:ac.sg.n", "oppugno, -as, -are, -avi, -atum|V:3.pl.perf.ind.act"],
    es: "Al amanecer, los enemigos atacaron la ciudad.", malas: ["Al amanecer, la ciudad atacó a los enemigos.", "Los enemigos atacarán la ciudad al amanecer."] },
  { id: "caesar-flumen", n: 2, la: "Caesar/S legiones/CD trans/CC.lugar flumen/CC.lugar duxit/V.", v: ["llevó", "lleva", "llevaba", "llevará"], va: "3ª persona del singular, perfecto de indicativo activo de duco, ducere",
    mo: ["Caesar, -aris|N:nom.sg.m", "legio, -onis|N:ac.pl.f", "trans|Prep", "flumen, -inis|N:ac.sg.n", "duco, -is, -ere, duxi, ductum|V:3.sg.perf.ind.act"],
    es: "César llevó las legiones al otro lado del río.", malas: ["Las legiones llevaron a César al otro lado del río.", "César llevó las legiones del río."] },
  { id: "gladio-hostem", n: 2, la: "Gladio/CC.instrumento hostem/CD vulneravit/V.", v: ["hirió", "hiere", "hería", "herirá"], va: "3ª persona del singular, perfecto de indicativo activo de vulnero, vulnerare",
    mo: ["gladius, -ii|N:abl.sg.m", "hostis, -is|N:ac.sg.m", "vulnero, -as, -are, -avi, -atum|V:3.sg.perf.ind.act"],
    es: "Hirió al enemigo con la espada.", malas: ["El enemigo lo hirió con la espada.", "La espada hirió al enemigo."] },
  { id: "libera-nos", n: 2, la: "Libera/V nos/CD a/CC.separación malo/CC.separación.", v: ["libra (tú)", "libras", "libró", "librará"], va: "2ª persona del singular, imperativo presente de libero, liberare",
    mo: ["libero, -as, -are, -avi, -atum|V:2.sg.pres.imp.act", "nos, nostri|Pr:ac.pl", "a, ab|Prep", "malum, -i|N:abl.sg.n"],
    es: "Líbranos del mal.", malas: ["Nos libra del mal.", "Líbranos para el mal."] },
  { id: "tres-annos", n: 2, la: "Tres/CC.tiempo annos/CC.tiempo Romae/CC.lugar mansit/V.", v: ["se quedó", "se queda", "se quedaba", "se quedará"], va: "3ª persona del singular, perfecto de indicativo activo de maneo, manere",
    mo: ["tres, tria|A:ac.pl.m", "annus, -i|N:ac.pl.m", "Roma, -ae|N:loc.sg.f", "maneo, -es, -ere, mansi, mansum|V:3.sg.perf.ind.act"],
    es: "Se quedó tres años en Roma.", malas: ["Se quedó en Roma el tercer año.", "Fue a Roma durante tres años."], nota: "Romae es locativo: «en Roma». El acusativo tres annos dice cuánto duró." },
  { id: "epistula-scripta", n: 2, la: "Epistula/S a/AG Marco/AG scripta/V est/V.", v: ["fue escrita", "escribió", "es escrita", "será escrita"], va: "3ª persona del singular, perfecto de indicativo pasivo de scribo, scribere",
    mo: ["epistula, -ae|N:nom.sg.f", "a, ab|Prep", "Marcus, -i|N:abl.sg.m", "scribo, -is, -ere, scripsi, scriptum|V:3.sg.perf.ind.pas", "+"],
    es: "La carta fue escrita por Marco.", malas: ["La carta escribió a Marco.", "La carta fue escrita para Marco."] },
  { id: "magna-cura", n: 2, la: "Magna/CC.modo cum/CC.modo cura/CC.modo pueri/S litteras/CD discunt/V.", v: ["aprenden", "aprende", "aprendían", "aprenderán"], va: "3ª persona del plural, presente de indicativo activo de disco, discere",
    mo: ["magnus, -a, -um|A:abl.sg.f", "cum|Prep", "cura, -ae|N:abl.sg.f", "puer, -eri|N:nom.pl.m", "littera, -ae|N:ac.pl.f", "disco, -is, -ere, didici|V:3.pl.pres.ind.act"],
    es: "Los niños aprenden las letras con gran cuidado.", malas: ["El gran niño aprende las letras con cuidado.", "Los niños aprenden las letras del gran cuidado."] },
  { id: "christiani-ecclesia", n: 2, la: "Christiani/S in/CC.lugar ecclesia/CC.lugar Deum/CD laudant/V.", v: ["alaban", "alaba", "alababan", "alabarán"], va: "3ª persona del plural, presente de indicativo activo de laudo, laudare",
    mo: ["Christianus, -i|N:nom.pl.m", "in|Prep", "ecclesia, -ae|N:abl.sg.f", "Deus, -i|N:ac.sg.m", "laudo, -as, -are, -avi, -atum|V:3.pl.pres.ind.act"],
    es: "Los cristianos alaban a Dios en la iglesia.", malas: ["Dios alaba a los cristianos en la iglesia.", "Los cristianos alaban a Dios hacia la iglesia."] },
  { id: "cicero-ingenii", n: 2, la: "Cicero/S vir/AT magni/CN ingenii/CN erat/V.", v: ["era", "es", "fue", "será"], va: "3ª persona del singular, imperfecto de indicativo de sum, esse",
    mo: ["Cicero, -onis|N:nom.sg.m", "vir, viri|N:nom.sg.m", "magnus, -a, -um|A:gen.sg.n", "ingenium, -ii|N:gen.sg.n", "sum, es, esse, fui|V:3.sg.impf.ind"],
    es: "Cicerón era un hombre de gran talento.", malas: ["Cicerón tenía un gran hombre.", "Cicerón es el gran hombre del talento."], nota: "Magni ingenii es un genitivo de cualidad: completa a vir." },

  // ---------- Nivel 3 ----------
  { id: "urbe-capta", n: 3, la: "Urbe/AA capta/AA milites/S domum/CC.dirección redierunt/V.", v: ["volvieron", "vuelven", "volvían", "volverán"], va: "3ª persona del plural, perfecto de indicativo de redeo, redire",
    mo: ["urbs, urbis|N:abl.sg.f", "capio, -is, -ere, cepi, captum|Pt:abl.sg.f.perf", "miles, -itis|N:nom.pl.m", "domus, -us|N:ac.sg.f", "redeo, -is, -ire, -ii, -itum|V:3.pl.perf.ind"],
    es: "Tomada la ciudad, los soldados volvieron a casa.", malas: ["Los soldados volvieron a casa para tomar la ciudad.", "La ciudad fue tomada por los soldados en casa."] },
  { id: "dico-petrum", n: 3, la: "Dico/V Petrum/INF venire/INF.", v: ["digo", "dice", "dije", "diré"], va: "1ª persona del singular, presente de indicativo activo de dico, dicere",
    mo: ["dico, -is, -ere, dixi, dictum|V:1.sg.pres.ind.act", "Petrus, -i|N:ac.sg.m", "venio, -is, -ire, veni, ventum|Inf:pres.act"],
    es: "Digo que Pedro viene.", malas: ["Pedro me dice que viene.", "Digo a Pedro que venga."] },
  { id: "caesar-hostes-fugere", n: 3, la: "Caesar/S hostes/INF fugere/INF vidit/V.", v: ["vio", "ve", "veía", "verá"], va: "3ª persona del singular, perfecto de indicativo activo de video, videre",
    mo: ["Caesar, -aris|N:nom.sg.m", "hostis, -is|N:ac.pl.m", "fugio, -is, -ere, fugi|Inf:pres.act", "video, -es, -ere, vidi, visum|V:3.sg.perf.ind.act"],
    es: "César vio que los enemigos huían.", malas: ["Los enemigos vieron huir a César.", "César huyó al ver a los enemigos."], nota: "Infinitivo de presente con un verbo en pasado: la acción ocurre a la vez (huían)." },
  { id: "caesare-regnante", n: 3, la: "Caesare/AA regnante/AA Roma/S florebat/V.", v: ["florecía", "florece", "floreció", "florecerá"], va: "3ª persona del singular, imperfecto de indicativo activo de floreo, florere",
    mo: ["Caesar, -aris|N:abl.sg.m", "regno, -as, -are, -avi, -atum|Pt:abl.sg.m.pres", "Roma, -ae|N:nom.sg.f", "floreo, -es, -ere, florui|V:3.sg.impf.ind.act"],
    es: "Reinando César, Roma florecía.", malas: ["Roma reinaba sobre el floreciente César.", "César reinaba en Roma cuando florecía."] },
  { id: "scimus-terram", n: 3, la: "Scimus/V terram/INF rotundam/INF esse/INF.", v: ["sabemos", "sabe", "sabíamos", "sabremos"], va: "1ª persona del plural, presente de indicativo activo de scio, scire",
    mo: ["scio, -is, -ire, scivi, scitum|V:1.pl.pres.ind.act", "terra, -ae|N:ac.sg.f", "rotundus, -a, -um|A:ac.sg.f", "sum, es, esse, fui|Inf:pres"],
    es: "Sabemos que la tierra es redonda.", malas: ["La tierra sabe que somos redondos.", "Sabemos que la tierra era redonda."] },
  { id: "cicerone-consule", n: 3, la: "Cicerone/AA consule/AA coniuratio/S detecta/V est/V.", v: ["fue descubierta", "descubrió", "es descubierta", "será descubierta"], va: "3ª persona del singular, perfecto de indicativo pasivo de detego, detegere",
    mo: ["Cicero, -onis|N:abl.sg.m", "consul, -is|N:abl.sg.m", "coniuratio, -onis|N:nom.sg.f", "detego, -is, -ere, detexi, detectum|V:3.sg.perf.ind.pas", "+"],
    es: "Siendo cónsul Cicerón, la conjuración fue descubierta.", malas: ["Cicerón fue nombrado cónsul tras la conjuración.", "La conjuración descubrió al cónsul Cicerón."], nota: "Ablativo absoluto sin participio: dos sustantivos en ablativo, con «siendo»." },
  { id: "discipuli-venturum", n: 3, la: "Discipuli/S magistrum/INF venturum/INF esse/INF putant/V.", v: ["creen", "cree", "creían", "creerán"], va: "3ª persona del plural, presente de indicativo activo de puto, putare",
    mo: ["discipulus, -i|N:nom.pl.m", "magister, -tri|N:ac.sg.m", "venio, -is, -ire, veni, ventum|Inf:fut.act", "+", "puto, -as, -are, -avi, -atum|V:3.pl.pres.ind.act"],
    es: "Los alumnos creen que el maestro vendrá.", malas: ["Los alumnos creen que el maestro viene.", "El maestro cree que vendrán los alumnos."], nota: "Venturum esse es infinitivo de futuro: la acción es posterior (vendrá)." },
  { id: "hostibus-victis", n: 3, la: "Hostibus/AA victis/AA dux/S militibus/CI praemia/CD dedit/V.", v: ["dio", "da", "daba", "dará"], va: "3ª persona del singular, perfecto de indicativo activo de do, dare",
    mo: ["hostis, -is|N:abl.pl.m", "vinco, -is, -ere, vici, victum|Pt:abl.pl.m.perf", "dux, ducis|N:nom.sg.m", "miles, -itis|N:dat.pl.m", "praemium, -ii|N:ac.pl.n", "do, das, dare, dedi, datum|V:3.sg.perf.ind.act"],
    es: "Vencidos los enemigos, el general dio premios a los soldados.", malas: ["El general dio premios a los soldados vencidos por los enemigos.", "Los enemigos vencidos dieron premios al general."] },
  { id: "dixit-se-iturum", n: 3, la: "Dixit/V se/INF Romam/INF iturum/INF esse/INF.", v: ["dijo", "dice", "decía", "dirá"], va: "3ª persona del singular, perfecto de indicativo activo de dico, dicere",
    mo: ["dico, -is, -ere, dixi, dictum|V:3.sg.perf.ind.act", "sui, sibi, se|Pr:ac.sg.m", "Roma, -ae|N:ac.sg.f", "eo, is, ire, ii, itum|Inf:fut", "+"],
    es: "Dijo que él iría a Roma.", malas: ["Dijo que había ido a Roma.", "Dice que irá a Roma."], nota: "Se es el sujeto del infinitivo y se refiere al sujeto de dixit." },
  { id: "sole-occidente", n: 3, la: "Iesus/S, sole/AA occidente/AA, aegrotos/CD curabat/V.", v: ["curaba", "cura", "curó", "curará"], va: "3ª persona del singular, imperfecto de indicativo activo de curo, curare",
    mo: ["Iesus, -u|N:nom.sg.m", "sol, solis|N:abl.sg.m", "occido, -is, -ere, occidi, occasum|Pt:abl.sg.m.pres", "aegrotus, -i|N:ac.pl.m", "curo, -as, -are, -avi, -atum|V:3.sg.impf.ind.act"],
    es: "Al ponerse el sol, Jesús curaba a los enfermos.", malas: ["Jesús curaba a los enfermos del sol poniente.", "Los enfermos curaban a Jesús al ponerse el sol."] },
];

/* Funciones sintácticas: [clave, nombre, desde qué nivel se ofrece, cómo reconocerla] */
const FUNCIONES = [
  ["CD", "Complemento directo", 1, "va en acusativo y recibe la acción del verbo."],
  ["CI", "Complemento indirecto", 1, "va en dativo: «a quién» o «para quién»."],
  ["CN", "Complemento del nombre", 1, "va en genitivo y completa a un sustantivo («de…»)."],
  ["AT", "Atributo", 1, "va en nominativo con el verbo sum y dice cómo es el sujeto."],
  ["CC", "Circunstancial", 1, "dice dónde, cuándo, cómo o con qué: preposición o ablativo (y algunos acusativos y locativos)."],
  ["VOC", "Vocativo", 1, "es la persona a la que se habla; va entre comas."],
  ["AG", "Agente", 2, "en una oración pasiva, quién hace la acción: a, ab + ablativo («por…»)."],
  ["AA", "Ablativo absoluto", 3, "un sustantivo y un participio (o dos sustantivos) en ablativo que no conciertan con nada de la oración."],
  ["INF", "Oración de infinitivo", 3, "sujeto en acusativo y verbo en infinitivo, tras un verbo de decir, saber, ver o creer («que…»)."],
  ["APOS", "Aposición", 4, "sustantivo que explica a otro y va en el mismo caso, normalmente entre comas."],
  ["NX", "Nexo o partícula", 4, "conjunción, negación o adverbio suelto (et, ut, si, non, enim…): no tiene otra función."],
];

/* Morfología: categorías y rasgos que se piden de cada una, en el orden en que se escriben en «mo» */
const CATEGORIAS = [["N", "Sustantivo"], ["A", "Adjetivo"], ["Pr", "Pronombre"], ["V", "Verbo"], ["Inf", "Infinitivo"], ["Pt", "Participio"], ["Prep", "Preposición"], ["Adv", "Adverbio"], ["Conj", "Conjunción"], ["Ger", "Gerundio"]];
const RASGOS = { N: ["caso", "numero", "genero"], A: ["caso", "numero", "genero"], Pr: ["caso", "numero", "genero"], Pt: ["caso", "numero", "genero", "tiempoP"],
  V: ["persona", "numero", "tiempo", "modo", "voz"], Inf: ["tiempoP", "voz"], Ger: ["caso"], Prep: [], Adv: [], Conj: [] };
const RASGO_TITULO = { caso: "Caso", numero: "Número", genero: "Género", persona: "Persona", tiempo: "Tiempo", tiempoP: "Tiempo", modo: "Modo", voz: "Voz" };
const RASGO_OPCIONES = {
  caso: [["nom", "Nominativo"], ["voc", "Vocativo"], ["ac", "Acusativo"], ["gen", "Genitivo"], ["dat", "Dativo"], ["abl", "Ablativo"], ["loc", "Locativo"]],
  numero: [["sg", "Singular"], ["pl", "Plural"]], genero: [["m", "Masculino"], ["f", "Femenino"], ["n", "Neutro"]],
  persona: [["1", "1ª"], ["2", "2ª"], ["3", "3ª"]],
  tiempo: [["pres", "Presente"], ["impf", "Imperfecto"], ["fut", "Futuro"], ["perf", "Perfecto"], ["plusc", "Pluscuamperfecto"], ["futp", "Futuro perfecto"]],
  tiempoP: [["pres", "Presente"], ["perf", "Perfecto"], ["fut", "Futuro"]],
  modo: [["ind", "Indicativo"], ["subj", "Subjuntivo"], ["imp", "Imperativo"]], voz: [["act", "Activa"], ["pas", "Pasiva"]],
};
/* «puella, -ae|N:nom.sg.f» → { lema, cat, r: { caso: "nom", numero: "sg", genero: "f" } }; «+» → null.
   Los rasgos que faltan al final no se piden (sum no tiene voz; mihi no tiene género). */
function leerMorfo(s) {
  if (s === "+") return null;
  const [lema, an] = s.split("|"), [cat, r = ""] = an.split(":"), vals = r ? r.split(".") : [], o = {};
  if (!RASGOS[cat]) throw new Error("categoría desconocida " + s);
  RASGOS[cat].forEach((k, i) => { if (vals[i] !== undefined) o[k] = vals[i]; });
  for (const [k, v] of Object.entries(o)) if (!RASGO_OPCIONES[k].some((x) => x[0] === v)) throw new Error(`valor desconocido ${v} en ${s}`);
  return { lema, cat, r: o };
}

/* Parte la frase en palabras y grupos */
function analizarFrase(F) {
  const palabras = F.la.split(" ").map((t) => {
    const m = t.match(/^(.+?)\/([A-Z]+)(?:\.([a-zñáéíóú]+))?([,.!?;]*)$/);
    if (!m) throw new Error(`${F.id}: palabra sin función «${t}»`);
    return { w: m[1], f: m[2], sub: m[3] || "", punt: m[4] };
  });
  const grupos = [];
  palabras.forEach((p, i) => {
    const prev = grupos[grupos.length - 1];
    if (prev && prev.f === p.f && prev.sub === p.sub && !palabras[i - 1].punt) prev.idx.push(i);
    else grupos.push({ f: p.f, sub: p.sub, idx: [i] });
    p.g = grupos.length - 1;
  });
  grupos.forEach((g) => (g.texto = g.idx.map((i) => palabras[i].w).join(" ")));
  return { palabras, grupos };
}

if (typeof module !== "undefined") module.exports = { FRASES, analizarFrase, FUNCIONES, CATEGORIAS, RASGOS, RASGO_OPCIONES, leerMorfo };
