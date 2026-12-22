"use strict";
// Reproducción animada de deslizadores, selectores y gráficas.
var ANIM = { activa: null };
function detenerAnimacion() {
  var a = ANIM.activa; if (!a) return;
  clearInterval(a.t); cancelAnimationFrame(a.raf); if (a.fin) a.fin();
  if (a.btn) { a.btn.classList.remove("corriendo"); a.btn.innerHTML = a.etq; }
  ANIM.activa = null;
}
function _arrancar(btn, paso, total, ms, fin) {
  detenerAnimacion();
  var a = { btn: btn, etq: btn.innerHTML, fin: fin, i: 0 }; ANIM.activa = a;
  btn.classList.add("corriendo"); btn.innerHTML = "■ Detener";
  paso(0);
  a.t = setInterval(function () { a.i++; if (a.i >= total || !document.body.contains(btn)) { detenerAnimacion(); return; } paso(a.i); }, ms);
}
function animarOpciones(btn, ctl) {
  if (ctl.matches(".seg")) {
    var bs = Array.prototype.slice.call(ctl.querySelectorAll("button")), ini = bs.findIndex(function (b) { return b.classList.contains("act"); });
    _arrancar(btn, function (i) { bs[i].click(); }, bs.length, 1600, function () { if (ini >= 0 && bs[ini] && document.body.contains(bs[ini])) bs[ini].click(); });
  } else {
    var ops = Array.prototype.slice.call(ctl.options), v0 = ctl.value;
    _arrancar(btn, function (i) { ctl.value = ops[i].value; ctl.dispatchEvent(new Event("change")); ctl.dispatchEvent(new Event("input")); }, ops.length, 1600,
      function () { if (document.body.contains(ctl)) { ctl.value = v0; ctl.dispatchEvent(new Event("change")); ctl.dispatchEvent(new Event("input")); } });
  }
}
function animarDeslizador(btn, r) {
  var mn = +r.min || 0, mx = +r.max || 100, v0 = r.value, n = 50;
  _arrancar(btn, function (i) { r.value = mn + (mx - mn) * i / (n - 1); r.dispatchEvent(new Event("input")); r.dispatchEvent(new Event("change")); }, n, 90,
    function () { if (document.body.contains(r)) { r.value = v0; r.dispatchEvent(new Event("input")); r.dispatchEvent(new Event("change")); } });
}
function graficasDe(card) {
  return Object.values(Chart.instances || {}).filter(function (c) { return c.canvas && card.contains(c.canvas); });
}
function animarGraficas(btn, card) {
  var gs = graficasDe(card); if (!gs.length) return;
  var lineas = gs.filter(function (c) { return c.config.type === "line" || c.config.type === "scatter"; });
  gs.filter(function (c) { return lineas.indexOf(c) < 0; }).forEach(function (c) { c.reset(); c.update(); });
  if (!lineas.length) { btn.classList.add("corriendo"); setTimeout(function () { btn.classList.remove("corriendo"); }, 900); return; }
  var orig = lineas.map(function (c) { return { c: c, d: c.data.datasets.map(function (ds) { return ds.data.slice(); }) }; });
  var n = 70;
  _arrancar(btn, function (i) {
    var f = (i + 1) / n;
    orig.forEach(function (o) { o.c.data.datasets.forEach(function (ds, k) { var full = o.d[k]; ds.data = full.slice(0, Math.max(1, Math.round(full.length * f))); }); o.c.update("none"); });
  }, n, 45, function () { orig.forEach(function (o) { if (!o.c.canvas || !document.body.contains(o.c.canvas)) return; o.c.data.datasets.forEach(function (ds, k) { ds.data = o.d[k]; }); o.c.update("none"); }); });
}
function aplicarAnimaciones(n) {
  detenerAnimacion();
  var mod = document.getElementById("modulo"); if (!mod) return;
  var excluir = n === "lab";   // el laboratorio entrena modelos al cambiar sus controles
  mod.querySelectorAll("section.tarj").forEach(function (card) {
    var h = card.querySelector(":scope > h2"); if (!h || card.dataset.anim) return; card.dataset.anim = "1";
    // controles manipulables → naranja
    var ctrls = card.querySelectorAll(".seg, select, input[type=range], input[type=checkbox], input[type=number], #pbPDF");
    ctrls.forEach(function (c) { c.classList.add("inter"); });
    var mapas = card.querySelectorAll(".mini"), graf = graficasDe(card);
    var chips = [];
    if (ctrls.length) chips.push("<span class='chip-inter' title='Los controles naranjas cambian lo que muestra esta tarjeta'>◉ Interactivo</span>");
    else if (mapas.length || graf.length) chips.push("<span class='chip-inter suave' title='Pasa el cursor sobre " + (mapas.length ? "el mapa" : "la gráfica") + " para ver los valores'>◉ Pasa el cursor</span>");
    // botón rojo de animación
    var yaTiene = card.querySelector(".btn-anim");
    if (!excluir && !yaTiene) {
      var seg = card.querySelector(".seg"), sel = card.querySelector("select"), rng = card.querySelector("input[type=range]"), accion = null, etq = "▶ Animar";
      if (seg && seg.querySelectorAll("button").length > 1) { accion = function (b) { animarOpciones(b, seg); }; etq = "▶ Recorrer opciones"; }
      else if (sel && sel.options.length > 1) { accion = function (b) { animarOpciones(b, sel); }; etq = "▶ Recorrer opciones"; }
      else if (rng) { accion = function (b) { animarDeslizador(b, rng); }; etq = "▶ Barrer"; }
      else if (graf.length) { var lin = graf.some(function (c) { return c.config.type === "line" || (c.config.type === "scatter" && c.data.datasets.some(function (d) { return d.showLine; })); });
        accion = function (b) { animarGraficas(b, card); }; etq = lin ? "▶ Animar en el tiempo" : "▶ Animar"; }
      if (accion) { var b = document.createElement("button"); b.className = "btn-anim"; b.type = "button"; b.innerHTML = etq; b.title = "Animar esta tarjeta";
        b.onclick = function () { if (ANIM.activa && ANIM.activa.btn === b) { detenerAnimacion(); return; } accion(b); }; h.appendChild(b); }
    }
    // marcar en rojo las animaciones propias del módulo
    card.querySelectorAll("button").forEach(function (b) { if (/▶|Animar|Reproducir/.test(b.textContent) && !/Entrenar|Barrido/.test(b.textContent) && !b.classList.contains("btn-anim")) b.classList.add("btn-anim", "propia"); });
    if (chips.join("")) h.insertAdjacentHTML("beforeend", chips.join(""));
  });
  // clave de colores al inicio del módulo
  var top = document.getElementById("fichaTop");
  if (top && !document.getElementById("claveColores")) top.insertAdjacentHTML("beforeend", "<div id='claveColores' class='clave-colores'><span class='btn-anim muestra'>▶ rojo</span> se puede animar · <span class='inter muestra'>◉ naranja</span> se puede manipular (opciones, selectores, deslizadores, casillas, mapas y gráficas al pasar el cursor)</div>");
}
