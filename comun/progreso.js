"use strict";
/* Progreso guardado en este dispositivo (localStorage «academia.v1»). No hay cuentas: cada móvil guarda lo suyo.
   Por ejercicio: n (hechas), ok (acertadas), pista (acertadas con pista), racha y mejor racha, cats (aciertos por
   categoría: «Caso|Dativo» → [ok, n]), fallos (formas que hay que repasar: «lema|clave» → veces) y ajustes. */
const PROGRESO = (function () {
  const CLAVE = "academia.v1";
  function leer() { try { return JSON.parse(localStorage.getItem(CLAVE)) || {}; } catch (e) { return {}; } }
  function escribir(d) { try { localStorage.setItem(CLAVE, JSON.stringify(d)); } catch (e) { /* sin espacio o privado */ } }
  const vacio = () => ({ n: 0, ok: 0, pista: 0, racha: 0, mejor: 0, cats: {}, fallos: {}, ajustes: {} });
  function de(id) { const d = leer(); return { ...vacio(), ...(d[id] || {}) }; }
  function guardar(id, p) { const d = leer(); d[id] = p; escribir(d); }
  return {
    de, guardar,
    /* Anota un intento. clave: forma concreta («lema|análisis»); cats: [[grupo, valor], …] */
    anotar(id, { acierto, conPista, clave, cats }) {
      const p = de(id);
      p.n++;
      if (acierto) { p.ok++; if (conPista) p.pista++; }
      p.racha = acierto && !conPista ? p.racha + 1 : 0;
      p.mejor = Math.max(p.mejor, p.racha);
      for (const [g, v] of cats) { const c = p.cats[g + "|" + v] || [0, 0]; c[1]++; if (acierto && !conPista) c[0]++; p.cats[g + "|" + v] = c; }
      // Lo fallado vuelve en «Repasar fallos» hasta acertarlo sin pista (dos veces si se falló varias)
      if (!acierto) p.fallos[clave] = Math.min((p.fallos[clave] || 0) + 1, 2);
      else if (!conPista && p.fallos[clave]) { if (--p.fallos[clave] <= 0) delete p.fallos[clave]; }
      guardar(id, p);
      return p;
    },
    ajustes(id, a) { const p = de(id); if (a) { p.ajustes = a; guardar(id, p); } return p.ajustes || {}; },
    borrar(id) { const p = de(id), a = p.ajustes; guardar(id, { ...vacio(), ajustes: a }); },
  };
})();
