"use strict";
// Portada, menú y apertura de módulos. La dirección lleva el módulo: #st-Mixteca, #sx, #gl…
var MODS = [
  { id: "st", grupo: "Describir y pronosticar", corto: "Series", sim: "yₜ", color: "#1D5C74", titulo: "Series de tiempo", datos: ["prophet", "seird_exp", "mun_semanal"], fn: pasoST,
    lead: "Componentes, estacionariedad, ACF y PACF, suavizamiento, ARIMA, Prophet, regresión con rezagos y SEIRD, para el estado y cada una de sus 8 regiones.", preg: "¿Cómo se mueve la epidemia y qué tan bien se pronostica?" },
  { id: "mun", grupo: "Describir y pronosticar", corto: "Municipios", sim: "mᵢ", color: "#2E8A62", titulo: "Regiones y municipios", datos: ["mun_semanal"], fn: pasoMUN,
    lead: "La curva semanal de cualquier municipio con casos, comparada por ola con la de su región.", preg: "¿Mi municipio siguió el ritmo de su región?" },
  { id: "gr", grupo: "Describir y pronosticar", corto: "Granger", sim: "→", color: "#3D4F7A", titulo: "Causalidad de Granger", datos: ["granger"], fn: pasoGR,
    lead: "Si el pasado de los casos ayuda a predecir las defunciones, y si ocurre al revés, en el estado y en cada región.", preg: "¿Los casos anticipan las defunciones?" },
  { id: "sx", grupo: "Modelar la epidemia", corto: "SEIRD", sim: "β(t)", color: "#A04A17", titulo: "SEIRD calibrado con defunciones", datos: ["seird_exp"], fn: pasoSX,
    lead: "Qué valores salen de la literatura, cuáles de los datos y cuáles se infieren; cuánto cambia el resultado con cada supuesto, y cómo pronostica con origen móvil.", preg: "¿Qué se midió y qué se infirió?" },
  { id: "cal", grupo: "Modelar la epidemia", corto: "Calibración", sim: "θ", color: "#7F5019", titulo: "Cómo se llegó a los parámetros", datos: ["seird_exp", "calib"], fn: pasoCAL,
    lead: "El SEIRD se vuelve a calibrar cambiando una decisión a la vez: penalización, ventana, retraso, letalidad, duración infecciosa y condición inicial.", preg: "¿Qué parámetros deciden los datos y cuáles no?" },
  { id: "gl", grupo: "Modelar la epidemia", corto: "Simulador", sim: "ℛ₀", color: "#6A4C93", titulo: "SEIRD con valores de la literatura", datos: ["gl_prophet", "seird_exp", "gl_seird_ext"], fn: pasoGL,
    lead: "El modelo del artículo de GIS-LATAM 2025 con dos simuladores, mapas por día, Prophet de cada compartimento y una animación de la pandemia completa.", preg: "¿Qué pasa si β no cambia en 500 días?" },
  { id: "et", grupo: "Tiempo y territorio", corto: "Espacio-tiempo", sim: "x, t", color: "#8C2D04", titulo: "Análisis espacio-temporal", datos: ["et"], fn: pasoET,
    lead: "Incidencia municipal en 37 periodos de 4 semanas, autocorrelación espacial a lo largo del tiempo, puntos calientes emergentes y conglomerados de Kulldorff.", preg: "¿Dónde y cuándo se concentraron los casos?" },
  { id: "mas", grupo: "Tiempo y territorio", corto: "Conglomerados", sim: "I(t)", color: "#7A4E2D", titulo: "Conglomerados semana a semana", datos: ["mas"], fn: pasoMAS,
    lead: "Réplica para Oaxaca del enfoque de Mas y Pérez-Vega (2021): I de Moran semanal, epidemias paralelas y qué distancia explica el contagio entre municipios.", preg: "¿Fue una sola epidemia o varias a la vez?" },
  { id: "mod", grupo: "Contexto", corto: "Panorama", sim: "vs", color: "#7A3B69", titulo: "Panorama de modelos", datos: ["prophet"], fn: pasoMOD,
    lead: "Estudios de pronóstico de COVID-19 y modelos epidemiológicos de SIR a SIDARTHE, comparados por sus compartimentos y con un simulador.", preg: "¿Cómo se compara con otros estudios?" }
];
var pasoActual = "inicio", _listos = {}, curvaP = null, regP = "Estado";
function cargarDatos(l) { return Promise.all(l.map(function (f) { return _listos[f] || (_listos[f] = new Promise(function (ok, mal) {
  var s = document.createElement("script"); s.src = "data/" + f + ".js"; s.onload = ok; s.onerror = function () { delete _listos[f]; mal(new Error("No se pudo cargar data/" + f + ".js")); }; document.head.appendChild(s); })); })); }
