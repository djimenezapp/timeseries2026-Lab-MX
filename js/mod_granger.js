"use strict";
function pasoGR() {
  var E = PE, GR = E.granger, html = "";
  var pvr = function (p) { return p === null || p === undefined ? "—" : p < 0.001 ? "&lt; 0.001" : fmt(p, 3); };
  var es = GR.series["Estado"], regs = GR.orden.filter(function (k) { return k !== "Estado"; });
  var nCD = regs.filter(function (k) { return GR.series[k].p_cd_holm < 0.05; }).length, nDC = regs.filter(function (k) { return GR.series[k].p_dc_holm < 0.05; }).length;
  html += "<h2 class='sec-eda w12'>1 · ¿Los casos anticipan las defunciones?</h2>";
  html += tarj("w7", "Valor p por rezago <small>escala logarítmica; la línea punteada es 0.05</small>", "<div class='ctl'><b>Serie:</b><select id='pe_gr'></select></div><div class='gr'><canvas id='gpe_gr'></canvas></div><p id='pe_gr_t'></p>");
  html += tarj("w5", "Resumen por región", tabla(["Región", "Rezago (sem.)", "Casos → def. p", "Def. → casos p"], GR.orden.map(function (k) { var g = GR.series[k]; return {cls: g.p_cd_holm < 0.05 && g.p_dc_holm >= 0.05 ? "sel" : "", celdas: [k, g.lag_aic, pvr(g.p_cd_holm), pvr(g.p_dc_holm)]}; }), [1, 2, 3]) +
    "<p class='nota'>Valores p con corrección de Holm para las " + (2 * GR.orden.length) + " pruebas. Fila verde: los casos preceden a las defunciones y no al revés. Series en logaritmo de (1 + conteo); en las que el ADF no rechaza la raíz unitaria se usó la primera diferencia (marcadas en el selector).</p>");
  html += tarj("w12", "Cómo leer esta sección", "<p>La prueba de Granger pregunta si los valores pasados de los casos ayudan a predecir las defunciones de hoy mejor que las defunciones pasadas por sí solas. En Oaxaca <b>los casos preceden a las defunciones</b> (en " + nCD + " de 8 regiones y en el estado), y <b>no ocurre lo contrario</b> (" + nDC + " de 8 regiones), lo que es coherente con un retraso entre contagio y muerte.</p>" +
    "<p class='nota'>Precedencia no es causa: Granger supone series estacionarias y relaciones lineales, y no considera variables omitidas (pruebas, vacunación, variantes).</p>");
  $("modulo").innerHTML = html;
  // ----- Granger -----
  $("pe_gr").innerHTML = GR.orden.map(function (k) { return "<option value='" + k + "'>" + k + (GR.series[k].dif ? " (diferenciada)" : "") + "</option>"; }).join("");
  function grDibuja() { var c = Chart.getChart ? Chart.getChart("gpe_gr") : null; if (c) c.destroy();
    var k = $("pe_gr").value, g = GR.series[k], lag = g.casos_def.map(function (r) { return r[0]; }), pl = function (a) { return a.map(function (r) { return Math.max(r[2], 1e-6); }); };
    graf("gpe_gr", { type: "line", data: { labels: lag, datasets: [
      { label: "casos → defunciones", data: pl(g.casos_def), borderColor: ROJO, backgroundColor: ROJO, tension: 0 },
      { label: "defunciones → casos", data: pl(g.def_casos), borderColor: AZUL, backgroundColor: AZUL, tension: 0 },
      { label: "p = 0.05", data: lag.map(function () { return 0.05; }), borderColor: "#777", borderDash: [5, 4], pointRadius: 0 }] },
      options: { scales: { x: { title: { display: true, text: "rezago (semanas)" } }, y: { type: "logarithmic", min: 1e-6, max: 1, title: { display: true, text: "valor p (prueba F)" } } } } });
    $("pe_gr_t").innerHTML = "<b>" + k + "</b>: rezago por AIC = " + g.lag_aic + " semanas. Casos → defunciones: p " + pvr(g.p_cd_holm) + " (Holm); defunciones → casos: p " + pvr(g.p_dc_holm) + ". " + (g.dif ? "Se usó la primera diferencia porque la serie en niveles no era estacionaria (ADF p = " + fmt(Math.max(g.adf_nivel[0], g.adf_nivel[1]), 3) + ")." : "La serie en niveles es estacionaria según el ADF."); }
  $("pe_gr").onchange = grDibuja; grDibuja();
}
