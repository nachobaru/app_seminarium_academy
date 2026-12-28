"use strict";
/* Lectura de las guías de Teoría:
   - cada apartado (un h2 y lo que le sigue) se puede plegar, y empiezan cerrados;
   - índice fijo: desplegable arriba en el móvil y a un lado en el PC, marcando el apartado en el que estás;
   - barra de progreso de lectura arriba y botón «volver arriba»;
   - estrella en cada apartado para guardarlo en favoritos (favoritos.js), que salen en la portada de su asignatura. */
(function () {
  const art = document.querySelector("article.teoria");
  if (!art) return;
  const h2s = [...art.querySelectorAll(":scope > h2")];
  if (!h2s.length) return;
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const pagina = location.pathname.split("/").pop() || "index.html";
  const asignatura = location.pathname.split("/").slice(-2, -1)[0] || "latin"; // carpeta: latin, logica…
  const guia = (document.querySelector(".marca h1") || {}).textContent || document.title;
  const slug = (t) => t.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/^\d+\.\s*/, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const ESTRELLA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/></svg>';

  /* ---------- apartados plegables ---------- */
  const usados = new Set();
  const apartados = h2s.map((h, n) => {
    let id = slug(h.textContent) || "apartado-" + (n + 1);
    while (usados.has(id)) id += "-" + (n + 1);
    usados.add(id);
    const t = h.textContent.trim();
    const d = document.createElement("details");
    d.className = "apartado"; d.id = id; d.open = false; // cerrados de primeras
    const s = document.createElement("summary");
    s.innerHTML = `<h2>${h.innerHTML}</h2><button type="button" class="fav" data-fav="${id}" aria-label="Guardar «${esc(t)}» en favoritos">${ESTRELLA}</button>`;
    const cuerpo = document.createElement("div");
    cuerpo.className = "cuerpo";
    for (let x = h.nextSibling; x && !(x.nodeType === 1 && x.tagName === "H2");) { const sig = x.nextSibling; cuerpo.appendChild(x); x = sig; }
    h.replaceWith(d);
    d.append(s, cuerpo);
    return { d, id, t };
  });

  /* ---------- índice ---------- */
  const lista = () => `<ol>${apartados.map((a) => `<li><a href="#${a.id}" data-ir="${a.id}"><span>${esc(a.t)}</span><i class="es-fav" data-marca="${a.id}" aria-hidden="true">★</i></a></li>`).join("")}</ol>
    <p class="indice-acciones"><button type="button" class="boton-texto" data-todo="cerrar">Plegar todo</button> · <button type="button" class="boton-texto" data-todo="abrir">Abrir todo</button></p>`;
  const movil = document.createElement("details");
  movil.className = "indice-movil";
  movil.innerHTML = `<summary><span class="lab">Índice</span><b class="ind-actual"></b></summary><nav aria-label="Índice de la guía">${lista()}</nav>`;
  const lateral = document.createElement("aside");
  lateral.className = "indice-lateral";
  lateral.innerHTML = `<div class="lab">Índice</div><nav aria-label="Índice de la guía">${lista()}</nav>`;
  art.before(movil);
  // Botón bien visible para abrir o plegar todos los apartados a la vez
  const todos = document.createElement("p");
  todos.className = "todos";
  todos.innerHTML = '<button type="button" class="ch mini" data-todo="abrir">Abrir todos</button>';
  apartados[0].d.before(todos);
  function pintarTodos() {
    const abrir = apartados.some((a) => !a.d.open), b = todos.firstChild;
    b.dataset.todo = abrir ? "abrir" : "cerrar";
    b.textContent = abrir ? "Abrir todos" : "Plegar todos";
  }
  document.body.appendChild(lateral);

  /* ---------- progreso de lectura y volver arriba ---------- */
  const barra = document.createElement("div");
  barra.className = "progreso-lectura";
  barra.innerHTML = "<i></i>";
  const arriba = document.createElement("button");
  arriba.type = "button"; arriba.className = "arriba"; arriba.hidden = true; arriba.setAttribute("aria-label", "Volver arriba");
  arriba.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 15l6-6 6 6"/></svg>';
  document.body.append(barra, arriba);

  function pintarFavs() {
    for (const a of apartados) {
      const si = FAVORITOS.tiene(pagina, a.id);
      const b = a.d.querySelector(".fav");
      b.setAttribute("aria-pressed", si);
      b.setAttribute("aria-label", `${si ? "Quitar" : "Guardar"} «${a.t}» ${si ? "de" : "en"} favoritos`);
      for (const m of document.querySelectorAll(`[data-marca="${a.id}"]`)) m.hidden = !si;
    }
  }
  let actual = null;
  function alMoverse() {
    const alto = document.documentElement.scrollHeight - innerHeight;
    barra.firstChild.style.width = (alto > 0 ? Math.min(100, (100 * scrollY) / alto) : 100) + "%";
    arriba.hidden = scrollY < 500;
    // El apartado actual: el último cuyo título ya ha pasado por arriba (o el primero)
    const tope = Math.max((movil.offsetHeight || 0) + 24, innerHeight * 0.3);
    let a = apartados[0];
    for (const x of apartados) if (x.d.getBoundingClientRect().top <= tope) a = x;
    if (alto > 40 && scrollY >= alto - 4) a = apartados.filter((x) => x.d.getBoundingClientRect().top < innerHeight).pop() || a;
    if (a === actual) return;
    actual = a;
    for (const l of document.querySelectorAll("[data-ir]")) l.setAttribute("aria-current", l.dataset.ir === a.id ? "true" : "false");
    movil.querySelector(".ind-actual").textContent = a.t;
  }
  let pendiente = false;
  addEventListener("scroll", () => { if (!pendiente) { pendiente = true; requestAnimationFrame(() => { pendiente = false; alMoverse(); }); } }, { passive: true });
  addEventListener("resize", alMoverse);

  document.addEventListener("click", (ev) => {
    const fav = ev.target.closest(".fav");
    if (fav) {
      ev.preventDefault(); // que no pliegue el apartado
      const a = apartados.find((x) => x.id === fav.dataset.fav);
      FAVORITOS.alternar({ u: pagina, id: a.id, t: a.t, g: guia, a: asignatura });
      pintarFavs(); return;
    }
    const ir = ev.target.closest("[data-ir]");
    if (ir) { const a = apartados.find((x) => x.id === ir.dataset.ir); a.d.open = true; movil.open = false; return; }
    const todo = ev.target.closest("[data-todo]");
    if (todo) {
      for (const a of apartados) a.d.open = todo.dataset.todo === "abrir"; movil.open = false; alMoverse();
      if (PC.matches) { try { localStorage.setItem(CLAVE_PC, todo.dataset.todo === "abrir" ? "abiertos" : "cerrados"); } catch (e) { /* nada */ } }
      return;
    }
    if (ev.target.closest(".arriba")) window.scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  });
  for (const a of apartados) a.d.addEventListener("toggle", () => { alMoverse(); pintarTodos(); });

  // En el ordenador los apartados salen abiertos (se lee como un documento); «Plegar todos» lo recuerda en este dispositivo.
  // En el móvil siguen cerrados de primeras, para buscar rápido.
  const PC = matchMedia("(min-width: 1000px)"), CLAVE_PC = "academia.teoria.pc";
  let pref = null;
  try { pref = localStorage.getItem(CLAVE_PC); } catch (e) { /* nada */ }
  if (PC.matches && pref !== "cerrados") for (const a of apartados) a.d.open = true;

  pintarFavs();
  pintarTodos();
  // Si se llega con #apartado (desde favoritos), abrirlo y llevarlo arriba
  const destino = apartados.find((a) => "#" + a.id === decodeURIComponent(location.hash));
  if (destino) { destino.d.open = true; requestAnimationFrame(() => destino.d.scrollIntoView()); }
  alMoverse();
})();
