"use strict";
function pasoST() {
  if (!ST.series[regionST]) regionST = "Estado";
  var reg = regionST, S = ST.series[reg], M = ST.seird[reg], html = "";
  S.diaria.fecha = ST.fecha; S.semanal.semana = ST.semana;
  var nCasos = sumar(S.diaria.casos), nDef = sumar(S.diaria.def), esEstado = reg === "Estado";
  document.documentElement.style.setProperty("--c", REG_COL(reg)); $("banner").style.setProperty("--c", REG_COL(reg));
  $("pbTit").textContent = "Series de tiempo · " + (esEstado ? "Oaxaca" : reg);

  // ---- selector de región
  html += tarj("w12", "Elige la serie", "<div class='ctl reg-sel' id='selRegST'></div>" +
    "<div class='rejilla-movil' style='display:grid;grid-template-columns:320px 1fr;gap:16px;align-items:start'><div><div class='mini' id='mST' style='height:260px'></div><p style='font-size:12px;margin:4px 0 0'>Toca una región del mapa para analizarla.</p></div>" +
    "<div>" + tabla(["Serie", "Casos", "Defunciones", "ARIMA", "Ciclo (sem.)", "Fuerza estacional", "Rezago casos → muertes", "Ataque SEIRD", "R² SEIRD"],
      Object.keys(ST.series).map(function (r) { var A = ST.series[r], E = ST.seird[r], c = A.arima.raices.find(function (z) { return z[3]; });
        return { cls: r === reg ? "sel" : "", celdas: ["<a href='#st-" + encodeURIComponent(r) + "'>" + (r === "Estado" ? "Oaxaca (estado)" : r) + "</a>", fmt(sumar(A.diaria.casos)), fmt(sumar(A.diaria.def)), "(" + A.arima.orden.join(",") + ")", c ? fmt(c[3], 0) : "—", fmt(A.stl.Fs, 2), A.reg.k + " sem.", fmt(100 * E.ataque, 0) + " %", fmt(E.r2_casos, 2)] }; }), [1, 2, 4, 5, 6, 7, 8]) +
    "<p style='font-size:12px'>Ciclo: periodo implicado por las raíces complejas del ARIMA. Ataque: fracción de la población infectada al cierre de 2022 según el SEIRD (con ρ = " + fmt(M.rho, 2) + ").</p></div></div>");

  html += tarj("w12", "En qué consiste", "<div class='met'><div><h3>Entradas</h3><ul><li>Casos confirmados de la DGE · " + (esEstado ? "todo el estado" : "región " + reg) + ": " + fmt(nCasos) + " confirmados y " + fmt(nDef) + " defunciones</li><li>Fecha de inicio de síntomas y de defunción</li><li>Olas detectadas en la curva estatal</li></ul></div>" +
    "<div><h3>Cómo se hace</h3><ol><li>Exploración y componentes</li><li>Estacionariedad: ADF, Phillips–Perron, KPSS, Levene</li><li>Identificación: ACF, PACF y AIC (Box–Jenkins)</li><li>Estimación, diagnóstico y pronóstico</li><li>Prophet: tendencia por tramos y estacionalidades</li><li>Modelo mecanicista SEIRD con β(t)</li></ol></div>" +
    "<div><h3>Produce</h3><div class='produce'>ARIMA(" + S.arima.orden.join(",") + ") · Prophet · SEIRD · Rₜ(t) · IFR por ola</div></div>" +
    "<div><h3>Criterio de cierre</h3>Residuos de ruido blanco (Ljung–Box p &gt; 0.05); error fuera de muestra comparado con el pronóstico ingenuo; SEIRD que reproduce las olas.</div></div>");

  // 1 · La serie
  html += "<h2 class='sec-eda w12'>1 · Naturaleza y visualización de la serie</h2>";
  html += tarj("w8", "Casos y defunciones diarias <small>fecha de inicio de síntomas · fecha de defunción · promedio móvil de 7 días</small>", "<div class='gr alto'><canvas id='gs1'></canvas></div>");
  html += tarj("w4", "Medidas descriptivas", tabla(["Serie", "Media", "DE", "CV", "Asim.", "Máx"], Object.keys(S.desc).map(function (k) { var d = S.desc[k]; return [k, fmt(d.media, 1), fmt(d.de, 1), fmt(d.cv, 2), fmt(d.asim, 1), fmt(d.max)]; }), [1, 2, 3, 4, 5]) +
    "<p>CV de " + fmt(S.desc["Casos diarios"].cv, 1) + " y asimetría positiva: conteos con picos (olas). " + fmt(S.desc["Casos diarios"].ceros) + " días sin casos y " + fmt(S.desc["Defunciones diarias"].ceros) + " sin defunciones" + (S.desc["Defunciones diarias"].ceros > 500 ? ": en esta región la serie diaria de muertes es casi toda ceros, por eso se analiza la semanal." : ".") + "</p>");

  // 2 · Componentes
  var pat = S.stl.patron, dmax = pat.indexOf(Math.max.apply(null, pat)), dmin = pat.indexOf(Math.min.apply(null, pat)), DN = ["lunes", "martes", "miércoles", "jueves", "viernes", "sábado", "domingo"];
  html += "<h2 class='sec-eda w12'>2 · Componentes: tendencia, estacionalidad e irregular</h2>";
  html += tarj("w8", "Descomposición STL de log(1 + casos diarios) <small>periodo 7 días, robusta</small>", "<div class='gr bajo'><canvas id='gs2a'></canvas></div><div class='gr' style='height:150px'><canvas id='gs2b'></canvas></div><div class='gr' style='height:150px'><canvas id='gs2c'></canvas></div>");
  html += tarj("w4", "Fuerza de cada componente", "<div class='kpi-fila'>" + kpi(fmt(S.stl.Ft, 2), "tendencia F<sub>T</sub>") + kpi(fmt(S.stl.Fs, 2), "estacional F<sub>S</sub>") + "</div>" +
    "<div class='formula'>F<sub>T</sub> = máx(0, 1 − Var(R) / Var(T + R))<br>F<sub>S</sub> = máx(0, 1 − Var(R) / Var(S + R))</div><div class='gr bajo'><canvas id='gs2d'></canvas></div>" +
    "<p>El día con más inicios de síntomas es el <b>" + DN[dmax] + "</b> (+" + fmt(100 * (Math.exp(pat[dmax]) - 1), 0) + " % sobre la tendencia) y el de menos, el " + DN[dmin] + ". " +
    "La amplitud semanal " + (S.amp_nivel_r > 0.5 ? "crece con el nivel (r = " + fmt(S.amp_nivel_r, 2) + "): efecto <b>multiplicativo</b>, por eso se usa el logaritmo." : "no crece claramente con el nivel (r = " + fmt(S.amp_nivel_r, 2) + ").") + "</p>");
  var dowOK = function (a) { return a.every(function (b) { return b; }); };
  html += tarj("w6", "Día de la semana · casos <small>casos del día / promedio móvil de 7 días</small>", dowOK(S.dow.casos) ? "<div class='gr alto'><canvas id='gs3a'></canvas></div><p>Kruskal–Wallis p " + pv(S.dow_kw.casos) + (S.dow_kw.casos < 0.05 ? ": hay efecto del día de la semana, que es del registro y no del virus." : ": sin efecto claro del día de la semana.") + "</p>" : "<p>Pocos días con casos suficientes para comparar.</p>");
  html += tarj("w6", "Día de la semana · defunciones", dowOK(S.dow.def) ? "<div class='gr alto'><canvas id='gs3b'></canvas></div><p>Kruskal–Wallis p " + pv(S.dow_kw.def) + ".</p>" : "<p class='nota'>Con tan pocas defunciones diarias en " + reg + " no hay suficientes días con promedio móvil ≥ 3 para el diagrama de caja; agregar por semana es obligatorio.</p>");

  // 3 · Estacionariedad
  html += "<h2 class='sec-eda w12'>3 · Estacionariedad y sus pruebas estadísticas</h2>";
  html += tarj("w8", "Pruebas de raíz unitaria y de estacionariedad", tabla(["Serie", "n", "ADF", "p", "Phillips–Perron", "p", "KPSS", "p", "Decisión"],
      S.pruebas.map(function (r) { return { cls: r[8] === "Estacionaria" ? "" : "mal", celdas: [r[0], r[1], fmt(r[2], 2), fmt(r[3], 3), fmt(r[4], 2), fmt(r[5], 3), fmt(r[6], 3), (r[7] >= 0.1 ? "≥ " : "") + fmt(r[7], 2), r[8]] }; }), [1, 2, 3, 4, 5, 6, 7]) +
    "<div class='met' style='grid-template-columns:repeat(3,1fr);margin-top:8px'><div><h3>ADF y Phillips–Perron</h3>H₀: raíz unitaria. Se rechaza si p &lt; 0.05.</div><div><h3>KPSS</h3>H₀: estacionaria. Se rechaza si p &lt; 0.05.</div><div><h3>Decisión conjunta</h3>Estacionaria si ADF rechaza y KPSS no.</div></div>" +
    "<p class='nota'>En media la serie es estacionaria (cada ola regresa a la base); lo que no es constante es la varianza. Se modela log(1 + casos) con d = 0 y se compara con d = 1.</p>");
  html += tarj("w4", "Homocedasticidad <small>Levene entre trimestres</small>", tabla(["Serie", "p"], S.levene.map(function (r) { return { cls: r[1] < 0.05 ? "mal" : "", celdas: [r[0], pv(r[1]).replace("= ", "")] }; }), [1]) + "<div class='gr bajo'><canvas id='gs4'></canvas></div>");

  // 4 · ACF / PACF
  html += "<h2 class='sec-eda w12'>4 · Identificación: autocorrelación simple y parcial</h2>";
  html += tarj("w12", "Correlogramas <small>barras de color: fuera de la banda ±1.96/√n</small>", "<div class='ctl'><span class='seg' id='ss1'></span></div><div style='display:grid;grid-template-columns:1fr 1fr;gap:14px'><div class='gr'><canvas id='gs5a'></canvas></div><div class='gr'><canvas id='gs5b'></canvas></div></div><p id='ps5'></p>");

  // 5 · Suavizamiento
  var SU = S.suav;
  html += "<h2 class='sec-eda w12'>5 · Suavizamiento</h2>";
  html += tarj("w8", "Casos semanales y suavizados", "<div class='gr alto'><canvas id='gs6'></canvas></div>");
  html += tarj("w4", "Parámetros y error", tabla(["Método", "Parámetros", "SSE (miles)"], [
      ["Promedio móvil", "N = 3", fmt(SU.sse["Promedio móvil (N = 3)"] / 1e3, 0)], ["Suavización exponencial", "α = " + fmt(SU.alpha_ses, 2), fmt(SU.sse["Suavización exponencial simple"] / 1e3, 0)],
      ["Holt amortiguado", "α = " + fmt(SU.alpha_holt, 2) + ", β = " + fmt(SU.beta_holt, 2) + ", φ = " + fmt(SU.phi_holt, 2), fmt(SU.sse["Holt amortiguado"] / 1e3, 0)]], [2]) +
    "<div class='formula'>A<sub>t</sub> = α D<sub>t</sub> + (1 − α) A<sub>t−1</sub></div>" +
    "<p class='nota'>α óptimo = " + fmt(SU.alpha_ses, 2) + (SU.alpha_ses > 0.95 ? ": prácticamente no suaviza, la suavización exponencial equivale al pronóstico ingenuo." : ": la serie tiene suficiente ruido semanal como para que convenga promediar.") + "</p>");
  html += tarj("w12", "Suavización exponencial paso a paso <small>primeras semanas de la serie</small>", "<div style='display:grid;grid-template-columns:1fr 1fr;gap:14px'><div><b>α = 0.1</b>" + tablaSES(S.ses_mano.a01[0], S.ses_mano.semanas) + "<p>Pronóstico siguiente: <b>" + fmt(S.ses_mano.a01[1], 1) + "</b></p></div><div><b>α = 0.5</b>" + tablaSES(S.ses_mano.a05[0], S.ses_mano.semanas) + "<p>Pronóstico siguiente: <b>" + fmt(S.ses_mano.a05[1], 1) + "</b></p></div></div>");

  // 6 · Box–Jenkins
  var A = S.arima, U = S.uno, cic = A.raices.find(function (r) { return r[3]; }), ganaA = U.met[U.nA].MAE < U.met["Ingenuo (y_t = y_t−1)"].MAE, lbOK = A.lb.every(function (r) { return r[1] > 0.05; });
  html += "<h2 class='sec-eda w12'>6 · Modelo ARIMA: identificación, estimación, diagnóstico y pronóstico</h2>";
  html += tarj("w5", "Identificación por AIC <small>log(1 + casos semanales), entrenamiento hasta " + S.particion.corte + "</small>",
    tabla(["p", "d", "q", "AIC", "BIC", "Ljung–Box p"], S.grid.map(function (g, i) { return { cls: i === 0 ? "sel" : "", celdas: [g[0], g[1], g[2], fmt(g[3], 1), fmt(g[4], 1), fmt(g[5], 3)] }; }), [0, 1, 2, 3, 4, 5]) +
    "<p>El AIC elige <b>ARIMA(" + A.orden.join(",") + ")</b>; con d = 1 el mejor es ARIMA(" + A.orden_b.join(",") + ").</p>");
  html += tarj("w7", "Estimación y diagnóstico", "<div class='formula'>" + formulaARMA(A.orden) + ", &nbsp; y<sub>t</sub> = log(1 + casos)</div>" +
    "<div style='display:grid;grid-template-columns:1fr 1fr;gap:14px'><div>" + tabla(["Parámetro", "Estimación", "EE", "p"], A.params.map(function (r) { return [r[0].replace("ar.L", "φ").replace("ma.L", "θ").replace("const", "μ").replace("sigma2", "σ²"), fmt(r[1], 3), fmt(r[2], 3), pv(r[3]).replace("= ", "")]; }), [1, 2, 3]) +
    tabla(["Raíz inversa", "Módulo", "Periodo"], A.raices.map(function (r) { return [fmt(r[0], 3) + (r[1] ? (r[1] > 0 ? " + " : " − ") + fmt(Math.abs(r[1]), 3) + "i" : ""), fmt(r[2], 3), r[3] ? fmt(r[3], 1) + " sem." : "—"]; }), [1]) + "</div>" +
    "<div><div class='gr bajo'><canvas id='gs7'></canvas></div>" + tabla(["Ljung–Box", "p"], A.lb.map(function (r) { return ["rezagos 1–" + r[0], fmt(r[1], 3)]; }), [1]) + "</div></div>" +
    "<p class='" + (lbOK ? "ok" : "mal") + "'>" + (A.raices.every(function (r) { return r[2] < 1; }) ? "Raíces dentro del círculo unitario: modelo estacionario. " : "") +
    (cic ? "El par complejo implica un <b>ciclo de " + fmt(cic[3], 0) + " semanas (≈ " + fmt(cic[3] / 4.35, 1) + " meses)</b>, la distancia típica entre olas. " : "") +
    (lbOK ? "Residuos de ruido blanco (Ljung–Box p &gt; 0.05)." : "Queda autocorrelación en los residuos.") + " Jarque–Bera p " + pv(A.jb) + (A.jb < 0.05 ? ": residuos no normales, intervalos aproximados." : ".") + "</p>");
  html += tarj("w8", "Pronóstico fuera de muestra <small>últimas " + S.particion.n_te + " semanas</small>", "<div class='ctl'><span class='seg' id='ss2'></span></div><div class='gr alto'><canvas id='gs8'></canvas></div>");
  html += tarj("w4", "Evaluación", "<b>A una semana (origen móvil)</b>" + tabla(["Modelo", "MAE", "RMSE", "MAPE"], Object.keys(U.met).map(function (k) { var m = U.met[k]; return [k, fmt(m.MAE, 1), fmt(m.RMSE, 1), fmt(m.MAPE, 1) + " %"]; }), [1, 2, 3]) +
    "<b>A " + S.particion.n_te + " semanas desde el corte</b>" + tabla(["Modelo", "MAE", "RMSE", "MAPE"], [[U.nA, fmt(U.met_multi.MAE, 1), fmt(U.met_multi.RMSE, 1), fmt(U.met_multi.MAPE, 1) + " %"], [U.nB, fmt(U.met_multi_b.MAE, 1), fmt(U.met_multi_b.RMSE, 1), fmt(U.met_multi_b.MAPE, 1) + " %"], ["Ingenuo", fmt(U.met_multi_ingenuo.MAE, 1), fmt(U.met_multi_ingenuo.RMSE, 1), fmt(U.met_multi_ingenuo.MAPE, 1) + " %"]], [1, 2, 3]) +
    "<p class='nota'>" + (ganaA ? "A una semana el ARIMA mejora al ingenuo (MAE " + fmt(U.met[U.nA].MAE, 1) + " vs " + fmt(U.met["Ingenuo (y_t = y_t−1)"].MAE, 1) + ")." : "En esta región, con pocos casos semanales, el ARIMA no supera al pronóstico ingenuo: la serie es casi ruido de conteo.") + " A tres meses ningún modelo lineal anticipa una ola nueva; para eso está el SEIRD (<span class='xref' data-sec='8'>sección 8</span>).</p>");

  // 6a · Medidas de error: por qué MASE
  var ING = U.met["Ingenuo (y_t = y_t−1)"], zer = S.diaria.def.filter(function (x) { return x === 0; }).length, nd = S.diaria.def.length;
  var RG0 = S.reg, T_MASE = function () { return SEX.metricas.mase; };
  var mase1 = function (m) { return ING.MAE > 0 ? m.MAE / ING.MAE : null; };
  var adjR2 = function (r2, n, k) { return 1 - (1 - r2) * (n - 1) / (n - k - 1); };
  html += "<h2 class='sec-eda w12' id='st6a'>6a · ¿Con qué medir el error? MAE, MSE, RMSE, MAPE, R², R² ajustada y MASE</h2>";
  html += tarj("w7", "Las siete medidas <small>y cuándo conviene cada una</small>", tabla(["Medida", "Qué calcula", "Qué dice", "Dónde falla"], [
    ["<b>MAE</b>", "promedio de |y − ŷ|", "error típico, en las mismas unidades (casos o defunciones)", "no se puede comparar entre series de distinta escala"],
    ["<b>MSE</b>", "promedio de (y − ŷ)²", "castiga más los errores grandes", "está en unidades al cuadrado, difícil de leer"],
    ["<b>RMSE</b>", "√MSE", "como el MAE, pero resalta los picos (una ola mal pronosticada)", "domina un solo error grande; tampoco compara escalas"],
    ["<b>MAPE</b>", "promedio de |y − ŷ| / y", "error en porcentaje", "se rompe si hay ceros y exagera con pocos casos"],
    ["<b>R²</b>", "1 − SCE/SCT", "parte de la variación que el modelo reproduce", "mide ajuste, no pronóstico; sube con la tendencia y con más parámetros"],
    ["<b>R² ajustada</b>", "1 − (1 − R²)(n − 1)/(n − k − 1)", "R² que penaliza los parámetros k", "corrige el número de variables, pero sigue siendo ajuste dentro de la muestra"],
    ["<b>MASE</b>", "MAE del modelo / MAE del pronóstico ingenuo", "cuántas veces el error del modelo es el de «repetir lo último»", "necesita elegir el pronóstico de referencia"]], [])
    + "<p class='nota'>MASE: Hyndman y Koehler (2006), <i>Another look at measures of forecast accuracy</i>. Aquí el pronóstico ingenuo es repetir el valor anterior (ŷ<sub>t</sub> = y<sub>t−1</sub>).</p>");
  html += tarj("w5", "Con esta serie <small>" + (esEstado ? "Oaxaca" : reg) + " · casos semanales · a una semana</small>", tabla(["Modelo", "MAE", "MSE", "RMSE", "MAPE", "MASE"],
    Object.keys(U.met).filter(function (k) { return k !== "Suavización exponencial"; }).map(function (k) { var m = U.met[k], ms = mase1(m);
      return { cls: ms !== null && ms < 1 ? "sel" : "", celdas: [k, fmt(m.MAE, 1), fmt(m.RMSE * m.RMSE, 0), fmt(m.RMSE, 1), fmt(m.MAPE, 1) + " %", ms === null ? "—" : fmt(ms, 2)] }; }), [1, 2, 3, 4, 5])
    + "<p class='nota'>Un MASE <b>menor que 1</b> significa que el modelo se equivoca menos que repetir lo último; <b>mayor que 1</b>, que no lo supera. El MSE sale en cifras grandes porque eleva el error al cuadrado.</p>");
  html += tarj("w12", "¿Por qué elegimos MASE?", "<div class='met'>" +
    "<div><h3>1 · Sin unidades</h3>Casos, defunciones, regiones grandes y pequeñas quedan en la misma escala. El MAE y el RMSE de Valles Centrales no se pueden comparar con los de la Sierra Sur; el MASE sí.</div>" +
    "<div><h3>2 · Tiene referencia</h3>Dice si el modelo aporta algo frente a repetir lo último. En el SEIRD de Oaxaca el MASE es <b>" + fmt(T_MASE(), 2) + "</b>: el error es menos de la mitad que el del pronóstico ingenuo. Un MAE de " + fmt(U.met[U.nA].MAE, 1) + " por sí solo no dice si es bueno o malo.</div>" +
    "<div><h3>3 · No falla con ceros</h3>En las defunciones diarias hay <b>" + zer + " de " + nd + " días</b> (" + fmt(100 * zer / nd, 0) + " %) con cero muertes; el MAPE divide entre cero y es inútil. El MASE no divide entre el dato.</div>" +
    "<div><h3>4 · No premia la tendencia</h3>El R² de la regresión de defunciones contra casos es <b>" + fmt(RG0.r2, 2) + "</b> en niveles (R² ajustada " + fmt(adjR2(RG0.r2, RG0.n, 1), 2) + ") y " + fmt(RG0.r2_d, 2) + " en diferencias, con Durbin–Watson " + fmt(RG0.dw, 2) + " en niveles: dos series que suben juntas dan R² alto aunque no se pronostiquen. Además, el R² se calcula con los mismos datos del ajuste; el MASE se calcula con datos que el modelo no vio.</div></div>" +
    "<p class='nota'><b>Cuándo usar las otras:</b> MAE para explicar el error en unidades reales; RMSE si los errores grandes (picos de ola) son lo más grave; R² y R² ajustada para describir el ajuste de una regresión, no para comparar pronósticos.</p>");

  // 6b · Prophet
  var PR = PROPHET.series[reg], MES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"], MESL = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  var compM = [["Prophet (con anual)", PR.met_test], ["Prophet (sin anual)", PR.met_test_sin_anual], [U.nA, U.met_multi], [U.nB, U.met_multi_b], ["Ingenuo", U.met_multi_ingenuo]].sort(function (a, b) { return a[1].MAE - b[1].MAE; });
  html += "<h2 class='sec-eda w12'>6b · Prophet: tendencia por tramos, estacionalidades y feriados</h2>";
  html += tarj("w5", "El modelo <small>Taylor y Letham (2018), Meta</small>", "<div class='formula'>y(t) = g(t) + s<sub>sem</sub>(t) + s<sub>anual</sub>(t) + h(t) + ε<sub>t</sub></div>" +
    tabla(["Componente", "Especificación"], [["y(t)", "log(1 + casos diarios)"], ["g(t) tendencia", "lineal por tramos, 40 puntos de cambio posibles (previa Laplace, escala τ)"], ["s<sub>sem</sub>(t)", "serie de Fourier semanal"], ["s<sub>anual</sub>(t)", "serie de Fourier anual de orden 5"], ["h(t) feriados", "días festivos nacionales de México"], ["Intervalo", "80 % (simulación de la tendencia y del ruido)"]]) +
    "<p><b>Elección de τ por validación</b> (MAE semanal en las 12 semanas previas al corte):</p>" + tabla(["τ", "MAE validación"], PR.grid.map(function (g) { return { cls: g[0] === PR.cps ? "sel" : "", celdas: [fmt(g[0], 2), fmt(g[1], 1)] }; }), [0, 1]) +
    "<p>A diferencia del ARIMA, Prophet no modela la autocorrelación: es una regresión sobre el tiempo, sus estacionalidades y los feriados. Usa la misma partición entrenamiento/prueba que la <span class='xref' data-sec='6'>sección 6</span>.</p>");
  html += tarj("w7", "Ajuste y pronóstico de Prophet <small>casos semanales; banda: intervalo del 80 %</small>", "<div class='ctl'><span class='seg' id='ss4'></span></div><div class='gr alto'><canvas id='gp1'></canvas></div>");
  html += tarj("w4", "Tendencia g(t) y puntos de cambio <small>los 8 de mayor cambio de pendiente</small>", "<div class='gr'><canvas id='gp2'></canvas></div>");
  html += tarj("w4", "Estacionalidades", "<div class='gr bajo'><canvas id='gp3'></canvas></div><div class='gr bajo'><canvas id='gp4'></canvas></div>");
  html += tarj("w4", "Efecto de los feriados <small>en log(1 + casos)</small>", tabla(["Feriado", "Efecto", "Cambio"], PR.feriados.slice(0, 8).map(function (h) { return [h[0], fmt(h[1], 2), (h[1] < 0 ? "" : "+") + fmt(100 * (Math.exp(h[1]) - 1), 0) + " %"]; }), [1, 2]) +
    (function () { var f = PR.feriados; if (!f.length) return ""; var lo = f[0], hi = f[f.length - 1], pc = function (v) { return (v < 0 ? "" : "+") + fmt(100 * (Math.exp(v) - 1), 0) + " %"; };
      return "<p>" + (lo[1] < 0 ? lo[0] + " reduce los inicios de síntomas registrados (" + pc(lo[1]) + "): menos consultas ese día. " : "") +
        (hi[1] > 0.1 ? hi[0] + " aparece con " + pc(hi[1]) + ", pero es un artefacto: coincide con el arranque de una ola (Ómicron empezó en los primeros días de 2022) y, con tan pocos años, Prophet no puede separar el feriado de la ola." : "") + "</p>"; })());
  html += tarj("w12", "Prophet frente a ARIMA <small>mismas " + S.particion.n_te + " semanas de prueba, pronóstico desde el corte</small>",
    "<div style='display:grid;grid-template-columns:1.2fr 1fr;gap:16px'><div>" + tabla(["Modelo", "MAE", "RMSE", "MAPE"], compM.map(function (r, i) { return { cls: i === 0 ? "sel" : "", celdas: [r[0], fmt(r[1].MAE, 1), fmt(r[1].RMSE, 1), fmt(r[1].MAPE, 1) + " %"] }; }), [1, 2, 3]) + "</div>" +
    "<div><div class='kpi-fila'>" + kpi(fmt(100 * PR.cobertura80, 0) + " %", "cobertura real del intervalo del 80 %", PR.cobertura80 < 0.7) + kpi(fmt(Math.exp(PR.amp_anual), 0) + "×", "amplitud del componente anual") + "</div>" +
    "<p class='nota'>Mejor modelo en la prueba: <b>" + compM[0][0] + "</b>. El componente anual de Prophet tiene su máximo en <b>" + MESL[PR.mes_max - 1] + "</b> y mínimo en " + MESL[PR.mes_min - 1] + ": con solo dos años y medio de datos, Prophet <b>interpreta las olas como estacionalidad anual</b> (en Oaxaca hubo olas en verano de 2020, 2021 y 2022). " +
    (PR.met_test.MAE < PR.met_test_sin_anual.MAE ? "Aquí esa «estacionalidad» ayudó en la prueba, pero no es un mecanismo: depende de que las variantes lleguen en las mismas fechas." : "Quitar el componente anual mejora la prueba: la «estacionalidad» de las olas no se repitió.") +
    (PR.cobertura80 < 0.7 ? " Además, su intervalo del 80 % solo cubre el " + fmt(100 * PR.cobertura80, 0) + " % de los días: subestima la incertidumbre porque ignora la autocorrelación." : "") + "</p></div></div>");

  // 7 · Regresión
  var RG = S.reg;
  html += "<h2 class='sec-eda w12'>7 · Regresión en contexto de series: de los casos a las defunciones</h2>";
  html += tarj("w4", "Correlación cruzada <small>Δlog defunciones<sub>t</sub> vs Δlog casos<sub>t−k</sub></small>", "<div class='gr'><canvas id='gs9'></canvas></div><p>Máxima en k = " + RG.k + " semanas.</p>");
  html += tarj("w4", "log defunciones vs log casos (t − " + RG.k + ")", "<div class='gr'><canvas id='gs10'></canvas></div>");
  html += tarj("w4", "¿Regresión espuria?", tabla(["", "Niveles (log)", "Diferencias"], [["Pendiente b", fmt(RG.b, 3), fmt(RG.b_d, 3)], ["R²", fmt(RG.r2, 2), fmt(RG.r2_d, 2)], ["Durbin–Watson", "<b style='color:" + (RG.dw < 1.5 ? ROJO : "#333") + "'>" + fmt(RG.dw, 2) + "</b>", fmt(RG.dw_d, 2)], ["EE de b (MCO)", fmt(RG.se, 3), "—"], ["EE de b (Newey–West)", fmt(RG.se_nw, 3), "—"]], [1, 2]) +
    "<p class='nota'>" + (RG.dw < 1.5 ? "Durbin–Watson = " + fmt(RG.dw, 2) + ": residuos autocorrelacionados, la regresión en niveles es engañosa y MCO subestima el error (Newey–West " + fmt(RG.se_nw, 3) + "). " : "Durbin–Watson cercano a 2: poca autocorrelación residual. ") +
    "En diferencias, un 10 % más de casos anticipa ≈ " + fmt(10 * RG.b_d, 0) + " % más defunciones " + RG.k + " semanas después.</p>");

  // 8 · SEIRD
  html += "<h2 class='sec-eda w12'>8 · Modelo epidemiológico SEIRD con transmisión variable</h2>";
  html += tarj("w5", "El modelo", "<div class='formula' style='font-size:15px;text-align:left'>dS/dt = −β(t) S I / N<br>dE/dt = β(t) S I / N − σ E<br>dI/dt = σ E − γ I<br>dR/dt = (1 − f<sub>ola</sub>) γ I<br>dD/dt = f<sub>ola</sub> γ I(t − L)</div>" +
    tabla(["Parámetro", "Valor", "Origen"], [["σ (1 / latencia)", "1/5.2 día⁻¹", "fijo, literatura"], ["γ (1 / periodo infeccioso)", "1/7 día⁻¹", "valor fijo"], ["ρ (infecciones confirmadas)", fmt(M.rho, 2), "supuesto; sensibilidad abajo"],
      ["β(t)", "nudos cada 3 semanas", "estimado (MC penalizado)"], ["f por ola (IFR)", "ver tabla", "estimado"], ["L (retraso a la defunción)", M.L + " días", "estimado"], ["N", fmt(M.N), "Censo 2020"]]) +
    "<p>Casos esperados = ρ · σE (nuevos infecciosos); se ajusta log(1 + casos semanales) con penalización a la curvatura de log β. R² casos = <b>" + fmt(M.r2_casos, 2) + "</b>, R² defunciones = <b>" + fmt(M.r2_def, 2) + "</b>.</p>");
  html += tarj("w7", "Ajuste del SEIRD <small>casos y defunciones semanales, observados vs. modelo</small>", "<div class='ctl'><span class='seg' id='ss3'></span></div><div class='gr alto'><canvas id='gs11'></canvas></div>");
  html += tarj("w12", "Los compartimentos del SEIRD: ¿dónde estaba la población? <small>" + (esEstado ? "Oaxaca" : reg) + " · N = " + fmt(M.N) + " habitantes</small>",
    "<div id='diagSEIRD' class='diag-seird'></div>" +
    "<div class='ctl' style='justify-content:center'><b>Semana:</b><input type='range' id='semComp' min='0' max='" + (ST.semana.length - 1) + "' value='0' style='width:min(620px,70%)'><span id='semCompV' style='min-width:150px'></span><button class='btn sec' id='playComp'>▶ Animar</button></div>" +
    "<div style='display:grid;grid-template-columns:1fr 1fr;gap:16px'><div><div class='ctl'><b>Nivel:</b><span class='seg' id='segNivelC'></span></div><div class='ctl'><b>Mapa:</b><span class='seg' id='segMapaC'></span></div><div class='mini alto' id='mComp'></div><div class='leyenda-m' id='lComp'></div></div><div class='gr alto'><canvas id='gs18'></canvas></div></div>" +
    "<div class='gr' style='height:260px;margin-top:10px'><canvas id='gs17'></canvas></div>" +
    "<p class='nota'>Las cinco cajas suman siempre la población N. <b>S</b> = susceptibles (nunca infectados), <b>E</b> = expuestos (infectados que aún no contagian, ≈ 5 días), <b>I</b> = infecciosos (contagian ≈ 7 días), <b>R</b> = recuperados con inmunidad, <b>D</b> = defunciones acumuladas. " +
    "Los números de personas dependen del supuesto ρ = " + fmt(M.rho, 2) + " (por cada caso confirmado hubo ≈ " + fmt(1 / M.rho, 0) + " infecciones). En un SEIRD la inmunidad no se pierde: R solo crece. Con reinfecciones haría falta un SEIRDS.</p>");
  html += tarj("w12", "Coeficientes del modelo SEIRD <small>tasas por día de cada transición · " + (esEstado ? "Oaxaca" : reg) + "</small>",
    "<div class='rejilla-movil' style='display:grid;grid-template-columns:1.25fr 1fr;gap:18px'><div id='coefTabla'></div><div><div id='coefSemana'></div><div class='gr bajo'><canvas id='gs19'></canvas></div></div></div>" +
    "<div id='coefOlas' style='margin-top:10px'></div><div id='coefReg' style='margin-top:10px'></div>");
  html += tarj("w7", "Número reproductivo: SEIRD vs. Cori <small>Rₜ = β(t)/γ · S/N</small>", "<div class='gr alto'><canvas id='gs12'></canvas></div><p>Dos estimaciones independientes —una mecanicista y otra estadística (Cori, intervalo serial 4.7 días)— cruzan Rₜ = 1 en las mismas semanas: el SEIRD captura los cambios de transmisión que el ARIMA solo describe como un ciclo.</p>");
  html += tarj("w5", "Letalidad por infección y picos por ola", tabla(["Ola", "IFR %", "Pico observado", "Pico SEIRD"], M.ifr.slice(0, 5).map(function (f, i) { var pk = M.picos[i]; return [f[0], fmt(f[1], 2), pk ? pk[1].slice(2) + " (" + fmt(pk[3]) + ")" : "—", pk ? pk[2].slice(2) + " (" + fmt(pk[4], 0) + ")" : "—"]; }), [1]) +
    "<div class='kpi-fila'>" + kpi(fmt(100 * M.ataque, 0) + " %", "población infectada (ataque)") + kpi(fmt(M.inf_tot / 1e3, 0) + " mil", "infecciones estimadas") + kpi(fmt(M.def_tot_mod, 0), "defunciones modelo vs " + fmt(M.def_tot_obs)) + "</div>" +
    "<p class='nota'>La IFR cae de la ola 1 a la 4: vacunación y Ómicron. Con ρ fijo, la IFR es proporcional a ρ: interpreta los niveles con la tabla de sensibilidad, las tendencias son robustas.</p>");
  html += tarj("w12", "¿Y si…? Simulador de escenarios <small>reduce la transmisión β(t) durante una ola y compara con lo ocurrido</small>",
    "<div class='ctl'><b>Ola:</b><select id='simOla'></select><b>Reducción de β:</b><input type='range' id='simRed' min='0' max='50' step='5' value='10'><span id='simRedV'>10 %</span><b>Desde la semana</b><input type='range' id='simIni' min='0' max='12' step='1' value='4'><span id='simIniV'>4</span><span>después del inicio de la ola</span></div>" +
    "<div style='display:grid;grid-template-columns:2fr 1fr;gap:16px'><div class='gr alto'><canvas id='gs13'></canvas></div><div id='simRes'></div></div>");
  if (esEstado) html += tarj("w12", "Sensibilidad a ρ (estado)", tabla(["ρ", "Ataque", "R² casos", "IFR ola 1 %", "IFR ola 4 %"], ST.seird_sens.map(function (r) { return { cls: r[0] === M.rho ? "sel" : "", celdas: [fmt(r[0], 2), fmt(100 * r[1], 0) + " %", fmt(r[2], 3), fmt(r[3], 2), fmt(r[4], 2)] }; }), [0, 1, 2, 3, 4]) +
    "<p>El ajuste a los casos es igual con cualquier ρ (R² ≈ " + fmt(ST.seird_sens[1][2], 2) + "): los datos de casos no identifican ρ. Lo que cambia es la escala de infecciones y de IFR. Una encuesta de seroprevalencia lo fijaría.</p>");

  // 9 · Regiones
  html += "<h2 class='sec-eda w12'>9 · Comparación entre regiones</h2>";
  html += tarj("w7", "Incidencia semanal por 100 mil habitantes <small>promedio móvil de 3 semanas</small>", "<div class='gr' style='height:380px'><canvas id='gs14'></canvas></div>");
  var PE = ST.picos_estado, nombresO = ST.olas.slice(0, 5).map(function (o) { return o[0]; }), sem = function (a, b) { return Math.round((new Date(a) - new Date(b)) / 6048e5); };
  html += tarj("w5", "Semana del pico por región <small>semanas respecto al pico estatal</small>", tabla(["Región"].concat(nombresO), [{ cls: "sel", celdas: ["Estado"].concat(PE.map(function (p) { return p.slice(5); })) }].concat(ST.reg_lag.map(function (r) {
      return { cls: r[0] === reg ? "sel" : "", celdas: [r[0]].concat(r[4].map(function (p, i) { var d = sem(p, PE[i]); return "<span style='color:" + (d < 0 ? AZUL : d > 0 ? ROJO : "#333") + "'>" + (d > 0 ? "+" : "") + d + "</span>"; })) }; })), [1, 2, 3, 4, 5]) + "<p>" + textoPicos() + "</p>");
  html += tarj("w6", "Rₜ del SEIRD por región", "<div class='gr' style='height:340px'><canvas id='gs15'></canvas></div>");
  html += tarj("w6", "Tasa de ataque e IFR por región <small>SEIRD</small>", "<div class='gr' style='height:340px'><canvas id='gs16'></canvas></div>");
  $("modulo").innerHTML = html;

  // ---- selector
  $("selRegST").innerHTML = Object.keys(ST.series).map(function (r) { return "<button style='--rc:" + REG_COL(r) + "' class='" + (r === reg ? "act" : "") + "' data-r='" + r + "'>" + (r === "Estado" ? "Oaxaca (estado)" : r) + "</button>"; }).join("");
  $("selRegST").querySelectorAll("button").forEach(function (b) { b.onclick = function () { location.hash = "st-" + encodeURIComponent(b.getAttribute("data-r")); }; });
  mapaMini("mST", function (p) { return reg === "Estado" || p.region === reg ? COL_REGION[p.region] : "#E3E8E5"; }, { tip: function (p) { return "<b>" + escaparHTML(p.region) + "</b><br>" + escaparHTML(p.nom); }, click: function (p) { location.hash = "st-" + encodeURIComponent(p.region); } });

  // ---- gráficas de series
  var DI = S.diaria, SW = S.semanal;
  graf("gs1", { data: { labels: DI.fecha, datasets: [
    { type: "bar", label: "Casos diarios", data: DI.casos, backgroundColor: "rgba(29,92,116,.35)", barPercentage: 1, categoryPercentage: 1, yAxisID: "y" },
    { type: "line", label: "Promedio móvil 7 días", data: DI.mm7, borderColor: "#1D5C74", borderWidth: 2, pointRadius: 0, yAxisID: "y" },
    { type: "line", label: "Defunciones diarias", data: DI.def, borderColor: ROJO, borderWidth: 1, pointRadius: 0, yAxisID: "y2" }] },
    options: { interaction: { mode: "index", intersect: false }, scales: { x: { ticks: { maxTicksLimit: 12 } }, y: { title: { display: true, text: "casos" } }, y2: { position: "right", grid: { drawOnChartArea: false }, title: { display: true, text: "defunciones" } } } },
    plugins: [bandasOlas(DI.fecha)] });
  var lin = function (id, datos, txt, color) { return graf(id, { type: "line", data: { labels: DI.fecha, datasets: [{ data: datos, borderColor: color, borderWidth: 1, pointRadius: 0 }] },
    options: { plugins: { legend: { display: false }, title: { display: true, text: txt, align: "start", font: { size: 11 } } }, scales: { x: { ticks: { maxTicksLimit: 8 } } } } }); };
  graf("gs2a", { type: "line", data: { labels: DI.fecha, datasets: [{ label: "Observada", data: S.stl.obs, borderColor: "#B9C4BE", borderWidth: 1, pointRadius: 0 }, { label: "Tendencia T", data: S.stl.tend, borderColor: VERDE, borderWidth: 2, pointRadius: 0 }] },
    options: { plugins: { title: { display: true, text: "Observada y tendencia", align: "start", font: { size: 11 } } }, scales: { x: { ticks: { maxTicksLimit: 8 } } } } });
  lin("gs2b", S.stl.est, "Estacional S (semanal)", ACENTO); lin("gs2c", S.stl.res, "Irregular R", "#5A6670");
  graf("gs2d", { type: "bar", data: { labels: ["L", "M", "Mi", "J", "V", "S", "D"], datasets: [{ data: pat.map(function (v) { return 100 * (Math.exp(v) - 1); }), backgroundColor: pat.map(function (v) { return v > 0 ? ROJO : AZUL; }) }] },
    options: { plugins: { legend: { display: false }, title: { display: true, text: "Efecto estacional (% sobre la tendencia)" } } } });
  var dcol = ["#00684A", "#2E8A62", "#6FB896", "#9CC9B3", "#B87423", "#9AA59F", "#5A6670"];
  if (dowOK(S.dow.casos)) cajas("gs3a", S.dow.dias, S.dow.casos, dcol, { titulo: "casos / promedio móvil 7 d", dec: 2 });
  if (dowOK(S.dow.def)) cajas("gs3b", S.dow.dias, S.dow.def, dcol, { titulo: "defunciones / promedio móvil 7 d", dec: 2 });
  graf("gs4", { type: "line", data: { labels: SW.semana, datasets: [{ label: "log", data: S.rolling_sd.log, borderColor: VERDE, pointRadius: 0, borderWidth: 2 }, { label: "Δ log", data: S.rolling_sd.dlog, borderColor: ACENTO, pointRadius: 0, borderWidth: 2 }] },
    options: { scales: { x: { ticks: { maxTicksLimit: 6 } }, y: { title: { display: true, text: "DE móvil (8 sem.)" } } } } });
  var sig = function (a, k) { return Math.abs(a.acf[k - 1]) > a.banda; };
  var ACF = { lw: ["log casos semanales", function (a) { var neg = a.acf.findIndex(function (v) { return v < -a.banda; }); var pc = a.pacf.map(function (v, i) { return Math.abs(v) > a.banda ? i + 1 : null; }).filter(function (v) { return v && v <= 6; });
        return "La ACF decae lentamente" + (neg >= 0 ? " y se vuelve negativa desde la semana " + (neg + 1) + " (medio ciclo entre olas)" : "") + ". PACF significativa en " + (pc.length ? "los rezagos " + pc.join(", ") : "ningún rezago corto") + ": proceso autorregresivo de orden bajo; el AIC elige p = " + A.orden[0] + "."; }],
    dlw: ["Δ log semanales", function (a) { return "Tras diferenciar, ACF en k = 1: " + fmt(a.acf[0], 2) + (a.acf[0] < -0.3 ? " (señal de sobrediferenciación)." : a.acf[0] > a.banda ? ": persiste autocorrelación positiva (las olas suben y bajan varias semanas seguidas)." : "."); }],
    dly: ["Δ log diarios", function (a) { return "ACF de " + fmt(a.acf[0], 2) + " en k = 1 y " + fmt(a.acf[6], 2) + " en k = 7" + (sig(a, 7) ? ": estacionalidad semanal del registro." : ": sin pico semanal claro."); }],
    ddly: ["Δ₇Δ log diarios", function (a) { return "La diferencia estacional deja ACF de " + fmt(a.acf[6], 2) + " en k = 7" + (a.acf[6] < -a.banda ? ": un MA estacional, como en un SARIMA(p,1,q)(0,1,1)₇." : "."); }] };
  var pintaACF = function (k) { var a = S.acf[k]; ["gs5a", "gs5b"].forEach(function (id) { var c = Chart.getChart(id); if (c) c.destroy(); });
    correlograma("gs5a", a.acf, a.banda, "ACF · " + ACF[k][0], REG_COL(reg)); correlograma("gs5b", a.pacf, a.banda, "PACF · " + ACF[k][0], "#1D5C74"); $("ps5").textContent = ACF[k][1](a); };
  segmentado("ss1", [["lw", "log semanal"], ["dlw", "Δ log semanal"], ["dly", "Δ log diaria"], ["ddly", "Δ₇Δ log diaria"]], pintaACF); pintaACF("lw");
  graf("gs6", { type: "line", data: { labels: SW.semana, datasets: [
    { label: "Casos semanales", data: SW.casos, borderColor: "#B9C4BE", backgroundColor: "rgba(185,196,190,.3)", fill: true, pointRadius: 0, borderWidth: 1 },
    { label: "Promedio móvil N = 3", data: SU.sma3, borderColor: ACENTO, pointRadius: 0, borderWidth: 2 },
    { label: "Suavización exponencial α = " + fmt(SU.alpha_ses, 2), data: SU.ses, borderColor: VERDE, pointRadius: 0, borderWidth: 2 },
    { label: "Holt amortiguado", data: SU.holt, borderColor: "#7B4FA0", pointRadius: 0, borderWidth: 1.5, borderDash: [4, 3] }] },
    options: { interaction: { mode: "index", intersect: false }, scales: { x: { ticks: { maxTicksLimit: 10 } }, y: { min: 0 } } }, plugins: [bandasOlas(SW.semana)] });
  correlograma("gs7", A.res_acf, A.banda, "ACF de los residuos", REG_COL(reg));
  var ntr = S.particion.n_tr, ini = ntr - 40, labs = SW.semana.slice(ini), H = S.particion.n_te;
  var pad = function (arr, desde) { var o = labs.map(function () { return null; }); arr.forEach(function (v, i) { o[desde + i] = v; }); return o; };
  var pinta8 = function (modo) {
    var ds = [{ label: "Observado", data: SW.casos.slice(ini), borderColor: "#333", backgroundColor: "#333", pointRadius: 2, borderWidth: 1.5 }];
    if (modo === "multi") {
      ds.push({ label: "IC 95 %", data: pad(S.pron.hi, 40), borderColor: "rgba(0,0,0,0)", backgroundColor: "rgba(0,104,74,.15)", fill: "+1", pointRadius: 0 });
      ds.push({ label: "", data: pad(S.pron.lo, 40), borderColor: "rgba(0,0,0,0)", pointRadius: 0 });
      ds.push({ label: U.nA + " a " + H + " semanas", data: pad(S.pron.media, 40), borderColor: VERDE, borderWidth: 2.5, pointRadius: 0 });
    } else { var cs = [VERDE, "#1D5C74", ROJO], i = 0; Object.keys(U.pred).forEach(function (k) { if (k === "Suavización exponencial") return; ds.push({ label: k, data: pad(U.pred[k], 40), borderColor: cs[i++], borderWidth: 2, pointRadius: 2, borderDash: k.indexOf("Ingenuo") === 0 ? [4, 3] : [] }); }); }
    var c = Chart.getChart("gs8"); if (c) c.destroy();
    var ymax = Math.max(10, Math.ceil(1.35 * Math.max.apply(null, SW.casos.slice(ini))));
    graf("gs8", { type: "line", data: { labels: labs, datasets: ds }, options: { interaction: { mode: "index", intersect: false }, scales: { x: { ticks: { maxTicksLimit: 10 } }, y: { min: 0, max: ymax, title: { display: true, text: "casos semanales (IC recortado)" } } }, plugins: { legend: { labels: { filter: function (it) { return it.text; } } } } },
      plugins: [{ id: "corte", beforeDraw: function (ch) { var x = ch.scales.x.getPixelForValue(40) - 6, a = ch.chartArea, ctx = ch.ctx; ctx.save(); ctx.fillStyle = "rgba(233,162,59,.10)"; ctx.fillRect(x, a.top, a.right - x, a.bottom - a.top); ctx.fillStyle = "#8a5a12"; ctx.font = "11px Segoe UI"; ctx.fillText("prueba", x + 4, a.top + 12); ctx.restore(); } }] });
  };
  segmentado("ss2", [["uno", "A una semana (origen móvil)"], ["multi", "A " + H + " semanas desde el corte"]], pinta8); pinta8("uno");
  graf("gs9", { type: "bar", data: { labels: S.ccf.map(function (c) { return c[0]; }), datasets: [{ data: S.ccf.map(function (c) { return c[1]; }), backgroundColor: S.ccf.map(function (c) { return c[0] === RG.k ? ROJO : c[0] < 0 ? "#B9C4BE" : VERDE; }) }] },
    options: { plugins: { legend: { display: false } }, scales: { x: { title: { display: true, text: "rezago k (semanas)" } } } } });
  var xs = RG.pts.map(function (p) { return p[0]; }), x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs);
  graf("gs10", { type: "scatter", data: { datasets: [{ label: "Semana", data: RG.pts.map(function (p) { return { x: p[0], y: p[1] }; }), backgroundColor: "rgba(0,104,74,.45)", pointRadius: 3 },
    { type: "line", label: "MCO: b = " + fmt(RG.b, 2) + ", R² = " + fmt(RG.r2, 2), data: [{ x: x0, y: RG.a + RG.b * x0 }, { x: x1, y: RG.a + RG.b * x1 }], borderColor: ROJO, pointRadius: 0 }] },
    options: { scales: { x: { type: "linear", title: { display: true, text: "log(1 + casos), t − " + RG.k } }, y: { title: { display: true, text: "log(1 + defunciones)" } } } } });

  // ---- Prophet
  var corteI = PR.fecha_sem.findIndex(function (w) { return w > PROPHET.corte; });
  var pintaP = function (v) {
    var c = Chart.getChart("gp1"); if (c) c.destroy();
    var ds = [{ label: "Observado", data: PR.real_w, borderColor: "rgba(0,0,0,0)", backgroundColor: "#33333399", pointRadius: 2, showLine: false },
      { label: "IC 80 %", data: PR.hi_w, borderColor: "rgba(0,0,0,0)", backgroundColor: "rgba(29,92,116,.15)", fill: "+1", pointRadius: 0 },
      { label: "", data: PR.lo_w, borderColor: "rgba(0,0,0,0)", pointRadius: 0 },
      { label: "Prophet (con anual)", data: PR.pred_w, borderColor: "#1D5C74", borderWidth: 2, pointRadius: 0 }];
    if (v === "ambos") ds.push({ label: "Prophet (sin anual)", data: PR.pred_w_sin_anual, borderColor: ACENTO, borderWidth: 2, pointRadius: 0, borderDash: [5, 3] });
    var desde = v === "prueba" ? corteI - 30 : 0;
    ds.forEach(function (d) { d.data = d.data.slice(desde); });
    graf("gp1", { type: "line", data: { labels: PR.fecha_sem.slice(desde), datasets: ds },
      options: { interaction: { mode: "index", intersect: false }, plugins: { legend: { labels: { filter: function (it) { return it.text; } } } },
        scales: { x: { ticks: { maxTicksLimit: 10 } }, y: { min: 0, max: Math.ceil(1.3 * Math.max.apply(null, PR.real_w.slice(desde))), title: { display: true, text: "casos semanales" } } } },
      plugins: [{ id: "corteP", beforeDraw: function (ch) { var x = ch.scales.x.getPixelForValue(corteI - desde) - 4, a = ch.chartArea, ctx = ch.ctx; ctx.save(); ctx.fillStyle = "rgba(233,162,59,.10)"; ctx.fillRect(x, a.top, a.right - x, a.bottom - a.top); ctx.fillStyle = "#8a5a12"; ctx.font = "11px Segoe UI"; ctx.fillText("prueba", x + 4, a.top + 12); ctx.restore(); } }] });
  };
  segmentado("ss4", [["todo", "Toda la serie"], ["prueba", "Acercar a la prueba"], ["ambos", "Con y sin componente anual"]], pintaP); pintaP("todo");
  var cpIdx = PR.cambios.map(function (c) { return ST.fecha.indexOf(c[0]); });
  graf("gp2", { type: "line", data: { labels: ST.fecha, datasets: [{ label: "log(1 + casos)", data: S.stl.obs, borderColor: "#D5DCD8", borderWidth: 1, pointRadius: 0 },
      { label: "Tendencia g(t)", data: PR.trend_d, borderColor: REG_COL(reg), borderWidth: 2.5, pointRadius: 0 }] },
    options: { plugins: { legend: { display: false } }, scales: { x: { ticks: { maxTicksLimit: 6 } } } },
    plugins: [{ id: "cps", afterDatasetsDraw: function (ch) { var x = ch.scales.x, a = ch.chartArea, ctx = ch.ctx; ctx.save(); ctx.strokeStyle = ROJO; ctx.setLineDash([3, 3]);
      cpIdx.forEach(function (i) { if (i < 0) return; var px = x.getPixelForValue(i); ctx.beginPath(); ctx.moveTo(px, a.top); ctx.lineTo(px, a.bottom); ctx.stroke(); }); ctx.restore(); } }] });
  graf("gp3", { type: "bar", data: { labels: ["L", "M", "Mi", "J", "V", "S", "D"], datasets: [{ data: PR.semanal.map(function (v) { return 100 * (Math.exp(v) - 1); }), backgroundColor: PR.semanal.map(function (v) { return v > 0 ? ROJO : AZUL; }) }] },
    options: { plugins: { legend: { display: false }, title: { display: true, text: "Semanal (% sobre la tendencia)" } } } });
  graf("gp4", { type: "line", data: { labels: MES, datasets: [{ data: PR.anual, borderColor: "#7B4FA0", backgroundColor: "rgba(123,79,160,.15)", fill: true, pointRadius: 3 }] },
    options: { plugins: { legend: { display: false }, title: { display: true, text: "Anual (log, promedio por mes)" } } } });
  // ---- SEIRD
  var pinta11 = function (v) {
    var c = Chart.getChart("gs11"); if (c) c.destroy();
    var obs = v === "c" ? M.casos_obs : M.def_obs, mod = v === "c" ? M.casos_mod : M.def_mod, col = v === "c" ? "#1D5C74" : ROJO;
    graf("gs11", { type: "line", data: { labels: ST.semana, datasets: [{ label: "Observado", data: obs, borderColor: "rgba(0,0,0,0)", backgroundColor: col + "88", pointRadius: 2.5, showLine: false },
      { label: "SEIRD", data: mod, borderColor: col, borderWidth: 2.5, pointRadius: 0 }] },
      options: { interaction: { mode: "index", intersect: false }, scales: { x: { ticks: { maxTicksLimit: 10 } }, y: { type: $("ss3").dataset.log === "1" ? "logarithmic" : "linear", title: { display: true, text: v === "c" ? "casos semanales" : "defunciones semanales" } } } }, plugins: [bandasOlas(ST.semana)] });
  };
  segmentado("ss3", [["c", "Casos"], ["d", "Defunciones"], ["cl", "Casos (log)"]], function (v) { $("ss3").dataset.log = v === "cl" ? "1" : "0"; pinta11(v === "cl" ? "c" : v); }); pinta11("c");
  var cap = function (a, m) { return a.map(function (v) { return v === null ? null : Math.min(m, v); }); };
  graf("gs12", { type: "line", data: { labels: ST.semana, datasets: [
    { label: "Rₜ SEIRD", data: M.rt_mod, borderColor: REG_COL(reg), borderWidth: 2.5, pointRadius: 0, yAxisID: "y" },
    { label: "Rₜ Cori", data: cap(M.rt_cori, 3.5), borderColor: "#9AA59F", borderWidth: 1.5, pointRadius: 0, borderDash: [4, 3], yAxisID: "y" },
    { label: "Rₜ = 1", data: ST.semana.map(function () { return 1; }), borderColor: ROJO, borderWidth: 1, pointRadius: 0, yAxisID: "y" },
    { label: "Susceptibles S/N", data: M.S, borderColor: ACENTO, borderWidth: 1.5, pointRadius: 0, yAxisID: "y2" }] },
    options: { interaction: { mode: "index", intersect: false }, scales: { x: { ticks: { maxTicksLimit: 10 } }, y: { min: 0, max: 3.5, title: { display: true, text: "Rₜ" } }, y2: { position: "right", min: 0, max: 1, grid: { drawOnChartArea: false }, title: { display: true, text: "S/N" } } } }, plugins: [bandasOlas(ST.semana, false)] });

  // ---- compartimentos
  (function () {
    var T = ST.fecha.length, g = ST.seird_par.gamma;
    var olaDia = ST.fecha.map(function (f) { var o = ST.olas.findIndex(function (o) { return f >= o[1] && f <= o[2]; }); return o; });
    for (var t = 1; t < T; t++) if (olaDia[t] < 0) olaDia[t] = olaDia[t - 1] < 0 ? 0 : olaDia[t - 1]; if (olaDia[0] < 0) olaDia[0] = 0;
    var fin = ST.semana.map(function (w) { var i = -1; for (var t = 0; t < T; t++) if (ST.fecha[t] <= w) i = t; return Math.max(0, i); });
    var compartimentos = function (Mr) {
      var sim = simSEIRD(Mr), Dc = new Float64Array(T), acc = 0;
      for (var t = 0; t < T; t++) { if (t - Mr.L >= 0) acc += Mr.ifr[olaDia[t]][1] / 100 * g * sim.I[t - Mr.L]; Dc[t] = acc; }
      var C = { S: [], E: [], I: [], R: [], D: [] };
      fin.forEach(function (t) { var Sv = sim.S[t], Ev = sim.E[t], Iv = sim.I[t], Dv = Dc[t]; C.S.push(Sv); C.E.push(Ev); C.I.push(Iv); C.D.push(Dv); C.R.push(Math.max(0, Mr.N - Sv - Ev - Iv - Dv)); });
      return C;
    };
    var C = compartimentos(M);
    // compartimentos de las 8 regiones para el mapa
    var CR = {}; Object.keys(ST.seird).forEach(function (r) { if (r !== "Estado") CR[r] = compartimentos(ST.seird[r]); });
    var varMapa = "I";
    var ESC = { S: { cortes: [70, 80, 90, 97], col: ["#08306B", "#2171B5", "#6BAED6", "#C6DBEF", "#F7FBFF"], txt: "% susceptibles", f: function (r, i) { return 100 * CR[r].S[i] / ST.seird[r].N; } },
      E: { cortes: [0.05, 0.15, 0.3, 0.6], col: ["#FFF7E6", "#FDD49E", "#FDAE61", "#E9A23B", "#A35F00"], txt: "% expuestos", f: function (r, i) { return 100 * CR[r].E[i] / ST.seird[r].N; } },
      I: { cortes: [0.05, 0.2, 0.5, 1], col: ["#FFF0F0", "#F9BFC4", "#EF6F7A", "#D0021B", "#7A0110"], txt: "% infecciosos", f: function (r, i) { return 100 * CR[r].I[i] / ST.seird[r].N; } },
      R: { cortes: [5, 15, 30, 50], col: ["#F1F7F4", "#BFE0D0", "#6FB896", "#2E8A62", "#0B4F37"], txt: "% recuperados", f: function (r, i) { return 100 * CR[r].R[i] / ST.seird[r].N; } },
      D: { cortes: [20, 50, 100, 200], col: ["#F2F2F2", "#C9C9C9", "#8F8F8F", "#555555", "#1A1A1A"], txt: "defunciones acumuladas por 100 mil", f: function (r, i) { return 1e5 * CR[r].D[i] / ST.seird[r].N; } },
      Rt: { cortes: [0.8, 0.95, 1.05, 1.2], col: ["#2166AC", "#92C5DE", "#F1F1F1", "#EF95A0", "#D0021B"], txt: "Rₜ del SEIRD", f: function (r, i) { return ST.seird[r].rt_mod[i]; } } };
    // ---- nivel municipal: casos y defunciones observados + SEIRD regional repartido según los casos de cada municipio
    var NW = ST.semana.length, cum = function (a) { var o = [], c = 0; a.forEach(function (v) { c += v; o.push(c); }); return o; };
    var MC = {}, CC = {}, DC = {}, regSem = {};
    muni.forEach(function (q) { var c = MUNSEM.c[q.CVEGEO] || new Array(NW).fill(0), d = MUNSEM.d[q.CVEGEO] || new Array(NW).fill(0);
      MC[q.CVEGEO] = c; CC[q.CVEGEO] = cum(c); DC[q.CVEGEO] = cum(d);
      var rs = regSem[q.region] = regSem[q.region] || new Array(NW).fill(0); c.forEach(function (v, i) { rs[i] += v; }); });
    var ESCM = {
      casos: { cortes: [5, 25, 75, 150], col: ["#FFF0F0", "#F9BFC4", "#EF6F7A", "#D0021B", "#7A0110"], txt: "casos de la semana por 100 mil hab.", d: 0,
        f: function (q, i) { return 1e5 * MC[q.CVEGEO][i] / q.PTOT20; } },
      I: { cortes: [0.05, 0.2, 0.5, 1], col: ["#FFF0F0", "#F9BFC4", "#EF6F7A", "#D0021B", "#7A0110"], txt: "% infecciosos estimados (SEIRD repartido)", d: 2,
        f: function (q, i) { var cr = CR[q.region], rs = regSem[q.region], a = MC[q.CVEGEO][i] + (i ? MC[q.CVEGEO][i - 1] : 0), b = rs[i] + (i ? rs[i - 1] : 0); return b > 0 ? 100 * cr.I[i] * a / b / q.PTOT20 : 0; } },
      A: { cortes: [5, 15, 30, 50], col: ["#F1F7F4", "#BFE0D0", "#6FB896", "#2E8A62", "#0B4F37"], txt: "% de la población ya infectada (casos acumulados ÷ ρ)", d: 1,
        f: function (q, i) { return Math.min(100, 100 * CC[q.CVEGEO][i] / M.rho / q.PTOT20); } },
      D: { cortes: [20, 50, 100, 200], col: ["#F2F2F2", "#C9C9C9", "#8F8F8F", "#555555", "#1A1A1A"], txt: "defunciones acumuladas por 100 mil", d: 0,
        f: function (q, i) { return 1e5 * DC[q.CVEGEO][i] / q.PTOT20; } } };
    var semMapa = 0, nivel = "mun";
    var mcomp = mapaMini("mComp", function () { return "#ddd"; }, { tip: function (p) { var i = semMapa;
      if (nivel === "mun") { var q = porCve[p.CVEGEO], e = ESCM[varMapa]; return "<b>" + escaparHTML(q.nom) + "</b> (" + escaparHTML(q.region) + ") · semana " + ST.semana[i] + "<br>" + e.txt + ": <b>" + fmt(e.f(q, i), e.d) + "</b><br>casos de la semana: " + fmt(MC[q.CVEGEO][i]) + " · acumulados: " + fmt(CC[q.CVEGEO][i]) + " · defunciones acumuladas: " + fmt(DC[q.CVEGEO][i]); }
      var r = p.region, e2 = ESC[varMapa];
      return "<b>" + escaparHTML(r) + "</b> · semana " + ST.semana[i] + "<br>" + e2.txt + ": <b>" + fmt(e2.f(r, i), varMapa === "D" ? 0 : 2) + "</b><br>I = " + fmt(CR[r].I[i], 0) + " · R = " + fmt(CR[r].R[i], 0) + " · D = " + fmt(CR[r].D[i], 0); },
      click: function (p) { location.hash = "st-" + encodeURIComponent(p.region); } });
    var pintaMapa = function (i) {
      semMapa = i; var cache = {};
      if (nivel === "mun") { var e = ESCM[varMapa], f = escala(e.cortes, e.col); muni.forEach(function (q) { cache[q.CVEGEO] = f(e.f(q, i)); }); mcomp.pintar(function (p) { return cache[p.CVEGEO] || "#ddd"; }); }
      else { var e2 = ESC[varMapa], f2 = escala(e2.cortes, e2.col); Object.keys(CR).forEach(function (r) { cache[r] = f2(e2.f(r, i)); }); mcomp.pintar(function (p) { return cache[p.region] || "#ddd"; }); }
    };
    var opcionesMapa = function () {
      var ops = nivel === "mun" ? [["casos", "Casos observados"], ["I", "Infecciosos estimados"], ["A", "% ya infectada"], ["D", "Defunciones"]]
        : [["I", "Infecciosos"], ["E", "Expuestos"], ["S", "Susceptibles"], ["R", "Recuperados"], ["D", "Defunciones"], ["Rt", "Rₜ"]];
      varMapa = ops[0][0];
      var ley = function () { var e = nivel === "mun" ? ESCM[varMapa] : ESC[varMapa]; leyendaEscala("lComp", e.cortes, e.col, nivel === "mun" ? e.d : (varMapa === "D" ? 0 : 2)); $("lComp").insertAdjacentHTML("afterbegin", "<span style='font-weight:600'>" + e.txt + ":</span>"); };
      segmentado("segMapaC", ops, function (v) { varMapa = v; ley(); pintaMapa(semMapa); }); ley();
    };
    segmentado("segNivelC", [["mun", "Municipios (570)"], ["reg", "Regiones (SEIRD)"]], function (v) { nivel = v; opcionesMapa(); pintaMapa(semMapa); });
    opcionesMapa();
    // contorno de la región seleccionada
    if (!esEstado) {
      var src = mcomp.capa.getSource(), cont = new ol.source.Vector();
      src.getFeatures().forEach(function (f) { if (f.get("region") === reg) cont.addFeature(f.clone()); });
      mcomp.map.addLayer(new ol.layer.Vector({ source: cont, style: new ol.style.Style({ stroke: new ol.style.Stroke({ color: "#111", width: 1.6 }) }) }));
    }
    var COLC = { S: "#1D5C74", E: "#E9A23B", I: "#D0021B", R: "#00684A", D: "#2B2B2B" }, NOMC = { S: "Susceptibles", E: "Expuestos", I: "Infecciosos", R: "Recuperados", D: "Defunciones" };
    var pct = function (v) { return 100 * v / M.N; };
    var marca = { id: "marcaSem", afterDatasetsDraw: function (ch) { var i = +$("semComp").value, x = ch.scales.x.getPixelForValue(i), a = ch.chartArea, ctx = ch.ctx; ctx.save(); ctx.strokeStyle = "#111"; ctx.setLineDash([4, 3]); ctx.beginPath(); ctx.moveTo(x, a.top); ctx.lineTo(x, a.bottom); ctx.stroke(); ctx.restore(); } };
    graf("gs17", { type: "line", data: { labels: ST.semana, datasets: ["D", "I", "E", "R", "S"].map(function (k) { return { label: NOMC[k], data: C[k].map(pct), borderColor: COLC[k], backgroundColor: COLC[k] + "CC", fill: true, pointRadius: 0, borderWidth: 1 }; }) },
      options: { interaction: { mode: "index", intersect: false }, plugins: { title: { display: true, text: "Población en cada compartimento (% de N, apilado)" }, tooltip: { callbacks: { label: function (c) { return c.dataset.label + ": " + fmt(c.raw, 2) + " %"; } } } },
        scales: { x: { ticks: { maxTicksLimit: 8 } }, y: { stacked: true, min: 0, max: 100, title: { display: true, text: "% de la población" } } } }, plugins: [marca] });
    graf("gs18", { type: "line", data: { labels: ST.semana, datasets: [
      { label: "Expuestos E", data: C.E, borderColor: COLC.E, backgroundColor: COLC.E + "33", fill: true, pointRadius: 0, borderWidth: 2, yAxisID: "y" },
      { label: "Infecciosos I", data: C.I, borderColor: COLC.I, backgroundColor: COLC.I + "22", fill: true, pointRadius: 0, borderWidth: 2, yAxisID: "y" },
      { label: "Defunciones acumuladas D", data: C.D, borderColor: COLC.D, pointRadius: 0, borderWidth: 2.5, borderDash: [6, 3], yAxisID: "y2" }] },
      options: { interaction: { mode: "index", intersect: false }, plugins: { title: { display: true, text: "Los compartimentos pequeños, en personas" } },
        scales: { x: { ticks: { maxTicksLimit: 8 } }, y: { min: 0, title: { display: true, text: "personas en E e I" } }, y2: { position: "right", min: 0, grid: { drawOnChartArea: false }, title: { display: true, text: "defunciones acumuladas" } } } }, plugins: [marca] });
    var diag = function (i) {
      var v = { S: C.S[i], E: C.E[i], I: C.I[i], R: C.R[i], D: C.D[i] }, rt = M.rt_mod[i], f = M.ifr[olaDia[fin[i]]][1];
      var caja = function (k, x, y) { return "<g transform='translate(" + x + "," + y + ")'><rect width='150' height='78' rx='10' fill='" + COLC[k] + "'/><text x='75' y='22' fill='#fff' font-size='15' font-weight='700' text-anchor='middle'>" + k + " · " + NOMC[k] + "</text>" +
        "<text x='75' y='48' fill='#fff' font-size='20' font-family='Oswald, Arial Narrow, sans-serif' text-anchor='middle'>" + fmt(v[k], 0) + "</text><text x='75' y='68' fill='#fff' font-size='12' text-anchor='middle' opacity='.9'>" + fmt(pct(v[k]), v[k] / M.N < 0.01 ? 2 : 1) + " % de N</text></g>"; };
      var flecha = function (x1, y1, x2, y2, txt, tx, ty) { return "<line x1='" + x1 + "' y1='" + y1 + "' x2='" + x2 + "' y2='" + y2 + "' stroke='#555' stroke-width='2.5' marker-end='url(#fl)'/><text x='" + tx + "' y='" + ty + "' font-size='12.5' fill='#333' text-anchor='middle'>" + txt + "</text>"; };
      $("diagSEIRD").innerHTML = "<svg viewBox='0 0 1000 210' role='img' aria-label='Diagrama de compartimentos SEIRD'><defs><marker id='fl' viewBox='0 0 10 10' refX='9' refY='5' markerWidth='7' markerHeight='7' orient='auto'><path d='M0,0L10,5L0,10z' fill='#555'/></marker></defs>" +
        caja("S", 10, 66) + caja("E", 250, 66) + caja("I", 490, 66) + caja("R", 790, 6) + caja("D", 790, 126) +
        flecha(162, 105, 246, 105, "β(t) · S · I / N", 204, 95) + flecha(402, 105, 486, 105, "σ · E", 444, 95) +
        flecha(642, 92, 786, 48, "(1 − f) · γ · I", 700, 55) + flecha(642, 118, 786, 162, "f · γ · I", 700, 168) +
        "<text x='325' y='190' font-size='12' fill='#555' text-anchor='middle'>latencia 1/σ = 5.2 d</text><text x='565' y='190' font-size='12' fill='#555' text-anchor='middle'>periodo infeccioso 1/γ = 7 d</text>" +
        "<text x='10' y='24' font-size='13' fill='#0B3B2C'><tspan font-weight='700'>Rₜ = " + fmt(rt, 2) + "</tspan>  ·  β = " + fmt(M.beta[i], 3) + " día⁻¹  ·  IFR de la ola f = " + fmt(f, 2) + " %</text></svg>";
      $("semCompV").textContent = ST.semana[i] + " (" + (ST.olas[olaDia[fin[i]]] || ["—"])[0] + ")";
      pintaMapa(i);
      ["gs17", "gs18"].forEach(function (id) { var c = Chart.getChart(id); if (c) c.draw(); });
    };
    // ---- coeficientes
    var sig = ST.seird_par.sigma, olaW = fin.map(function (t) { return olaDia[t]; });
    var lam = M.beta.map(function (b, i) { return b * C.I[i] / M.N; });           // fuerza de infección λ = β·I/N
    var porOla = ST.olas.map(function (o, k) { var idx = []; olaW.forEach(function (w, i) { if (w === k) idx.push(i); });
      var media = function (a) { return idx.length ? idx.reduce(function (s, i) { return s + a[i]; }, 0) / idx.length : null; };
      var maxi = function (a) { return idx.length ? Math.max.apply(null, idx.map(function (i) { return a[i]; })) : null; };
      var f = M.ifr[k][1] / 100; return { ola: o[0], beta: media(M.beta), betaMax: maxi(M.beta), lamMax: maxi(lam), rtMax: maxi(M.rt_mod), f: f, mu: f * g, rec: (1 - f) * g }; });
    var bMed = M.beta.reduce(function (a, b) { return a + b; }, 0) / M.beta.length, bMin = Math.min.apply(null, M.beta), bMax = Math.max.apply(null, M.beta);
    var f1 = M.ifr[0][1] / 100, f4 = M.ifr[3][1] / 100;
    var dias = function (r) { return r > 0 ? fmt(1 / r, 1) + " días" : "—"; };
    $("coefTabla").innerHTML = tabla(["Coeficiente", "Transición", "Valor (por día)", "Interpretación", "Origen"], [
      ["<b>λ(t) = β(t)·I/N</b><br><small>tasa de contagio de los susceptibles (fuerza de infección)</small>", "S → E", "máx. " + fmt(100 * Math.max.apply(null, lam), 3) + " %", "fracción de los susceptibles que se infecta cada día", "derivado"],
      ["<b>β(t)</b><br><small>tasa de transmisión</small>", "S → E", fmt(bMed, 3) + " <small>(" + fmt(bMin, 3) + "–" + fmt(bMax, 3) + ")</small>", "contactos que contagian por infeccioso por día; R₀ = β/γ ≈ " + fmt(bMed / g, 2), "estimado"],
      ["<b>σ</b><br><small>tasa de incubación (expuestos → infecciosos)</small>", "E → I", fmt(sig, 3), "un expuesto tarda en promedio " + dias(sig) + " en contagiar", "fijo"],
      ["<b>γ</b><br><small>tasa de salida de los infecciosos</small>", "I → R ∪ D", fmt(g, 3), "se contagia durante " + dias(g) + " en promedio", "fijo"],
      ["<b>(1 − f)·γ</b><br><small>tasa de recuperación</small>", "I → R", fmt((1 - f1) * g, 4) + " → " + fmt((1 - f4) * g, 4), "ola 1 → ola 4; casi todo infeccioso se recupera", "derivado"],
      ["<b>μ = f·γ</b><br><small>tasa de defunción</small>", "I → D", fmt(f1 * g, 5) + " → " + fmt(f4 * g, 5), "ola 1 → ola 4; f = IFR (" + fmt(100 * f1, 2) + " % → " + fmt(100 * f4, 2) + " %)", "estimado"],
      ["<b>ρ</b><br><small>fracción de infecciones confirmadas</small>", "observación", fmt(M.rho, 2), "1 de cada " + fmt(1 / M.rho, 0) + " infecciones se confirma", "supuesto"],
      ["<b>L</b><br><small>retraso a la defunción registrada</small>", "observación", M.L + " días", "tiempo extra entre dejar de contagiar y la fecha de defunción", "estimado"]], [2]);
    $("coefOlas").innerHTML = "<b>Coeficientes por ola</b>" + tabla(["Ola", "β medio", "β máx.", "Rₜ máx.", "λ máx. (%/día)", "Recuperación (1−f)γ", "Defunción μ = fγ", "IFR f"],
      porOla.slice(0, 6).map(function (o) { return [o.ola, fmt(o.beta, 3), fmt(o.betaMax, 3), fmt(o.rtMax, 2), fmt(100 * o.lamMax, 3), fmt(o.rec, 4), fmt(o.mu, 5), fmt(100 * o.f, 2) + " %"]; }), [1, 2, 3, 4, 5, 6, 7]);
    var regsC = Object.keys(ST.seird);
    $("coefReg").innerHTML = "<b>Comparación entre regiones</b>" + tabla(["Serie", "β medio", "β máx.", "R₀ equivalente (β medio/γ)", "μ ola 1", "μ ola 4", "Retraso L"], regsC.map(function (r) {
      var m = ST.seird[r], bm = m.beta.reduce(function (a, b) { return a + b; }, 0) / m.beta.length;
      return { cls: r === reg ? "sel" : "", celdas: [r === "Estado" ? "Oaxaca (estado)" : r, fmt(bm, 3), fmt(Math.max.apply(null, m.beta), 3), fmt(bm / g, 2), fmt(m.ifr[0][1] / 100 * g, 5), fmt(m.ifr[3][1] / 100 * g, 5), m.L + " d"] }; }), [1, 2, 3, 4, 5, 6]) +
      "<p class='nota'>σ y γ son iguales en todas las regiones porque se fijaron con la literatura (latencia de 5.2 días y periodo infeccioso de 7). Lo que distingue a las regiones es la transmisión β(t), estimada de sus casos, y la tasa de defunción μ, estimada de sus defunciones. μ ≈ γ × IFR es muy pequeña: de cada 1,000 infecciosos, cada día se recuperan unos " + fmt(1000 * (1 - f1) * g, 0) + " y mueren " + fmt(1000 * f1 * g, 1) + " (ola 1).</p>";
    graf("gs19", { type: "line", data: { labels: ST.semana, datasets: [
      { label: "β(t) transmisión", data: M.beta, borderColor: "#1D5C74", borderWidth: 2, pointRadius: 0, yAxisID: "y" },
      { label: "λ(t) fuerza de infección (%/día)", data: lam.map(function (v) { return 100 * v; }), borderColor: ROJO, borderWidth: 2, pointRadius: 0, yAxisID: "y2" }] },
      options: { interaction: { mode: "index", intersect: false }, scales: { x: { ticks: { maxTicksLimit: 6 } }, y: { min: 0, title: { display: true, text: "β (día⁻¹)" } }, y2: { position: "right", min: 0, grid: { drawOnChartArea: false }, title: { display: true, text: "λ (% de S por día)" } } } }, plugins: [marca] });
    var coefSem = function (i) {
      var t = fin[i], f = M.ifr[olaDia[t]][1] / 100, Sv = C.S[i], Ev = C.E[i], Iv = C.I[i];
      $("coefSemana").innerHTML = "<b>Flujos diarios en la semana elegida (" + ST.semana[i] + ")</b>" + tabla(["Flujo", "Fórmula", "Personas por día"], [
        ["Nuevos expuestos", "λ·S = β·S·I/N", fmt(lam[i] * Sv, 0)], ["Nuevos infecciosos", "σ·E", fmt(sig * Ev, 0)], ["Recuperaciones", "(1 − f)·γ·I", fmt((1 - f) * g * Iv, 0)], ["Defunciones", "f·γ·I", fmt(f * g * Iv, 1)]], [2]);
      var c = Chart.getChart("gs19"); if (c) c.draw();
    };
    var diag0 = diag; diag = function (i) { diag0(i); coefSem(i); };
    var pico = C.I.indexOf(Math.max.apply(null, C.I)); $("semComp").value = pico; diag(pico);
    $("semComp").oninput = function () { diag(+$("semComp").value); };
    var timer = null;
    $("playComp").onclick = function () {
      if (timer) { clearInterval(timer); timer = null; $("playComp").textContent = "▶ Animar"; return; }
      var i = 0; $("playComp").textContent = "■ Detener";
      timer = setInterval(function () { if (!document.getElementById("semComp")) { clearInterval(timer); return; } $("semComp").value = i; diag(i); i++; if (i >= ST.semana.length) { clearInterval(timer); timer = null; $("playComp").textContent = "▶ Animar"; } }, 120);
    };
  })();
  // simulador
  var semId = ST.fecha.map(function (f) { var i = ST.semana.findIndex(function (s) { return s >= f; }); return i < 0 ? ST.semana.length : i; }), NW = ST.semana.length;
  var base = simSEIRD(M), d0 = new Date(ST.fecha[0]);
  var olaSem = ST.semana.map(function (w) { var dw = new Date(w); var o = ST.olas.findIndex(function (o) { return dw >= new Date(o[1]) && dw <= new Date(new Date(o[2]).getTime() + 6 * 864e5); }); return o < 0 ? ST.olas.length - 1 : o; });
  var muertes = function (sim) { var fl = new Float64Array(ST.fecha.length); for (var t = M.L; t < fl.length; t++) fl[t] = ST.seird_par.gamma * sim.I[t - M.L];
    return aSemanas(fl, semId, NW).map(function (v, i) { return v * M.ifr[olaSem[i]][1] / 100; }); };
  var casosS = function (sim) { return aSemanas(Array.from(sim.inc).map(function (v) { return v * M.rho; }), semId, NW); };
  var bC = casosS(base), bD = muertes(base);
  $("simOla").innerHTML = ST.olas.slice(0, 5).map(function (o, i) { return "<option value='" + i + "'>" + o[0] + " (" + o[1].slice(0, 7) + " a " + o[2].slice(0, 7) + ")</option>"; }).join("");
  var simular = function () {
    var o = ST.olas[+$("simOla").value], red = +$("simRed").value / 100, iw = +$("simIni").value;
    $("simRedV").textContent = Math.round(red * 100) + " %"; $("simIniV").textContent = iw;
    var a = Math.round((new Date(o[1]) - d0) / 864e5) + 7 * iw, b = Math.round((new Date(o[2]) - d0) / 864e5);
    var sim = simSEIRD(M, function (t) { return t >= a && t <= b ? 1 - red : 1; }), sDraw = muertes(sim);
    // el efecto se evalúa dentro de la ola y el retraso a la defunción; después se regresa a lo observado
    var finV = new Date(new Date(o[2]).getTime() + (M.L + 21) * 864e5).toISOString().slice(0, 10);
    var dentro = ST.semana.map(function (w) { return w >= o[1] && w <= finV; });
    var sD = bD.map(function (v, i) { return dentro[i] ? sDraw[i] : v; });
    var infV = function (sm) { var w = aSemanas(Array.from(sm.inc), semId, NW), t = 0; w.forEach(function (v, i) { if (dentro[i]) t += v; }); return t; };
    var c = Chart.getChart("gs13"); if (c) c.destroy();
    graf("gs13", { type: "line", data: { labels: ST.semana, datasets: [
      { label: "Defunciones observadas", data: M.def_obs, borderColor: "rgba(0,0,0,0)", backgroundColor: "#99999988", pointRadius: 2, showLine: false },
      { label: "SEIRD (lo ocurrido)", data: bD, borderColor: ROJO, borderWidth: 2, pointRadius: 0 },
      { label: "Escenario: −" + Math.round(red * 100) + " % β en " + o[0], data: sD.map(function (v, i) { return dentro[i] ? v : null; }), borderColor: VERDE, borderWidth: 2.5, pointRadius: 0, borderDash: [6, 3] }] },
      options: { interaction: { mode: "index", intersect: false }, scales: { x: { ticks: { maxTicksLimit: 10 } }, y: { min: 0, title: { display: true, text: "defunciones semanales" } } } }, plugins: [bandasOlas(ST.semana)] });
    var dOla = sumar(bD) - sumar(sD), dInf = infV(base) - infV(sim), pct = 100 * dOla / Math.max(1, sumar(bD.filter(function (v, i) { return dentro[i]; })));
    $("simRes").innerHTML = "<div class='kpi-fila' style='grid-template-columns:1fr'>" + kpi(fmt(dOla, 0), "defunciones evitadas en " + o[0]) + kpi(fmt(pct, 0) + " %", "de las defunciones de la ola") + kpi(fmt(dInf / 1e3, 0) + " mil", "infecciones evitadas en la ola") + "</div>" +
      "<p style='font-size:12px'>Mismo SEIRD ajustado; β(t) se multiplica por " + fmt(1 - red, 2) + " desde la semana " + iw + " de la ola hasta su fin, y se cuentan las defunciones hasta " + (M.L + 21) + " días después.</p>" +
      "<p>Al inicio de una ola Rₜ está apenas arriba de 1: una reducción pequeña y temprana basta para apagarla, y la misma reducción unas semanas después evita mucho menos. Mueve «desde la semana» para verlo.</p>" +
      "<p class='nota'>No se extrapola a las olas siguientes: el modelo no tiene importación de casos ni nuevas variantes, así que cada ola nueva depende de los infectados que quedan de la anterior y el efecto se exageraría.</p>";
  };
  ["simOla", "simRed", "simIni"].forEach(function (id) { $(id).oninput = simular; $(id).onchange = simular; }); simular();
  // regiones
  var regs = Object.keys(ST.reg_inc);
  graf("gs14", { type: "line", data: { labels: ST.semana, datasets: regs.map(function (r) { return { label: r, data: ST.reg_inc[r], borderColor: COL_REGION[r], pointRadius: 0, borderWidth: r === reg ? 3.5 : 1.2, order: r === reg ? 0 : 1 }; }) },
    options: { interaction: { mode: "index", intersect: false }, scales: { x: { ticks: { maxTicksLimit: 10 } }, y: { title: { display: true, text: "casos por 100 mil hab." } } } }, plugins: [bandasOlas(ST.semana, false)] });
  graf("gs15", { type: "line", data: { labels: ST.semana, datasets: regs.map(function (r) { return { label: r, data: cap(ST.seird[r].rt_mod, 3.5), borderColor: COL_REGION[r], pointRadius: 0, borderWidth: r === reg ? 3 : 1 }; }).concat([{ label: "Rₜ = 1", data: ST.semana.map(function () { return 1; }), borderColor: "#000", borderDash: [4, 3], borderWidth: 1, pointRadius: 0 }]) },
    options: { interaction: { mode: "index", intersect: false }, scales: { x: { ticks: { maxTicksLimit: 8 } }, y: { min: 0, max: 3.5 } } } });
  graf("gs16", { data: { labels: regs, datasets: [
    { type: "bar", label: "Ataque (%)", data: regs.map(function (r) { return 100 * ST.seird[r].ataque; }), backgroundColor: regs.map(function (r) { return COL_REGION[r] + (r === reg ? "" : "99"); }), yAxisID: "y" },
    { type: "line", label: "IFR ola 1 (%)", data: regs.map(function (r) { return ST.seird[r].ifr[0][1]; }), borderColor: ROJO, backgroundColor: ROJO, yAxisID: "y2" },
    { type: "line", label: "IFR ola 4 (%)", data: regs.map(function (r) { return ST.seird[r].ifr[3][1]; }), borderColor: "#7B4FA0", backgroundColor: "#7B4FA0", yAxisID: "y2" }] },
    options: { scales: { x: { ticks: { autoSkip: false } }, y: { title: { display: true, text: "% población infectada" } }, y2: { position: "right", grid: { drawOnChartArea: false }, title: { display: true, text: "IFR %" } } } } });
}
