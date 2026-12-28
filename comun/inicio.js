"use strict";
/* Inicio de escritorio (panel): «Sigue donde lo dejaste», fallos por repasar, resumen de la semana, favoritos y el avance
   de cada asignatura. Solo se ve con la ventana ancha (en el móvil sigue la lista de tarjetas). Todo sale de lo que hay
   guardado en este dispositivo: progreso.js, favoritos.js y «academia.ultimo» (lo apunta shell.js). */
function pintarInicio(caja, lista, base) {
  if (!caja || !Array.isArray(lista)) return;
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const raiz = new URL(base || "./", location.href).pathname.replace(/iset\/$/, "");
  // Ejercicios de cada asignatura (todos los cursos) con su dirección
  const ejercicios = [];
  for (const a of lista) {
    for (const c of a.cursos || [a]) {
      const carpeta = a.url + (c !== a && c.url.endsWith("/") ? c.url : "");
      for (const e of c.practica || []) ejercicios.push({ a, id: e.id, nombre: e.nombre, url: carpeta + e.url });
    }
  }
  const stats = (a) => {
    const ids = ejercicios.filter((e) => e.a === a);
    let probados = 0, hechas = 0, fallos = 0;
    for (const e of ids) { const p = PROGRESO.de(e.id); if (p.n) probados++; hechas += p.n; fallos += Object.keys(p.fallos).length; }
    return { total: ids.length, probados, hechas, fallos };
  };
  // Dónde lo dejó
  let ultimo = null;
  try { ultimo = JSON.parse(localStorage.getItem("academia.ultimo")); } catch (e) { /* nada */ }
  const ult = ultimo && ultimo.u && lista.some((a) => ultimo.u.startsWith(a.url)) ? ultimo : null;   // solo si su asignatura sale aquí
  const pUlt = ult && ult.id ? PROGRESO.de(ult.id) : null;
  // Mayor montón de fallos
  let peor = null, totalFallos = 0;
  for (const e of ejercicios) { const n = Object.keys(PROGRESO.de(e.id).fallos).length; totalFallos += n; if (n && (!peor || n > peor.n)) peor = { e, n }; }
  // Esta semana
  const dias = PROGRESO.dias(), hoy = new Date();
  let hechas7 = 0, ok7 = 0;
  for (let i = 0; i < 7; i++) { const d = new Date(hoy); d.setDate(d.getDate() - i); const v = dias[PROGRESO.hoy(d)]; if (v) { hechas7 += v[0]; ok7 += v[1]; } }
  let racha = 0;
  for (let i = hoy && dias[PROGRESO.hoy(hoy)] ? 0 : 1; ; i++) { const d = new Date(hoy); d.setDate(d.getDate() - i); if (dias[PROGRESO.hoy(d)]) racha++; else break; }
  const favs = typeof FAVORITOS !== "undefined" ? FAVORITOS.lista().slice(-5).reverse() : [];

  const hero = `<div class="in-hero">
    <section class="in-card in-seguir"><span class="in-pill">${ult ? "Sigue donde lo dejaste" : "Empieza por donde quieras"}</span>
      ${ult ? `<h2>${esc(ult.t)}</h2><p class="in-suave">${esc(ult.g)}${pUlt && pUlt.n ? ` · ${pUlt.n} hecha${pUlt.n > 1 ? "s" : ""}` : ""}</p>
        <div class="in-botones"><a class="in-btn" href="${raiz}${ult.u}">Continuar</a>${peor ? `<a class="in-btn sec" href="${raiz}${peor.e.url}">Repasar ${totalFallos} fallo${totalFallos > 1 ? "s" : ""}</a>` : ""}</div>`
      : `<h2>Elige una asignatura</h2><p class="in-suave">Aquí aparecerá lo último que estudies, tus fallos por repasar y tu avance.</p>`}
    </section>
    <section class="in-card"><span class="in-pill">Esta semana</span>
      <div class="in-nums"><div><b>${hechas7}</b>ejercicios</div><div><b>${hechas7 ? Math.round((100 * ok7) / hechas7) + " %" : "–"}</b>aciertos</div><div><b>${racha}</b>día${racha === 1 ? "" : "s"} seguido${racha === 1 ? "" : "s"}</div></div>
      ${favs.length ? `<p class="in-suave in-favs">★ ${favs.map((f) => `<a href="${raiz}${(f.a || "latin")}/${f.u}#${f.id}">${esc(f.t.replace(/^\d+\.\s*/, ""))}</a>`).join(" · ")}</p>` : `<p class="in-suave in-favs">Marca con ★ los apartados de las guías para tenerlos aquí.</p>`}
    </section></div>`;
  const tarjetas = lista.map((a) => {
    const s = stats(a), pc = s.total ? Math.round((100 * s.probados) / s.total) : 0;
    return `<a class="in-card in-asig" href="${base}${a.url}"><span class="in-ico">${esc(a.inicial)}</span><h3>${esc(a.nombre)}</h3><p>${esc(a.desc)}</p>
      ${s.total ? `<div class="in-t"><span>${s.probados} de ${s.total} ejercicios probados</span><span>${pc} %</span></div><div class="in-barra"><i style="width:${pc}%"></i></div>${s.fallos ? `<span class="in-fallos">${s.fallos} por repasar</span>` : ""}` : ""}</a>`;
  }).join("");
  caja.innerHTML = hero + `<h2 class="in-tit">Asignaturas</h2><div class="in-grid">${tarjetas}</div>`;
}
