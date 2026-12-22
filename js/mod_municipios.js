"use strict";
function pasoMUN() {
  var S = ST, html = "";
  var VERDE = "#2E8A62", AZUL = "#1D5C74", ROJO = "#D0021B", NAR = "#B87423", GRIS = "#9AA59F";
  var enlace = function (href, txt) { return "<a class='btn sec' href='" + href + "'>" + txt + " ▸</a>"; };
  var olaDe = function (f) { for (var i = 0; i < S.olas.length; i++) if (f >= S.olas[i][1] && f <= S.olas[i][2]) return i; return -1; };
  var nOlas = S.olas.length, semOla = S.semana.map(olaDe);
  var sum = function (a) { return a.reduce(function (x, y) { return x + y; }, 0); };
  var fechaES = function (s) { var m = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"], d = s.split("-"); return +d[2] + " " + m[+d[1] - 1] + " " + d[0]; };
  var regiones = ["Estado"].concat(Object.keys(S.reg_inc));

  html += "<h2 class='sec-eda w12' id='pr_b'>1 · La región</h2>";
  html += tarj("w12", "Elige la región", "<div class='seg' id='pr_reg' style='flex-wrap:wrap'></div><div class='kpi-fila' id='pr_kb'></div>");
  html += tarj("w8", "La epidemia semana a semana <small class='lam'>casos y defunciones</small>", "<div class='gr alto'><canvas id='pr_s1'></canvas></div><p class='nota'>Las franjas de color son las olas de la epidemia. Las semanas van de lunes a domingo y la última completa termina el 25 de diciembre de 2022, así que los totales son un poco menores que los de la serie diaria.</p>");
  html += tarj("w4", "Las 8 regiones, comparables", "<div class='gr alto'><canvas id='pr_s2'></canvas></div><p class='nota'>Casos por 100 mil habitantes: corrige el tamaño de cada región.</p>");
  html += tarj("w7", "Modelo SEIRD: lo observado y lo modelado", "<div class='gr'><canvas id='pr_s3'></canvas></div><div class='kpi-fila' id='pr_kd'></div>");
  html += tarj("w5", "Cómo se trabajó la serie", "<div id='pr_tr'></div>");
  html += "<h2 class='sec-eda w12'>2 · El municipio</h2>";
  html += tarj("w12", "Elige el municipio <small class='lam'>548 con casos</small>", "<div class='ctl'><label for='pr_mun2'>Municipio:</label> <select id='pr_mun2'></select></div><div class='kpi-fila' id='pr_km'></div>");
  html += tarj("w7", "Serie semanal del municipio", "<div class='gr'><canvas id='pr_m1'></canvas></div>");
  html += tarj("w5", "¿Sigue a su región? Casos por 100 mil en cada ola", "<div class='gr'><canvas id='pr_m2'></canvas></div><div id='pr_mn'></div>");
  html += tarj("w12", "Qué se modela a cada nivel", "<div class='met' style='grid-template-columns:repeat(2,1fr)'><div><h3>Estado y región</h3>Series largas y con conteos altos: descripción, estacionariedad, componentes, ARIMA, suavización y SEIRD. Aquí sí se pronostica.</div><div><h3>Municipio</h3>Muchas semanas con cero casos: la serie es ruidosa. Se muestra tal cual y se compara con su región; el SEIRD de la región se reparte según los casos de cada municipio.</div></div><div class='btns' style='margin-top:8px'>" + enlace("#st-Estado", "Series de tiempo completas") + enlace("#et", "Análisis espacio-temporal") + "</div>");


  $("modulo").innerHTML = html;
  // ---- B: región ----
  var cB = null, cS2 = null, cS3 = null, regSel = "Estado", COLR = ["#1D5C74", "#2E8A62", "#B87423", "#D0021B", "#7B4FA0", "#00A3A3", "#8C6D00", "#555555"];
  var fechas = S.semana, ejeX = { ticks: { maxTicksLimit: 10, callback: function (v) { return fechas[v] ? fechas[v].slice(0, 7) : ""; } }, grid: { display: false } };
  function region(r) {
    regSel = r; var E = S.series[r], c = E.semanal.casos, d = E.semanal.def, pk = c.indexOf(Math.max.apply(null, c)), sd = S.seird[r], U = E.uno, A = E.arima;
    $("pr_kb").innerHTML = kpi(fmt(sum(c)), "casos en la región") + kpi(fmt(sum(d)), "defunciones") + kpi(fmt(c[pk]), "casos en la semana pico (" + fechaES(fechas[pk]) + ")", true) + kpi(fmt(E.desc["Casos diarios"].cv, 2), "variación diaria (CV): " + (E.desc["Casos diarios"].cv > 1 ? "muy irregular" : "moderada"));
    if (cB) cB.destroy();
    cB = graf("pr_s1", { data: { labels: fechas, datasets: [{ type: "bar", label: "casos", data: c, backgroundColor: AZUL + "AA", yAxisID: "y", order: 2 }, { type: "line", label: "defunciones", data: d, borderColor: ROJO, borderWidth: 2, pointRadius: 0, yAxisID: "y1", order: 1 }] },
      options: { plugins: { tooltip: { callbacks: { title: function (it) { return "Semana que terminó el " + fechaES(fechas[it[0].dataIndex]); } } } }, scales: { x: ejeX, y: { title: { display: true, text: "casos" } }, y1: { position: "right", grid: { drawOnChartArea: false }, title: { display: true, text: "defunciones" } } } }, plugins: [bandasOlas(fechas)] });
    if (cS2) cS2.destroy();
    cS2 = graf("pr_s2", { type: "line", data: { labels: fechas, datasets: Object.keys(S.reg_inc).map(function (k, i) { var s = k === r; return { label: k, data: S.reg_inc[k], borderColor: COLR[i], borderWidth: s ? 3.5 : 1, pointRadius: 0, tension: .2, hidden: false, order: s ? 0 : 1 }; }) }, options: { plugins: { legend: { position: "bottom", labels: { boxWidth: 10, font: { size: 11 } } } }, scales: { x: ejeX, y: { title: { display: true, text: "casos por 100 mil" } } } } });
    if (cS3) cS3.destroy();
    cS3 = graf("pr_s3", { type: "line", data: { labels: fechas.slice(0, sd.casos_obs.length), datasets: [{ label: "casos observados", data: sd.casos_obs, borderColor: GRIS, borderWidth: 1.6, pointRadius: 0 }, { label: "SEIRD", data: sd.casos_mod, borderColor: ROJO, borderWidth: 2.2, pointRadius: 0 }] }, options: { scales: { x: ejeX, y: { title: { display: true, text: "casos por semana" } } } }, plugins: [bandasOlas(fechas, false)] });
    $("pr_kd").innerHTML = kpi(fmt(sd.r2_casos, 2), "R² casos") + kpi(fmt(sd.r2_def, 2), "R² defunciones") + kpi(fmt(sd.R0, 2), "R₀ estimado") + kpi(fmt(100 * sd.ataque, 1) + " %", "tasa de ataque");
    var ing = Object.keys(U.met).filter(function (k) { return k.indexOf("Ingenuo") === 0; })[0], mejor = U.met[U.nA].MAE, ingMAE = U.met[ing].MAE, lbOK = A.lb.every(function (x) { return x[1] > 0.05; });
    var est = E.pruebas.filter(function (x) { return x[8] === "Estacionaria"; }).length;
    $("pr_tr").innerHTML = tabla(["Paso", "Qué se obtuvo"], [
      ["1 · Describir", "CV " + fmt(E.desc["Casos diarios"].cv, 2) + ", asimetría " + fmt(E.desc["Casos diarios"].asim, 1) + ": muchos días bajos y pocos muy altos"],
      ["2 · Estacionariedad", est + " de " + E.pruebas.length + " series transformadas pasan las pruebas (ADF, PP, KPSS)"],
      ["3 · Componentes", "Tendencia F<sub>T</sub> = " + fmt(E.stl.Ft, 2) + "; estacional F<sub>S</sub> = " + fmt(E.stl.Fs, 2)],
      ["4 · ARIMA", "(" + A.orden.join(",") + "), AIC " + fmt(A.aic, 1) + "; residuos " + (lbOK ? "sin autocorrelación (Ljung–Box)" : "con autocorrelación")],
      ["5 · Pronóstico", "Error medio (MAE) " + fmt(mejor, 1) + " contra " + fmt(ingMAE, 1) + " de repetir la semana anterior"]]) + "<div class='btns' style='margin-top:8px'>" + enlace("#st-" + encodeURIComponent(r), "Ver el análisis de " + r) + "</div>";
  }
  segmentado("pr_reg", regiones.map(function (r) { return [r, r]; }), region); region("Estado");

  // ---- B: municipio ----
  var conCasos = muni.filter(function (p) { return MUNSEM.c[p.CVEGEO]; }).sort(function (a, b) { return b.casos - a.casos; });
  $("pr_mun2").innerHTML = conCasos.map(function (p) { return "<option value='" + p.CVEGEO + "'" + (p.CVEGEO === "20067" ? " selected" : "") + ">" + escaparHTML(p.nom) + " (" + p.region + ") · " + fmt(p.casos) + " casos</option>"; }).join("");
  var cM1 = null, cM2 = null;
  function municipio(cve) {
    var p = porCve[cve], c = MUNSEM.c[cve], d = MUNSEM.d[cve], tot = sum(c), pk = c.indexOf(Math.max.apply(null, c)), semC = c.filter(function (x) { return x > 0; }).length;
    $("pr_km").innerHTML = kpi(fmt(tot), "casos en la serie") + kpi(fmt(sum(d)), "defunciones") + kpi(semC + " de " + c.length, "semanas con al menos un caso") + kpi(fmt(c[pk]), "casos en la semana pico (" + fechaES(fechas[pk]) + ")", true);
    if (cM1) cM1.destroy();
    cM1 = graf("pr_m1", { data: { labels: fechas, datasets: [{ type: "bar", label: "casos", data: c, backgroundColor: AZUL + "AA", yAxisID: "y", order: 2 }, { type: "line", label: "defunciones", data: d, borderColor: ROJO, borderWidth: 2, pointRadius: 0, yAxisID: "y1", order: 1 }] },
      options: { plugins: { tooltip: { callbacks: { title: function (it) { return "Semana que terminó el " + fechaES(fechas[it[0].dataIndex]); } } } }, scales: { x: ejeX, y: { title: { display: true, text: "casos" } }, y1: { position: "right", grid: { drawOnChartArea: false }, title: { display: true, text: "defunciones" } } } }, plugins: [bandasOlas(fechas)] });
    var porOla = function (v, f) { var o = []; for (var j = 0; j < nOlas; j++) o.push(0); v.forEach(function (x, i) { if (semOla[i] >= 0) o[semOla[i]] += x; }); return o; };
    var mo = porOla(c).map(function (x) { return 1e5 * x / p.PTOT20; }), ro = porOla(S.reg_inc[p.region]), nm = S.olas.map(function (o) { return o[0].replace(" (inicio)", ""); });
    if (cM2) cM2.destroy();
    cM2 = graf("pr_m2", { type: "bar", data: { labels: nm, datasets: [{ label: escaparHTML(p.nom), data: mo, backgroundColor: ROJO + "BB" }, { label: "Región " + p.region, data: ro, backgroundColor: GRIS }] }, options: { scales: { y: { title: { display: true, text: "casos por 100 mil" } } }, plugins: { legend: { position: "bottom" } } } });
    $("pr_mn").innerHTML = "<p class='nota'>" + (tot < 30 ? "<b>Pocos casos (" + tot + "):</b> la serie es ruidosa y una semana cambia mucho la forma. " : "") + "Si las barras rojas y grises tienen la misma forma, el municipio siguió el ritmo de su región; si no, tuvo su propia epidemia o menos pruebas.</p>";
  }
  $("pr_mun2").onchange = function () { municipio(this.value); }; municipio("20067");

}
