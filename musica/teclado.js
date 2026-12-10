"use strict";
/* Teclado de piano de dos octavas: suena la nota y se escribe en la pauta con su nombre. */
(function () {
  const $ = (id) => document.getElementById(id);
  const N = MUS.NOMBRES, ING = "CDEFGAB";
  const est = { base: 4, nombres: true, bemoles: false, activa: null };
  const NEGRA_TRAS = [0, 1, 3, 4, 5];            // Do, Re, Fa, Sol, La tienen negra a su derecha
  function nombreNota(d, alt) { return N[MUS.letraDe(d)] + (alt ? MUS.SIGNO[alt] : ""); }
  function pintarTeclado() {
    const caja = $("teclado");
    caja.innerHTML = "";
    const n = 14;
    for (let i = 0; i < n; i++) {
      const d = est.base * 7 + i;
      const b = document.createElement("button");
      b.type = "button"; b.dataset.d = d; b.dataset.alt = 0;
      b.setAttribute("aria-label", nombreNota(d, 0) + Math.floor(d / 7));
      b.innerHTML = est.nombres ? `<span>${N[i % 7]}</span>` : "";
      caja.appendChild(b);
    }
    for (let i = 0; i < n - 1; i++) {
      if (!NEGRA_TRAS.includes(i % 7)) continue;
      const d = est.base * 7 + i;
      const k = document.createElement("button");
      k.type = "button"; k.className = "negra";
      const sost = !est.bemoles;
      const dd = sost ? d : d + 1, alt = sost ? 1 : -1;
      k.dataset.d = dd; k.dataset.alt = alt;
      k.style.left = `${((i + 1) / n) * 100 - 2.2}%`;
      k.setAttribute("aria-label", nombreNota(dd, alt) + Math.floor(dd / 7));
      k.innerHTML = est.nombres ? `<span>${nombreNota(dd, alt)}</span>` : "";
      caja.appendChild(k);
    }
  }
  function mostrar(d, alt) {
    const m = MUS.midiDe(d, alt), oct = Math.floor(d / 7);
    const f = 440 * Math.pow(2, (m - 69) / 12);
    const clave = m >= 60 ? "sol" : "fa";
    const letra = MUS.LETRAS[MUS.letraDe(d)] + (alt === 1 ? "#" : alt === -1 ? "b" : "") + oct;
    const otro = alt ? MUS.txtNota ? null : null : null;
    $("visor").innerHTML = `<p class="enun" style="margin:0">${nombreNota(d, alt)}<sub>${oct}</sub> <span class="suave">(${ING[MUS.letraDe(d)]}${alt === 1 ? "♯" : alt === -1 ? "♭" : ""}${oct}) · ${f.toFixed(1).replace(".", ",")} Hz</span></p>` +
      MUS.pauta({ clave, notas: letra + "w", etiqueta: "Nota " + nombreNota(d, alt) });
  }
  function tocar(b) {
    const d = +b.dataset.d, alt = +b.dataset.alt;
    document.querySelectorAll("#teclado .suena").forEach((x) => x.classList.remove("suena"));
    b.classList.add("suena");
    setTimeout(() => b.classList.remove("suena"), 350);
    mostrar(d, alt);
    MUS.tocarMidis([MUS.midiDe(d, alt)], { dur: 1.4 });
  }
  $("teclado").addEventListener("pointerdown", (e) => { const b = e.target.closest("button"); if (b) { e.preventDefault(); tocar(b); } });
  $("teclado").addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { const b = e.target.closest("button"); if (b) { e.preventDefault(); tocar(b); } } });
  $("oct-menos").addEventListener("click", () => { est.base = Math.max(2, est.base - 1); pintarTeclado(); });
  $("oct-mas").addEventListener("click", () => { est.base = Math.min(5, est.base + 1); pintarTeclado(); });
  $("b-nombres").addEventListener("click", (e) => { est.nombres = !est.nombres; e.currentTarget.setAttribute("aria-pressed", est.nombres); pintarTeclado(); });
  $("b-bemoles").addEventListener("click", (e) => { est.bemoles = !est.bemoles; e.currentTarget.setAttribute("aria-pressed", est.bemoles); pintarTeclado(); });
  pintarTeclado();
  mostrar(28, 0);
})();
