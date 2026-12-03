"use strict";
/* Apartados favoritos de las guías, para repasarlos antes del examen. Se guardan en este dispositivo
   (localStorage «academia.favoritos»): [{ u: "teoria-sintaxis.html", id: "usos-de-los-casos", t: "1. Usos de los casos", g: "Sintaxis", a: "latin" }].
   a = carpeta de la asignatura (los guardados antes de haber más asignaturas no lo llevan: son de Latín). */
const FAVORITOS = (function () {
  const CLAVE = "academia.favoritos";
  function leer() { try { const l = JSON.parse(localStorage.getItem(CLAVE)); return Array.isArray(l) ? l : []; } catch (e) { return []; } }
  function escribir(l) { try { localStorage.setItem(CLAVE, JSON.stringify(l)); } catch (e) { /* sin espacio o privado */ } }
  return {
    lista: leer,
    tiene: (u, id) => leer().some((f) => f.u === u && f.id === id),
    /* Lo añade si no estaba y lo quita si estaba. Devuelve si ha quedado guardado. */
    alternar(f) {
      const l = leer(), i = l.findIndex((x) => x.u === f.u && x.id === f.id);
      if (i >= 0) l.splice(i, 1); else l.push({ u: f.u, id: f.id, t: f.t, g: f.g, a: f.a });
      escribir(l);
      return i < 0;
    },
  };
})();

/* Lista de favoritos agrupada por guía (portada de cada asignatura: solo los suyos). Si no hay ninguno, la caja queda oculta. */
function pintarFavoritos(caja, asignatura = "latin") {
  if (!caja) return;
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const l = FAVORITOS.lista().filter((f) => (f.a || "latin") === asignatura);
  caja.hidden = !l.length;
  if (!l.length) { caja.innerHTML = ""; return; }
  const grupos = new Map();
  for (const f of l) { if (!grupos.has(f.g)) grupos.set(f.g, []); grupos.get(f.g).push(f); }
  caja.innerHTML = `<div class="lab">★ Mis favoritos</div><div class="panel favoritos">${[...grupos].map(([g, fs]) =>
    `<p class="fav-guia">${esc(g)}</p><ul>${fs.map((f) => `<li><a href="${esc(f.u)}#${esc(f.id)}">${esc(f.t)}</a></li>`).join("")}</ul>`).join("")}
    <p class="suave">Para repasar antes del examen. Se añaden y se quitan con la estrella de cada apartado.</p></div>`;
}