function limpiar() {
  detenerAnimacion(); if (_obsNum) _obsNum.disconnect();
  MAPAS_ACTIVOS.forEach(function (m) { try { m.setTarget(null); m.dispose(); } catch (e) {} }); MAPAS_ACTIVOS = [];
  Object.values(Chart.instances || {}).forEach(function (c) { c.destroy(); }); curvaP = null;
}
function ver(inicio) {
  ["portada", "indice"].forEach(function (i) { $(i).hidden = !inicio; }); ["banner", "modulo", "fichaTop", "fichaFin"].forEach(function (i) { if ($(i)) $(i).hidden = inicio; });
  if (inicio) $("barraVista").hidden = true;
  document.querySelectorAll("#nav a").forEach(function (a) { var act = a.dataset.id === pasoActual; a.classList.toggle("act", act); if (act) { a.setAttribute("aria-current", "page"); var n = $("nav"); n.scrollLeft = a.offsetLeft - n.offsetLeft - 24; } else a.removeAttribute("aria-current"); });
}
function abrir(id) {
  var m = MODS.filter(function (x) { return x.id === id; })[0]; pasoActual = id; limpiar(); ver(false);
  $("modulo").innerHTML = "<div class='tarj w12'>Cargando datos…</div>";
  cargarDatos(m.datos).then(function () {
    if (pasoActual !== id) return; limpiar(); PATRON_DE = {}; _nPatron = 0;
    document.documentElement.style.setProperty("--c", m.color); $("banner").style.setProperty("--c", m.color);
    $("pbNum").textContent = m.sim; $("pbEti").textContent = m.grupo; $("pbTit").textContent = m.titulo; $("pbLead").textContent = m.lead; document.title = m.titulo + " · COVID-19 en Oaxaca";
    m.fn(); aplicarAyuda(id); montarFicha(id); montarSecciones(id); numerar(id); montarReferencias(id); aplicarAnimaciones(id); ver(false); window.scrollTo(0, 0);
  }).catch(function (e) { $("modulo").innerHTML = "<div class='tarj w12'>" + escaparHTML(e.message) + "</div>"; if (window.console) console.error(e); });
}
function portada() {
  pasoActual = "inicio"; limpiar(); ver(true); document.title = "Series de tiempo de COVID-19 en Oaxaca";
  var regs = Object.keys(ST.series);
  $("pReg").innerHTML = regs.map(function (r) { return "<button data-r='" + r + "' aria-pressed='" + (r === regP) + "'>" + (r === "Estado" ? "Todo el estado" : r) + "</button>"; }).join("");
  $("pReg").querySelectorAll("button").forEach(function (b) { b.onclick = function () { regP = b.dataset.r; $("pReg").querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); dibujaP(); }; });
  dibujaP(); window.scrollTo(0, 0);
}
function dibujaP() {
  var S = ST.series[regP].semanal, sem = ST.semana, mx = Math.max.apply(null, S.casos), k = S.casos.indexOf(mx), M = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
  var fecha = function (s) { var d = s.split("-"); return +d[2] + " " + M[+d[1] - 1] + " " + d[0]; };
  var olas = { id: "olas", afterDatasetsDraw: function (ch) {   // nombre de cada ola sobre su máximo
    var x = ch.scales.x, y = ch.scales.y, c = ch.ctx, a = ch.chartArea; c.save(); c.textAlign = "center"; c.fillStyle = "#fff"; c.font = "500 " + (a.width < 520 ? 12 : 15) + "px Oswald, sans-serif";
    ST.olas.slice(0, 5).forEach(function (o, i) { var best = -1; sem.forEach(function (s, j) { if (s >= o[1] && s <= o[2] && (best < 0 || S.casos[j] > S.casos[best])) best = j; });
      if (best >= 0) c.fillText("Ola " + (i + 1), Math.min(Math.max(x.getPixelForValue(best), a.left + 24), a.right - 24), Math.max(y.getPixelForValue(S.casos[best]) - 10, a.top + 12)); }); c.restore(); } };
  if (curvaP) curvaP.destroy();
  curvaP = new Chart($("pCurva"), { type: "line", data: { labels: sem, datasets: [{ data: S.casos, borderColor: "#F2B544", backgroundColor: "rgba(242,181,68,.38)", borderWidth: 2.5, pointRadius: 0, pointHoverRadius: 5, fill: true, tension: .25 }] }, plugins: [olas],
    options: { maintainAspectRatio: false, animation: false, layout: { padding: { top: 26 } }, interaction: { mode: "index", intersect: false },
      plugins: { legend: { display: false }, tooltip: { callbacks: { title: function (t) { return "Semana que terminó el " + fecha(sem[t[0].dataIndex]); }, label: function (t) { return [fmt(t.parsed.y) + " casos", fmt(S.def[t.dataIndex]) + " defunciones"]; } } } },
      scales: { x: { grid: { display: false }, border: { color: "rgba(255,255,255,.4)" }, ticks: { color: "#DCEFE6", maxRotation: 0, autoSkip: false, callback: function (v) { var d = sem[v]; return v && d.slice(5, 7) === "01" && sem[v - 1].slice(5, 7) !== "01" ? d.slice(0, 4) : v === 0 ? "2020" : null; } } },
        y: { beginAtZero: true, border: { display: false }, grid: { color: "rgba(255,255,255,.14)" }, ticks: { color: "#DCEFE6", maxTicksLimit: 5, callback: function (v) { return fmt(v); } } } } } });
  $("pCif").innerHTML = [[fmt(sumar(ST.series[regP].diaria.casos)), "casos confirmados"], [fmt(sumar(ST.series[regP].diaria.def)), "defunciones"], [fmt(mx), "casos en la semana más alta, la que terminó el " + fecha(sem[k])]].map(function (c) { return "<div><dd>" + c[0] + "</dd><dt>" + c[1] + "</dt></div>"; }).join("");
}
(function () {
  $("nav").innerHTML = MODS.map(function (m) { return "<a href='#" + m.id + "' data-id='" + m.id + "'>" + m.corto + "</a>"; }).join("");
  var gs = []; MODS.forEach(function (m) { if (gs.indexOf(m.grupo) < 0) gs.push(m.grupo); });
  $("indice").innerHTML = gs.map(function (g) { return "<section><h2>" + g + "</h2><div>" + MODS.filter(function (m) { return m.grupo === g; }).map(function (m) { return "<a href='#" + m.id + "' style='--k:" + m.color + "'><b>" + m.preg + "</b><span>" + m.titulo + "</span><p>" + m.lead + "</p></a>"; }).join("") + "</div></section>"; }).join("");
  var ir = function (d) { var i = MODS.map(function (m) { return m.id; }).indexOf(pasoActual); location.hash = MODS[(i + d + MODS.length) % MODS.length].id; };
  $("pbAnt").onclick = function () { ir(-1); }; $("pbSig").onclick = function () { ir(1); };
  function leer() {
    var h = decodeURIComponent(location.hash.slice(1)), id = h.split("-")[0];
    if (id === "st") regionST = h.length > 3 ? h.slice(3) : regionST;
    if (MODS.some(function (m) { return m.id === id; })) abrir(id); else portada();
  }
  window.addEventListener("hashchange", leer); leer();
  if (document.fonts && document.fonts.load) document.fonts.load("500 15px Oswald").then(function () { if (curvaP) curvaP.update(); });
})();
