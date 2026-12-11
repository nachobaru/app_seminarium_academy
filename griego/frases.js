"use strict";
/* Primeras frases: elegir la traducción o ordenar las palabras de la traducción. Clave: «F|tipo|índice». */
const SEIS = (t, c) => `<span class="gr ${c || ""}">${t}</span>`;
crearJuego({
  id: "griego-frases",
  intro: "Frases de verdad con lo que ya has aprendido. Fíjate en los casos: el sujeto va en nominativo y el complemento directo en acusativo.",
  opciones: [
    { id: "nivel", titulo: "Nivel", tipo: "varios", defecto: ["1"], valores: [["1", "1 · Sujeto, verbo y objeto"], ["2", "2 · Con «ser», preposiciones y genitivo"]] },
    { id: "tipo", titulo: "Ejercicio", tipo: "uno", defecto: "elige", valores: [["elige", "Elegir la traducción"], ["orden", "Ordenar la traducción"]] },
  ],
  claves(o) { return FRASES.flatMap((f, i) => (o.nivel.includes(String(f.nivel)) ? [`F|${o.tipo}|${i}`] : [])); },
  pregunta(clave) {
    const [, tipo, i] = clave.split("|");
    const f = FRASES[+i];
    if (!f) return null;
    const glosa = f.tokens.map(([g, e]) => `<span class="gr">${g}</span> = ${esc(e)}`).join(" · ");
    const pistas = [`Palabra por palabra: ${glosa}.`, ...(f.nota ? [esc(f.nota)] : [])];
    const q = `<p class="pedido">${tipo === "orden" ? "Ordena las palabras para traducir" : "¿Cuál es la traducción?"}</p><p class="frase-griega gr">${f.g}</p><p class="suave" style="text-align:center;margin:0">${translit(f.g)}</p>`;
    const cats = [["Frases", `Nivel ${f.nivel}`]];
    const expl = `${SEIS(f.g)}: «${esc(f.es)}»${f.nota ? " " + esc(f.nota) : ""}`;
    if (tipo === "orden") {
      const palabras = f.es.replace(/[.,;:¡!¿?]/g, "").split(/\s+/);
      const sol = palabras.join(" ").toLowerCase();
      return { tipo: "orden", q, piezas: mezcla(palabras), sols: [sol], sol: esc(f.es), resumen: f.g, expl, cats, pistas };
    }
    const opts = mezcla([f.es, ...f.mal]);
    return { tipo: "opc", q, opts, ok: opts.indexOf(f.es), sol: esc(f.es), resumen: f.g, expl, cats, pistas };
  },
});
