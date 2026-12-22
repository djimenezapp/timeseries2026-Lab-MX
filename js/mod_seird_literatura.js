"use strict";
function pasoGL() {
  var T = TESIS.seird, html = "", NARANJA = "#D2601A", GRISC = "#8A8A8A", MORADO = "#7B3F9E";
  var enlace = function (href, txt) { return "<a class='btn sec' href='" + href + "'>" + txt + " ▸</a>"; };
  var TIPOS = { lit: ["Fijado: literatura", AZUL], sup: ["Supuesto", GRISC], dato: ["Dato oficial", VERDE] };
  var chip = function (k) { return "<span class='chip-sx' style='background:" + TIPOS[k][1] + "'>" + TIPOS[k][0] + "</span>"; };
  var NE = 4132148, OBS_CASOS = 152224, OBS_DEF = 6384;
  // [clave, municipio, N, hospitales]
  var MUN = [[20067, "Oaxaca de Juárez", 270955, 8], [20184, "San Juan Bautista Tuxtepec", 159452, 3], [20043, "Juchitán de Zaragoza", 113570, 2],
    [20385, "Santa Cruz Xoxocotlán", 100402, 2], [20079, "Salina Cruz", 84438, 4], [20039, "Huajuapan de León", 78313, 5],
    [20515, "Santo Domingo Tehuantepec", 67739, 3], [20482, "Santiago Pinotepa Nacional", 55840, 3], [20413, "Santa María Huatulco", 50862, 3], [20334, "Villa de Tututepec", 50541, 3]];
  var SXE = null;
  if (typeof GLX !== "undefined") { var cs_ = 0; SXE = { ext: true, fechas: GLX.fechas, d: GLX.d, Tc: GLX.dias + 5, par: { N: GLX.N, sigma: GLX.sigma, gamma: GLX.gamma, mu: GLX.mu }, serie: { S: GLX.S.map(function (v) { return v / GLX.N; }), E: GLX.E, I: GLX.I, R: GLX.R, Dm: GLX.D, Dobs: GLX.d.map(function (v) { cs_ += v; return cs_; }), m: GLX.m, Rt: GLX.Rt, beta_d: GLX.beta } }; }
  var PAR0 = { b: 0.3, dInc: 5.2, dInf: 10, mu: 0.01 };
  function sim(N, E0, I0, p, dias) {
    var sg = 1 / p.dInc, gm = 1 / p.dInf, dt = 0.25, y = [N - E0 - I0, E0, I0, 0, 0], out = [y.slice()], k, s, i;
    function f(v) { var inf = p.b * v[0] * v[2] / N; return [-inf, inf - sg * v[1], sg * v[1] - (gm + p.mu) * v[2], gm * v[2], p.mu * v[2]]; }
    for (k = 1; k <= dias; k++) { for (s = 0; s < 4; s++) { var k1 = f(y), a = y.map(function (v, j) { return v + dt / 2 * k1[j]; }), k2 = f(a), b2 = y.map(function (v, j) { return v + dt / 2 * k2[j]; }), k3 = f(b2), c = y.map(function (v, j) { return v + dt * k3[j]; }), k4 = f(c);
        y = y.map(function (v, j) { return v + dt / 6 * (k1[j] + 2 * k2[j] + 2 * k3[j] + k4[j]); }); } out.push(y.slice()); }
    return out;
  }
  var cond = function (N, modo) { return modo === "910" ? [0, 910 * N / NE] : [N * 0.0001, N * 0.00005]; };
  var pico = function (s) { var m = 0, d = 0; s.forEach(function (r, i) { if (r[2] > m) { m = r[2]; d = i; } }); return [m, d]; };
  var base = sim(NE, NE * 0.0001, NE * 0.00005, PAR0, 500), pb = pico(base), fin = base[500];

  html += tarj("w12", "En qué consiste", "<div class='met'><div><h3>Entradas</h3><ul><li>Artículo y presentación de GIS-LATAM 2025 (Cinvestav, UAM-Cuajimalpa y UNAM)</li><li>Población de Oaxaca (4,132,148) y de sus 10 municipios más poblados, con su número de hospitales</li><li>Valores del modelo tomados de la literatura</li></ul></div>" +
    "<div><h3>Cómo se hace</h3><ol><li>Se escribe el SEIRD con sus cinco ecuaciones</li><li>Se fijan β, σ, γ y μ con la literatura</li><li>Se reparten las condiciones iniciales por municipio</li><li>Se integra 500 días</li><li>Se cruzan los resultados con los hospitales y se mapean en un SIG</li></ol></div>" +
    "<div><h3>Produce</h3><div class='produce'>una tabla por municipio con S, E, I, R, D y hospitales, mapas temáticos y un pronóstico de series de tiempo</div></div>" +
    "<div><h3>Criterio de cierre</h3>Reproducir la Figura 3 del artículo y la conservación de la población (S + E + I + R + D = N).</div></div>" +
    "<p class='nota'>Este experimento reconstruye el trabajo del artículo y lo hace interactivo. Es la versión previa a la tesis: aquí los parámetros se fijan; la tesis infiere β(t) con las defunciones (módulo 4).</p>");

  html += "<h2 class='sec-eda w12'>1 · El modelo y sus parámetros</h2>";
  html += tarj("w6", "Las cinco ecuaciones", tabla(["Compartimento", "Ecuación"], [["S · susceptibles", "dS/dt = −β·S·I / N"], ["E · expuestos", "dE/dt = β·S·I / N − σE"], ["I · infectados", "dI/dt = σE − γI − μI"], ["R · recuperados", "dR/dt = γI"], ["D · fallecidos", "dD/dt = μI"]]) +
    "<p class='nota'>N = S + E + I + R + D. Es el mismo sistema de la tesis, con β y μ constantes.</p>");
  html += tarj("w6", "Parámetros del artículo <small>Tabla 3</small>", tabla(["Símbolo", "Valor", "Origen"], [
    ["β", "0.3 por día", chip("lit") + " ℛ₀ ≈ 3.0 y β = ℛ₀·γ (OMS, Liu, Alimohamadi)"], ["σ", "1/5.2 ≈ 0.1923 por día", chip("lit") + " Incubación de 5.2 días (Li; Lauer)"], ["γ", "1/10 = 0.1 por día", chip("lit") + " Diez días infecciosos (Zhou; Verity)"],
    ["μ", "0.01 por día", chip("sup") + " Valor estándar que el artículo llama mortalidad natural"], ["N", "4,132,148", chip("dato") + " Censo INEGI 2020"]]) +
    "<p class='nota'>Con estos valores ℛ₀ = β/γ = 3.0; el número reproductivo con la salida por defunción es β/(γ + μ) = " + fmt(0.3 / 0.11, 2) + ".</p>");

  html += "<h2 class='sec-eda w12'>2 · Simulación interactiva</h2>";
  html += tarj("w12", "Cambia los valores y ve la epidemia de 500 días <small>los valores iniciales son los del artículo</small>",
    "<div class='ctl'><b>Municipio</b> <select id='gl_mun'><option value='-1'>Estado de Oaxaca (4,132,148)</option>" + MUN.map(function (m, i) { return "<option value='" + i + "'>" + m[1] + " (" + fmt(m[2]) + ")</option>"; }).join("") + "</select> " +
    "<b>Condición inicial</b> <select id='gl_ci'><option value='t6'>Fórmulas de la Tabla 6 (E₀ = N·0.0001, I₀ = N·0.00005)</option><option value='910'>I₀ = 910 en el estado, repartido por población (sección 5.3)</option></select></div>" +
    "<div class='ctl'><b>β <span id='gl_bV'>0.30</span></b><input type='range' id='gl_b' min='0.05' max='0.6' step='0.01' value='0.3'> <b>Incubación <span id='gl_iV'>5.2</span> d</b><input type='range' id='gl_i' min='2' max='10' step='0.1' value='5.2'> " +
    "<b>Periodo infeccioso <span id='gl_dV'>10</span> d</b><input type='range' id='gl_d' min='4' max='20' step='0.5' value='10'> <b>μ <span id='gl_mV'>0.010</span></b><input type='range' id='gl_m' min='0' max='0.05' step='0.001' value='0.01'> <button class='btn sec' id='gl_rst'>Valores del artículo</button></div>" +
    "<div class='gr alto'><canvas id='gl_g1'></canvas></div><div class='kpi-fila' id='gl_k'></div><p class='nota' id='gl_n1'></p>");
  if (typeof GLX !== "undefined") html += tarj("w12", "Simulador con los datos reales de Oaxaca <small>elige una ventana de la pandemia, mueve las tasas y compáralo con las defunciones registradas</small>",
    "<div class='ctl'><b>Inicio <span id='gl_oiV'></span></b><input type='range' id='gl_oi' min='0' max='" + (GLX.dias - 30) + "' step='1' value='0' style='width:26%'> <b>Duración <span id='gl_odV'></span> d</b><input type='range' id='gl_od' min='30' max='400' step='1' value='60'> " +
    "<b>β <span id='gl_obV'></span></b><input type='range' id='gl_ob' min='0.02' max='0.8' step='0.005' value='0.3'></div>" +
    "<div class='ctl'><b>Incubación <span id='gl_osV'>5.2</span> d</b><input type='range' id='gl_os' min='2' max='10' step='0.1' value='5.2'> <b>Periodo infeccioso <span id='gl_ogV'>10</span> d</b><input type='range' id='gl_og' min='4' max='20' step='0.5' value='10'> " +
    "<b>Letalidad <span id='gl_ocV'></span> %</b><input type='range' id='gl_oc' min='0.5' max='10' step='0.1' value='4.19'> <button class='btn' id='gl_ofit'>Ajustar β a las defunciones</button> <button class='btn sec' id='gl_ocal'>β de la calibración</button> <button class='btn sec' id='gl_orst'>Restablecer</button></div>" +
    "<div class='gr alto'><canvas id='gl_o1'></canvas></div><div class='gr alto'><canvas id='gl_o2'></canvas></div><div class='kpi-fila' id='gl_ok'></div><p class='nota' id='gl_on'></p>");

  html += "<h2 class='sec-eda w12'>3 · Los 10 municipios más poblados y sus hospitales</h2>";
  html += tarj("w7", "Resultados a 500 días con los valores de arriba <small>cada municipio con su N y las condiciones de la Tabla 6</small>", "<div id='gl_tab3'></div><p class='nota'>El pico de infectados por hospital es un indicador simple de presión: no usa camas ni ocupación, que el artículo no publica. Los hospitales son el número que el artículo reporta por municipio.</p>");
  html += tarj("w5", "Infectados en el pico por hospital", "<div class='gr' style='height:340px'><canvas id='gl_g2'></canvas></div>");

  html += "<h2 class='sec-eda w12'>5 · Frente a lo observado</h2>";
  html += tarj("w5", "El modelo con β fijo y la realidad", "<div class='kpi-fila'>" + kpi(fmt(fin[4], 0), "defunciones del modelo en el estado") + kpi(fmt(OBS_DEF), "defunciones observadas (base de la DGE)", true) + kpi(fmt(fin[4] / OBS_DEF, 0) + " ×", "cuántas veces más") + kpi(fmt(100 * (NE - fin[0]) / NE, 1) + " %", "infectados según el modelo; en la tesis, " + fmt(T.ataque, 2) + " %") + "</div>" +
    "<p>Con β = 0.3 constante la epidemia infecta a casi toda la población en pocos meses. Los datos muestran olas separadas por periodos de descenso, que un β fijo no puede producir. Por eso la tesis infiere β(t) en ventanas de 28 días.</p>");
  html += tarj("w7", "Defunciones por 100,000 habitantes <small>escala logarítmica</small>", "<div class='gr' style='height:280px'><canvas id='gl_g3'></canvas></div>");

  html += "<h2 class='sec-eda w12'>6 · Mapas interactivos de los 570 municipios</h2>";
  html += tarj("w12", "El modelo en el mapa <small>cambia el compartimento, el día y la medida</small>",
    "<div class='ctl'><span class='seg' id='gl_sv'></span> <span class='seg' id='gl_sm'></span> <b>Día <span id='gl_dV2'>120</span></b><input type='range' id='gl_mdia' min='0' max='500' step='1' value='120'> " + "</div>" +
    "<div class='mini alto' id='gl_m1'></div><div class='leyenda-m' id='gl_l1'></div>" +
    "<p class='nota' id='gl_n2'></p>");
  html += tarj("w6", "Los 10 municipios con más población y sus hospitales <small>número de hospitales que reporta el artículo</small>", "<div class='mini alto' id='gl_m2'></div><div class='leyenda-m' id='gl_l2'></div><p class='nota'>Los círculos con número son los hospitales por municipio que reporta el artículo.</p>");
  html += tarj("w6", "Modelo frente a lo observado por municipio", "<div class='ctl'><span class='seg' id='gl_s3'></span> " + "</div><div class='mini alto' id='gl_m3'></div><div class='leyenda-m' id='gl_l3'></div><p class='nota' id='gl_n3'></p>");

  html += "<h2 class='sec-eda w12'>7 · Series de tiempo con Prophet</h2>";
  html += tarj("w8", "Series de tiempo de Oaxaca durante toda la pandemia <small>del primer caso confirmado (28-feb-2020) al 31-dic-2022 · Prophet con intervalo del 80 %: casos diarios y los cinco compartimentos del SEIRD</small>",
    "<div class='ctl'><span class='seg' id='gl_ps'></span></div><div class='gr alto'><canvas id='gl_p1'></canvas></div><div class='kpi-fila' id='gl_pk'></div><p class='nota' id='gl_pn'></p>");
  html += tarj("w4", "Componentes del modelo", "<div class='gr' style='height:200px'><canvas id='gl_p2'></canvas></div><div class='gr' style='height:200px'><canvas id='gl_p3'></canvas></div><p class='nota'>Prophet descompone la serie en tendencia (curva lineal por tramos) y estacionalidad semanal. Con menos de dos años de datos no ajusta estacionalidad anual.</p>");

  html += "<h2 class='sec-eda w12'>8 · El SEIRD calculado con los datos de Oaxaca</h2>";
  html += tarj("w12", "Las cinco series del modelo, día por día <small>toda la pandemia en Oaxaca: del primer caso confirmado (28-feb-2020) al 31-dic-2022, 1,038 días, calibrado con las defunciones</small>",
    "<div class='ctl'><span class='seg' id='gl_xs'></span></div><div class='gr alto'><canvas id='gl_x1'></canvas></div><div class='kpi-fila' id='gl_xk'></div><p class='nota' id='gl_xn'></p>");
  html += tarj("w6", "Transmisión y número reproductivo inferidos", "<div class='gr alto'><canvas id='gl_x2'></canvas></div><p class='nota'>β cambia en cada ventana de 28 días y se infiere de las defunciones; ℛ = β/(γ + μ). En el artículo β vale 0.3 todo el tiempo.</p>");
  html += tarj("w6", "Defunciones diarias: observadas y del modelo", "<div class='gr alto'><canvas id='gl_x3'></canvas></div><p class='nota'>El ajuste usa todas las defunciones de casos confirmados; el modelo suaviza las oscilaciones de un día a otro.</p>");
  html += tarj("w12", "Dos formas de correr el mismo SEIRD", "<div id='gl_xt'></div><p class='nota'>Las ecuaciones son las mismas. Con β fijo en 0.3 la epidemia consume casi toda la población y produce cerca de 345 mil defunciones. Con β(t) inferido de las defunciones, el modelo reproduce el orden de las observadas: durante toda la pandemia da " + (SXE ? fmt(SXE.serie.Dm[SXE.serie.Dm.length - 1], 0) + " frente a " + fmt(SXE.serie.Dobs[SXE.serie.Dobs.length - 1]) : "—") + ", con una tasa de ataque de " + (typeof GLX !== "undefined" ? fmt(GLX.ataque, 2) : "—") + " %. La columna de la tesis es el ajuste de los primeros 500 días y no cambia. Las cantidades inferidas dependen de la letalidad que se fija (4.19 %); el detalle está en el módulo 4.</p>");

  html += "<h2 class='sec-eda w12'>9 · Animación: el modelo y sus tasas a lo largo del tiempo</h2>";
  html += tarj("w12", "La epidemia día por día <small>las flechas muestran cuántas personas pasan de un compartimento a otro cada día</small>",
    "<div class='ctl'><span class='seg' id='gl_am'></span> <button class='btn' id='gl_ap'>▶ Reproducir</button> <input type='range' id='gl_at' min='0' max='1037' value='0' style='width:34%'> <b id='gl_af'></b> <span class='seg' id='gl_av'></span></div>" +
    "<div style='display:grid;grid-template-columns:minmax(0,3fr) minmax(0,2fr);gap:14px;align-items:start'><div><div class='gr' style='height:340px'><canvas id='gl_a1'></canvas></div><div class='gr' style='height:170px;margin-top:8px'><canvas id='gl_a2'></canvas></div></div><div id='gl_asv'></div></div>" +
    "<div class='kpi-fila' id='gl_ak'></div><p class='nota' id='gl_an'></p>");

  html += tarj("w12", "Lo que concluye el artículo y sus límites", "<ul class='lista-sx'><li>El SEIRD con SIG permite un análisis espacial detallado y apoya la priorización de recursos en regiones vulnerables.</li><li>Los centros urbanos densamente poblados muestran más infecciones y defunciones, ligadas a movilidad y conectividad.</li><li>Límites que el artículo reconoce: calidad de los datos, georreferenciación incompleta, comportamiento humano y subregistro.</li><li>Límites que se ven aquí: β y μ constantes; el mismo modelo en todos los municipios, por lo que las proporciones finales son iguales en todos; condiciones iniciales supuestas.</li></ul>" +
    "<div class='btns'>" + enlace("#sx", "SEIRD calibrado e inferido (tesis)") + enlace("#st-Estado", "Series de tiempo de Oaxaca") + "</div>");
  $("modulo").innerHTML = html;


  // ----- mapas interactivos -----
  var NOMC = ["Susceptibles", "Expuestos", "Infectados", "Recuperados", "Fallecidos"], IDXC = { S: 0, E: 1, I: 2, R: 3, D: 4 };
  var TOP = {}; MUN.forEach(function (m) { TOP[String(m[0])] = m; });
  var cortesQ = function (vals) { var s = vals.slice().sort(function (a, b) { return a - b; }), c = [], i, v; for (i = 1; i < 5; i++) { v = s[Math.floor(i * s.length / 5)]; if (!c.length || v > c[c.length - 1]) c.push(v); } return c; };
  var GV = ["rgba(222,240,220,.78)", "rgba(170,213,170,.78)", "rgba(100,176,120,.8)", "rgba(45,125,85,.85)", "rgba(12,75,48,.9)"], RJ = ["rgba(254,226,214,.8)", "rgba(252,172,144,.8)", "rgba(240,104,92,.82)", "rgba(200,52,62,.85)", "rgba(110,22,42,.9)"];
  var etiq = function (m, fn, maxRes, dy) { var st = {}; var l = new ol.layer.Vector({ source: m.capa.getSource(), declutter: true, zIndex: 15, style: function (f, res) { if (res > maxRes) return null; var t = fn(f.getProperties()); if (t === null || t === undefined) return null; if (!st[t]) st[t] = new ol.style.Style({ text: new ol.style.Text({ text: t, offsetY: dy || 0, font: (dy ? "bold 11px" : "10px") + " Segoe UI, sans-serif", fill: new ol.style.Fill({ color: "#222" }), stroke: new ol.style.Stroke({ color: "rgba(255,255,255,.9)", width: 2.5 }) }) }); return st[t]; } }); m.map.addLayer(l); return l; };
  var c3 = function (p) { return String(p.CVEGEO).slice(2); };
  var tipH = function (p) { if (p.lbl) return "<b>" + p.n + " hospitales</b> según el artículo<br>Clave:población " + p.lbl; return null; };
  var gm = { v: "I", m: "n" };
  var mm1 = mapaMini("gl_m1", function () { return "#E6E6E6"; }, { tip: function (p) { var th = tipH(p); if (th) return th; var d = +$("gl_mdia").value, fr = base[d][IDXC[gm.v]] / NE; return "<b>" + escaparHTML(p.nom) + "</b><br>Población " + fmt(p.PTOT20) + "<br>" + NOMC[IDXC[gm.v]] + " (día " + d + "): " + fmt(fr * p.PTOT20, 0) + " · " + fmt(fr * 100000, 0) + " por 100,000"; } });
   var lb1 = etiq(mm1, function (p) { var d = +$("gl_mdia").value, fr = base[d][IDXC[gm.v]] / NE; return c3(p) + ":" + fmt(gm.m === "n" ? fr * p.PTOT20 : fr * 100000, 0); }, 380);
  function pintaM1() {
    var d = +$("gl_mdia").value, fr = base[d][IDXC[gm.v]] / NE, f = mm1.capa.getSource().getFeatures(), vals = f.map(function (x) { return gm.m === "n" ? fr * x.get("PTOT20") : fr * 100000; });
    var mx = Math.max.apply(null, vals), mn = Math.min.apply(null, vals); lb1.changed();
    if (mx - mn < 1e-9 * Math.max(1, mx)) { mm1.pintar(function () { return GV[3]; }); leyenda("gl_l1", [[GV[3], "Todos los municipios: " + fmt(mx, 0) + " por 100,000"]], true); $("gl_n2").textContent = "Con parámetros idénticos y condiciones iniciales proporcionales a la población, la proporción es la misma en los 570 municipios: el mapa por 100,000 es de un solo color. Las diferencias del mapa de conteo solo reflejan el tamaño de la población."; return; }
    var cs = cortesQ(vals), col = escala(cs, GV.slice(0, cs.length + 1));
    mm1.pintar(function (p) { return col(fr * p.PTOT20); }); leyendaEscala("gl_l1", cs, GV.slice(0, cs.length + 1), 0);
    $("gl_n2").textContent = NOMC[IDXC[gm.v]] + " el día " + d + ": " + fmt(fr * 100, 1) + " % de la población en cada municipio. Colores por quintiles del conteo.";
  }
  segmentado("gl_sv", [["I", "Infectados"], ["E", "Expuestos"], ["S", "Susceptibles"], ["R", "Recuperados"], ["D", "Fallecidos"]], function (v) { gm.v = v; pintaM1(); });
  segmentado("gl_sm", [["n", "Conteo"], ["p", "Por 100,000"]], function (v) { gm.m = v; pintaM1(); });
  $("gl_mdia").oninput = function () { $("gl_dV2").textContent = this.value; pintaM1(); };
  pintaM1();
  var mm2 = mapaMini("gl_m2", function (p) { return TOP[p.CVEGEO] ? "rgba(45,125,85,.88)" : "rgba(255,255,255,0)"; }, { borde: "rgba(90,90,90,.35)", tip: function (p) { var th = tipH(p); if (th) return th; var m = TOP[p.CVEGEO]; if (!m) return "<b>" + escaparHTML(p.nom) + "</b><br>Sin cifra de hospitales en el artículo"; var c = cond(m[2], "t6"), pk = pico(sim(m[2], c[0], c[1], PAR0, 500));
      return "<b>" + escaparHTML(p.nom) + "</b><br>Población " + fmt(m[2]) + " · hospitales " + m[3] + "<br>" + fmt(m[2] / m[3], 0) + " habitantes por hospital<br>Pico de infectados " + fmt(pk[0], 0) + " (" + fmt(pk[0] / m[3], 0) + " por hospital)"; } });
  
  mm2.map.getLayers().forEach(function (l) { if (l.get("colorFn")) l.setZIndex(5); });
  var pts = [];
  mm2.capa.getSource().getFeatures().forEach(function (f) { var m = TOP[f.get("CVEGEO")]; if (!m) return; var g = f.getGeometry(), q = g.getType() === "MultiPolygon" ? g.getPolygons().sort(function (a, b) { return b.getArea() - a.getArea(); })[0] : g; pts.push(new ol.Feature({ geometry: new ol.geom.Point(q.getInteriorPoint().getCoordinates().slice(0, 2)), n: m[3], lbl: String(m[0]).slice(2) + ":" + fmt(m[2], 0) })); });
  mm2.map.addLayer(new ol.layer.Vector({ source: new ol.source.Vector({ features: pts }), zIndex: 20, style: function (f) { var n = f.get("n"); return [new ol.style.Style({ image: new ol.style.Circle({ radius: 8 + 2 * Math.sqrt(n), fill: new ol.style.Fill({ color: "#D0021B" }), stroke: new ol.style.Stroke({ color: "#FFFFFF", width: 1.5 }) }), text: new ol.style.Text({ text: String(n), font: "bold 11px Segoe UI, sans-serif", fill: new ol.style.Fill({ color: "#FFFFFF" }) }) }), new ol.style.Style({ text: new ol.style.Text({ text: f.get("lbl"), offsetY: 22, font: "bold 11px Segoe UI, sans-serif", fill: new ol.style.Fill({ color: "#222" }), stroke: new ol.style.Stroke({ color: "rgba(255,255,255,.95)", width: 3 }) }) })]; } }));
  leyenda("gl_l2", [["rgba(45,125,85,.88)", "Municipio entre los 10 más poblados (clave:población)"], ["#D0021B", "Círculo: número de hospitales"]], true);
  var g3 = { v: "obs" }, FR = base[500][3] + base[500][4] + base[500][2] + base[500][1];
  var mm3 = mapaMini("gl_m3", function () { return "#E6E6E6"; }, { tip: function (p) { var th = tipH(p); if (th) return th; var o = 1000 * p.casos / p.PTOT20; return "<b>" + escaparHTML(p.nom) + "</b><br>Casos confirmados: " + fmt(p.casos) + " (" + fmt(o, 1) + " por 1,000)<br>Modelo, infectados acumulados: " + fmt(1000 * (1 - base[500][0] / NE), 0) + " por 1,000<br>El modelo supera lo observado " + fmt((1000 * (1 - base[500][0] / NE)) / Math.max(o, 0.001), 0) + " veces"; } });
   var lb3 = etiq(mm3, function (p) { var o = 1000 * p.casos / p.PTOT20, mod = 1000 * (1 - base[500][0] / NE); return c3(p) + ":" + fmt(g3.v === "obs" ? o : mod / Math.max(o, 0.001), g3.v === "obs" ? 1 : 0); }, 380);
  function pintaM3() {
    var f = mm3.capa.getSource().getFeatures(), mod = 1000 * (1 - base[500][0] / NE), vals = f.map(function (x) { var o = 1000 * x.get("casos") / x.get("PTOT20"); return g3.v === "obs" ? o : mod / Math.max(o, 0.001); });
    var cs = cortesQ(vals), pal = RJ.slice(0, cs.length + 1), col = escala(cs, pal); lb3.changed();
    mm3.pintar(function (p) { var o = 1000 * p.casos / p.PTOT20; return col(g3.v === "obs" ? o : mod / Math.max(o, 0.001)); }); leyendaEscala("gl_l3", cs, pal, g3.v === "obs" ? 1 : 0);
    $("gl_n3").textContent = g3.v === "obs" ? "Casos confirmados por 1,000 habitantes (base de la DGE). Varían entre municipios; el modelo con β fijo no puede reproducir esa variación." : "Cuántas veces supera el modelo (infectados acumulados por 1,000) a los casos confirmados por 1,000. Los casos confirmados subestiman las infecciones, pero la distancia es muy grande.";
  }
  segmentado("gl_s3", [["obs", "Casos observados por 1,000"], ["cos", "Modelo ÷ observado"]], function (v) { g3.v = v; pintaM3(); });
  pintaM3();

  // ----- Prophet -----
  var GP = typeof GLP !== "undefined" ? GLP : null;
  if (GP) {
    var ps = { k: "sintomas" }, gP = null, gC = null, gW = null, f0 = new Date(GP.inicio + "T00:00:00"), fechaP = function (i) { var d = new Date(f0.getTime() + i * 864e5); return d.toISOString().slice(0, 10); };
    var DESC_C = { S: "Susceptibles = N − expuestos − infectados − recuperados − fallecidos. Con solo casos confirmados la serie baja poco; el modelo calibrado coincide: su tasa de ataque es de " + (typeof GLX !== "undefined" ? fmt(GLX.ataque, 1) : "—") + " %.", E: "Expuestos: pacientes con inicio de síntomas en los siguientes 5 días (incubación de 5.2 días del artículo). Son los casos confirmados; el modelo calibrado estima más porque infiere las infecciones que no se confirmaron.", I: "Infectados: pacientes con síntomas en los últimos 10 días (periodo infeccioso del artículo) que siguen vivos. El pico de los registros es mucho menor que el del modelo calibrado: el subregistro de infecciones.", R: "Recuperados: pacientes con más de 10 días desde el inicio de síntomas que no fallecieron. Es una serie acumulada, por eso Prophet la ajusta con tendencia casi lineal por tramos.", D: "Fallecidos: defunciones acumuladas de casos confirmados por fecha de defunción; contraparte observada de las defunciones del modelo." };
    var modeloComp = function (k, tot) { var off = Math.round((new Date(SXE.fechas[0] + "T00:00:00") - f0) / 864e5), A = k === "S" ? SXE.serie.S.map(function (v) { return v * SXE.par.N; }) : k === "E" ? SXE.serie.E : k === "I" ? SXE.serie.I : k === "R" ? SXE.serie.R : SXE.serie.Dm, o = []; for (var i = 0; i < tot; i++) { var j = i - off; o.push(j >= 0 && j < A.length ? A[j] : null); } return o; };
    var DSEM = ["lun", "mar", "mié", "jue", "vie", "sáb", "dom"];
    var pintaP = function () {
      var S = GP.series[ps.k], esC = "SEIRD".indexOf(ps.k) >= 0 && ps.k.length === 1, n = S.n, tot = n, L = []; for (var i = 0; i < tot; i++) L.push(fechaP(i));
      var cut = function (a) { return a.slice(0, tot); }, obs = S.y.concat([]); while (obs.length < tot) obs.push(null);
      if (gP) gP.destroy();
      gP = graf("gl_p1", { type: "line", data: { labels: L, datasets: [
        { label: "Límite inferior", data: cut(S.lo), borderWidth: 0, pointRadius: 0, fill: false },
        { label: "Intervalo del 80 %", data: cut(S.hi), borderWidth: 0, pointRadius: 0, backgroundColor: "rgba(33,102,172,.2)", fill: "-1" },
        { label: "Pronóstico (ŷ)", data: cut(S.yhat), borderColor: AZUL, borderWidth: 2, pointRadius: 0, fill: false },
        { label: esC ? "Calculado con los registros" : "Datos observados", data: obs.slice(0, tot), showLine: false, borderColor: "#222", backgroundColor: "#222", pointRadius: 1.8, fill: false }].concat(esC && SXE ? [{ label: "SEIRD calibrado (modelo)", data: modeloComp(ps.k, tot), borderColor: NARANJA, borderDash: [6, 3], borderWidth: 2, pointRadius: 0, fill: false }] : []) },
        options: { animation: false, interaction: { mode: "index", intersect: false }, plugins: { legend: { labels: { filter: function (it) { return it.text !== "Límite inferior"; } } } }, scales: { x: { ticks: { maxTicksLimit: 10, callback: function (v) { return L[v] ? L[v].slice(0, 7) : ""; } }, grid: { display: false } }, y: { title: { display: true, text: S.nombre + (esC ? " (personas)" : " por día") } } } } });
      if (esC) {
        var mc = SXE ? modeloComp(ps.k, n) : [], mpk = Math.max.apply(null, mc.filter(function (v) { return v !== null; })), dpk = S.y.indexOf(S.pico);
        $("gl_pk").innerHTML = kpi(fmt(S.y[n - 1], 0), "al día " + n) + kpi(fmt(S.pico, 0), "máximo (" + S.dia_pico + ")") + kpi(fmt(S.mae, 0), "error absoluto medio del ajuste") + kpi(fmt(100 * S.cobertura, 0) + " %", "días dentro del intervalo (nominal 80 %)") + (ps.k === "S" || !mc.length ? kpi(String(S.neg), "días con límite inferior negativo", true) : kpi(fmt(mpk / Math.max(S.pico, 1), 1) + " ×", "máximo del modelo calibrado entre el de los registros", true));
        $("gl_pn").textContent = DESC_C[ps.k];
      } else
      $("gl_pk").innerHTML = kpi(fmt(S.total), "registros en toda la pandemia") + kpi(fmt(S.pico), "máximo diario (" + S.dia_pico + ")") + kpi(fmt(S.mae, 1), "error absoluto medio del ajuste") + kpi(fmt(100 * S.cobertura, 0) + " %", "días dentro del intervalo (nominal 80 %)") + kpi(String(S.neg), "días con límite inferior negativo", true);
      if (!esC) $("gl_pn").textContent = "Ajuste dentro de la muestra de " + n + " días con los valores por defecto de Prophet. El intervalo se construye con ruido gaussiano, por eso baja de cero en " + S.neg + " días; un conteo no puede ser negativo. " + (ps.k === "confirmados" ? "Confirmados: clasificación final 1 a 3 por fecha de ingreso; el artículo no precisa su definición y su figura llega a un máximo mayor." : ps.k === "sintomas" ? "Síntomas: todos los registros por fecha de inicio de síntomas." : "Defunciones por fecha de defunción.");
      if (gC) gC.destroy(); gC = graf("gl_p2", { type: "line", data: { labels: L, datasets: [{ data: cut(S.trend), borderColor: NARANJA, borderWidth: 2, pointRadius: 0 }] }, options: { animation: false, plugins: { legend: { display: false }, title: { display: true, text: "Tendencia" } }, scales: { x: { ticks: { maxTicksLimit: 5, callback: function (v) { return L[v] ? L[v].slice(0, 7) : ""; } }, grid: { display: false } } } } });
      if (gW) gW.destroy(); gW = graf("gl_p3", { type: "bar", data: { labels: DSEM, datasets: [{ data: S.semanal, backgroundColor: MORADO + "CC" }] }, options: { animation: false, plugins: { legend: { display: false }, title: { display: true, text: "Efecto del día de la semana" } } } });
    };
    segmentado("gl_ps", [["sintomas", "Síntomas"], ["confirmados", "Confirmados"], ["defunciones", "Defunciones"], ["S", "S · Susceptibles"], ["E", "E · Expuestos"], ["I", "I · Infectados"], ["R", "R · Recuperados"], ["D", "D · Fallecidos"]], function (v) { ps.k = v; pintaP(); });
    pintaP();
  } else { $("gl_pn").textContent = "No se cargó la serie de Prophet."; }

  // ----- SEIRD con datos de Oaxaca -----
  if (SXE) {
    var X = SXE, XS = X.serie, XN = X.par.N, XF = X.fechas, Xc = X.Tc;
    var XD = { S: XS.S.map(function (v) { return v * XN; }), E: XS.E, I: XS.I, R: XS.R, D: XS.Dm };
    var XCOL = { S: AZUL, E: ACENTO, I: VERDE, R: ROJO, D: MORADO }, XNOM = { S: "Susceptibles", E: "Expuestos", I: "Infectados", R: "Recuperados", D: "Fallecidos (modelo)" };
    var xg = null, xmod = "todos", XEJE = { ticks: { maxTicksLimit: 9, callback: function (v) { return XF[v] ? XF[v].slice(2, 7) : ""; } }, grid: { display: false } };
    var pintaX = function () {
      var ks = xmod === "todos" ? ["S", "E", "I", "R", "D"] : [xmod], ds = ks.map(function (k) { return { label: XNOM[k], data: XD[k].map(function (v) { return v < 0.01 ? 0.01 : v; }), borderColor: XCOL[k], borderWidth: 2.2, pointRadius: 0 }; });
      if (xmod === "D") ds.push({ label: "Fallecidos observados", data: XS.Dobs, borderColor: "#222", borderDash: [5, 3], borderWidth: 2, pointRadius: 0 });
      if (xg) xg.destroy();
      xg = graf("gl_x1", { type: "line", data: { labels: XF, datasets: ds }, options: { animation: false, scales: { x: XEJE, y: { type: xmod === "todos" ? "logarithmic" : "linear", ticks: { callback: function (v) { return fmt(v, v < 1 ? 2 : 0); } }, title: { display: true, text: "personas" + (xmod === "todos" ? " (escala logarítmica)" : "") } } } } });
      var pk = 0, dpk = 0; XD.I.forEach(function (v, i) { if (v > pk) { pk = v; dpk = i; } });
      $("gl_xk").innerHTML = kpi(fmt(pk, 0), "infectados en el pico (" + XF[dpk] + ")") + kpi(fmt(XD.R[XD.R.length - 1], 0), "recuperados al final") + kpi(fmt(XD.D[XD.D.length - 1], 0), "fallecidos del modelo") + kpi(fmt(XS.Dobs[XS.Dobs.length - 1]), "fallecidos observados", true) + kpi(fmt(100 * (1 - XS.S[XS.S.length - 1]), 2) + " %", "tasa de ataque");
      $("gl_xn").textContent = "Todas las series salen del SEIRD calibrado con las defunciones diarias de Oaxaca durante toda la pandemia (" + fmt(XS.Dobs[XS.Dobs.length - 1]) + " defunciones de casos confirmados); solo las defunciones tienen contraparte observada. Susceptibles = N × fracción susceptible, con N = " + fmt(XN) + ". En escala logarítmica cabe todo el rango, desde 0.1 persona hasta millones.";
    };
    segmentado("gl_xs", [["todos", "Las cinco (logarítmica)"], ["S", "Susceptibles"], ["E", "Expuestos"], ["I", "Infectados"], ["R", "Recuperados"], ["D", "Fallecidos"]], function (v) { xmod = v; pintaX(); });
    pintaX();
    var PLX = { id: "resx", beforeDraw: function (ch) { var x = ch.scales.x, a = ch.chartArea; if (!a) return; var xa = x.getPixelForValue(Xc); var c = ch.ctx; c.save(); c.fillStyle = "rgba(160,160,160,.16)"; c.fillRect(xa, a.top, a.right - xa, a.bottom - a.top); c.restore(); } };
    graf("gl_x2", { type: "line", data: { labels: XF, datasets: [{ label: "ℛ = β/(γ + μ)", data: XS.Rt, borderColor: NARANJA, borderWidth: 2.2, pointRadius: 0, stepped: true }, { label: "ℛ = 1", data: XF.map(function () { return 1; }), borderColor: "#777", borderDash: [4, 3], borderWidth: 1, pointRadius: 0 }, { label: "ℛ₀ del artículo (3.0)", data: XF.map(function () { return 3; }), borderColor: AZUL, borderDash: [2, 3], borderWidth: 1.5, pointRadius: 0 }] }, options: { animation: false, scales: { x: XEJE, y: { beginAtZero: true, title: { display: true, text: "contagios por infeccioso" } } } } });
    graf("gl_x3", { type: "line", data: { labels: XF, datasets: [{ label: "Observadas", data: X.d, borderColor: AZUL, backgroundColor: AZUL, borderWidth: 1, pointRadius: 1.4, showLine: false }, { label: "Modelo", data: XS.m, borderColor: NARANJA, borderWidth: 2.2, pointRadius: 0 }] }, options: { animation: false, scales: { x: XEJE, y: { beginAtZero: true, title: { display: true, text: "defunciones por día" } } } } });
    var TX = typeof SEX !== "undefined" ? SEX : null;
    $("gl_xt").innerHTML = tabla(["Medida", "β fijo 0.3 (artículo, 500 d)", "β(t) toda la pandemia (" + fmt(XF.length) + " d)", "Tesis: β(t), 500 d", "Observado"], [
      ["Defunciones", fmt(fin[4], 0), fmt(XD.D[XD.D.length - 1], 0), TX ? fmt(TX.serie.Dm[TX.serie.Dm.length - 1], 0) : "—", fmt(XS.Dobs[XS.Dobs.length - 1]) + " (4,158 en 500 d)"],
      ["Infectados acumulados (% de N)", fmt(100 * (NE - fin[0]) / NE, 1) + " %", fmt(100 * (1 - XS.S[XS.S.length - 1]), 2) + " %", TX ? fmt(TX.metricas.ataque, 2) + " %" : "—", "—"],
      ["Pico de infectados", fmt(pb[0], 0) + " (día " + pb[1] + ")", fmt(Math.max.apply(null, XD.I), 0) + " (" + XF[XD.I.indexOf(Math.max.apply(null, XD.I))] + ")", TX ? fmt(Math.max.apply(null, TX.serie.I), 0) + " (" + TX.metricas.pico_I + ")" : "—", "—"],
      ["Número reproductivo", "ℛ₀ = 3.0 constante", "de " + fmt(Math.max.apply(null, XS.Rt), 2) + " a " + fmt(Math.min.apply(null, XS.Rt), 2), TX ? "de " + fmt(Math.max.apply(null, TX.serie.Rt), 2) + " a " + fmt(TX.serie.Rt[TX.serie.Rt.length - 1], 2) : "—", "—"]], [1, 2, 3, 4]);
  }

  // ----- animación del SEIRD y sus tasas -----
  if (SXE) {
    var AX = { oax: null, art: null }, am = { modo: "oax", t: 0, vel: 2, corre: false, tm: null }, ag1 = null, ag2 = null;
    (function () {
      var S = SXE.serie, N = SXE.par.N;
      AX.oax = { n: SXE.fechas.length, N: N, lab: SXE.fechas, S: S.S.map(function (v) { return v * N; }), E: S.E, I: S.I, R: S.R, D: S.Dm, beta: S.beta_d, sigma: SXE.par.sigma, gamma: SXE.par.gamma, mu: SXE.par.mu, nom: "Oaxaca: β(t) inferido de las defunciones, toda la pandemia (" + SXE.fechas[0] + " a " + SXE.fechas[SXE.fechas.length - 1] + ")" };
      AX.art = { n: 501, N: NE, lab: base.map(function (r, i) { return "día " + i; }), S: base.map(function (r) { return r[0]; }), E: base.map(function (r) { return r[1]; }), I: base.map(function (r) { return r[2]; }), R: base.map(function (r) { return r[3]; }), D: base.map(function (r) { return r[4]; }), beta: base.map(function () { return PAR0.b; }), sigma: 1 / PAR0.dInc, gamma: 1 / PAR0.dInf, mu: PAR0.mu, nom: "Artículo: β = 0.3 fijo" };
    })();
    var ACOL = { S: AZUL, E: ACENTO, I: VERDE, R: ROJO, D: MORADO }, ANOM = { S: "Susceptibles", E: "Expuestos", I: "Infectados", R: "Recuperados", D: "Fallecidos" };
    var PLA = { id: "cursorA", afterDraw: function (ch) { var a = ch.chartArea, x = ch.scales.x; if (!a) return; var xp = x.getPixelForValue(am.t), c = ch.ctx; c.save(); c.strokeStyle = "#333"; c.setLineDash([4, 3]); c.beginPath(); c.moveTo(xp, a.top); c.lineTo(xp, a.bottom); c.stroke(); c.restore(); } };
    var aD = function () { return AX[am.modo]; };
    var aFmt = function (v) { return v >= 100 ? fmt(v, 0) : v >= 1 ? fmt(v, 1) : fmt(v, 2); };
    var armaGraf = function () {
      var A = aD(), ds = ["S", "E", "I", "R", "D"].map(function (k) { return { label: ANOM[k], data: [], borderColor: ACOL[k], borderWidth: 2.2, pointRadius: 0 }; });
      if (ag1) ag1.destroy(); if (ag2) ag2.destroy();
      ag1 = graf("gl_a1", { type: "line", plugins: [PLA], data: { labels: A.lab, datasets: ds }, options: { animation: false, scales: { x: { ticks: { maxTicksLimit: 9, callback: function (v) { var l = A.lab[v]; return l ? (l.length > 8 ? l.slice(2, 7) : l) : ""; } }, grid: { display: false } }, y: { type: "logarithmic", min: 0.1, ticks: { callback: function (v) { return fmt(v, v < 1 ? 1 : 0); } }, title: { display: true, text: "personas (escala logarítmica)" } } } } });
      ag2 = graf("gl_a2", { type: "line", plugins: [PLA], data: { labels: A.lab, datasets: [{ label: "β(t)", data: A.beta, borderColor: NARANJA, borderWidth: 2.2, pointRadius: 0, stepped: true }, { label: "γ + μ (salida de infectados)", data: A.lab.map(function () { return A.gamma + A.mu; }), borderColor: GRISC, borderDash: [4, 3], borderWidth: 1.5, pointRadius: 0 }] }, options: { animation: false, scales: { x: { ticks: { maxTicksLimit: 9, callback: function (v) { var l = A.lab[v]; return l ? (l.length > 8 ? l.slice(2, 7) : l) : ""; } }, grid: { display: false } }, y: { beginAtZero: true, title: { display: true, text: "tasa por día" } } } } });
      $("gl_at").max = A.n - 1; if (am.t > A.n - 1) am.t = A.n - 1;
    };
    var flecha = function (x1, y1, x2, y2, v, vmax, col, etq, lx, ly, an) { var w = 1.5 + 6 * Math.log10(1 + v) / Math.log10(1 + vmax), tx = "font-family='inherit' text-anchor='" + (an || "middle") + "' stroke='#fff' stroke-width='3' paint-order='stroke'"; return "<line x1='" + x1 + "' y1='" + y1 + "' x2='" + x2 + "' y2='" + y2 + "' stroke='" + col + "' stroke-width='" + w.toFixed(1) + "' marker-end='url(#fl" + col.slice(1) + ")' opacity='.85'/><text x='" + lx + "' y='" + ly + "' " + tx + " font-size='12' font-weight='700' fill='#222'>" + etq + "</text><text x='" + lx + "' y='" + (ly + 14) + "' " + tx + " font-size='11' fill='#333'>" + aFmt(v) + " /día</text>"; };
    var dibujaA = function () {
      var A = aD(), t = am.t, s = A.S[t], e = A.E[t], i = A.I[t], r = A.R[t], d = A.D[t], b = A.beta[t];
      var fi = b * s * i / A.N, fe = A.sigma * e, fr = A.gamma * i, fd = A.mu * i, mx = Math.max(fi, fe, fr, fd, 1);
      var caja = function (x, y, k, v) { return "<rect x='" + x + "' y='" + y + "' width='84' height='54' rx='8' fill='" + ACOL[k] + "' opacity='.92'/><text x='" + (x + 42) + "' y='" + (y + 20) + "' text-anchor='middle' font-size='12' font-weight='700' fill='#fff'>" + ANOM[k] + "</text><text x='" + (x + 42) + "' y='" + (y + 41) + "' text-anchor='middle' font-size='13' fill='#fff'>" + fmt(v, v < 10 ? 1 : 0) + "</text>"; };
      var mk = function (c) { return "<marker id='fl" + c.slice(1) + "' viewBox='0 0 10 10' refX='8' refY='5' markerWidth='5' markerHeight='5' orient='auto'><path d='M0,0 L10,5 L0,10 z' fill='" + c + "'/></marker>"; };
      $("gl_asv").innerHTML = "<svg viewBox='0 0 440 260' style='width:100%;height:auto'><defs>" + mk("#D2601A") + mk("#7B3F9E") + mk("#2166AC") + mk("#00684A") + "</defs>" +
        caja(6, 30, "S", s) + caja(150, 30, "E", e) + caja(294, 30, "I", i) + caja(294, 190, "R", r) + caja(150, 190, "D", d) +
        flecha(92, 57, 148, 57, fi, mx, "#D2601A", "β·S·I/N", 120, 18) + flecha(236, 57, 292, 57, fe, mx, "#2166AC", "σ·E", 264, 18) + flecha(336, 86, 336, 188, fr, mx, "#00684A", "γ·I", 346, 130, "start") + flecha(296, 86, 230, 190, fd, mx, "#7B3F9E", "μ·I", 120, 130, "middle") +
        "</svg><table class='tabla' style='width:100%;font-size:.86rem'><thead><tr><th>Tasa</th><th>Valor</th><th>Significado</th></tr></thead><tbody>" +
        "<tr><td>β(t)</td><td><b>" + fmt(b, 3) + "</b></td><td>contagios por infeccioso al día" + (am.modo === "oax" ? " (cambia cada 28 días)" : " (fija)") + "</td></tr>" +
        "<tr><td>σ</td><td><b>" + fmt(A.sigma, 4) + "</b></td><td>1 / incubación (" + fmt(1 / A.sigma, 1) + " d)</td></tr>" +
        "<tr><td>γ</td><td><b>" + fmt(A.gamma, 3) + "</b></td><td>1 / periodo infeccioso (" + fmt(1 / A.gamma, 0) + " d)</td></tr>" +
        "<tr><td>μ</td><td><b>" + fmt(A.mu, 4) + "</b></td><td>salida de infectados a fallecidos</td></tr>" +
        "<tr><td>ℛ(t)</td><td><b>" + fmt(b / (A.gamma + A.mu), 2) + "</b></td><td>β / (γ + μ); si es mayor que 1 la epidemia crece</td></tr></tbody></table>";
      ag1.data.datasets.forEach(function (ds, j) { var k = "SEIRD"[j], arr = A[k]; ds.data = arr.map(function (v, q) { return q <= t ? Math.max(v, 0.1) : null; }); });
      ag1.update("none"); ag2.update("none");
      $("gl_af").textContent = A.lab[t];
      $("gl_at").value = t;
      $("gl_ak").innerHTML = kpi(fmt(b / (A.gamma + A.mu), 2), "ℛ(t) en este día", b / (A.gamma + A.mu) > 1) + kpi(fmt(fi, 0), "nuevos expuestos por día") + kpi(fmt(i, 0), "infectados") + kpi(fmt(d, 0), "fallecidos acumulados", true) + kpi(fmt(100 * (A.N - s) / A.N, 2) + " %", "población ya infectada");
      $("gl_an").textContent = A.nom + ". El grosor de cada flecha crece con el número de personas que pasan por ella ese día. " + (am.modo === "oax" ? "Con β inferido el modelo sube y baja en olas; con β fijo no puede." : "Con β fijo la epidemia es una sola ola que consume casi toda la población.");
    };
    var paraA = function () { am.corre = false; clearInterval(am.tm); if ($("gl_ap")) $("gl_ap").textContent = "▶ Reproducir"; };
    var avanzaA = function () { if (!$("gl_ap")) return paraA(); var A = aD(); am.t += am.vel; if (am.t >= A.n - 1) { am.t = A.n - 1; paraA(); } dibujaA(); };
    $("gl_ap").onclick = function () { if (am.corre) { paraA(); return; } if (am.t >= aD().n - 1) am.t = 0; am.corre = true; this.textContent = "❚❚ Pausa"; am.tm = setInterval(avanzaA, 60); };
    $("gl_at").oninput = function () { am.t = +this.value; dibujaA(); };
    segmentado("gl_am", [["oax", "Oaxaca: toda la pandemia"], ["art", "Artículo: β = 0.3"]], function (v) { paraA(); am.modo = v; am.t = 0; armaGraf(); dibujaA(); });
    segmentado("gl_av", [["2", "Velocidad ×1"], ["5", "×2"], ["12", "×5"]], function (v) { am.vel = +v; });
    armaGraf(); am.t = Math.min(160, aD().n - 1); dibujaA();
    window.addEventListener("hashchange", paraA);
  }
  var g1 = null, g2 = null, estado = { mun: -1, ci: "t6", p: { b: 0.3, dInc: 5.2, dInf: 10, mu: 0.01 } };
  function pintaTabla3() {
    var filas = MUN.map(function (m) { var c = cond(m[2], "t6"), s = sim(m[2], c[0], c[1], estado.p, 500), pk = pico(s); return { n: m, s: s, pk: pk }; });
    $("gl_tab3").innerHTML = tabla(["Municipio", "N", "Hospitales", "Habitantes por hospital", "Pico de infectados", "Día", "Pico por hospital", "Fallecidos a 500 d (%)"],
      filas.map(function (r) { return [r.n[1], fmt(r.n[2]), String(r.n[3]), fmt(r.n[2] / r.n[3], 0), fmt(r.pk[0], 0), String(r.pk[1]), fmt(r.pk[0] / r.n[3], 0), fmt(100 * r.s[500][4] / r.n[2], 1)]; }), [1, 2, 3, 4, 5, 6, 7]);
    if (g2) g2.destroy();
    g2 = graf("gl_g2", { type: "bar", data: { labels: filas.map(function (r) { return r.n[1]; }), datasets: [{ data: filas.map(function (r) { return Math.round(r.pk[0] / r.n[3]); }), backgroundColor: NARANJA + "CC" }] }, options: { indexAxis: "y", animation: false, plugins: { legend: { display: false } }, scales: { x: { beginAtZero: true, title: { display: true, text: "infectados en el pico ÷ hospitales" } } } } });
  }
  function dib() {
    var P = estado.p, N = estado.mun < 0 ? NE : MUN[estado.mun][2], c = cond(N, estado.ci), s = sim(N, c[0], c[1], P, 500), pk = pico(s), f = s[500];
    var col = [AZUL, ACENTO, VERDE, ROJO, MORADO], nom = ["Susceptibles", "Expuestos", "Infectados", "Recuperados", "Fallecidos"];
    if (g1) g1.destroy();
    g1 = graf("gl_g1", { type: "line", data: { labels: s.map(function (r, i) { return i; }), datasets: nom.map(function (n, j) { return { label: n, data: s.map(function (r) { return 100 * r[j] / N; }), borderColor: col[j], borderWidth: 2.2, pointRadius: 0 }; }) }, options: { animation: false, scales: { x: { ticks: { maxTicksLimit: 11 }, title: { display: true, text: "días" } }, y: { min: 0, max: 100, title: { display: true, text: "% de la población" } } } } });
    $("gl_k").innerHTML = kpi(fmt(P.b * P.dInf, 2), "ℛ₀ = β/γ") + kpi(fmt(P.b / (1 / P.dInf + P.mu), 2), "ℛ = β/(γ + μ)") + kpi(fmt(pk[0], 0), "infectados en el pico (día " + pk[1] + ")") + kpi(fmt(100 * f[0] / N, 1) + " %", "susceptibles a los 500 días") + kpi(fmt(100 * f[3] / N, 1) + " %", "recuperados") + kpi(fmt(100 * f[4] / N, 1) + " %", "fallecidos", true);
    var err = Math.abs(f[0] + f[1] + f[2] + f[3] + f[4] - N);
    $("gl_n1").textContent = "La suma de los cinco compartimentos se mantiene igual a N (diferencia " + err.toExponential(1) + " personas). " + (P.b === 0.3 && P.dInc === 5.2 && P.dInf === 10 && P.mu === 0.01 && estado.mun < 0 ? "Son los valores del artículo: la curva reproduce su Figura 3." : "Se cambió algún valor respecto al artículo.");
    pintaTabla3();
  }
  [["gl_b", "b", "gl_bV", 2], ["gl_i", "dInc", "gl_iV", 1], ["gl_d", "dInf", "gl_dV", 1], ["gl_m", "mu", "gl_mV", 3]].forEach(function (a) { $(a[0]).oninput = function () { estado.p[a[1]] = +this.value; $(a[2]).textContent = (+this.value).toFixed(a[3]); dib(); }; });
  $("gl_mun").onchange = function () { estado.mun = +this.value; dib(); };
  $("gl_ci").onchange = function () { estado.ci = this.value; dib(); };
  $("gl_rst").onclick = function () { estado.p = { b: 0.3, dInc: 5.2, dInf: 10, mu: 0.01 }; estado.mun = -1; estado.ci = "t6"; [["gl_b", 0.3, "gl_bV", 2], ["gl_i", 5.2, "gl_iV", 1], ["gl_d", 10, "gl_dV", 1], ["gl_m", 0.01, "gl_mV", 3]].forEach(function (a) { $(a[0]).value = a[1]; $(a[2]).textContent = a[1].toFixed(a[3]); }); $("gl_mun").value = "-1"; $("gl_ci").value = "t6"; dib(); };
  dib();
  // sección 4: tablas del artículo frente al recálculo con los parámetros del artículo
  graf("gl_g3", { type: "bar", data: { labels: ["Modelo con β = 0.3 (estado)", "Observado (DGE)"], datasets: [{ data: [100000 * fin[4] / NE, 100000 * OBS_DEF / NE], backgroundColor: [NARANJA, AZUL] }] }, options: { indexAxis: "y", plugins: { legend: { display: false } }, scales: { x: { type: "logarithmic", title: { display: true, text: "defunciones por 100,000 habitantes" } } } } });
  // sección 2.2: simulador con los datos reales de Oaxaca (estado inicial del modelo calibrado; defunciones registradas)
  if (typeof GLX !== "undefined") (function () {
    var G = GLX, T = G.dias, NN = G.N, K = 40, sc = 3.5;
    var WD = (function () { var F = function (x) { return 1 - Math.exp(-x / sc) * (1 + x / sc); }, w = [], s = 0, k; for (k = 0; k < K; k++) { w.push(F(k + 1) - F(k)); s += w[k]; } return w.map(function (v) { return v / s; }); })();
    var idxDe = function (f) { return G.fechas.indexOf(f); };
    var SM = { t0: idxDe("2021-06-15"), dur: 60, c: G.c * 100, dInf: 10, dInc: 5.2, manual: false, b: 0.3 };
    var ini = function (t0) { return t0 <= 0 ? [NN - 2 * G.I0, G.I0, G.I0, 0, 0] : [G.S[t0 - 1], G.E[t0 - 1], G.I[t0 - 1], G.R[t0 - 1], G.D[t0 - 1]]; };
    var flujoPre = function (t0) { var o = []; for (var i = t0 - K; i < t0; i++) o.push(i < 0 ? 0 : G.D[i] - (i > 0 ? G.D[i - 1] : 0)); return o; };
    var durEf = function () { return Math.min(SM.dur, T - SM.t0); };
    var calB = function () { var n = durEf(), s = 0; for (var i = 0; i < n; i++) s += G.beta[SM.t0 + i]; return s / n; };
    var mu = function () { var c = SM.c / 100, g = 1 / SM.dInf; return g * c / (1 - c); };
    var corre = function (b) {
      var n = durEf(), sg = 1 / SM.dInc, gm = 1 / SM.dInf, m = mu(), s0 = ini(SM.t0), S = s0[0], E = s0[1], I = s0[2], R = s0[3], D = s0[4], dt = 0.25, out = { S: [], E: [], I: [], R: [], D: [], dD: [] }, d0 = D, t, q;
      var f = function (S, E, I) { var c = b * S * I / NN; return [-c, c - sg * E, sg * E - (gm + m) * I, gm * I, m * I]; };
      for (t = 0; t < n; t++) {
        var Dprev = D;
        for (q = 0; q < 4; q++) {
          var k1 = f(S, E, I), k2 = f(S + dt / 2 * k1[0], E + dt / 2 * k1[1], I + dt / 2 * k1[2]), k3 = f(S + dt / 2 * k2[0], E + dt / 2 * k2[1], I + dt / 2 * k2[2]), k4 = f(S + dt * k3[0], E + dt * k3[1], I + dt * k3[2]);
          S += dt / 6 * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]); E += dt / 6 * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]); I += dt / 6 * (k1[2] + 2 * k2[2] + 2 * k3[2] + k4[2]); R += dt / 6 * (k1[3] + 2 * k2[3] + 2 * k3[3] + k4[3]); D += dt / 6 * (k1[4] + 2 * k2[4] + 2 * k3[4] + k4[4]);
        }
        out.S.push(S); out.E.push(E); out.I.push(I); out.R.push(R); out.D.push(D); out.dD.push(D - Dprev);
      }
      var F = flujoPre(SM.t0).concat(out.dD); out.m = [];
      for (t = 0; t < n; t++) { var a = 0; for (var kk = 0; kk < K; kk++) a += WD[kk] * F[K + t - kk]; out.m.push(a); }
      return out;
    };
    var err = function (b) { var o = corre(b), n = o.m.length, s = 0; for (var i = 0; i < n; i++) { var u = Math.sqrt(Math.max(o.m[i], 0)) - Math.sqrt(G.d[SM.t0 + i]); s += u * u; } return s; };
    var ajusta = function () { var best = 0.02, e = Infinity, b, x; for (b = 0.02; b <= 0.8001; b += 0.01) { x = err(b); if (x < e) { e = x; best = b; } } var c0 = best; for (b = c0 - 0.01; b <= c0 + 0.0101; b += 0.001) { if (b < 0.02) continue; x = err(b); if (x < e) { e = x; best = b; } } return Math.round(best * 1000) / 1000; };
    var g1 = null, g2 = null, EJ = function (L) { return { ticks: { maxTicksLimit: 9, callback: function (v) { return L[v] ? L[v].slice(2, 10) : ""; } }, grid: { display: false } }; };
    var pinta = function () {
      var n = durEf(), o = corre(SM.b), L = G.fechas.slice(SM.t0, SM.t0 + n), obs = G.d.slice(SM.t0, SM.t0 + n), cal = G.m.slice(SM.t0, SM.t0 + n), s0 = ini(SM.t0);
      $("gl_oiV").textContent = G.fechas[SM.t0]; $("gl_odV").textContent = n; $("gl_obV").textContent = SM.b.toFixed(3); $("gl_ocV").textContent = SM.c.toFixed(2);
      $("gl_osV").textContent = SM.dInc.toFixed(1); $("gl_ogV").textContent = SM.dInf.toFixed(1);
      if (g1) g1.destroy(); if (g2) g2.destroy();
      g1 = graf("gl_o1", { type: "line", data: { labels: L, datasets: [
        { label: "Defunciones registradas (casos confirmados)", data: obs, showLine: false, borderColor: "#222", backgroundColor: "#222", pointRadius: 1.8 },
        { label: "Este simulador", data: o.m, borderColor: NARANJA, borderWidth: 2.4, pointRadius: 0 },
        { label: "Calibración con β(t)", data: cal, borderColor: AZUL, borderDash: [5, 3], borderWidth: 1.6, pointRadius: 0 }] },
        options: { animation: false, scales: { x: EJ(L), y: { beginAtZero: true, title: { display: true, text: "defunciones por día" } } } } });
      var gp = typeof GLP !== "undefined" && GLP.inicio === G.inicio ? GLP.series.I.y.slice(SM.t0, SM.t0 + n) : null;
      var ds = [{ label: "Este simulador", data: o.I, borderColor: NARANJA, borderWidth: 2.4, pointRadius: 0 }, { label: "Calibración con β(t)", data: G.I.slice(SM.t0, SM.t0 + n), borderColor: AZUL, borderDash: [5, 3], borderWidth: 1.6, pointRadius: 0 }];
      if (gp) ds.push({ label: "Calculado con los registros (solo confirmados)", data: gp, showLine: false, borderColor: "#222", backgroundColor: "#222", pointRadius: 1.4 });
      g2 = graf("gl_o2", { type: "line", data: { labels: L, datasets: ds }, options: { animation: false, scales: { x: EJ(L), y: { beginAtZero: true, title: { display: true, text: "infectados" } } } } });
      var sm = 0, so = 0, ae = 0, i; for (i = 0; i < n; i++) { sm += o.m[i]; so += obs[i]; ae += Math.abs(o.m[i] - obs[i]); }
      var pk = Math.max.apply(null, o.I), ata = 100 * (s0[0] - o.S[n - 1]) / NN;
      $("gl_ok").innerHTML = kpi(fmt(SM.b / (1 / SM.dInf + mu()), 2), "ℛ = β/(γ + μ)") + kpi(fmt(sm, 0), "defunciones del simulador") + kpi(fmt(so, 0), "defunciones registradas", true) + kpi(fmt(ae / n, 2), "error absoluto medio por día") + kpi(fmt(pk, 0), "pico de infectados del simulador") + kpi(fmt(ata, 2) + " %", "población que se infecta en la ventana");
      $("gl_on").textContent = "Condiciones iniciales del " + G.fechas[SM.t0] + ": S = " + fmt(s0[0], 0) + ", E = " + fmt(s0[1], 0) + ", I = " + fmt(s0[2], 0) + ", R = " + fmt(s0[3], 0) + ", D = " + fmt(s0[4], 0) + " (estado del SEIRD calibrado con las defunciones de Oaxaca, N = " + fmt(NN) + "). β se mantiene constante en la ventana, así que una ola completa (que sube y baja) no se ajusta bien con un solo β: acorta la ventana o usa la calibración, que cambia β cada 28 días. Las defunciones del simulador llevan el mismo retraso de 7 días entre pasar a fallecido y registrarse. Los infectados de los registros solo cuentan casos confirmados, por eso quedan por debajo del modelo.";
    };
    var ponB = function () { $("gl_ob").value = SM.b; };
    var pideB = function () { if (!SM.manual) { SM.b = Math.round(calB() * 1000) / 1000; ponB(); } };
    $("gl_oi").value = SM.t0; $("gl_od").value = SM.dur; $("gl_oc").value = SM.c;
    $("gl_oi").oninput = function () { SM.t0 = +this.value; pideB(); pinta(); };
    $("gl_od").oninput = function () { SM.dur = +this.value; pideB(); pinta(); };
    $("gl_ob").oninput = function () { SM.b = +this.value; SM.manual = true; pinta(); };
    $("gl_os").oninput = function () { SM.dInc = +this.value; pinta(); };
    $("gl_og").oninput = function () { SM.dInf = +this.value; pinta(); };
    $("gl_oc").oninput = function () { SM.c = +this.value; pinta(); };
    $("gl_ofit").onclick = function () { SM.b = ajusta(); SM.manual = true; ponB(); pinta(); };
    $("gl_ocal").onclick = function () { SM.manual = false; pideB(); pinta(); };
    $("gl_orst").onclick = function () { SM.t0 = idxDe("2021-06-15"); SM.dur = 60; SM.c = G.c * 100; SM.dInf = 10; SM.dInc = 5.2; SM.manual = false; $("gl_oi").value = SM.t0; $("gl_od").value = SM.dur; $("gl_oc").value = SM.c; $("gl_os").value = 5.2; $("gl_og").value = 10; pideB(); pinta(); };
    pideB(); pinta();
  })();
}
