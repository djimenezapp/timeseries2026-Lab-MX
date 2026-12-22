"use strict";
function pasoMOD() {
  var html = "", AZ = "#2A6F97", VE = "#2E8A62", RO = "#C1121F", NA = "#D9822B", GR = "#8A948E", MO = "#7A3B69", T = TESIS;
  var sec = function (t) { html += "<h2 class='sec-eda w12'>" + t + "</h2>"; };
  var chip = function (t, c) { return "<span class='chip-sx' style='background:" + c + "'>" + t + "</span>"; };
  var NUES = chip("Esta tesis", MO);

  sec("1 · Pronóstico con series de tiempo");
  var TS = [
    ["COVID-19 Forecast Hub (Cramer et al., 2022)", "EE. UU.: muertes semanales por estado, abril de 2020 a octubre de 2021", "27 modelos con pronóstico completo y un conjunto", "Puntaje probabilístico", "El conjunto fue el más consistente; dos tercios de los modelos superaron al de referencia ingenuo"],
    ["Omicron global (Sci Rep, 2022)", "Casos diarios mundiales, nov. 2021 a feb. 2022", "ARIMA, regresión lineal múltiple y Prophet", "MAE, MAPE, RMSE", "ARIMA(7,1,0) fue el mejor de los tres"],
    ["Filipinas (DLSU, 2022)", "Casos de COVID-19 en Filipinas", "Suavizamiento exponencial, ARIMA y Prophet", "RMSE y MAPE", "Prophet superó a ARIMA"],
    [NUES + " SEIRD", "Oaxaca: defunciones diarias, 17-feb-2020 a 30-jun-2021", "SEIRD con β(t)", "MASE " + fmt(T.seird.mase, 2) + "; MAE " + fmt(T.seird.mae_ev, 2) + " en la evaluación", "Mejor que repetir el último valor (MASE < 1)"],
    [NUES + " ARIMA y Prophet", "Oaxaca: serie semanal del estado y de cinco regiones", "ARIMA(3,0,0) y Prophet", "Prophet, estado: MAE " + fmt(PROPHET.series.Estado.met_test.MAE, 0) + ", RMSE " + fmt(PROPHET.series.Estado.met_test.RMSE, 0), "Con estacionalidad anual el error es menor que sin ella (MAE sin ella: " + fmt(PROPHET.series.Estado.met_test_sin_anual.MAE, 0) + ")"]
  ];
  html += tarj("w12", "Estudios de pronóstico: datos, modelos y métrica " + chip("Series de tiempo", NA),
    tabla(["Estudio", "Datos", "Modelos", "Métrica", "Resultado"], TS.map(function (r, i) { return { cls: i >= 3 ? "sel" : "", celdas: r }; })) +
    "<p class='nota'>Los estudios sobre Prophet y ARIMA llegan a conclusiones contrarias, y eso es normal: depende de la serie, del tramo de prueba y de los hiperparámetros. Por eso la tesis compara los modelos en la misma serie, con la misma ventana y con MASE, que se interpreta sin importar la escala.</p>");
  html += tarj("w6", "Prophet en Oaxaca: el componente anual importa",
    "<div class='gr' style='height:300px'><canvas id='ea_ts'></canvas></div><p class='nota'>Error absoluto medio semanal en el tramo de prueba, con y sin estacionalidad anual, para el estado y para cinco regiones. En todas las series mostradas, quitar el componente anual aumenta el error.</p>");
  html += tarj("w6", "Qué aporta cada familia",
    "<ul class='lista-sx'>" +
    "<li><b>ARIMA / suavizamiento.</b> Rápidos, sin supuestos epidemiológicos; no explican por qué sube o baja la curva.</li>" +
    "<li><b>Prophet.</b> Tendencia por tramos, estacionalidades y días festivos; fácil de interpretar, sensible a los puntos de cambio: con la escala de cambio de la tesis el error de validación pasó de unos 1,000 a unos 20,700 al subir ese parámetro de 0.05 a 0.2.</li>" +
    "<li><b>Conjuntos (Forecast Hub).</b> Combinar muchos modelos da el pronóstico más estable; es la práctica de referencia en salud pública.</li>" +
    "<li><b>SEIRD.</b> Exige calibrar más parámetros, pero entrega cantidades con significado: reproducción efectiva, letalidad e infectados no observados.</li></ul>");

  // ---------------- 5 · Modelos compartimentales ----------------
  sec("2 · Modelos epidemiológicos con distintos compartimentos");
  var MOD = [
    { n: "SIR", ct: 3, c: ["S", "I", "R"], a: "Kermack y McKendrick (1927)", u: "Cuánto crece una epidemia y cuándo se agota; R₀ y tamaño final.", l: "Sin latencia: los contagiados infectan al instante." },
    { n: "SEIR", ct: 4, c: ["S", "E", "I", "R"], a: "Base de casi todos los modelos de COVID-19", u: "Añade el periodo de incubación (expuestos que aún no contagian).", l: "Sin muertes ni hospitales." },
    { n: "SEIRD", ct: 5, c: ["S", "E", "I", "R", "D"], a: "Esta tesis; Capistrán et al. (2021) con hospital", u: "Estima defunciones y la letalidad, que es lo que sí se observa con confiabilidad.", l: "Sin cuarentena ni estructura por edad." },
    { n: "SUQC", ct: 4, c: ["S", "U", "Q", "C"], a: "Zhao y Chen (2020)", u: "Separa infectados no aislados, aislados y confirmados para medir el efecto de las intervenciones.", l: "Ajusta casos confirmados, no defunciones." },
    { n: "SEIR + cuarentena", c: ["S", "E", "I", "R", "+ cuarentena"], a: "Peng et al. (2020); Wei et al. (2020, SEIR+Q con tres compartimentos en cuarentena)", u: "Incluye autoprotección y cuarentena; estima el tiempo de latencia y el de cuarentena.", l: "Más parámetros que datos en los primeros días." },
    { n: "SIDARTHE", ct: 8, c: ["S", "I", "D", "A", "R", "T", "H", "E"], a: "Giordano et al. (2020), Italia", u: "Distingue infectados sin síntomas detectados o no, enfermos graves; evalúa el efecto de medidas de población.", l: "8 compartimentos y muchos parámetros: requiere datos detallados por estado clínico." },
    { n: "SEIR por edad", c: ["S", "E", "I", "R", "× edad"], a: "Prem et al. (2020), Wuhan", u: "Usa matrices de contacto por edad para simular cierres de escuelas y trabajo.", l: "Necesita matrices de contacto del lugar." },
    { n: "Vacunación por edad y serología", c: ["S", "E", "I", "R", "V", "× edad"], a: "Bubar et al. (2021), Science", u: "Compara estrategias de prioridad de vacunación sobre muertes y transmisión.", l: "Depende de supuestos sobre eficacia y de inmunidad previa." }
  ];
  var MOS = 0;
  html += tarj("w7", "Compara los modelos " + chip("Compartimentos", MO),
    "<div id='ea_mod_b' class='seg' style='flex-wrap:wrap'></div><div id='ea_mod' style='margin-top:10px'></div>");
  html += tarj("w5", "Compartimentos por modelo",
    "<div class='gr' style='height:330px'><canvas id='ea_comp'></canvas></div><p class='nota'>Solo los modelos con un número fijo de compartimentos; los de cuarentena o por edad dependen de cómo se construyan. Más compartimentos describen mejor el proceso, pero exigen más parámetros que los datos pueden no identificar.</p>");
  html += tarj("w12", "Simulador: qué cambia al añadir compartimentos",
    "<p>Misma R₀, mismo periodo infeccioso, tres modelos. Mueve los controles y compara el pico de infectados y el momento en que ocurre.</p>" +
    "<div class='ctrl-fila' style='display:flex;gap:18px;flex-wrap:wrap'>" +
    "<label>R₀ = <b id='ea_r0_v'>2.5</b><br><input type='range' id='ea_r0' min='1.1' max='5' step='0.1' value='2.5'></label>" +
    "<label>Incubación = <b id='ea_inc_v'>5</b> días<br><input type='range' id='ea_inc' min='1' max='12' step='1' value='5'></label>" +
    "<label>Periodo infeccioso = <b id='ea_per_v'>7</b> días<br><input type='range' id='ea_per' min='3' max='21' step='1' value='7'></label>" +
    "<label>Letalidad = <b id='ea_let_v'>1</b> %<br><input type='range' id='ea_let' min='0.1' max='5' step='0.1' value='1'></label></div>" +
    "<div class='kpi-fila' id='ea_sim_k' style='margin-top:10px'></div>" +
    "<div class='gr' style='height:320px'><canvas id='ea_sim'></canvas></div>" +
    "<p class='nota'>Población de 100,000 y un infectado inicial, integración diaria. SIR no tiene incubación; SEIR y SEIRD sí. SEIRD añade las muertes (letalidad × recuperados), sin cambiar la dinámica de los infectados. No es un pronóstico: ilustra la estructura de cada modelo.</p>");


  $("modulo").innerHTML = html;
  var rg = ["Estado", "Valles Centrales", "Istmo", "Costa", "Papaloapan", "Mixteca"];
  graf("ea_ts", { type: "bar", data: { labels: rg, datasets: [
    { label: "con estacionalidad anual", data: rg.map(function (r) { return PROPHET.series[r].met_test.MAE; }), backgroundColor: AZ },
    { label: "sin estacionalidad anual", data: rg.map(function (r) { return PROPHET.series[r].met_test_sin_anual.MAE; }), backgroundColor: GR }] },
    options: { scales: { y: { type: "logarithmic", title: { display: true, text: "MAE semanal (casos)" } } } } });
  graf("ea_comp", { type: "bar", data: { labels: MOD.filter(function (m) { return m.ct; }).map(function (m) { return m.n; }), datasets: [{ data: MOD.filter(function (m) { return m.ct; }).map(function (m) { return m.ct; }), backgroundColor: MOD.filter(function (m) { return m.ct; }).map(function (m) { return m.n === "SEIRD" ? MO : AZ; }) }] },
    options: { indexAxis: "y", plugins: { legend: { display: false } }, scales: { x: { title: { display: true, text: "compartimentos" }, ticks: { precision: 0 } } } } });

  // ---------- comparador de modelos ----------
  segmentado("ea_mod_b", MOD.map(function (m, i) { return [String(i), m.n]; }), function (x) { MOS = +x; pintaMod(); });
  function pintaMod() {
    var m = MOD[MOS];
    $("ea_mod").innerHTML = "<div style='font-size:20px;letter-spacing:1px;margin:6px 0'>" + m.c.map(function (c) { return "<span class='chip-sx' style='background:" + (c === "D" && m.n === "SEIRD" ? RO : MO) + "'>" + c + "</span>"; }).join(" → ") + "</div>" +
      "<p><b>Fuente:</b> " + m.a + "</p><p><b>Para qué sirve:</b> " + m.u + "</p><p><b>Límite:</b> " + m.l + "</p>";
  }
  pintaMod();

  // ---------- simulador ----------
  function sim() {
    var R0 = +$("ea_r0").value, inc = +$("ea_inc").value, per = +$("ea_per").value, let_ = +$("ea_let").value / 100, N = 100000, dias = 300;
    $("ea_r0_v").textContent = R0; $("ea_inc_v").textContent = inc; $("ea_per_v").textContent = per; $("ea_let_v").textContent = fmt(100 * let_, 1);
    var b = R0 / per, g = 1 / per, s = 1 / inc;
    var S = N - 1, I = 1, R = 0, a = [], E = 0, S2 = N - 1, E2 = 0, I2 = 1, R2 = 0, D2 = 0, Ib = [], Ic = [], Dd = [], lab = [];
    var Sa = N - 1, Ia = 1, Ra = 0;
    for (var t = 0; t <= dias; t++) {
      lab.push(t); a.push(Ia); Ib.push(I2); Dd.push(D2);
      var ni = b * Sa * Ia / N; Sa -= ni; Ia += ni - g * Ia; Ra += g * Ia;
      var n2 = b * S2 * I2 / N, ex = s * E2, rc = g * I2;
      S2 -= n2; E2 += n2 - ex; I2 += ex - rc; R2 += rc * (1 - let_); D2 += rc * let_;
    }
    var pk = function (v) { var m = Math.max.apply(null, v); return [m, v.indexOf(m)]; };
    var pA = pk(a), pB = pk(Ib);
    $("ea_sim_k").innerHTML = kpi(fmt(pA[0], 0) + " (día " + pA[1] + ")", "pico de infectados en SIR") + kpi(fmt(pB[0], 0) + " (día " + pB[1] + ")", "pico de infectados en SEIR y SEIRD", true) + kpi(fmt(D2, 0), "muertes acumuladas en SEIRD") + kpi(fmt(100 * (N - S2) / N, 0) + " %", "población que se infectó");
    if (window.simEA) { simEA.data.labels = lab; simEA.data.datasets[0].data = a; simEA.data.datasets[1].data = Ib; simEA.data.datasets[2].data = Dd; simEA.update("none"); }
    else window.simEA = graf("ea_sim", { type: "line", data: { labels: lab, datasets: [
      { label: "Infectados · SIR", data: a, borderColor: GR, backgroundColor: GR, pointRadius: 0, borderWidth: 2 },
      { label: "Infectados · SEIR / SEIRD", data: Ib, borderColor: AZ, backgroundColor: AZ, pointRadius: 0, borderWidth: 2 },
      { label: "Muertes acumuladas · SEIRD", data: Dd, borderColor: RO, backgroundColor: RO, pointRadius: 0, borderWidth: 2, yAxisID: "y2" }] },
      options: { animation: false, interaction: { mode: "index", intersect: false }, scales: { x: { title: { display: true, text: "día" }, ticks: { maxTicksLimit: 12 } }, y: { title: { display: true, text: "infectados" } }, y2: { position: "right", grid: { drawOnChartArea: false }, title: { display: true, text: "muertes" } } } } });
  }
  window.simEA = null;
  ["ea_r0", "ea_inc", "ea_per", "ea_let"].forEach(function (id) { $(id).oninput = sim; });
  sim();
}
