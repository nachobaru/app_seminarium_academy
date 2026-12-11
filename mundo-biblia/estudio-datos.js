"use strict";
/* Las 30 preguntas de El Mundo de la Biblia, una por una, para estudiarlas de memoria (estudio.js). Salen de los esquemas
   de este mismo directorio (teoria-t*.html), que a su vez salen de «El Mundo de la Biblia — Esquemas de las 30 preguntas»:
   no hay contenido fuera de ese documento. Campos: n, tema/tn (tema), titulo (la pregunta tal cual el PDF ISET), tipo (B breve · D desarrollo), ideas (etq = título
   de la idea, t = texto, sub = puntos), clave (frase clave) y tabla (solo P28). Si cambian los esquemas, regenerar. */
const BIB_PREGUNTAS = [
 {
  "n": 1,
  "tema": "t1",
  "tn": "Tema 1 · Fuentes y métodos",
  "titulo": "¿Qué fuentes permiten estudiar el mundo bíblico y cómo deben contrastarse para reconstruir su historia?",
  "tipo": "D",
  "ideas": [
   {
    "etq": "Tipos de fuentes",
    "t": "literarias (Biblia y documentos de pueblos vecinos: anales, crónicas, cartas, leyes, relatos), arqueológicas (edificios, cerámica, enterramientos), epigrafía (inscripciones) y numismática (monedas). Se complementan: una inscripción es a la vez texto y objeto en un contexto material."
   },
   {
    "etq": "Análisis de cada fuente",
    "t": "procedencia, datación, autor o institución, destinatarios, género y finalidad. Después, qué afirma realmente y qué inferencias permite.",
    "sub": [
     "Una inscripción real da nombres y lugares fiables, pero puede exagerar una victoria.",
     "Un relato bíblico puede conservar recuerdos antiguos en una composición posterior con intención teológica."
    ]
   },
   {
    "etq": "Contraste",
    "t": "no consiste en obligar a que todo coincida. Hay que explicar concordancias, diferencias y silencios, valorando la independencia y la cercanía de cada fuente a los hechos. La reconstrucción es más sólida cuando convergen testimonios de distinta naturaleza."
   },
   {
    "etq": "Resultado",
    "t": "distinguir datos comprobables, interpretaciones probables y cuestiones abiertas."
   }
  ],
  "clave": "la arqueología informa sobre sociedades y acontecimientos, pero por sí sola no demuestra ni refuta el significado teológico."
 },
 {
  "n": 2,
  "tema": "t1",
  "tn": "Tema 1 · Fuentes y métodos",
  "titulo": "Distinga evidencia arqueológica, hipótesis histórica e interpretación teológica, y explique la utilidad de la estratigrafía.",
  "tipo": "B",
  "ideas": [
   {
    "t": "Tres niveles:",
    "sub": [
     "Evidencia arqueológica: el resto documentado con su contexto (muro + cerámica + capa de incendio).",
     "Hipótesis histórica: explica los datos; atribuir la destrucción a una campaña concreta exige argumentos adicionales.",
     "Interpretación teológica: reconoce un significado relacionado con Dios, la alianza o la esperanza de una comunidad."
    ]
   },
   {
    "etq": "Estratigrafía",
    "t": "estudia la sucesión de capas y da una cronología relativa, que se contrasta con cerámica, inscripciones y otras dataciones. La capa inferior suele ser anterior, pero fosas, rellenos y reutilizaciones pueden alterarlo."
   }
  ],
  "clave": "un incendio no identifica automáticamente a su responsable ni autoriza a equipararlo con un episodio bíblico."
 },
 {
  "n": 3,
  "tema": "t2",
  "tn": "Tema 2 · Contexto histórico y cultural",
  "titulo": "¿Por qué es necesario distinguir acontecimiento, memoria y relato al estudiar la historia bíblica? Ilústrelo con un ejemplo.",
  "tipo": "D",
  "ideas": [
   {
    "etq": "Definiciones",
    "t": "el acontecimiento es el pasado vivido; la memoria, su conservación y reelaboración por la comunidad; el relato, la configuración literaria que selecciona, ordena y da sentido. Están relacionados, pero no son idénticos: la fecha de la escena no es la fecha en que se compuso el texto."
   },
   {
    "etq": "Ejemplo",
    "t": "el éxodo. Es una experiencia fundante de liberación y alianza, transmitida y reelaborada según las circunstancias de Israel. Para investigarla se estudian los relatos y también las relaciones de Egipto con el Levante y las poblaciones móviles.",
    "sub": [
     "No se puede leer como crónica contemporánea.",
     "Tampoco se puede concluir que carece de memoria histórica solo porque su redacción sea posterior."
    ]
   },
   {
    "etq": "Utilidad",
    "t": "evitar anacronismos y formular preguntas proporcionadas. El historiador mide qué se reconstruye y con qué certeza; el lector ve cómo el relato interpreta la experiencia."
   }
  ],
  "clave": "la intención teológica no elimina el interés histórico, pero obliga a atender al género y a la transmisión de la memoria."
 },
 {
  "n": 4,
  "tema": "t2",
  "tn": "Tema 2 · Contexto histórico y cultural",
  "titulo": "Ordene las grandes etapas del mundo bíblico e indique dos anacronismos que deben evitarse.",
  "tipo": "B",
  "ideas": [
   {
    "t": "Etapas, por orden:",
    "sub": [
     "Bronce tardío.",
     "Transición al Hierro y formación de Israel.",
     "Monarquías de Israel y Judá.",
     "Crisis asiria y babilónica.",
     "Exilio y periodo persa.",
     "Dominio helenístico y etapa asmonea.",
     "Dominio romano y orígenes cristianos."
    ]
   },
   {
    "etq": "Matiz",
    "t": "los límites arqueológicos varían por regiones, y las tradiciones patriarcales no son un periodo arqueológico fechado."
   },
   {
    "t": "Anacronismos que hay que evitar:",
    "sub": [
     "Imaginar los reinos antiguos como Estados nacionales modernos.",
     "Suponer que las instituciones judías del siglo I existían sin cambios en los orígenes de Israel.",
     "(Extra) Proyectar el judaísmo rabínico desarrollado sobre todos los grupos anteriores al año 70."
    ]
   }
  ],
  "clave": "la periodización sirve para reconocer cambios, no para disimularlos."
 },
 {
  "n": 5,
  "tema": "t3",
  "tn": "Tema 3 · Geografía del mundo bíblico",
  "titulo": "Explique cómo el relieve, el agua y las rutas condicionaron el poblamiento y la historia de la tierra de Israel.",
  "tipo": "D",
  "ideas": [
   {
    "etq": "Posición y rutas",
    "t": "la tierra de Israel forma parte del corredor levantino entre Egipto, Siria y Mesopotamia, lo que favoreció intercambios, migraciones y campañas. Las rutas de la costa y de Transjordania y los pasos transversales (costa – tierras altas – Jordán) tenían valor económico y político."
   },
   {
    "t": "Relieve y agua:",
    "sub": [
     "Franjas: llanura costera, Sefelá, montañas centrales, depresión del Jordán y mesetas orientales. A ellas se suman Galilea, el Négueb y el desierto.",
     "Lluvia desigual y estacional: condiciona cultivos, reservas y densidad de población.",
     "Pozos, manantiales, cisternas y terrazas amplían el asentamiento, pero no eliminan la vulnerabilidad ante la sequía."
    ]
   },
   {
    "etq": "Geografía e imágenes bíblicas",
    "t": "el agua como vida, el desierto como prueba, la montaña como protección, la cosecha como seguridad. Jerusalén debe situarse en su relieve y sus recursos hídricos, no solo como símbolo."
   }
  ],
  "clave": "el medio ofrece posibilidades y límites, pero no determina mecánicamente ni las decisiones políticas ni la fe."
 },
 {
  "n": 6,
  "tema": "t3",
  "tn": "Tema 3 · Geografía del mundo bíblico",
  "titulo": "¿Qué designa el Creciente Fértil y por qué fue importante el corredor siro-palestino?",
  "tipo": "B",
  "ideas": [
   {
    "etq": "Creciente Fértil",
    "t": "denominación geográfica moderna para el arco de tierras relativamente agrícolas que une Mesopotamia con el Levante, bordeando zonas áridas. En sentido amplio se relaciona también con Egipto. No fue un Estado ni un territorio uniformemente fértil."
   },
   {
    "etq": "Corredor siro-palestino",
    "t": "conectaba el Nilo, Siria y los accesos a Mesopotamia. Facilitó comercio, circulación cultural y paso de ejércitos."
   },
   {
    "etq": "Consecuencia",
    "t": "Israel y Judá vivieron entre potencias que querían controlar rutas y tributos."
   }
  ],
  "clave": "su importancia geográfica explica a la vez oportunidades de intercambio y exposición a la dominación imperial."
 },
 {
  "n": 7,
  "tema": "t4",
  "tn": "Tema 4 · Egipto y la Biblia",
  "titulo": "Describa las relaciones entre Egipto y el Levante y valore críticamente el alcance histórico de las tradiciones del éxodo.",
  "tipo": "D",
  "ideas": [
   {
    "etq": "Egipto",
    "t": "el Nilo sostuvo una agricultura, una administración y una monarquía de gran continuidad, aunque con crisis. El faraón tenía poder político y religioso. En el Bronce tardío Egipto dominó las ciudades del Levante mediante campañas, guarniciones, tributos y gobernantes locales; las cartas de Amarna documentan ese sistema."
   },
   {
    "etq": "Contactos y éxodo",
    "t": "hubo comercio, trabajadores, desplazamientos por necesidad y conflictos. Por eso resulta comprensible que Israel recuerde Egipto como acogida, trabajo forzado, amenaza o refugio.",
    "sub": [
     "Pero no hay consenso para reconstruir un éxodo con todos los detalles y cifras del relato.",
     "Tampoco se puede identificar con seguridad al faraón."
    ]
   },
   {
    "etq": "Valoración",
    "t": "hay que distinguir plausibilidad contextual de demostración de un episodio concreto.",
    "sub": [
     "Que no exista una inscripción egipcia del éxodo no lo refuta por sí solo.",
     "Tampoco cualquier dato sobre grupos semitas lo confirma."
    ]
   }
  ],
  "clave": "la memoria de la liberación es constitutiva de la identidad de Israel y se estudia junto con sus posibles trasfondos históricos."
 },
 {
  "n": 8,
  "tema": "t4",
  "tn": "Tema 4 · Egipto y la Biblia",
  "titulo": "¿Qué aporta la estela de Merneptah al conocimiento de los orígenes de Israel y qué no permite afirmar?",
  "tipo": "B",
  "ideas": [
   {
    "etq": "Qué es",
    "t": "una estela de hacia 1208 a. C. con la mención extrabíblica de Israel más antigua generalmente reconocida. Es un texto de victoria faraónica que nombra a Israel en el escenario cananeo, escrito con el determinativo de grupo humano, no de ciudad."
   },
   {
    "etq": "Qué permite afirmar",
    "t": "que un grupo llamado Israel era conocido por la administración egipcia a finales del siglo XIII a. C."
   },
   {
    "etq": "Qué no permite afirmar",
    "t": "su organización interna, la existencia de un reino, el éxodo o su itinerario."
   }
  ],
  "clave": "la «aniquilación» es retórica de victoria, no prueba de que el grupo desapareciera (referencia D1)."
 },
 {
  "n": 9,
  "tema": "t5",
  "tn": "Tema 5 · Mesopotamia y los grandes imperios",
  "titulo": "Compare las políticas de Asiria, Babilonia y Persia y explique sus consecuencias para Israel y Judá.",
  "tipo": "D",
  "ideas": [
   {
    "etq": "Asiria",
    "t": "dominio territorial expansivo mediante campañas, vasallaje, tributos, provincias y deportaciones. Para Israel y Judá supuso presión fiscal, cambios territoriales y pérdida de autonomía. La caída de Samaría (722/720 a. C.) acabó con el reino del norte, aunque no desapareció toda la población."
   },
   {
    "etq": "Babilonia",
    "t": "heredó parte del poder asirio. En Judá hubo una deportación en 597 a. C. y la destrucción de Jerusalén y del templo en 587/586 a. C., que transformaron la monarquía, el culto y la sociedad. Hubo deportados, población que se quedó y desplazados a otros lugares."
   },
   {
    "etq": "Persia",
    "t": "conquistó Babilonia en 539 a. C. y permitió restauraciones locales, integrando territorios y élites en su administración.",
    "sub": [
     "Yehud fue una provincia sometida: reconstruir el templo no supuso recuperar la monarquía independiente.",
     "Cilindro de Ciro: documenta una política y una legitimación regia en contexto babilónico, pero no menciona Jerusalén ni es el decreto bíblico de retorno."
    ]
   }
  ],
  "clave": "los tres imperios combinaron coerción, administración y negociación en proporciones distintas."
 },
 {
  "n": 10,
  "tema": "t5",
  "tn": "Tema 5 · Mesopotamia y los grandes imperios",
  "titulo": "¿Cómo deben compararse los relatos bíblicos de creación y diluvio con las tradiciones mesopotámicas?",
  "tipo": "B",
  "ideas": [
   {
    "etq": "Método",
    "t": "precisar textos, versiones, fechas, motivos y funciones. Hay preguntas compartidas (origen del mundo, condición humana, diluvio). Se reconocen las semejanzas sin borrar las diferencias ni tratar toda la literatura mesopotámica como una sola obra."
   },
   {
    "etq": "Valor de los paralelos",
    "t": "sitúan a Israel en un horizonte cultural común y permiten estudiar procesos de recepción y reelaboración. Pero una semejanza no demuestra dependencia literaria directa: hay que examinar las vías de contacto y cómo se transforman los motivos."
   }
  ],
  "clave": "la identidad de Dios, la relación con la humanidad y el sentido de la violencia o la alianza tienen en la Biblia una configuración propia."
 },
 {
  "n": 11,
  "tema": "t6",
  "tn": "Tema 6 · Canaán y el mundo siro-palestino",
  "titulo": "Presente el mosaico cultural de Canaán y del mundo siro-palestino y explique la relación entre continuidad cultural e identidad israelita.",
  "tipo": "D",
  "ideas": [
   {
    "etq": "Bronce tardío",
    "t": "el Levante era un conjunto de ciudades y territorios con relaciones cambiantes, no una cultura política uniforme. Había reinos urbanos ligados a redes internacionales. Ugarit, en la costa siria, aporta textos religiosos clave, pero no se pueden trasladar sin mediaciones a toda Canaán ni a cualquier época."
   },
   {
    "etq": "Edad del Hierro",
    "t": "ciudades fenicias, reinos arameos, ciudades filisteas y reinos transjordanos (Amón, Moab y Edom). Israel y Judá participaron en ese mosaico mediante comercio, alianzas, guerras y contactos religiosos. Fronteras e identidades cambiaron con el tiempo."
   },
   {
    "t": "Continuidad e identidad:",
    "sub": [
     "Hay fuertes continuidades con lo cananeo: técnicas agrícolas, cultura material y formas de vida. La diferenciación no exige un reemplazo total de la población.",
     "La identidad propia se configuró mediante tradiciones de pertenencia, estructuras políticas y la relación con YHWH.",
     "Hay que distinguir lo que los textos prescriben contra otros cultos de lo que muestran las prácticas documentadas."
    ]
   }
  ],
  "clave": "la identidad religiosa fue un proceso histórico con tensiones internas, no una realidad homogénea desde el comienzo."
 },
 {
  "n": 12,
  "tema": "t6",
  "tn": "Tema 6 · Canaán y el mundo siro-palestino",
  "titulo": "¿Qué aportan los textos de Ugarit al estudio de la Biblia y cuáles son sus límites?",
  "tipo": "B",
  "ideas": [
   {
    "etq": "Aportación",
    "t": "textos sobre todo del segundo milenio a. C. que iluminan el vocabulario, las imágenes poéticas y la religión del Levante. Los relatos de Baal ayudan a contextualizar la tormenta, la fertilidad, el combate contra el caos y procedimientos de la poesía bíblica."
   },
   {
    "etq": "Utilidad comparativa",
    "t": "muestran un horizonte compartido y también las diferencias de la reelaboración israelita."
   },
   {
    "etq": "Límites",
    "t": "no prueban que cada imagen bíblica derive de Ugarit, no permiten identificar sin matices Ugarit con Israel y no describen las creencias de toda la población cananea durante siglos."
   }
  ],
  "clave": ""
 },
 {
  "n": 13,
  "tema": "t7",
  "tn": "Tema 7 · Orígenes y formación de Israel",
  "titulo": "Exponga los principales modelos históricos sobre la formación de Israel y valore la contribución del poblamiento de las tierras altas.",
  "tipo": "D",
  "ideas": [
   {
    "etq": "Modelos",
    "t": "conquista militar; infiltración o asentamiento gradual de grupos móviles; transformación social interna; emergencia de nuevas identidades entre poblaciones mayoritariamente locales. Cada uno nace de una lectura concreta de los textos y los datos, y ninguno es una explicación universal."
   },
   {
    "etq": "Tierras altas",
    "t": "las prospecciones muestran un aumento de asentamientos en la transición al Hierro I. Su tamaño, distribución y cultura material revelan formas agrarias de vida y cambios demográficos. Las continuidades con lo cananeo favorecen un componente local significativo, con posibles aportaciones de fuera."
   },
   {
    "t": "Precauciones y síntesis:",
    "sub": [
     "Identificar un asentamiento como israelita exige combinar criterios: una cerámica, una casa o un hábito alimentario no equivalen a una etnia.",
     "Las tradiciones patriarcales, del éxodo y del asentamiento se estudian por su historia literaria y por las memorias que conservan.",
     "Síntesis razonable: procesos diversos, interacción regional y consolidación gradual de las pertenencias."
    ]
   }
  ],
  "clave": "no hay que convertir un modelo en un dogma historiográfico."
 },
 {
  "n": 14,
  "tema": "t7",
  "tn": "Tema 7 · Orígenes y formación de Israel",
  "titulo": "¿Qué precauciones exige el estudio histórico de Saúl, David y Salomón?",
  "tipo": "B",
  "ideas": [
   {
    "etq": "Fuentes",
    "t": "Samuel y Reyes presentan a estos reyes desde tradiciones y perspectivas teológicas cuya elaboración hay que analizar; cada escena no es una noticia contemporánea. La arqueología y las fuentes externas aportan contraste, pero no resuelven todo con la misma certeza."
   },
   {
    "etq": "Distinción clave",
    "t": "una cosa es la existencia de una tradición dinástica davídica y otra el alcance territorial, la riqueza y la administración atribuidos al reino del siglo X a. C."
   },
   {
    "etq": "Tel Dan",
    "t": "la lectura «casa de David» es relevante para la memoria dinástica del siglo IX, pero no demuestra toda la descripción del reino unido. Las fechas e interpretaciones de los edificios requieren argumentación específica."
   }
  ],
  "clave": ""
 },
 {
  "n": 15,
  "tema": "t8",
  "tn": "Tema 8 · Monarquía, crisis y exilio",
  "titulo": "Explique la diferencia entre Israel y Judá y las principales crisis que condujeron a la desaparición de ambos reinos.",
  "tipo": "D",
  "ideas": [
   {
    "t": "Dos reinos distintos en territorio, centros políticos y dinastías:",
    "sub": [
     "Israel (norte): más recursos y conexiones regionales; capital en Samaría durante una parte decisiva de su historia.",
     "Judá (sur): articulado en torno a Jerusalén y la dinastía davídica.",
     "No hay que confundir el reino del norte con «Israel» como designación religiosa o colectiva."
    ]
   },
   {
    "etq": "Presión asiria",
    "t": "Israel pierde su autonomía y es incorporado al imperio tras la caída de Samaría (722/720 a. C.). Judá sobrevive, aunque subordinado y devastado por la campaña de Senaquerib (701 a. C.)."
   },
   {
    "etq": "Final de Judá",
    "t": "la caída de Asiria no le dio la independencia. Entre Egipto y Babilonia, sus decisiones y rebeliones provocaron las intervenciones babilónicas de 597 y 587/586 a. C. La destrucción de Jerusalén y del templo y las deportaciones acabaron con la monarquía."
   }
  ],
  "clave": "hay que incluir a quienes se quedaron, a los deportados y a otras diásporas; la tierra no quedó completamente vacía."
 },
 {
  "n": 16,
  "tema": "t8",
  "tn": "Tema 8 · Monarquía, crisis y exilio",
  "titulo": "¿Qué relación existe entre profetismo, culto y justicia social en el Israel monárquico?",
  "tipo": "B",
  "ideas": [
   {
    "etq": "Contexto",
    "t": "los profetas intervinieron en situaciones concretas y denunciaron abusos de poder, explotación y falsas seguridades religiosas. Amós, Isaías y Jeremías, con diferencias de época y mensaje, critican un culto que convive con la injusticia: los sacrificios no sustituyen la responsabilidad hacia el débil."
   },
   {
    "t": "Matices:",
    "sub": [
     "El profetismo no es oposición a toda institución ni política moderna: su denuncia se presenta como palabra de YHWH y juicio sobre el pueblo y sus dirigentes.",
     "Para interpretar un oráculo hay que identificar su situación histórica, su lenguaje y su transmisión literaria."
    ]
   }
  ],
  "clave": "la relación entre culto y justicia expresa una exigencia de coherencia en la vida de la comunidad."
 },
 {
  "n": 17,
  "tema": "t8",
  "tn": "Tema 8 · Monarquía, crisis y exilio",
  "titulo": "Analice las consecuencias sociales, políticas y religiosas del exilio babilónico y distinga las experiencias de deportados y de quienes permanecieron en Judá.",
  "tipo": "D",
  "ideas": [
   {
    "etq": "Consecuencias",
    "t": "desaparece la monarquía, se daña la economía y se destruye el templo. Las deportaciones afectaron sobre todo a dirigentes, artesanos y grupos útiles para el imperio, en varias fases. No todos fueron deportados ni vivieron en las mismas condiciones."
   },
   {
    "t": "Experiencia plural:",
    "sub": [
     "En Judá: pérdidas, cambios en la propiedad, inseguridad y nuevas autoridades.",
     "En Egipto: grupos que se desplazaron allí.",
     "En Babilonia: organizar la vida, mantener vínculos y negociar la integración.",
     "El exilio fue plural y prolongado, no una pausa uniforme entre destrucción y retorno."
    ]
   },
   {
    "etq": "Plano religioso",
    "t": "perder rey, tierra y santuario obligó a repensar la alianza, el juicio, la presencia divina y la esperanza. Tradiciones proféticas y otros textos interpretaron la catástrofe y anunciaron restauración. No hay que atribuir automáticamente al exilio todas las instituciones posteriores, porque muchas tienen antecedentes."
   }
  ],
  "clave": "el exilio reorganizó profundamente memorias e identidades, y eso permitió que el pueblo continuara más allá del reino."
 },
 {
  "n": 18,
  "tema": "t9",
  "tn": "Tema 9 · Judaísmo postexílico y Segundo Templo",
  "titulo": "¿Qué caracterizó a la provincia persa de Yehud y qué significó la reconstrucción del templo?",
  "tipo": "B",
  "ideas": [
   {
    "etq": "Yehud",
    "t": "provincia integrada en el sistema imperial persa, con Jerusalén como centro principal. Volvieron algunos grupos, no todos los descendientes de los deportados, y las diásporas siguieron existiendo. La convivencia entre retornados y población local planteó problemas de pertenencia, tierra y autoridad."
   },
   {
    "t": "Templo (terminado tradicionalmente en 515 a. C.): restableció un centro de culto y de organización comunitaria, pero no una monarquía independiente. Templo, sacerdocio y Torá se volvieron decisivos para la identidad y la regulación de la vida colectiva."
   }
  ],
  "clave": "las reconstrucciones deben reconocer las limitaciones de nuestras fuentes sobre esta provincia."
 },
 {
  "n": 19,
  "tema": "t9",
  "tn": "Tema 9 · Judaísmo postexílico y Segundo Templo",
  "titulo": "Explique las transformaciones del judaísmo durante el helenismo, desde Alejandro hasta los asmoneos.",
  "tipo": "D",
  "ideas": [
   {
    "etq": "Marco",
    "t": "las conquistas de Alejandro (siglo IV a. C.) integran el Levante en un nuevo espacio político. Después, lágidas y seléucidas se disputan la región. El griego, las instituciones urbanas y las nuevas redes económicas generan contactos y tensiones. El helenismo no fue algo solo externo ni provocó una única respuesta judía."
   },
   {
    "etq": "Crisis",
    "t": "los conflictos entre élites judías se entrelazan con la intervención seléucida. Las medidas de Antíoco IV y la profanación del santuario desatan una crisis religiosa y política. La revuelta macabea recupera y dedica el templo en 164 a. C.; la independencia política llegó después, en un proceso posterior."
   },
   {
    "etq": "Asmoneos y diversidad",
    "t": "la dinastía unió autoridad sacerdotal, expansión territorial y poder político, con conflictos internos. La apocalíptica leyó la historia esperando una intervención divina frente a la opresión. Surgieron distintas formas de interpretar la Ley, el culto y la identidad."
   }
  ],
  "clave": "no hay que reducirlo a judíos fieles contra extranjeros; hubo apropiaciones culturales, disputas locales y alianzas cambiantes."
 },
 {
  "n": 20,
  "tema": "t9",
  "tn": "Tema 9 · Judaísmo postexílico y Segundo Templo",
  "titulo": "¿Qué enseñan Qumrán y la diversidad de grupos judíos sobre el judaísmo del Segundo Templo?",
  "tipo": "B",
  "ideas": [
   {
    "etq": "Diversidad",
    "t": "había referencias comunes, pero diferencias sobre autoridad, pureza, calendario, interpretación de la Ley y expectativas de futuro. Fariseos, saduceos y grupos de tradición esenia no agotan toda la población, y las fuentes que los describen tienen perspectivas y fechas distintas."
   },
   {
    "etq": "Qumrán",
    "t": "los manuscritos muestran textos y posturas de algunos grupos y un patrimonio literario más amplio.",
    "sub": [
     "No todos los manuscritos fueron necesariamente compuestos por una sola comunidad.",
     "Asociar el asentamiento con un grupo esenio es una interpretación muy influyente que requiere matices."
    ]
   }
  ],
  "clave": "Qumrán no autoriza a identificar sin pruebas a Jesús o a los primeros cristianos con ese ambiente."
 },
 {
  "n": 21,
  "tema": "t10",
  "tn": "Tema 10 · Instituciones del mundo bíblico",
  "titulo": "Describa la casa y el parentesco en el mundo bíblico y explique la posición de mujeres, niños y personas dependientes.",
  "tipo": "D",
  "ideas": [
   {
    "etq": "La casa",
    "t": "unidad de residencia, producción, pertenencia y transmisión de bienes, más amplia que la familia nuclear moderna. Varias generaciones y personas dependientes. El parentesco organiza la solidaridad, la herencia, el matrimonio y las obligaciones. Estas estructuras cambian según la época y el lugar."
   },
   {
    "etq": "Mujeres",
    "t": "las sociedades eran mayoritariamente patriarcales, con autoridad masculina y desigualdad jurídica. Pero las mujeres participaron en la producción agraria, los alimentos, el trabajo textil, los intercambios y la transmisión cultural.",
    "sub": [
     "No hay que reducirlas a una ausencia total de capacidad de acción.",
     "Tampoco equipararlo con la igualdad contemporánea."
    ]
   },
   {
    "etq": "Niños y vulnerables",
    "t": "la infancia estaba integrada en el hogar, el trabajo y el aprendizaje religioso. Viudas, huérfanos, extranjeros, jornaleros y esclavos podían quedar desprotegidos, y eso explica la insistencia legal y profética en la justicia."
   },
   {
    "etq": "Método",
    "t": "relacionar textos normativos, relatos y cultura material."
   }
  ],
  "clave": "una ley prescribe una conducta, pero no demuestra que se cumpliera siempre; las casas excavadas no revelan automáticamente el sexo o la posición de sus ocupantes."
 },
 {
  "n": 22,
  "tema": "t10",
  "tn": "Tema 10 · Instituciones del mundo bíblico",
  "titulo": "¿Cómo se relacionaban agricultura, tributo, deuda y esclavitud en las sociedades bíblicas?",
  "tipo": "B",
  "ideas": [
   {
    "etq": "Cadena económica",
    "t": "la agricultura sostiene la economía; la familia depende de tierra, agua, semillas, animales y trabajo. Una mala cosecha amenaza la subsistencia. Los tributos e impuestos reducen el excedente. Si faltan recursos, los préstamos pueden llevar a perder la tierra o a la dependencia personal."
   },
   {
    "etq": "Esclavitud",
    "t": "había varias formas (por deudas, por guerra, por comercio). No hay que igualarlas entre sí ni confundirlas con el trabajo asalariado."
   },
   {
    "etq": "Normas de protección y liberación",
    "t": "muestran conflictos sociales y propuestas de límite, pero no prueban que se aplicaran en general."
   }
  ],
  "clave": "hay que precisar el periodo y distinguir entre ideal normativo y práctica documentada."
 },
 {
  "n": 23,
  "tema": "t10",
  "tn": "Tema 10 · Instituciones del mundo bíblico",
  "titulo": "Compare templo y sinagoga y explique la función del sábado, las fiestas y la peregrinación.",
  "tipo": "D",
  "ideas": [
   {
    "etq": "Templo de Jerusalén",
    "t": "centro sacrificial, sacerdotal y comunitario único, sobre todo en el Segundo Templo. Articula calendario, peregrinación, ofrendas, memoria, autoridad y economía. Su centralidad no excluye otros santuarios en la historia ni garantiza prácticas uniformes."
   },
   {
    "etq": "Sinagoga",
    "t": "espacio de asamblea, lectura, enseñanza y vida comunitaria, con formas variadas. En el siglo I coexistía con el templo: no nació como sustituto después del año 70 ni tenía culto sacrificial. Sus orígenes se estudian con testimonios fechados."
   },
   {
    "t": "Tiempo y fiestas:",
    "sub": [
     "Sábado: ordena el tiempo con descanso y santificación; había interpretaciones diversas sobre cómo observarlo.",
     "Fiestas: unen ciclos agrarios y memoria religiosa. Pascua y Ázimos, Semanas y Tiendas estaban ligadas a la peregrinación a Jerusalén.",
     "Celebrar crea pertenencia y transmite la memoria colectiva."
    ]
   }
  ],
  "clave": "hay que atender a los cambios históricos y a la diferencia entre prescripción y participación efectiva."
 },
 {
  "n": 24,
  "tema": "t11",
  "tn": "Tema 11 · El contexto grecorromano",
  "titulo": "Sitúe políticamente Judea, Galilea y Samaría en tiempos de Jesús y explique el papel de Herodes, sus sucesores y la autoridad romana.",
  "tipo": "D",
  "ideas": [
   {
    "etq": "Llegada de Roma y Herodes",
    "t": "Pompeyo interviene en 63 a. C. Herodes el Grande, rey cliente de Roma (37–4 a. C.), combina dependencia imperial, grandes construcciones y control dinástico. A su muerte, el territorio se reparte entre sus hijos."
   },
   {
    "t": "Reparto en la vida pública de Jesús:",
    "sub": [
     "Galilea: Herodes Antipas, tetrarca.",
     "Judea y Samaría: administración romana directa desde la destitución de Arquelao (6 d. C.). Poncio Pilato, prefecto (26–36 d. C.).",
     "No hubo un mismo gobernante local para todos los lugares de los evangelios."
    ]
   },
   {
    "etq": "Cómo actuaba Roma",
    "t": "mediante autoridades, ejército, fiscalidad y colaboración con las élites locales. Jerusalén concentraba el peso del templo y tensiones que crecían en las peregrinaciones. Galilea combinaba aldeas agrarias y ciudades como Séforis y Tiberíades."
   }
  ],
  "clave": "este marco no permite atribuir la misma actitud ante Roma a toda la población judía ni reducir a Jesús a una sola categoría política."
 },
 {
  "n": 25,
  "tema": "t11",
  "tn": "Tema 11 · El contexto grecorromano",
  "titulo": "¿Qué aportan los conceptos de honor y patronazgo a la lectura del Nuevo Testamento y qué riesgos presenta su uso?",
  "tipo": "B",
  "ideas": [
   {
    "etq": "Conceptos",
    "t": "el honor es el reconocimiento social y la posición de personas y familias. El patronazgo es una relación asimétrica de protección, recursos y reciprocidad entre patrono y cliente. Ayudan a entender prestigio, hospitalidad, obligaciones, conflictos públicos y redes de dependencia."
   },
   {
    "etq": "Riesgos",
    "t": "son modelos analíticos, no llaves universales. Deben contrastarse con textos concretos. No todos estaban presos de un único código, porque el género, la riqueza, la ciudad o la comunidad cambiaban las relaciones."
   }
  ],
  "clave": "los textos cristianos pueden usar, discutir o transformar esas convenciones; una semejanza no explica por completo su mensaje."
 },
 {
  "n": 26,
  "tema": "t11",
  "tn": "Tema 11 · El contexto grecorromano",
  "titulo": "Explique cómo el contexto judío, las ciudades del Imperio y las redes de comunicación ayudan a comprender a Jesús y a las primeras comunidades cristianas.",
  "tipo": "D",
  "ideas": [
   {
    "etq": "Jesús en el judaísmo",
    "t": "sus prácticas y símbolos se relacionan con las Escrituras, el templo, la Ley y las esperanzas de renovación. Las controversias de los evangelios no autorizan a presentar el judaísmo como uniforme o ajeno a la misericordia. Hay que distinguir el contexto de Jesús del contexto en que se compusieron los evangelios."
   },
   {
    "etq": "Ciudades y redes",
    "t": "las comunidades se extienden por ciudades conectadas por caminos y navegación. La diáspora judía, el griego y las redes domésticas facilitan contactos, aunque persisten las distancias, los costes y los peligros. Pablo muestra comunidades urbanas diversas, con problemas de convivencia, trabajo, autoridad y relación con el entorno."
   },
   {
    "etq": "Estatus y comparación",
    "t": "la ciudadanía, el estatuto jurídico y el patronazgo repartían las oportunidades de forma desigual. Las asociaciones antiguas sirven para comparar reuniones, comidas y ayuda mutua, pero no hacen idénticas a todas las comunidades."
   }
  ],
  "clave": "la contextualización no sustituye el análisis de cada carta ni convierte Hechos en una descripción indiferenciada de la vida paulina."
 },
 {
  "n": 27,
  "tema": "t11",
  "tn": "Tema 11 · El contexto grecorromano",
  "titulo": "¿Qué consecuencias tuvo la guerra del 66-70 d. C. y por qué es incorrecto hablar de la desaparición del judaísmo?",
  "tipo": "B",
  "ideas": [
   {
    "etq": "Consecuencias",
    "t": "la revuelta contra Roma desemboca en la toma de Jerusalén por Tito (70 d. C.) y la destrucción del templo. Hubo muertos, cautivos, desplazados y la ruptura del sistema cultual. Algunos focos de resistencia continuaron después del 70."
   },
   {
    "etq": "El judaísmo no desapareció",
    "t": "seguía habiendo comunidades en la tierra y en la diáspora, y surgieron nuevas formas de organización e interpretación. El judaísmo rabínico se formó gradualmente, no en una sola reunión."
   },
   {
    "t": "Los cristianos también interpretaron la catástrofe, sin reaccionar todos igual ni separarse del judaísmo en una única fecha universal."
   }
  ],
  "clave": ""
 },
 {
  "n": 28,
  "tema": "t12",
  "tn": "Tema 12 · Arqueología bíblica y fuentes extrabíblicas",
  "titulo": "Compare las estelas de Merneptah, Mesá y Tel Dan: contexto, información histórica y límites de su utilización.",
  "tipo": "D",
  "ideas": [
   {
    "etq": "Contexto e información",
    "t": "la tabla resume los tres datos esenciales de cada estela."
   },
   {
    "etq": "Responden a preguntas distintas",
    "t": "Merneptah, a una presencia colectiva temprana; Mesá, a las relaciones entre reinos y la retórica moabita; Tel Dan, a la guerra y las dinastías del Levante. No hay que confundir la fecha del monumento, la del acontecimiento y la del descubrimiento."
   },
   {
    "etq": "Límites comunes",
    "t": "son documentos de poder, no crónicas neutrales. Hay que atender a su conservación, lecturas, restituciones y finalidad conmemorativa."
   }
  ],
  "clave": "pueden confirmar nombres, relaciones y escenarios sin demostrar cada episodio bíblico (referencias D1–D3).",
  "tabla": "<div class=\"tabla-esq\"><table class=\"stack\"><thead><tr><th>Estela</th><th>Origen y fecha</th><th>Qué aporta</th><th>Límite</th></tr></thead><tbody>\n<tr><td data-l=\"Estela\">Merneptah</td><td data-l=\"Origen y fecha\">Egipto, finales del s. XIII a. C.</td><td data-l=\"Qué aporta\">Israel como grupo humano en Canaán</td><td data-l=\"Límite\">No habla de reino ni de éxodo</td></tr>\n<tr><td data-l=\"Estela\">Mesá</td><td data-l=\"Origen y fecha\">Moab, s. IX a. C.</td><td data-l=\"Qué aporta\">Conflicto con Israel; liberación del dominio de la casa de Omrí, atribuida a Kemosh</td><td data-l=\"Límite\">Se compara con 2 Re 3, no se funde con él</td></tr>\n<tr><td data-l=\"Estela\">Tel Dan</td><td data-l=\"Origen y fecha\">Inscripción regia aramea, s. IX a. C.</td><td data-l=\"Qué aporta\">«Casa de David» (lectura muy aceptada): identificación dinástica de Judá</td><td data-l=\"Límite\">No informa de la biografía de David ni de la extensión de su reino</td></tr>\n</tbody></table></div>"
 },
 {
  "n": 29,
  "tema": "t12",
  "tn": "Tema 12 · Arqueología bíblica y fuentes extrabíblicas",
  "titulo": "¿Cómo debe contrastarse la campaña de Senaquerib de 701 a. C. mediante las fuentes asirias, los textos bíblicos y la arqueología de Judá?",
  "tipo": "D",
  "ideas": [
   {
    "t": "Fuentes:",
    "sub": [
     "Anales de Senaquerib: éxitos asirios y subordinación de Ezequías.",
     "Relieves de Laquis: celebran una conquista.",
     "Arqueología de Laquis: restos de destrucción.",
     "2 Re 18–19 y paralelos en Isaías y Crónicas: perspectiva literaria y teológica."
    ]
   },
   {
    "etq": "Lo que se reconstruye por convergencia",
    "t": "una campaña asiria devastadora y una situación crítica de Jerusalén.",
    "sub": [
     "Hay que separar la conquista de Laquis de la suerte de Jerusalén: el texto asirio no afirma haber tomado Jerusalén.",
     "El tributo y las negociaciones forman parte del problema, y las fuentes no coinciden en todos los detalles ni en la secuencia."
    ]
   },
   {
    "etq": "Método",
    "t": "no se trata de elegir una fuente verdadera en todo y otra falsa en todo, sino de examinar selección, propaganda, intención y transmisión. Un edificio destruido necesita datación y contexto antes de vincularlo al año 701."
   }
  ],
  "clave": "la preservación de Jerusalén como interpretación teológica debe reconocerse como tal y distinguirse de la conclusión documental (referencia D4)."
 },
 {
  "n": 30,
  "tema": "t12",
  "tn": "Tema 12 · Arqueología bíblica y fuentes extrabíblicas",
  "titulo": "Proponga un comentario histórico de la inscripción de Pilato y explique qué puede aportar al estudio de los relatos de la pasión.",
  "tipo": "D",
  "ideas": [
   {
    "etq": "Identificar el objeto",
    "t": "inscripción latina fragmentaria de Cesarea Marítima, encontrada reutilizada en el teatro, del gobierno de Poncio Pilato. Hay que distinguir las letras conservadas de las restituciones editoriales. Menciona a Pilato como prefecto de Judea y una construcción honorífica vinculada a Tiberio."
   },
   {
    "etq": "Qué aporta",
    "t": "un testimonio administrativo y monumental del nombre y el cargo del gobernador. Sitúa Cesarea como centro del poder romano y contextualiza la autoridad que aparece en la pasión, junto con otras fuentes y la organización de la provincia."
   },
   {
    "etq": "Qué no aporta",
    "t": "no describe el proceso de Jesús ni prueba los diálogos, la secuencia de los hechos o la caracterización literaria de Pilato. Tampoco identifica sin discusión el edificio aludido."
   }
  ],
  "clave": "el comentario concluye con lo que el objeto establece, lo que hace plausible y lo que deja abierto. Así se ejemplifica el objetivo de la asignatura: conclusiones proporcionadas a la evidencia (referencia D5)."
 }
];
