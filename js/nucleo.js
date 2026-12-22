"use strict";
// Núcleo: utilidades de tablas, gráficas y mapas compartidas por los módulos.
var R = RESULTADOS;
Chart.defaults.font.family = "Segoe UI, system-ui, sans-serif";
Chart.defaults.font.size = 12;
var muni = MUNICIPIOS.features.map(function (f) { return f.properties; });
function fmt(v, d) {
  if (v === null || v === undefined || v === "" || isNaN(v)) return "—";
  return Number(v).toLocaleString("es-MX", { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 });
}
function escaparHTML(s) {
  return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; });
}
var VERDE = "#00684A", VERDE_OSC = "#0B3B2C", ACENTO = "#E9A23B", ROJO = "#D0021B", AZUL = "#2166AC", GRIS = "#5A5A5A";
var COL_REGION = { "Cañada": "#7B4FA0", "Costa": "#1D8FB8", "Istmo": "#D0021B", "Mixteca": "#B87423", "Papaloapan": "#2E8A62",
  "Sierra Norte": "#4F6D7A", "Sierra Sur": "#9C6644", "Valles Centrales": "#E9A23B" };
function $(id) { return document.getElementById(id); }
function tarj(ancho, titulo, html, id) { return "<section class='tarj " + ancho + "'" + (id ? " id='" + id + "'" : "") + "><h2>" + titulo + "</h2>" + html + "</section>"; }
function kpi(v, t, rojo) { return "<div class='kpi" + (rojo ? " rojo" : "") + "'><b>" + v + "</b><small>" + t + "</small></div>"; }
function tabla(cab, filas, numCols) {
  numCols = numCols || [];
  return "<div class='tw'><table class='t'><thead><tr>" + cab.map(function (c, i) { return "<th" + (numCols.indexOf(i) >= 0 ? " class='n'" : "") + ">" + c + "</th>"; }).join("") +
    "</tr></thead><tbody>" + filas.map(function (f) {
      var cls = f.cls ? " class='" + f.cls + "'" : ""; var celdas = f.celdas || f;
      return "<tr" + cls + ">" + celdas.map(function (c, i) { return "<td" + (numCols.indexOf(i) >= 0 ? " class='n'" : "") + ">" + c + "</td>"; }).join("") + "</tr>";
    }).join("") + "</tbody></table></div>";
}
var porCve = {};
muni.forEach(function (p) { porCve[p.CVEGEO] = p; });
function graf(id, cfg) { cfg.options = Object.assign({ maintainAspectRatio: false, responsive: true }, cfg.options || {}); return new Chart($(id), cfg); }
function mapaMini(id, colorFn, opciones) {
  opciones = opciones || {};
  var fuente = new ol.source.Vector({ features: opciones.features ? opciones.features() : new ol.format.GeoJSON().readFeatures(MUNICIPIOS, { dataProjection: "EPSG:4326", featureProjection: "EPSG:3857" }) });
  var cache = {};
  var capa = new ol.layer.Vector({ source: fuente, style: function (f) {
    var c = capa.get("colorFn")(f.getProperties()) || "#E6E6E6";
    var kk = c + "|" + (ACCESIBLE ? PATRON_DE[c] : ""); if (!cache[kk]) cache[kk] = new ol.style.Style({ fill: new ol.style.Fill({ color: rellenoPatron(c) }), stroke: new ol.style.Stroke({ color: opciones.borde || "rgba(255,255,255,.85)", width: opciones.grosor || 0.5 }) });
    return cache[kk];
  } });
  capa.set("colorFn", colorFn);
  var el = $(id), tip = document.createElement("div"); tip.className = "tooltip"; tip.hidden = true; el.appendChild(tip);
  var map = new ol.Map({ target: id, layers: [capa], view: new ol.View({ center: [0, 0], zoom: 2 }),
    controls: ol.control.defaults.defaults({ rotate: false, attribution: false }).extend([new ol.control.ScaleLine()]) });
  map.getView().fit(fuente.getExtent(), { padding: [12, 12, 12, 12] }); MAPAS_ACTIVOS.push(map);
  map.on("pointermove", function (e) {
    var f = map.forEachFeatureAtPixel(e.pixel, function (x) { return x; });
    if (f && opciones.tip) { tip.innerHTML = opciones.tip(f.getProperties()); tip.style.left = (e.pixel[0] + 12) + "px"; tip.style.top = (e.pixel[1] + 8) + "px"; tip.hidden = false; el.style.cursor = opciones.click ? "pointer" : ""; }
    else { tip.hidden = true; el.style.cursor = ""; }
  });
  if (opciones.click) map.on("singleclick", function (e) { var f = map.forEachFeatureAtPixel(e.pixel, function (x) { return x; }); if (f) opciones.click(f.getProperties()); });
  return { map: map, capa: capa, pintar: function (fn) { cache = {}; capa.set("colorFn", fn); capa.changed(); } };
}
function escala(cortes, colores) { return function (v) { if (v === null || v === undefined || isNaN(v)) return "#E6E6E6"; for (var i = 0; i < cortes.length; i++) if (v < cortes[i]) return colores[i]; return colores[colores.length - 1]; }; }
var ACCESIBLE = (typeof _ls === "function" && _ls("siges_patrones") === "si");
var PATRON_DE = {}, _patronCache = {}, _nPatron = 0;
function _claro(c) { var m = /^#?([0-9a-f]{6})$/i.exec(c || ""); if (!m) return true; var v = parseInt(m[1], 16), r = v >> 16, g = (v >> 8) & 255, b = v & 255; return (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.86; }
function registrarPatron(c) { if (PATRON_DE[c] === undefined && !_claro(c)) PATRON_DE[c] = _nPatron++ % 8; }
function lienzoPatron(c, k) {
  var cv = document.createElement("canvas"), t = 10; cv.width = cv.height = t; var x = cv.getContext("2d");
  x.fillStyle = c; x.fillRect(0, 0, t, t); x.strokeStyle = "rgba(255,255,255,.85)"; x.fillStyle = "rgba(255,255,255,.9)"; x.lineWidth = 1.6; x.beginPath();
  if (k === 0) { x.moveTo(0, t); x.lineTo(t, 0); } else if (k === 1) { x.moveTo(0, 0); x.lineTo(t, t); } else if (k === 2) { x.moveTo(0, t / 2); x.lineTo(t, t / 2); }
  else if (k === 3) { x.moveTo(t / 2, 0); x.lineTo(t / 2, t); } else if (k === 4) { x.moveTo(0, t); x.lineTo(t, 0); x.moveTo(0, 0); x.lineTo(t, t); }
  else if (k === 5) { x.arc(t / 2, t / 2, 1.8, 0, 2 * Math.PI); x.fill(); } else if (k === 6) { x.moveTo(0, t / 2); x.lineTo(t, t / 2); x.moveTo(t / 2, 0); x.lineTo(t / 2, t); }
  else { x.moveTo(0, t * 0.7); x.lineTo(t / 2, t * 0.3); x.lineTo(t, t * 0.7); }
  if (k !== 5) x.stroke(); return cv;
}
function rellenoPatron(c) { if (!ACCESIBLE || PATRON_DE[c] === undefined) return c; var key = c + PATRON_DE[c];
  if (!_patronCache[key]) { var cv = lienzoPatron(c, PATRON_DE[c]); _patronCache[key] = { pat: cv.getContext("2d").createPattern(cv, "repeat"), url: cv.toDataURL() }; } return _patronCache[key].pat; }
function urlPatron(c) { rellenoPatron(c); var k = c + PATRON_DE[c]; return _patronCache[k] ? _patronCache[k].url : null; }
function leyenda(id, items, sinPatron) {
  if (!sinPatron && items.length <= 10) items.forEach(function (it) { registrarPatron(it[0]); });
  $(id).innerHTML = items.map(function (it) { var u = (!sinPatron && ACCESIBLE && PATRON_DE[it[0]] !== undefined) ? urlPatron(it[0]) : null;
    return "<span><i style='background:" + it[0] + (u ? " url(" + u + ")" : "") + "'></i>" + it[1] + "</span>"; }).join("");
  if (ACCESIBLE && !sinPatron) MAPAS_ACTIVOS.forEach(function (m) { m.getLayers().forEach(function (l) { if (l.changed) l.changed(); }); });
}
function leyendaEscala(id, cortes, colores, d) {
  var it = colores.map(function (c, i) { return [c, i === 0 ? "< " + fmt(cortes[0], d) : i === colores.length - 1 ? "≥ " + fmt(cortes[i - 1], d) : fmt(cortes[i - 1], d) + "–" + fmt(cortes[i], d)]; });
  leyenda(id, it, true);
}
var VERDES = ["#F1F7F4", "#BFE0D0", "#6FB896", "#2E8A62", "#0B4F37"];
function segmentado(id, opciones, alCambiar) {
  var el = $(id); el.innerHTML = opciones.map(function (o, i) { return "<button data-v='" + o[0] + "'" + (i === 0 ? " class='act'" : "") + ">" + o[1] + "</button>"; }).join("");
  el.querySelectorAll("button").forEach(function (b) { b.onclick = function () { el.querySelectorAll("button").forEach(function (x) { x.classList.toggle("act", x === b); }); alCambiar(b.getAttribute("data-v")); }; });
}
if (window.ChartBoxPlot) Chart.register(ChartBoxPlot.BoxPlotController, ChartBoxPlot.BoxAndWiskers);
function cajas(id, etiquetas, stats, colores, o) {
  o = o || {};
  var log = o.log10, tick = function (v) { return log ? fmt(Math.pow(10, v), Math.pow(10, v) < 10 ? 1 : 0) : fmt(v, o.dec === undefined ? 1 : o.dec); };
  var ejeV = { title: { display: !!o.titulo, text: o.titulo }, ticks: { callback: function (v) { return tick(v); } } };
  if (o.min !== undefined) ejeV.min = o.min; if (o.max !== undefined) ejeV.max = o.max;
  var ejeC = { ticks: { autoSkip: false, font: { size: o.fuente || 11 } } };
  return graf(id, { type: "boxplot", data: { labels: etiquetas, datasets: [{ data: stats, backgroundColor: colores.map(function (c) { return c + "66"; }), borderColor: colores, borderWidth: 1.5,
      outlierBackgroundColor: colores.map(function (c) { return c + "99"; }), outlierRadius: 2.5, meanBackgroundColor: "#111", meanRadius: 2.5, itemRadius: 0 }] },
    options: { indexAxis: o.horizontal ? "y" : "x", plugins: { legend: { display: false }, tooltip: { callbacks: { label: function (c) {
        var b = stats[c.dataIndex]; return ["n = " + fmt(b.n), "mediana " + tick(b.median), "Q1–Q3 " + tick(b.q1) + " – " + tick(b.q3), "bigotes " + tick(b.min) + " – " + tick(b.max), "media " + tick(b.mean)]; } } } },
      scales: o.horizontal ? { x: ejeV, y: ejeC } : { y: ejeV, x: ejeC } } });
}
function bandasOlas(fechas, conTexto) {
  var cols = ["rgba(0,104,74,.08)", "rgba(29,92,116,.08)", "rgba(184,116,35,.10)", "rgba(208,2,27,.07)", "rgba(123,79,160,.08)", "rgba(90,90,90,.08)"];
  return { id: "bandasOlas", beforeDraw: function (ch) {
    var x = ch.scales.x, a = ch.chartArea, ctx = ch.ctx;
    ST.olas.forEach(function (o, i) {
      var i0 = fechas.findIndex(function (s) { return s >= o[1]; }), i1 = fechas.findIndex(function (s) { return s > o[2]; });
      if (i0 < 0) return; if (i1 < 0) i1 = fechas.length - 1;
      var x0 = x.getPixelForValue(i0), x1 = x.getPixelForValue(i1);
      ctx.save(); ctx.fillStyle = cols[i % 6]; ctx.fillRect(x0, a.top, x1 - x0, a.bottom - a.top);
      if (conTexto !== false) { ctx.fillStyle = "#444"; ctx.font = "10px Segoe UI"; ctx.fillText(o[0].replace(" (inicio)", ""), x0 + 3, a.top + 11); }
      ctx.restore();
    });
  } };
}
function correlograma(id, valores, banda, titulo, color) {
  return graf(id, { type: "bar", data: { labels: valores.map(function (v, i) { return i + 1; }), datasets: [
      { data: valores, backgroundColor: valores.map(function (v) { return Math.abs(v) > banda ? (color || VERDE) : "#B9C4BE"; }), barPercentage: .6 },
      { type: "line", data: valores.map(function () { return banda; }), borderColor: ROJO, borderDash: [4, 3], pointRadius: 0, borderWidth: 1 },
      { type: "line", data: valores.map(function () { return -banda; }), borderColor: ROJO, borderDash: [4, 3], pointRadius: 0, borderWidth: 1 }] },
    options: { plugins: { legend: { display: false }, title: { display: true, text: titulo } }, scales: { y: { min: -1, max: 1 }, x: { title: { display: true, text: "rezago k" } } } } });
}
var regionST = "Estado";
var REG_COL = function (r) { return r === "Estado" ? "#0B3B2C" : COL_REGION[r]; };
function pv(p) { return p === null || p === undefined ? "—" : p < 0.001 ? "&lt; 0.001" : "= " + fmt(p, 3); }
function sumar(a) { return a.reduce(function (s, v) { return s + (v || 0); }, 0); }
function formulaARMA(o, params) {
  var p = o[0], q = o[2], ar = "", ma = "";
  for (var i = 1; i <= p; i++) ar += " − φ" + "₁₂₃₄"[i - 1] + "B" + (i > 1 ? "⁰¹²³⁴"[i] : "");
  for (var j = 1; j <= q; j++) ma += " + θ" + "₁₂₃₄"[j - 1] + "B" + (j > 1 ? "⁰¹²³⁴"[j] : "");
  return (p ? "(1" + ar + ")" : "") + "(y<sub>t</sub> − μ) = " + (q ? "(1" + ma + ")" : "") + "ε<sub>t</sub>";
}
function simSEIRD(m, ajusteBeta) {
  var P = ST.seird_par, T = P.T, N = m.N, sub = Math.round(1 / P.dt), dt = P.dt;
  var S = N - m.E0, E = m.E0, I = 0, Rm = 0, inc = new Float64Array(T), Ii = new Float64Array(T), Sa = new Float64Array(T), Ea = new Float64Array(T), Ra = new Float64Array(T), k = 0;
  for (var t = 0; t < T; t++) {
    while (k < m.nudos.length - 2 && t > m.nudos[k + 1]) k++;
    var a = m.nudos[k], b = m.nudos[k + 1], w = b > a ? Math.min(1, Math.max(0, (t - a) / (b - a))) : 0;
    var beta = Math.exp(m.logb[k] * (1 - w) + m.logb[k + 1] * w) * (ajusteBeta ? ajusteBeta(t) : 1);
    for (var s = 0; s < sub; s++) { var nE = beta * S * I / N * dt, nI = P.sigma * E * dt, nR = P.gamma * I * dt; S -= nE; E += nE - nI; I += nI - nR; Rm += nR; inc[t] += nI; }
    Ii[t] = I; Sa[t] = S; Ea[t] = E; Ra[t] = Rm;
  }
  return { inc: inc, I: Ii, S: Sa, E: Ea, Rm: Ra };
}
function aSemanas(diario, semId, NW) { var o = new Array(NW).fill(0); for (var t = 0; t < diario.length; t++) if (semId[t] < NW) o[semId[t]] += diario[t]; return o; }
function textoPicos() {
  var S = ST, PE = S.picos_estado, sem = function (a, b) { return Math.round((new Date(a) - new Date(b)) / 6048e5); };
  var d1 = S.reg_lag.map(function (r) { return [r[0], sem(r[4][0], PE[0])]; }).sort(function (a, b) { return a[1] - b[1]; });
  var primeros = d1.filter(function (x) { return x[1] === d1[0][1]; }).map(function (x) { return x[0]; });
  var ult = d1.slice(-2);
  var d4 = S.reg_lag.map(function (r) { return Math.abs(sem(r[4][3], PE[3])); }), m4 = Math.max.apply(null, d4);
  return "Azul: la región llegó antes al pico; rojo: después. En la ola 1 el pico llegó primero a " + primeros.join(" y ") + " (" + Math.abs(d1[0][1]) + " semanas antes que el estatal) y al final a " +
    ult.map(function (x) { return x[0] + " (+" + x[1] + ")"; }).join(" y ") + ": la epidemia se difundió desde los centros urbanos. Con Ómicron (ola 4) todas las regiones alcanzaron el pico con a lo más " + m4 + " semana" + (m4 === 1 ? "" : "s") + " de diferencia.";
}
function tablaSES(filas, semanas) {
  return tabla(["t", "Semana", "D<sub>t</sub>", "F<sub>t</sub>", "D<sub>t</sub> − F<sub>t</sub>"], filas.map(function (f, i) { return [f[0], semanas[i].slice(5), fmt(f[1]), fmt(f[2], 1), fmt(f[3], 1)]; }), [0, 2, 3, 4]);
}
var MAPAS_ACTIVOS = [];
