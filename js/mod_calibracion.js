"use strict";
function pasoCAL() {
  var html = "", AZ = "#2A6F97", VE = "#2E8A62", RO = "#C1121F", NA = "#D9822B", MO = "#7B4FA0", GR = "#6B7A73", CA = "#8C5A1F";
  var C = CAL, ESC = C.esc, base = ESC[0], T0 = C.Tc, fechaC = C.fechas;
  var ORI = { "Artículo": AZ, "Base de datos": VE, "Derivado": GR, "Supuesto": NA, "Estimado": MO, "Preespecificado": RO, "Fijado": CA, "Decisión de diseño": "#4A6572" };
  var chip = function (o) { return "<span style='display:inline-block;padding:1px 9px;border-radius:10px;background:" + ORI[o] + ";color:#fff;font-size:11.5px;font-weight:600;white-space:nowrap'>" + o + "</span>"; };
  var sec = function (txt) { html += "<h2 class='sec-eda w12'>" + txt + "</h2>"; };

  html += tarj("w12", "En qué consiste", "<div class='met'><div><h3>Pregunta</h3>¿Cómo se ajustó, se calibró y se llegó a cada parámetro del SEIRD?</div>" +
    "<div><h3>Cómo se responde</h3><ol><li>Cada parámetro se clasifica por su origen: artículo, base de datos, supuesto, estimado, preespecificado o fijado</li><li>El SEIRD se vuelve a calibrar con las defunciones de Oaxaca, cambiando una decisión a la vez</li></ol></div>" +
    "<div><h3>Produce</h3><div class='produce'>una tabla de procedencia de los parámetros y las pruebas que muestran cuáles importan y cuáles los datos no pueden decidir</div></div>" +
    "<div><h3>Criterio de cierre</h3>La calibración base reproduce las cifras de la tesis: error de evaluación " + fmt(base.mae_e, 2) + " (tesis " + fmt(C.ref_tesis.mae_e, 2) + "), MASE " + fmt(base.mase, 2) + " y tasa de ataque " + fmt(base.ataque, 1) + " %.</div></div>");

  // ---------------- 1 ----------------
  sec("1 · De dónde sale cada parámetro");
  var PAR = [
    ["SEIRD", "N", "Población de Oaxaca", "4,132,148", "Artículo", "—"],
    ["SEIRD", "σ", "Inverso de la incubación", "1/5.2 d⁻¹", "Supuesto", "Sensibilidad en el módulo 4"],
    ["SEIRD", "γ", "Inverso de la duración infecciosa", "0.1 d⁻¹", "Artículo", "<span class='xref' data-sec='4'>sección 4</span>"],
    ["SEIRD", "c", "Letalidad", "0.0419", "Base de datos", "<span class='xref' data-sec='4'>sección 4</span>"],
    ["SEIRD", "μ", "Transición de I a D", "0.00438 d⁻¹", "Derivado", "μ = γc/(1 − c)"],
    ["SEIRD", "w̄", "Retraso medio entre morir y registrarse", "7 días", "Supuesto", "<span class='xref' data-sec='3'>sección 3</span>"],
    ["SEIRD", "β<sub>k</sub>", "Transmisión en cada ventana", "ventanas de 28 días", "Estimado", "<span class='xref' data-sec='3'>sección 3</span> y <span class='xref' data-sec='5'>sección 5</span>"],
    ["SEIRD", "I₀", "Infecciosos iniciales", "0.1 (límite inferior)", "Estimado", "<span class='xref' data-sec='4'>sección 4</span>"],
    ["SEIRD", "λ", "Penalización de saltos entre ventanas", "4 (SIGES)", "Supuesto", "El Cuadro 5.3 no lo lista; <span class='xref' data-sec='3'>sección 3</span>"],
    ["SEIRD", "T<sub>c</sub>", "Días de calibración y de evaluación", "430 y 70", "Decisión de diseño", "<span class='xref' data-sec='5'>sección 5</span>"]];
  var cuentaO = {}; PAR.forEach(function (p) { cuentaO[p[4]] = (cuentaO[p[4]] || 0) + 1; });
  var ordenO = Object.keys(ORI).filter(function (k) { return cuentaO[k]; });
  html += tarj("w8", "Procedencia de los parámetros <small>Cuadro 5.3 de la tesis y las decisiones del procedimiento</small>",
    tabla(["Modelo", "Símbolo", "Significado", "Valor", "Origen", "Dónde se prueba"], PAR.map(function (p) { return [p[0], p[1], p[2], p[3], chip(p[4]), p[5]]; }), []) +
    "<p class='nota'>Los ocho primeros renglones son el Cuadro 5.3 de la tesis. λ, el tamaño de ventana y la división 430 + 70 son decisiones del procedimiento (ecuación 5.5 y sección 5.7); el valor de λ no aparece en el cuadro.</p>");
  html += tarj("w4", "Cuántos parámetros tiene cada origen", "<div class='gr alto'><canvas id='cal_g0'></canvas></div><p class='nota'>Solo dos de los " + PAR.length + " se estiman con los datos; el resto viene de la literatura, de la base, de una decisión previa o de un supuesto.</p>");

  // ---------------- 2 ----------------
  sec("2 · Cómo se calibra el SEIRD");
  html += tarj("w5", "El procedimiento",
    "<ol class='lista-sx'><li><b>Se fijan</b> σ, γ, c y el retraso w̄. Con defunciones como único dato, β, γ y c no se pueden estimar por separado.</li>" +
    "<li><b>Se ajusta β por tramos de 28 días</b>, una ventana a la vez: cada ventana arranca con la solución de la anterior.</li>" +
    "<li><b>Se estima I₀</b> junto con las β.</li>" +
    "<li>Se minimiza <code>Σ(√m<sub>t</sub> − √d<sub>t</sub>)² + λ Σ(log β<sub>k</sub> − log β<sub>k−1</sub>)²</code>: la raíz evita que los picos dominen y la penalización evita saltos bruscos de β.</li>" +
    "<li><b>Se reservan 70 días</b>: en ellos se mantiene el último β y se mide el error contra la persistencia.</li></ol>" +
    "<div class='kpi-fila'>" + kpi(fmt(base.mae_c, 2), "error de calibración (430 d)") + kpi(fmt(base.mae_e, 2), "error de evaluación (70 d)", true) + kpi(fmt(base.pers, 2), "error de la persistencia") + kpi(fmt(base.mase, 2), "MASE") + "</div>");
  html += tarj("w7", "Prueba cualquier escenario <small>cada uno se vuelve a calibrar</small>",
    "<div class='ctl'><b>Escenario</b> <select id='cal_sel'>" + ESC.map(function (e, i) { return "<option value='" + i + "'>" + e.nombre + "</option>"; }).join("") + "</select></div>" +
    "<div class='gr alto'><canvas id='cal_g1'></canvas></div><div class='kpi-fila' id='cal_k1'></div>");

  // ---------------- 3 ----------------
  sec("3 · Pruebas de una decisión a la vez");
  var GRUPOS = { lambda: ["λ de la penalización", "valor de λ"], ventana: ["Tamaño de la ventana de β", "días por ventana"], retraso: ["Retraso medio", "días"] };
  html += tarj("w12", "Qué cambia al mover cada decisión", "<div class='seg' id='cal_sg'></div>" +
    "<div style='display:grid;grid-template-columns:1fr 1fr;gap:16px;align-items:start'><div><div class='gr alto'><canvas id='cal_g2'></canvas></div></div><div id='cal_t2'></div></div><p class='nota' id='cal_n2'></p>");

  // ---------------- 4 ----------------
  sec("4 · Lo que los datos no pueden decidir");
  html += tarj("w12", "Misma curva de defunciones, distinta epidemia", "<p style='font-size:14px'>Si la letalidad, la duración infecciosa o los infecciosos iniciales cambian, el modelo se vuelve a calibrar y reproduce casi la misma curva de defunciones. Lo que se mueve es la epidemia que implican: cuánta gente se infectó y qué tan alto fue ℛ. Por eso la tesis fija σ, γ y c y examina su efecto en lugar de estimarlos.</p>" +
    "<div class='seg' id='cal_sg2'></div><div style='display:grid;grid-template-columns:1fr 1fr;gap:16px;align-items:start'><div class='gr alto'><canvas id='cal_g3'></canvas></div><div id='cal_t3'></div></div><p class='nota' id='cal_n3'></p>");

  // ---------------- 5 ----------------
  sec("5 · ¿Predice o solo ajusta? Origen móvil");
  var OR = SEX.origenes, vence = [0, 1, 2, 3].map(function (s) { return OR.filter(function (o) { return o.sem[s][0] < o.sem[s][1]; }).length; });
  html += tarj("w8", "Se recalibra con datos hasta cada fecha y se pronostican 1 a 4 semanas", "<div class='gr alto'><canvas id='cal_g4'></canvas></div><p class='nota'>Cada punto es un origen distinto (de " + OR[0].fecha + " a " + OR[OR.length - 1].fecha + "). La persistencia repite el promedio de los últimos siete días.</p>");
  html += tarj("w4", "Cuántos orígenes gana el modelo", "<div class='kpi-fila'>" + [0, 1, 2, 3].map(function (s) { return kpi(vence[s] + " de " + OR.length, "semana " + (s + 1) + " adelante", s === 0); }).join("") + "</div><p style='font-size:13.5px'>El modelo mantiene el último β, así que no anticipa cambios de tendencia: cuando la epidemia cambia de dirección, un error alto es un límite del modelo y la tesis lo reporta como tal.</p>");

  // ---------------- 9 ----------------
  sec("6 · Lo que se fijó, lo que se estimó y sus límites");
  html += tarj("w12", "Resumen de la calibración", "<ul class='lista-sx'>" +
    "<li>Del SEIRD, dos parámetros se estiman (β por tramos e I₀); σ, γ, c y el retraso se fijan, porque con defunciones como único dato no se pueden identificar.</li>" +
    "<li>Los datos no deciden la letalidad: de 1 % a 10 %, el error de calibración casi no cambia (" + fmt(ESC.filter(function (e) { return e.grupo === "letalidad"; })[0].mae_c, 2) + " a " + fmt(ESC.filter(function (e) { return e.grupo === "letalidad"; }).slice(-1)[0].mae_c, 2) + ") y la tasa de ataque va de " + fmt(ESC.filter(function (e) { return e.grupo === "letalidad"; })[0].ataque, 1) + " % a " + fmt(ESC.filter(function (e) { return e.grupo === "letalidad"; }).slice(-1)[0].ataque, 1) + " %.</li>" +
    "<li>β debe variar: con un solo β el error de evaluación pasa de " + fmt(base.mae_e, 2) + " a " + fmt(ESC.filter(function (e) { return e.grupo === "ventana" && e.valor === 430; })[0].mae_e, 1) + ".</li>" +
    "<li>La penalización es necesaria: con λ = 0 el pronóstico de evaluación se dispara. Con λ = 16 y 64 el error de evaluación es menor que con λ = 4, pero elegirlo con esos 70 días mezclaría calibración y evaluación, así que se mantiene 4.</li>" +
    "<li>El retraso, el tamaño de ventana entre 14 y 42 días y las condiciones iniciales cambian poco el error de evaluación.</li>" +
    "<li>No se probó la incubación (σ) con esta batería; su sensibilidad está en el módulo 4.</li></ul>");

  $("modulo").innerHTML = html;

  // ---------------- gráficas ----------------
  graf("cal_g0", { type: "doughnut", data: { labels: ordenO, datasets: [{ data: ordenO.map(function (k) { return cuentaO[k]; }), backgroundColor: ordenO.map(function (k) { return ORI[k]; }) }] }, options: { plugins: { legend: { position: "bottom" } } } });
  var ZONA = { id: "zonaEval", beforeDatasetsDraw: function (ch) { var x = ch.scales.x, a = ch.chartArea; var px = x.getPixelForValue(T0); ch.ctx.save(); ch.ctx.fillStyle = "rgba(120,120,120,0.12)"; ch.ctx.fillRect(px, a.top, a.right - px, a.bottom - a.top); ch.ctx.restore(); } };
  var g1 = null, L500 = fechaC.slice(0, 500);
  var pintaG1 = function () {
    var e = ESC[+$("cal_sel").value]; if (g1) g1.destroy();
    g1 = graf("cal_g1", { type: "line", data: { labels: L500, datasets: [{ label: "Defunciones registradas", data: C.d, showLine: false, borderColor: "#222", backgroundColor: "#222", pointRadius: 1.4 },
      { label: e.nombre, data: e.m, borderColor: NA, borderWidth: 2.2, pointRadius: 0 }, { label: "Base de la tesis", data: base.m, borderColor: AZ, borderDash: [5, 3], borderWidth: 1.4, pointRadius: 0 }] },
      options: { animation: false, scales: { x: { ticks: { maxTicksLimit: 9, callback: function (v) { return L500[v] ? L500[v].slice(2, 10) : ""; } }, grid: { display: false } }, y: { beginAtZero: true, title: { display: true, text: "defunciones por día" } } } }, plugins: [ZONA] });
    $("cal_k1").innerHTML = kpi(fmt(e.mae_c, 2), "error de calibración") + kpi(fmt(e.mae_e, e.mae_e > 100 ? 0 : 2), "error de evaluación (70 d)", true) + kpi(fmt(e.mase, 2), "MASE") + kpi(fmt(e.ataque, 2) + " %", "tasa de ataque") + kpi(fmt(e.Rmax, 2), "ℛ máximo") + kpi(e.n_par, "parámetros estimados");
  };
  $("cal_sel").onchange = pintaG1; pintaG1();

  var fgrupo = function (g) { var l = ESC.filter(function (e) { return e.grupo === g; }); var b = JSON.parse(JSON.stringify(base)); b.valor = g === "lambda" ? C.lam : g === "ventana" ? C.win : g === "retraso" ? 7 : g === "letalidad" ? 0.0419 : g === "gamma" ? 10 : 0.1; b.nombre = "Base de la tesis"; b.esBase = true; l.push(b); l.sort(function (x, y) { return x.valor - y.valor; }); return l; };
  var eti = function (g, v) { return g === "letalidad" ? fmt(v * 100, 2) + " %" : g === "gamma" ? v + " d" : g === "I0" ? (v === 0.1 ? "libre (0.1)" : "I₀ = " + v) : g === "ventana" ? (v === 430 ? "β único" : v + " d") : g === "retraso" ? v + " d" : "λ = " + v; };
  var gA = null, gB = null;
  var pintaG2 = function (g) {
    var l = fgrupo(g), nm = l.map(function (e) { return eti(g, e.valor); }); if (gA) gA.destroy();
    gA = graf("cal_g2", { type: "bar", data: { labels: nm, datasets: [{ label: "Error de calibración", data: l.map(function (e) { return e.mae_c; }), backgroundColor: l.map(function (e) { return e.esBase ? "#7FB3D5" : "#BBD3E4"; }) },
      { label: "Error de evaluación (70 d)", data: l.map(function (e) { return e.mae_e; }), backgroundColor: l.map(function (e) { return e.esBase ? RO : "#E58A93"; }) }] },
      options: { plugins: { legend: { position: "bottom" } }, scales: { y: { type: "logarithmic", title: { display: true, text: "error absoluto medio (defunciones por día, escala log)" } } } } });
    $("cal_t2").innerHTML = tabla(["Escenario", "Parámetros", "Error calib.", "Error eval.", "MASE", "Ataque", "ℛ máx."], l.map(function (e) { return [e.esBase ? "<b>" + nm[l.indexOf(e)] + " (base)</b>" : nm[l.indexOf(e)], e.n_par, fmt(e.mae_c, 2), fmt(e.mae_e, e.mae_e > 100 ? 0 : 2), fmt(e.mase, 2), fmt(e.ataque, 1) + " %", fmt(e.Rmax, 2)]; }), [1, 2, 3, 4, 5, 6]);
    $("cal_n2").textContent = g === "lambda" ? "Sin penalización (λ = 0) el último β estimado extrapola una epidemia que casi infecta a toda la población y el error de evaluación se dispara. Con λ entre 1 y 64 el ajuste es estable; λ = 256 suaviza tanto que ya no sigue las olas. Con λ = 4 (base) el error de evaluación es de " + fmt(base.mae_e, 2) + "; valores de 16 a 64 lo bajan, pero escogerlos con esos 70 días usaría la evaluación para decidir." :
      g === "ventana" ? "Ventanas de 14 a 42 días dan errores parecidos; con 56 días el error de calibración sube ligeramente, y con un solo β (430 días) el ajuste falla incluso en la calibración: un valor único no reproduce varias olas." :
      "El retraso entre morir y registrarse cambia poco el error de evaluación; sin retraso (0 días) o con 14 días el resultado es parecido al de la base (7 días).";
  };
  var gRes = [["lambda", GRUPOS.lambda[0]], ["ventana", GRUPOS.ventana[0]], ["retraso", GRUPOS.retraso[0]]];
  segmentado("cal_sg", gRes, pintaG2); pintaG2("lambda");

  var pintaG3 = function (g) {
    var l = fgrupo(g), nm = l.map(function (e) { return eti(g, e.valor); }), campo = g === "letalidad" ? "ataque" : "Rmax", tit = g === "letalidad" ? "tasa de ataque (%)" : "ℛ máximo"; if (gB) gB.destroy();
    gB = graf("cal_g3", { data: { labels: nm, datasets: [{ type: "bar", label: "Error de calibración (eje izquierdo)", data: l.map(function (e) { return e.mae_c; }), backgroundColor: "#BBD3E4", yAxisID: "y" },
      { type: "line", label: tit + " (eje derecho)", data: l.map(function (e) { return e[campo]; }), borderColor: RO, backgroundColor: RO, borderWidth: 2.4, pointRadius: 4, yAxisID: "y1" }] },
      options: { plugins: { legend: { position: "bottom" } }, scales: { y: { beginAtZero: true, max: 3, title: { display: true, text: "error de calibración" } }, y1: { position: "right", beginAtZero: true, grid: { drawOnChartArea: false }, title: { display: true, text: tit } } } } });
    $("cal_t3").innerHTML = tabla(["Escenario", "Error calib.", "Error eval.", "Ataque", "ℛ máx.", "I₀"], l.map(function (e, i) { return [e.esBase ? "<b>" + nm[i] + " (base)</b>" : nm[i], fmt(e.mae_c, 2), fmt(e.mae_e, 2), fmt(e.ataque, 2) + " %", fmt(e.Rmax, 2), fmt(e.I0, 1)]; }), [1, 2, 3, 4, 5]);
    $("cal_n3").textContent = g === "letalidad" ? "La letalidad cambia la tasa de ataque en proporción inversa (más letal, menos infectados) y casi no mueve el error. Es el caso más claro de un parámetro que las defunciones no identifican: se toma de la base." :
      g === "gamma" ? "Una duración infecciosa corta con β grande y una larga con β pequeño producen curvas casi iguales: el error casi no cambia, pero ℛ máximo va de " + fmt(ESC.filter(function (e) { return e.grupo === "gamma"; })[0].Rmax, 2) + " a " + fmt(ESC.filter(function (e) { return e.grupo === "gamma"; }).slice(-1)[0].Rmax, 2) + ". Por eso γ se toma del artículo." :
      "Con I₀ entre 0.1 y 100 el error casi no cambia; a partir de 1,000 infecciosos iniciales la calibración empeora. La estimación libre llegó al límite inferior (0.1), es decir, los datos no piden más.";
  };
  segmentado("cal_sg2", [["letalidad", "Letalidad c"], ["gamma", "Duración infecciosa 1/γ"], ["I0", "Infecciosos iniciales I₀"]], pintaG3); pintaG3("letalidad");

  graf("cal_g4", { type: "line", data: { labels: OR.map(function (o) { return o.fecha.slice(2, 10); }), datasets: [
    { label: "Modelo, semana 1", data: OR.map(function (o) { return o.sem[0][0]; }), borderColor: AZ, borderWidth: 2.2 }, { label: "Persistencia, semana 1", data: OR.map(function (o) { return o.sem[0][1]; }), borderColor: AZ, borderDash: [4, 3], borderWidth: 1.4 },
    { label: "Modelo, semana 4", data: OR.map(function (o) { return o.sem[3][0]; }), borderColor: NA, borderWidth: 2.2 }, { label: "Persistencia, semana 4", data: OR.map(function (o) { return o.sem[3][1]; }), borderColor: NA, borderDash: [4, 3], borderWidth: 1.4 }] },
    options: { plugins: { legend: { position: "bottom" } }, scales: { x: { title: { display: true, text: "fecha de origen" } }, y: { beginAtZero: true, title: { display: true, text: "error absoluto medio (defunciones por día)" } } } } });

}
