"use strict";
/* Términos de tempo, dinámica, carácter, articulación y signos: [término, significado, categoría, símbolo (opcional)].
   Los usan el glosario de la lección 11 y el ejercicio «Términos y signos». */
const TERMINOS = [
  // tempo
  ["Largo", "muy lento y amplio", "tempo"], ["Lento", "lento", "tempo"], ["Adagio", "lento, «a gusto» (más vivo que largo)", "tempo"],
  ["Andante", "a paso de andar: moderadamente lento", "tempo"], ["Moderato", "moderado", "tempo"], ["Allegretto", "algo menos rápido que allegro", "tempo"],
  ["Allegro", "rápido y alegre", "tempo"], ["Vivace", "vivo, muy rápido", "tempo"], ["Presto", "muy rápido", "tempo"], ["Prestissimo", "rapidísimo", "tempo"],
  // cambios de tempo
  ["Accelerando", "ir acelerando poco a poco", "cambios de tempo"], ["Ritardando (rit.)", "ir retrasando poco a poco", "cambios de tempo"],
  ["Rallentando (rall.)", "ir frenando poco a poco", "cambios de tempo"], ["Ritenuto", "retener: más lento de golpe", "cambios de tempo"],
  ["Allargando", "ensanchar: más lento y más amplio", "cambios de tempo"], ["A tempo", "volver al tempo anterior", "cambios de tempo"],
  ["Rubato", "tempo flexible, con libertad", "cambios de tempo"], ["Meno mosso", "menos movido, más lento", "cambios de tempo"],
  ["Più mosso", "más movido, más rápido", "cambios de tempo"], ["Tempo primo (Tempo I)", "volver al tempo del principio", "cambios de tempo"],
  // dinámica
  ["pp · pianissimo", "muy suave", "dinámica", "pp"], ["p · piano", "suave", "dinámica", "p"], ["mp · mezzopiano", "medio suave", "dinámica", "mp"],
  ["mf · mezzoforte", "medio fuerte", "dinámica", "mf"], ["f · forte", "fuerte", "dinámica", "f"], ["ff · fortissimo", "muy fuerte", "dinámica", "ff"],
  ["Crescendo (cresc.)", "aumentar el volumen poco a poco", "dinámica"], ["Diminuendo (dim.)", "disminuir el volumen poco a poco", "dinámica"],
  ["sf · sforzando", "acento fuerte y súbito en una nota", "dinámica", "sf"], ["fp · forte-piano", "fuerte y enseguida suave", "dinámica", "fp"],
  // carácter
  ["Dolce", "dulce, suave", "carácter"], ["Cantabile", "cantando, como una voz", "carácter"], ["Espressivo", "expresivo", "carácter"],
  ["Maestoso", "majestuoso", "carácter"], ["Giocoso", "alegre, jovial", "carácter"], ["Grazioso", "con gracia", "carácter"],
  ["Con brio", "con brío, con vigor", "carácter"], ["Agitato", "agitado, inquieto", "carácter"], ["Leggiero", "ligero", "carácter"],
  ["Morendo", "muriéndose: apagándose", "carácter"], ["Sostenuto", "sostenido, alargando las notas", "carácter"], ["Tranquillo", "tranquilo", "carácter"],
  ["Molto", "mucho", "carácter"], ["Poco a poco", "poco a poco", "carácter"], ["Non troppo", "no demasiado", "carácter"], ["Sempre", "siempre", "carácter"],
  ["Tutti", "todos juntos", "carácter"], ["Simile", "seguir igual (de la misma manera)", "carácter"],
  // articulación
  ["Staccato", "separado, picado: la nota dura menos de su valor", "articulación", "staccato"], ["Legato", "ligado: sin cortes entre notas", "articulación"],
  ["Tenuto", "mantener la nota todo su valor", "articulación", "tenuto"], ["Marcato", "marcado, con acento", "articulación", "acento"],
  ["Portato", "entre legato y staccato", "articulación"],
  // signos
  ["Calderón", "alargar la nota o el silencio a voluntad", "signos", "calderon"], ["Ligadura de prolongación", "une dos notas iguales: se suman sus duraciones", "signos"],
  ["Ligadura de expresión", "une notas distintas para tocarlas ligadas (legato)", "signos"], ["Puntillo", "aumenta la nota en la mitad de su valor", "signos"],
  ["Da capo (D.C.)", "volver al principio", "signos"], ["Dal segno (D.S.)", "volver al signo 𝄋", "signos"], ["Fine", "aquí termina la pieza", "signos"],
  ["Coda", "pasaje final al que se salta desde la señal 𝄌", "signos"], ["Barra de repetición", "repetir el pasaje entre las barras con puntos", "signos"],
  ["Doble barra final", "fin de la pieza", "signos"], ["Tresillo", "tres notas en el tiempo de dos", "signos"], ["Trino (tr)", "alternar rápido la nota con la de encima", "signos"],
];
if (typeof module !== "undefined") module.exports = TERMINOS;
