"use strict";
function pasoSX() {
  var D = SEX, P = D.par, MT = D.metricas, SR = D.serie, B = D.beta, TS = TESIS.seird, Tc = D.Tc, T = D.d.length, html = "";
  var NARANJA = "#D2601A", GRISC = "#8A8A8A";
  var xr = function (n) { return "<span class='xref' data-sec='" + n + "'>sección " + n + "</span>"; };
  var enlace = function (href, txt) { return "<a class='btn sec' href='" + href + "'>" + txt + " ▸</a>"; };
  var TIPOS = { lit: ["Fijado: literatura", AZUL], base: ["Calibrado con la base", VERDE], sup: ["Supuesto", GRISC], inf: ["Inferido de los datos", NARANJA] };
  var chip = function (k) { return "<span class='chip-sx' style='background:" + TIPOS[k][1] + "'>" + TIPOS[k][0] + "</span>"; };
  var corta = function (f) { return f.slice(2).replace(/^(\d\d)-(\d\d)-(\d\d)$/, function (_, a, b, c) { return c + "/" + b + "/" + a; }); };
  var PL = { id: "reservada", beforeDraw: function (ch) { var x = ch.scales.x, y = ch.chartArea; if (!y) return; var a = x.getPixelForValue(Tc), b = y.right;
      var c = ch.ctx; c.save(); c.fillStyle = "rgba(160,160,160,0.16)"; c.fillRect(a, y.top, b - a, y.bottom - y.top); c.strokeStyle = "#777"; c.setLineDash([4, 3]); c.beginPath(); c.moveTo(a, y.top); c.lineTo(a, y.bottom); c.stroke(); c.fillStyle = "#555"; c.font = "11px sans-serif"; c.fillText("ventana reservada", a + 5, y.top + 12); c.restore(); } };
  var ejeX = { ticks: { maxTicksLimit: 9, callback: function (v) { return D.fechas[v] ? D.fechas[v].slice(2, 7) : ""; } }, grid: { display: false } };

  html += tarj("w12", "En qué consiste", "<div class='met'><div><h3>Entradas</h3><ul><li>Defunciones diarias de Oaxaca del 17-feb-2020 al 30-jun-2021 (500 días, 4,158 defunciones)</li><li>La población del estado (4,132,148) y valores de la literatura</li></ul></div>" +
    "<div><h3>Cómo se hace</h3><ol><li>Se escribe el SEIRD con sus cinco ecuaciones</li><li>Se fijan cinco valores y se supone uno</li><li>Se infiere lo demás: la transmisión β de cada ventana de 28 días y los infecciosos iniciales</li><li>Se reservan los últimos 70 días y se compara con el pronóstico ingenuo</li><li>Se repite con otros supuestos y con orígenes móviles</li></ol></div>" +
    "<div><h3>Produce</h3><div class='produce'>una lista de qué sale de la literatura, qué sale de la base y qué sale del ajuste, con el efecto de cada supuesto</div></div>" +
    "<div><h3>Criterio de cierre</h3>Las cifras coinciden con el capítulo 5 de la tesis y la suma de los compartimentos se mantiene igual a N.</div></div>" +
    "<p class='nota'>Reimplementa el modelo del capítulo 5 (ecuaciones 5.1 a 5.7). La tesis no da el peso de suavizado λ ni la forma del retraso; aquí λ = " + D.lam + " y el retraso es una gamma de forma 2 y media 7 días. Con esos dos valores las cifras reproducen las de la tesis (" + xr(7) + ").</p>");

  // 1 · Ecuaciones
  html += "<h2 class='sec-eda w12'>1 · El modelo y sus compartimentos</h2>";
  html += tarj("w7", "Las cinco ecuaciones <small>cuánta gente entra o sale de cada compartimento por día</small>", tabla(["Compartimento", "Ecuación", "Qué dice"], [
    ["S · susceptibles", "dS/dt = −β(t)·S·I / N", "Salen los que se contagian: β(t) contactos eficaces por infeccioso y por día"],
    ["E · expuestos", "dE/dt = β(t)·S·I / N − σE", "Entran los contagiados; salen cuando termina la incubación (1/σ días)"],
    ["I · infecciosos", "dI/dt = σE − (γ + μ)I", "Entran al terminar la incubación; salen recuperados (γ) o fallecidos (μ)"],
    ["R · recuperados", "dR/dt = γI", "No pierden la inmunidad en este modelo"],
    ["D · fallecidos", "dD/dt = μI", "Es lo único que se compara con los datos"]]) +
    "<p class='nota'>Condición inicial: S₀ = N − E₀ − I₀ con E₀ = I₀ y R₀ = D₀ = 0. La suma S + E + I + R + D vale N en cada paso (error máximo " + MT.conserva.toExponential(1) + " personas). Número reproductivo de cada ventana: ℛ = β / (γ + μ).</p>");
  html += tarj("w5", "La pieza que enlaza la letalidad", "<div class='kpi-fila'>" + kpi(fmt(100 * P.c, 2) + " %", "letalidad c de la base (6,384 de 152,224)") + kpi(P.mu.toFixed(5), "μ = γ·c / (1 − c), por día") + "</div>" +
    "<p>La fracción que fallece entre los infectados es c = μ / (γ + μ). Por eso, al fijar c y γ, μ queda determinado. Con defunciones como único dato, β, γ y c no se pueden estimar a la vez: dos de ellos se fijan.</p>");

  // 2 · Calibrado e inferido
  html += "<h2 class='sec-eda w12'>2 · Qué se calibra y qué se infiere</h2>";
  html += tarj("w12", "Origen de cada valor del modelo <small>los cuatro colores se repiten en todo el módulo</small>", "<p>" + chip("lit") + " " + chip("base") + " " + chip("sup") + " " + chip("inf") + "</p>" + tabla(["Símbolo", "Significado", "Valor", "Origen"], [
    ["N", "Población de Oaxaca", fmt(P.N), chip("lit") + " Dato del artículo de GISLATAM 2025"],
    ["σ", "Inverso de la incubación", "1/5.2 = " + fmt(P.sigma, 3) + " por día", chip("sup") + " Incubación de 5.2 días (Li et al., 2020)"],
    ["γ", "Inverso de la duración infecciosa", fmt(P.gamma, 2) + " por día (10 días)", chip("lit") + " Artículo de GISLATAM 2025"],
    ["c", "Letalidad de los casos confirmados", fmt(P.c, 4), chip("base") + " Se calcula con la base de la DGE"],
    ["μ", "Salida de I hacia D", P.mu.toFixed(5) + " por día", chip("base") + " Derivado de c y γ (ecuación 5.3)"],
    ["w̄", "Retraso medio entre salir de I y registrarse la defunción", "7 días", chip("sup") + " Supuesto; se prueba con 0 y 14 días"],
    ["λ", "Penalización de saltos entre ventanas", String(D.lam), chip("sup") + " Supuesto de SIGES (la tesis no lo da)"],
    ["β₁ … β₁₆", "Transmisión en cada ventana de 28 días", "ℛ de " + fmt(Math.min.apply(null, B.R), 2) + " a " + fmt(Math.max.apply(null, B.R), 2), chip("inf") + " Se estiman con las defunciones diarias"],
    ["I₀ = E₀", "Infecciosos al 17-feb-2020", fmt(P.I0, 2) + (P.I0_en_limite ? " (en el límite inferior, 0.1)" : ""), chip("inf") + " Se estima; ver el aviso abajo"]]) +
    "<p class='nota'>Los valores fijados no salen de estos datos: si cambian, cambia el resultado (" + xr(5) + "). Los inferidos sí salen de las defunciones: son " + B.k.length + " valores de β y uno de I₀. " + (P.I0_en_limite ? "I₀ llegó al límite inferior permitido: el inicio del modelo, 30 días antes de la primera defunción, es anterior al que mejor ajusta, y las primeras ventanas deben leerse con cautela." : "") + "</p>");
  html += tarj("w6", "Lo que se observa", tabla(["Dato", "Fuente"], [["Defunciones por día", "Base de la DGE: " + fmt(TS.def) + " en el horizonte"], ["Letalidad c", "6,384 defunciones entre 152,224 casos"], ["Población N", "4,132,148 habitantes"]]) +
    "<p>Solo las defunciones diarias entran al ajuste. Los casos confirmados no se usan: dependen de cuántas pruebas se hicieron.</p>");
  html += tarj("w6", "Lo que se infiere y nunca se observó", tabla(["Cantidad", "Valor en Oaxaca"], [["Infecciosos en el pico", fmt(Math.max.apply(null, SR.I), 0) + " personas (" + corta(MT.pico_I) + ")"], ["Infecciones acumuladas al 30-jun-2021", fmt(MT.inf_tot) + " (" + fmt(MT.ataque, 2) + " % de la población)"], ["Susceptibles al final", fmt(100 * SR.S[T - 1], 1) + " %"], ["ℛ máximo", fmt(MT.Rmax, 2)]]) +
    "<p>Son el resultado de ecuaciones y supuestos, no mediciones. Dependen de los valores fijados, en especial de c.</p>");

  // 3 · Calibración
  html += "<h2 class='sec-eda w12'>3 · Cómo se calibra</h2>";
  html += tarj("w7", "Modelo de observación y ajuste", tabla(["Pieza", "Qué hace"], [
    ["Defunciones esperadas", "mₜ = Σₖ wₖ · [D(t−k) − D(t−k−1)]: las defunciones que salen del modelo, repartidas con un retraso hasta su registro"],
    ["Ajuste", "mín Σ (√mₜ − √dₜ)² + λ Σ (log βₖ − log βₖ₋₁)²: la raíz estabiliza la varianza de los conteos y la penalización evita saltos bruscos"],
    ["Parámetros", "θ = [β₁, …, β₁₆, I₀]: 17 valores contra " + Tc + " días de datos"],
    ["Integración", "Runge–Kutta de cuarto orden con paso de 0.25 días"],
    ["Evaluación", "Los últimos " + (T - Tc) + " días no entran al ajuste; en ellos se mantiene el último β"]]) +
    "<p class='nota'>Con un β por 28 días el modelo puede reproducir casi cualquier curva suave: un buen ajuste en la calibración no demuestra capacidad predictiva. Por eso importa la ventana reservada.</p>");
  html += tarj("w5", "Cifras de ajuste", "<div class='kpi-fila'>" + kpi(fmt(MT.mae_c, 2), "MAE calibración (defunciones por día)") + kpi(fmt(MT.mae_e, 2), "MAE ventana reservada") + kpi(fmt(MT.mase, 2), "MASE (menor que 1 = mejor que la escala ingenua)") + kpi(fmt(MT.pers, 2), "MAE de la persistencia", true) + "</div>");

  // 4 · Resultados
  html += "<h2 class='sec-eda w12'>4 · Lo observado frente a lo inferido</h2>";
  html += tarj("w12", "Curvas del modelo <small>azul = observado · naranja = inferido por el modelo · franja gris = ventana reservada</small>", "<div class='ctl'><span class='seg' id='sx_seg'></span></div><div class='gr alto'><canvas id='sx_g1'></canvas></div><p class='nota' id='sx_n1'></p>");
  html += tarj("w7", "La transmisión inferida en cada ventana <small>ℛ = β/(γ+μ), con intervalo aproximado del 95 %</small>", "<div class='gr alto'><canvas id='sx_g2'></canvas></div>" +
    "<p class='nota'>La banda es aproximada: se obtiene de la matriz de información de Gauss–Newton con varianza de Poisson para la raíz de los conteos (¼). No es el intervalo del capítulo 5. En la primera ventana, con I₀ en su límite, no debe interpretarse.</p>");
  html += tarj("w5", "Lectura", "<ul class='lista-sx'><li>ℛ empieza en " + fmt(B.R[0], 1) + ", baja a " + fmt(Math.min.apply(null, B.R.slice(0, 8)), 1) + " hacia mediados de 2020, vuelve a superar 1 desde finales de octubre y baja de nuevo en enero de 2021.</li><li>El máximo de infecciosos ocurre el " + corta(MT.pico_I) + ".</li><li>Esa secuencia coincide con las dos primeras olas del país.</li></ul>");

  // 5 · Sensibilidad
  html += "<h2 class='sec-eda w12'>5 · Qué no identifican los datos</h2>";
  html += tarj("w12", "Se cambia un valor fijado y se vuelve a calibrar <small>cada escenario es un ajuste nuevo</small>", "<div class='ctl'><span class='seg' id='sx_seg2'></span></div><div class='gr alto'><canvas id='sx_g3'></canvas></div><p class='nota' id='sx_n3'></p>");
  html += tarj("w6", "El ajuste no cambia", "<div class='gr' style='height:260px'><canvas id='sx_g4'></canvas></div>");
  html += tarj("w6", "La tasa de ataque sí cambia", "<div class='gr' style='height:260px'><canvas id='sx_g5'></canvas></div>");
  var sens = D.sens, ts = {}; TS.sens.forEach(function (r) { ts[r[0]] = r; });
  html += tarj("w12", "Los nueve escenarios <small>SIGES frente a la tesis (cuadro 5.5)</small>", "<div id='sx_tab'></div>");

  // 6 · Origen móvil
  html += "<h2 class='sec-eda w12'>6 · Pronóstico con origen móvil</h2>";
  html += tarj("w12", "¿Qué pasa si se calibra con datos hasta una fecha y se pronostica lo siguiente? <small>cada origen vuelve a calibrar y mantiene el último β durante 28 días</small>", "<div class='ctl'><span class='seg' id='sx_seg3'></span></div><div class='gr alto'><canvas id='sx_g6'></canvas></div><div id='sx_t6'></div><p class='nota' id='sx_n6'></p>");
  html += tarj("w12", "Resumen de los " + D.origenes.length + " orígenes <small>error del modelo ÷ error de la persistencia, por semana pronosticada; menor que 1 es mejor que la persistencia</small>", "<div id='sx_res'></div><p class='nota' id='sx_n7'></p>");

  // 7 · Comparación con la tesis
  html += "<h2 class='sec-eda w12'>7 · Cifras de SIGES frente a la tesis</h2>";
  html += tarj("w12", "Cuadro 5.4 de la tesis y esta reimplementación", tabla(["Medida", "Tesis", "SIGES"], [
    ["MAE de calibración (defunciones/día)", fmt(TS.mae_cal, 2), fmt(MT.mae_c, 2)], ["RMSE de calibración", fmt(TS.rmse_cal, 2), fmt(MT.rmse_c, 2)], ["MAE de evaluación", fmt(TS.mae_ev, 2), fmt(MT.mae_e, 2)],
    ["RMSE de evaluación", fmt(TS.rmse_ev, 2), fmt(MT.rmse_e, 2)], ["MASE de evaluación", fmt(TS.mase, 2), fmt(MT.mase, 2)], ["MAE de la persistencia", fmt(TS.persistencia, 2), fmt(MT.pers, 2)],
    ["Tasa de ataque (%)", fmt(TS.ataque, 2), fmt(MT.ataque, 2)], ["ℛ máximo (escenario base)", fmt(TS.sens[0][5], 2), fmt(MT.Rmax, 2)]], [1, 2]) +
    "<p class='nota'>Las diferencias de una o dos centésimas vienen de que la tesis no publica λ ni la forma del retraso. Las conclusiones son las mismas.</p>");

  html += tarj("w12", "Límites", "<ul class='lista-sx'><li>Un solo dato (defunciones) y 17 parámetros: sin los valores fijados, el modelo no tiene solución única.</li><li>La tasa de ataque de " + fmt(MT.ataque, 1) + " % aplica la letalidad de los casos confirmados a todas las infecciones; con subregistro, la tasa real es mayor.</li><li>Mezcla homogénea y población cerrada: no describe diferencias entre municipios.</li><li>Mantener β constante solo funciona en descenso; el pronóstico falla ante un cambio de tendencia (" + xr(6) + ").</li></ul>" +
    "<div class='btns'>" + enlace("#st-Estado", "Series de tiempo y SEIRD por región") + "</div>");
  $("modulo").innerHTML = html;

  // ---- 4 · curvas ----
  var obs = D.d, vistas = [["dia", "Defunciones por día"], ["acu", "Defunciones acumuladas"], ["I", "Infecciosos I(t)"], ["inf", "Infecciones acumuladas"], ["S", "Susceptibles %"], ["Rt", "Rₜ"]], g1 = null;
  var TX = { dia: "Las defunciones observadas son datos; la curva del modelo es el resultado del ajuste. Dentro de la franja gris el modelo no vio los datos.", acu: "Las defunciones acumuladas observadas y las del modelo casi coinciden: el modelo reproduce el total.", I: "Infecciosos: no se observan. Es lo que el modelo necesita para producir esas defunciones, con c = " + fmt(100 * P.c, 2) + " % y γ = 0.1.",
    inf: "Infecciones acumuladas: inferidas. Dependen directamente de la letalidad supuesta.", S: "Susceptibles: la fracción de la población que no se ha infectado, inferida. Cambia poco porque la tasa de ataque es baja.", Rt: "Rₜ = ℛ(t) · S/N, inferido. Cruza 1 hacia junio de 2020, vuelve a superarlo desde finales de octubre y baja de 1 en enero de 2021." };
  function dib1(v) {
    var ds = [], tit = "";
    if (v === "dia") ds = [{ label: "Observado", data: obs, borderColor: AZUL, backgroundColor: AZUL + "55", borderWidth: 1, pointRadius: 1.6, showLine: false }, { label: "Modelo (inferido)", data: SR.m, borderColor: NARANJA, borderWidth: 2.4, pointRadius: 0 }], tit = "defunciones por día";
    else if (v === "acu") ds = [{ label: "Observado", data: SR.Dobs, borderColor: AZUL, borderWidth: 2.4, pointRadius: 0 }, { label: "Modelo (inferido)", data: SR.Dm, borderColor: NARANJA, borderWidth: 2.4, borderDash: [6, 3], pointRadius: 0 }], tit = "defunciones acumuladas";
    else { var k = { I: [SR.I, "personas infecciosas"], inf: [SR.inf_acum, "personas infectadas"], S: [SR.S.map(function (x) { return 100 * x; }), "% susceptible"], Rt: [SR.Rt, "Rₜ"] }[v]; ds = [{ label: "Inferido", data: k[0], borderColor: NARANJA, borderWidth: 2.4, pointRadius: 0 }]; tit = k[1];
      if (v === "Rt") ds.push({ label: "Rₜ = 1", data: new Array(T).fill(1), borderColor: "#888", borderDash: [4, 4], borderWidth: 1, pointRadius: 0 }); }
    if (g1) g1.destroy();
    g1 = graf("sx_g1", { type: "line", data: { labels: D.fechas.map(function (f, i) { return i; }), datasets: ds }, plugins: [PL], options: { animation: false, plugins: { tooltip: { callbacks: { title: function (it) { return D.fechas[it[0].label]; } } } }, scales: { x: ejeX, y: { title: { display: true, text: tit }, beginAtZero: v !== "S" } } } });
    $("sx_n1").textContent = TX[v];
  }
  segmentado("sx_seg", vistas, dib1); dib1("dia");
  // ---- ℛ por ventana ----
  graf("sx_g2", { type: "line", data: { labels: B.ini.map(corta), datasets: [{ label: "ℛ inferido", data: B.R, borderColor: NARANJA, backgroundColor: NARANJA, borderWidth: 2.4, pointRadius: 3, fill: false },
      { label: "límite superior", data: B.R_hi, borderColor: "rgba(210,96,26,0)", backgroundColor: "rgba(210,96,26,0.18)", pointRadius: 0, fill: "+1" }, { label: "límite inferior", data: B.R_lo, borderColor: "rgba(210,96,26,0)", pointRadius: 0, fill: false },
      { label: "ℛ = 1", data: B.R.map(function () { return 1; }), borderColor: "#888", borderDash: [4, 4], borderWidth: 1, pointRadius: 0 }] }, options: { animation: false, plugins: { legend: { labels: { filter: function (i) { return i.text !== "límite inferior" && i.text !== "límite superior"; } } } }, scales: { y: { title: { display: true, text: "ℛ = β / (γ + μ)" }, beginAtZero: true }, x: { ticks: { maxRotation: 60 }, title: { display: true, text: "inicio de la ventana de 28 días" } } } } });
  // ---- 5 · sensibilidad ----
  var g3 = null, nombres = sens.map(function (s) { return s.nombre; });
  function dib3(i) {
    var s = sens[i], base = sens[0]; if (g3) g3.destroy();
    g3 = graf("sx_g3", { type: "line", data: { labels: D.fechas.map(function (f, k) { return k; }), datasets: [{ label: "Observado", data: obs, borderColor: AZUL, backgroundColor: AZUL + "55", pointRadius: 1.6, showLine: false }, { label: "Base", data: base.m, borderColor: i === 0 ? NARANJA : "#999", borderWidth: i === 0 ? 2.4 : 1.4, borderDash: i === 0 ? [] : [5, 3], pointRadius: 0 }].concat(i === 0 ? [] : [{ label: s.nombre, data: s.m, borderColor: NARANJA, borderWidth: 2.4, pointRadius: 0 }]) }, plugins: [PL], options: { animation: false, scales: { x: ejeX, y: { title: { display: true, text: "defunciones por día" }, beginAtZero: true } }, plugins: { tooltip: { callbacks: { title: function (it) { return D.fechas[it[0].label]; } } } } } });
    $("sx_n3").innerHTML = "<b>" + s.nombre + ":</b> σ = " + fmt(s.sigma, 3) + ", γ = " + fmt(s.gamma, 3) + ", c = " + fmt(s.c, 4) + ", retraso " + s.retraso + " d. MASE " + fmt(s.mase, 2) + " · tasa de ataque " + fmt(s.ataque, 2) + " % · ℛ máximo " + fmt(s.Rmax, 2) + ". La curva de defunciones apenas se distingue de la base; lo que cambia es lo inferido.";
    document.querySelectorAll("#sx_tab tr").forEach(function (tr, k) { tr.classList.toggle("sel", k === i + 1); });
  }
  segmentado("sx_seg2", sens.map(function (s, i) { return [i, s.nombre]; }), function (v) { dib3(+v); });
  graf("sx_g4", { type: "bar", data: { labels: nombres, datasets: [{ data: sens.map(function (s) { return s.mase; }), backgroundColor: AZUL + "CC" }] }, options: { indexAxis: "y", plugins: { legend: { display: false } }, scales: { x: { min: 0, max: 1, title: { display: true, text: "MASE (ventana reservada)" } } } } });
  graf("sx_g5", { type: "bar", data: { labels: nombres, datasets: [{ data: sens.map(function (s) { return s.ataque; }), backgroundColor: sens.map(function (s, i) { return i === 0 ? NARANJA : NARANJA + "99"; }) }] }, options: { indexAxis: "y", plugins: { legend: { display: false } }, scales: { x: { min: 0, title: { display: true, text: "tasa de ataque (%)" } } } } });
  $("sx_tab").innerHTML = tabla(["Escenario", "MAE eval.", "MASE", "Ataque %", "ℛ máx.", "Tesis: MASE", "Tesis: ataque %", "Tesis: ℛ máx."], sens.map(function (s) { var t = ts[s.nombre] || [];
    return [s.nombre, fmt(s.mae_e, 2), fmt(s.mase, 2), fmt(s.ataque, 2), fmt(s.Rmax, 2), t.length ? fmt(t[3], 2) : "—", t.length ? fmt(t[4], 2) : "—", t.length ? fmt(t[5], 2) : "—"]; }), [1, 2, 3, 4, 5, 6, 7]);
  dib3(0);
  // ---- 6 · origen móvil ----
  var OR = D.origenes, g6 = null;
  function dib6(i) {
    var o = OR[i]; if (g6) g6.destroy();
    var antes = 28, i0 = o.Tc - antes, xs = [], k;
    for (k = i0; k < o.Tc + 28; k++) xs.push(D.fechas[k].slice(5));
    g6 = graf("sx_g6", { type: "line", data: { labels: xs, datasets: [{ label: "Observado", data: obs.slice(i0, o.Tc + 28), borderColor: AZUL, backgroundColor: AZUL + "55", pointRadius: 2.4, showLine: false },
      { label: "Pronóstico con β constante", data: new Array(antes).fill(null).concat(o.pron), borderColor: NARANJA, borderWidth: 2.4, pointRadius: 0 },
      { label: "Persistencia (promedio de los últimos 7 días)", data: new Array(antes).fill(null).concat(new Array(28).fill(obs.slice(o.Tc - 7, o.Tc).reduce(function (a, b) { return a + b; }, 0) / 7)), borderColor: "#999", borderDash: [5, 3], borderWidth: 1.4, pointRadius: 0 }] },
      plugins: [{ id: "origen", beforeDraw: function (ch) { var x = ch.scales.x, a = ch.chartArea, c = ch.ctx, px = x.getPixelForValue(antes); c.save(); c.fillStyle = "rgba(160,160,160,0.16)"; c.fillRect(px, a.top, a.right - px, a.bottom - a.top); c.restore(); } }],
      options: { animation: false, scales: { x: { ticks: { maxTicksLimit: 10 } }, y: { beginAtZero: true, title: { display: true, text: "defunciones por día" } } } } });
    $("sx_t6").innerHTML = tabla(["Semana pronosticada", "MAE del modelo", "MAE de la persistencia", "¿Gana el modelo?"], o.sem.map(function (s, q) { return [String(q + 1), fmt(s[0], 2), fmt(s[1], 2), s[0] < s[1] ? "Sí" : "No"]; }), [1, 2]);
    $("sx_n6").innerHTML = "Se calibró con datos hasta el " + corta(o.fecha) + " (último ℛ = " + fmt(o.R_ult, 2) + "). MASE de las 4 semanas: " + fmt(o.mase, 2) + ".";
  }
  segmentado("sx_seg3", OR.map(function (o, i) { return [i, corta(o.fecha)]; }), function (v) { dib6(+v); }); dib6(0);
  var gana = 0, tot = 0;
  var rows = OR.map(function (o) { return { celdas: [corta(o.fecha)].concat(o.sem.map(function (s) { var r = s[0] / Math.max(s[1], 1e-9); tot++; if (r < 1) gana++; var col = r < 1 ? "rgba(0,104,74," + Math.min(0.55, (1 - r) * 0.9 + 0.1) + ")" : "rgba(208,2,27," + Math.min(0.55, (r - 1) * 0.35 + 0.1) + ")"; return "<span style='display:block;background:" + col + ";padding:2px 6px'>" + fmt(r, 2) + "</span>"; })) }; });
  $("sx_res").innerHTML = tabla(["Origen", "Semana 1", "Semana 2", "Semana 3", "Semana 4"], rows, [1, 2, 3, 4]);
  var peor = OR.reduce(function (a, o) { return o.sem[3][0] / o.sem[3][1] > a[0] ? [o.sem[3][0] / o.sem[3][1], o] : a; }, [0, null])[1];
  $("sx_n7").innerHTML = "El modelo gana a la persistencia en " + gana + " de " + tot + " combinaciones de origen y semana. Falla cuando la epidemia cambia de tendencia: con origen el " + corta(peor.fecha) + " el error de la semana 4 es " + fmt(peor.sem[3][0], 1) + " defunciones por día contra " + fmt(peor.sem[3][1], 1) + " de la persistencia. Mantener β constante no anticipa el aumento.";
}
