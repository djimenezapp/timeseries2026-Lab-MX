"use strict";
function pasoET() {
  var E = ET, PRO = {}; MUNICIPIOS.features.forEach(function (f) { PRO[f.properties.CVEGEO] = f.properties; });
  var nomDe = function (c) { return PRO[c] ? PRO[c].nom : c; };
  var MES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
  var fch = function (s, anio) { var p = s.split("-"); return (+p[2]) + " " + MES[+p[1] - 1] + (anio ? " " + p[0] : ""); };
  var etq = function (t) { var p = E.periodos[t]; return fch(p[0], p[0].slice(0, 4) !== p[1].slice(0, 4)) + " – " + fch(p[1], true); };
  var etqC = function (t) { var p = E.periodos[t][0].split("-"); return MES[+p[1] - 1] + " " + p[0].slice(2); };
  var MOR = {}; E.moran.forEach(function (m) { MOR[m[0]] = m; });
  var T = E.T, tIni = E.validos[0], SC = E.scan, SP = E.scan_param, H = E.conteo_emergentes;
  var Is = E.moran.map(function (m) { return m[1]; }), nSig = E.moran.filter(function (m) { return m[2] <= 0.05; }).length;
  var mMax = E.moran.reduce(function (a, b) { return b[1] > a[1] ? b : a; }), mMin = E.moran.reduce(function (a, b) { return b[1] < a[1] ? b : a; });
  var pico = E.moran.reduce(function (a, b) { return b[5] > a[5] ? b : a; });
  var nPer = function (c) { return c.fin - c.ini + 1; };
  var html = "";
  html += tarj("w12", "En qué consiste", "<div class='met'><div><h3>Entradas</h3><ul><li>Casos confirmados por municipio y semana (2020–2022)</li><li>" + T + " periodos de " + SP.periodo_sem + " semanas; se analizan los " + E.validos.length + " con al menos 200 casos en el estado</li><li>Población municipal (Censo 2020) y contigüidad reina</li></ul></div>" +
    "<div><h3>Cómo se hace</h3><ol><li>Tasa de incidencia de cada periodo suavizada por Bayes empírico</li><li>I de Moran y LISA en cada periodo (999 permutaciones)</li><li>Gi* por periodo y tendencia de Mann–Kendall: puntos calientes emergentes</li><li>Barrido espacio-temporal de Kulldorff (modelo de permutación, " + SP.reps + " réplicas)</li></ol></div>" +
    "<div><h3>Produce</h3><div class='produce'>dónde y cuándo se concentró la epidemia: si el agrupamiento espacial fue constante, qué municipios fueron focos repetidos y qué brotes localizados destacan</div></div>" +
    "<div><h3>Criterio de cierre</h3>Un conglomerado espacio-temporal se reporta si su p de Monte Carlo es ≤ 0.05; un municipio es punto caliente en un periodo si su Gi* supera 1.96.</div></div>");

  // 1 · Evolución
  html += "<h2 class='sec-eda w12'>1 · La epidemia periodo a periodo</h2>";
  html += tarj("w8", "Incidencia por municipio <small>casos por 100 mil habitantes en el periodo, suavizada por Bayes empírico</small>",
    "<div class='ctl'><label style='font-size:12.5px'>Periodo <input type='range' id='etT' min='0' max='" + (T - 1) + "' value='" + pico[0] + "' style='width:260px'></label> <b id='etTv'></b> <button type='button' class='btn-anim' id='etPlay'>▶ Reproducir</button></div>" +
    "<div class='mini alto' id='et_tasa'></div><div class='leyenda-m' id='etl_tasa'></div><p class='nota' id='etTxt'></p>");
  html += tarj("w4", "Casos del estado por periodo", "<div class='gr'><canvas id='et_casos'></canvas></div>" +
    "<p style='font-size:12.5px'>La barra marcada es el periodo que se ve en el mapa. El pico fue " + etq(pico[0]) + " con " + fmt(pico[5]) + " casos confirmados.</p>" +
    "<p class='nota'>La tasa se suaviza con Bayes empírico (Marshall) para que los municipios pequeños, donde 1 o 2 casos producen tasas enormes, no dominen el mapa.</p>");

  // 2 · Moran en el tiempo
  html += "<h2 class='sec-eda w12'>2 · ¿El agrupamiento espacial fue constante?</h2>";
  html += tarj("w7", "I de Moran de la incidencia en cada periodo", "<div class='gr'><canvas id='et_moran'></canvas></div>");
  html += tarj("w5", "Lectura", "<div class='kpi-fila'>" + kpi(fmt(Math.min.apply(null, Is), 2) + "–" + fmt(Math.max.apply(null, Is), 2), "rango del I de Moran") + kpi(nSig + " de " + E.moran.length, "periodos con p ≤ 0.05") + "</div>" +
    "<p>En " + nSig + " de los " + E.moran.length + " periodos la incidencia muestra autocorrelación espacial positiva y significativa: los municipios con muchos casos estuvieron rodeados de municipios con muchos casos durante casi toda la epidemia. El agrupamiento fue más fuerte en " + etq(mMax[0]) + " (I = " + fmt(mMax[1], 3) + ") y más débil en " + etq(mMin[0]) + " (I = " + fmt(mMin[1], 3) + (mMin[2] > 0.05 ? ", no significativo" : "") + ").</p>" +
    "<p>El I de Moran no sigue a la curva de casos: un pico de contagios puede ser difuso (muchos municipios a la vez) o concentrado. Por eso el análisis de una sola ola o del periodo completo no basta para describir la dinámica.</p>");
  html += tarj("w12", "Municipios en conglomerados LISA por periodo", "<div class='gr bajo'><canvas id='et_lisa'></canvas></div><p class='nota'>Alto–Alto: municipios con incidencia alta rodeados de incidencia alta (p < 0.05, 499 permutaciones). Bajo–Bajo: lo contrario. No se corrige por comparaciones múltiples, así que los conteos sirven para comparar periodos, no como lista definitiva.</p>");

  // 3 · Puntos calientes emergentes
  html += "<h2 class='sec-eda w12'>3 · Puntos calientes emergentes</h2>";
  html += tarj("w7", "Patrón de cada municipio en los " + E.validos.length + " periodos <small>haz clic en un municipio</small>", "<div class='ctl'><span class='seg' id='segEm'></span></div><div class='mini alto' id='et_em'></div><div class='leyenda-m' id='etl_em'></div>");
  html += tarj("w5", "Gi* del municipio a lo largo del tiempo", "<p id='emTxt' style='font-size:13px'></p><div class='gr'><canvas id='et_gi'></canvas></div>");
  var CAT = [["Caliente persistente", "Punto caliente en al menos la mitad de los periodos."], ["Caliente recurrente", "Punto caliente en dos o más episodios separados."], ["Caliente esporádico", "Punto caliente en un solo episodio."], ["Sin patrón", "Nunca fue punto caliente ni frío."], ["Frío persistente", "Punto frío en al menos la mitad de los periodos."], ["Frío recurrente", "Punto frío en dos o más episodios."], ["Frío esporádico", "Punto frío en un solo episodio."], ["Oscilante", "Fue caliente en unos periodos y frío en otros."]];
  html += tarj("w12", "Categorías", tabla(["Categoría", "Definición", "Municipios"], CAT.map(function (c) { return [c[0], c[1], H[c[0]] || 0]; }), [2]) +
    "<p class='nota'>Gi* compara la incidencia de cada municipio y sus vecinos con la del estado en ese periodo (z > 1.96: punto caliente; z < −1.96: frío). La tendencia es la prueba de Mann–Kendall sobre la serie de z (p < 0.05). Es una adaptación retrospectiva del análisis de puntos calientes emergentes de ESRI: aquí cada periodo usa solo la vecindad espacial, sin vecinos en el tiempo. No aparecen puntos fríos porque, con tasas muy bajas en casi todo el estado, ningún grupo de municipios queda 1.96 desviaciones por debajo de la media.</p>");

  // 4 · Barrido espacio-temporal
  html += "<h2 class='sec-eda w12'>4 · Barrido espacio-temporal de Kulldorff</h2>";
  html += tarj("w7", "Conglomerados espacio-temporales de casos", "<div class='ctl'><span class='seg' id='segSc'></span></div><div class='mini alto' id='et_sc'></div><div class='leyenda-m' id='etl_sc'></div><p class='nota' id='scTxt'></p>");
  html += tarj("w5", "Cuándo ocurrió cada conglomerado", "<div class='gr'><canvas id='et_gantt'></canvas></div>" +
    "<div class='formula'>LLR = O·ln(O/E) + (N−O)·ln((N−O)/(N−E))</div>" +
    "<p style='font-size:12.5px'>Se prueban cilindros: la base es un círculo alrededor de un municipio (hasta el " + fmt(100 * SP.pob_max, 0) + " % de la población) y la altura, una ventana de 1 a " + SP.Lmax + " periodos. El esperado E sale solo de los totales por municipio y por periodo (modelo de permutación), así que no hace falta conocer la población en riesgo.</p>");
  html += tarj("w12", "Conglomerados encontrados", tabla(["#", "Centro", "Periodo", "Municipios", "Radio", "Casos O", "Esperados E", "RR = O/E", "LLR", "p"],
      SC.map(function (c, i) { return [i + 1, escaparHTML(nomDe(c.centro)), fch(E.periodos[c.ini][0], true) + " – " + fch(E.periodos[c.fin][1], true), c.muns.length, fmt(c.radio_km, 0) + " km", fmt(c.O), fmt(c.E, 0), "<b>" + fmt(c.rr, 2) + "</b>", fmt(c.llr, 1), c.p <= 0.01 ? "≤ 0.01" : fmt(c.p, 2)]; }), [3, 4, 5, 6, 7, 8, 9]) +
    "<div class='gr bajo'><canvas id='et_sims'></canvas></div>" +
    "<p class='nota'>El principal es el cilindro con el LLR más alto; cada secundario es el mejor de los que no se traslapan en el espacio con los anteriores, buscado sobre los mismos datos (como en SaTScan). La p compara cada LLR con el máximo de " + SP.reps + " réplicas en las que se permutan los periodos de los casos; con " + SP.reps + " réplicas la p mínima posible es 0.01. Las réplicas no pasaron de " + fmt(Math.max.apply(null, E.scan_sims), 1) + ".</p>");

  // 5 · Lectura
  var c0 = SC[0];
  html += "<h2 class='sec-eda w12'>5 · Lectura</h2>";
  html += tarj("w12", "Qué aporta el análisis espacio-temporal", "<p>El agrupamiento de la COVID-19 en Oaxaca no fue un rasgo de una sola ola: el I de Moran fue positivo y significativo en " + nSig + " de " + E.moran.length + " periodos. Pero los focos cambiaron de lugar: solo " + (H["Caliente persistente"] || 0) + " municipios fueron puntos calientes en la mitad o más de los periodos, " + (H["Caliente recurrente"] || 0) + " lo fueron en episodios repetidos y " + (H["Caliente esporádico"] || 0) + " en uno solo.</p>" +
    "<p>El barrido de Kulldorff señala brotes que el análisis por ola no distingue. El más fuerte se centró en " + escaparHTML(nomDe(c0.centro)) + " (" + etq(c0.ini) + (c0.fin > c0.ini ? " a " + etq(c0.fin) : "") + "): " + fmt(c0.O) + " casos donde se esperaban " + fmt(c0.E, 0) + " (" + fmt(c0.rr, 1) + " veces más). Como el modelo de permutación ajusta por el tamaño de cada municipio y por la curva estatal, un conglomerado significa que <b>ese lugar tuvo, en esa ventana, más casos de los que le tocaban según su peso habitual</b>, no simplemente que tuvo muchos casos.</p>" +
    "<p class='nota'>Los casos dependen de cuántas pruebas se hicieron en cada lugar y momento: un conglomerado puede reflejar una campaña de pruebas además de un brote. Este módulo complementa el barrido puramente espacial del apartado de modelos espaciales y las series de tiempo, que no muestran dónde ocurrió cada pico.</p>");
  $("modulo").innerHTML = html;

  // ---------- 1 · mapa por periodo
  var cT = [10, 25, 50, 100, 200], colT = ["#FFF5EB", "#FDD0A2", "#FD8D3C", "#E6550D", "#A63603", "#5A1B02"], fT = escala(cT, colT), tSel = pico[0];
  var mt = mapaMini("et_tasa", function (p) { var v = E.tasa[p.CVEGEO]; return v ? fT(v[tSel]) : "#eee"; }, { tip: function (p) { var v = E.tasa[p.CVEGEO]; if (!v) return ""; return "<b>" + escaparHTML(p.nom) + "</b><br>" + etq(tSel) + "<br>Incidencia: " + fmt(v[tSel], 1) + " por 100 mil" + (E.gi_z[p.CVEGEO][tSel] !== null ? "<br>Gi* z = " + fmt(E.gi_z[p.CVEGEO][tSel], 2) : ""); } });
  leyendaEscala("etl_tasa", cT, colT, 0); $("etl_tasa").insertAdjacentHTML("beforeend", "<span>casos por 100 mil hab.</span>");
  var gC = graf("et_casos", { type: "bar", data: { labels: E.periodos.map(function (p, t) { return etqC(t); }), datasets: [{ data: E.periodos.map(function (p, t) { return MOR[t] ? MOR[t][5] : 0; }), backgroundColor: E.periodos.map(function () { return "#C9D6CF"; }) }] },
    options: { plugins: { legend: { display: false }, tooltip: { callbacks: { title: function (it) { return etq(it[0].dataIndex); } } } }, scales: { x: { ticks: { maxRotation: 90, autoSkip: true, maxTicksLimit: 12 } }, y: { title: { display: true, text: "casos confirmados" } } } } });
  var verT = function (t) {
    tSel = t; $("etTv").textContent = etq(t); mt.pintar(function (p) { var v = E.tasa[p.CVEGEO]; return v ? fT(v[t]) : "#eee"; });
    gC.data.datasets[0].backgroundColor = E.periodos.map(function (p, k) { return k === t ? "#E6550D" : "#C9D6CF"; }); gC.update("none");
    var m = MOR[t]; $("etTxt").innerHTML = m ? fmt(m[5]) + " casos y " + fmt(m[6]) + " defunciones en el estado · I de Moran = " + fmt(m[1], 3) + (m[2] <= 0.001 ? " (p ≤ 0.001)" : " (p = " + fmt(m[2], 3) + ")") + " · " + m[3] + " municipios Alto–Alto" : "Periodo con menos de 200 casos en el estado: no se calcula la autocorrelación.";
  };
  $("etT").oninput = function () { verT(+this.value); }; verT(tSel);
  $("etPlay").onclick = function () { var b = this; if (ANIM.activa && ANIM.activa.btn === b) { detenerAnimacion(); return; } var r = $("etT"), t0 = +r.value;
    _arrancar(b, function (i) { r.value = tIni + i; verT(tIni + i); }, T - tIni, 650, function () { if (document.body.contains(r)) { r.value = t0; verT(t0); } }); };

  // ---------- 2 · Moran
  var lbV = E.moran.map(function (m) { return etqC(m[0]); });
  graf("et_moran", { type: "bar", data: { labels: lbV, datasets: [
      { type: "line", label: "I de Moran", data: Is, borderColor: VERDE, backgroundColor: E.moran.map(function (m) { return m[2] <= 0.05 ? VERDE : "#fff"; }), pointRadius: 3, yAxisID: "y" },
      { type: "bar", label: "Casos del periodo", data: E.moran.map(function (m) { return m[5]; }), backgroundColor: "rgba(230,85,13,.25)", yAxisID: "y2" }] },
    options: { plugins: { tooltip: { callbacks: { title: function (it) { return etq(E.moran[it[0].dataIndex][0]); }, afterLabel: function (it) { return it.datasetIndex === 0 ? "p = " + fmt(E.moran[it.dataIndex][2], 3) : ""; } } } },
      scales: { x: { ticks: { maxRotation: 90, autoSkip: true, maxTicksLimit: 12 } }, y: { position: "left", min: 0, title: { display: true, text: "I de Moran" } }, y2: { position: "right", grid: { display: false }, title: { display: true, text: "casos" } } } } });
  graf("et_lisa", { type: "line", data: { labels: lbV, datasets: [{ label: "Alto–Alto", data: E.moran.map(function (m) { return m[3]; }), borderColor: "#D0021B", backgroundColor: "#D0021B", pointRadius: 2 },
      { label: "Bajo–Bajo", data: E.moran.map(function (m) { return m[4]; }), borderColor: "#2166AC", backgroundColor: "#2166AC", pointRadius: 2 }] },
    options: { plugins: { tooltip: { callbacks: { title: function (it) { return etq(E.moran[it[0].dataIndex][0]); } } } }, scales: { x: { ticks: { maxRotation: 90, autoSkip: true, maxTicksLimit: 18 } }, y: { title: { display: true, text: "municipios" } } } } });

  // ---------- 3 · emergentes
  var colE = { "Caliente persistente": "#B2182B", "Caliente recurrente": "#EF8A62", "Caliente esporádico": "#FDDBC7", "Sin patrón": "#EEF2F0", "Frío persistente": "#2166AC", "Frío recurrente": "#67A9CF", "Frío esporádico": "#D1E5F0", "Oscilante": "#9E7BB5" };
  var colTr = { "↑": "#D0021B", "↓": "#2166AC", "→": "#E6E6E6" }, txTr = { "↑": "z en aumento", "↓": "z en descenso", "→": "sin tendencia" };
  var modoEm = "cat", elegido = c0.centro;
  var colEm = function (p) { var e = E.emergentes[p.CVEGEO]; if (!e) return "#eee"; return p.CVEGEO === elegido ? "#13322B" : modoEm === "cat" ? colE[e[0]] : colTr[e[1]]; };
  var mem = mapaMini("et_em", colEm, { tip: function (p) { var e = E.emergentes[p.CVEGEO]; return e ? "<b>" + escaparHTML(p.nom) + "</b><br>" + e[0] + "<br>Periodos calientes: " + e[2] + " en " + e[4] + " episodio(s)<br>Tendencia: " + txTr[e[1]] + "<br><i>clic para ver su serie</i>" : ""; }, click: function (p) { if (E.emergentes[p.CVEGEO]) { elegido = p.CVEGEO; mem.pintar(colEm); dibGi(); } } });
  var legEm = function () { if (modoEm === "cat") leyenda("etl_em", Object.keys(colE).filter(function (k) { return H[k]; }).map(function (k) { return [colE[k], k + " (" + H[k] + ")"]; }).concat([["#13322B", "municipio elegido"]]));
    else { var cn = { "↑": 0, "↓": 0, "→": 0 }; Object.keys(E.emergentes).forEach(function (c) { cn[E.emergentes[c][1]]++; }); leyenda("etl_em", ["↑", "↓", "→"].map(function (k) { return [colTr[k], txTr[k] + " (" + cn[k] + ")"]; }).concat([["#13322B", "municipio elegido"]])); } };
  segmentado("segEm", [["cat", "Categoría"], ["tend", "Tendencia (Mann–Kendall)"]], function (v) { modoEm = v; mem.pintar(colEm); legEm(); }); legEm();
  var gGi = graf("et_gi", { type: "line", data: { labels: lbV, datasets: [{ label: "Gi* z", data: [], borderColor: "#13322B", backgroundColor: [], pointRadius: 3, pointBackgroundColor: [] },
      { label: "umbral ± 1.96", data: lbV.map(function () { return 1.96; }), borderColor: "#D0021B", borderDash: [5, 4], pointRadius: 0 }, { label: "", data: lbV.map(function () { return -1.96; }), borderColor: "#2166AC", borderDash: [5, 4], pointRadius: 0 }] },
    options: { plugins: { legend: { labels: { filter: function (l) { return l.text; } } }, tooltip: { callbacks: { title: function (it) { return etq(E.moran[it[0].dataIndex][0]); } } } }, scales: { x: { ticks: { maxRotation: 90, autoSkip: true, maxTicksLimit: 10 } }, y: { title: { display: true, text: "z de Gi*" } } } } });
  var dibGi = function () { var z = E.validos.map(function (t) { return E.gi_z[elegido][t]; }), e = E.emergentes[elegido];
    gGi.data.datasets[0].data = z; gGi.data.datasets[0].pointBackgroundColor = z.map(function (v) { return v > 1.96 ? "#D0021B" : v < -1.96 ? "#2166AC" : "#fff"; }); gGi.update();
    $("emTxt").innerHTML = "<b>" + escaparHTML(nomDe(elegido)) + "</b> · " + e[0] + ": caliente en " + e[2] + " de " + E.validos.length + " periodos (" + e[4] + " episodio" + (e[4] === 1 ? "" : "s") + "). Mann–Kendall τ = " + fmt(e[5], 2) + ", p = " + fmt(e[6], 3) + " → " + txTr[e[1]] + "."; };
  dibGi();

  // ---------- 4 · barrido
  var colS = ["#D0021B", "#E8780C", "#7B3294", "#1D5C74", "#2E8A62"], enC = {};
  SC.forEach(function (c, i) { c.muns.forEach(function (m) { if (enC[m] === undefined) enC[m] = i; }); });
  var selS = "todos";
  var colSc = function (p) { var i = enC[p.CVEGEO]; if (i === undefined) return "#EEF2F0"; if (selS !== "todos" && +selS !== i) return "#DDE3E0"; return p.CVEGEO === SC[i].centro ? "#13322B" : colS[i]; };
  var msc = mapaMini("et_sc", colSc, { tip: function (p) { var i = enC[p.CVEGEO]; if (i === undefined) return "<b>" + escaparHTML(p.nom) + "</b><br>fuera de los conglomerados"; var c = SC[i]; return "<b>" + escaparHTML(p.nom) + "</b><br>Conglomerado " + (i + 1) + (p.CVEGEO === c.centro ? " (centro)" : "") + "<br>" + etq(c.ini) + (c.fin > c.ini ? " a " + etq(c.fin) : "") + "<br>RR = " + fmt(c.rr, 2); } });
  leyenda("etl_sc", SC.map(function (c, i) { return [colS[i], (i + 1) + ". " + nomDe(c.centro)]; }).concat([["#13322B", "municipio centro"]]));
  var txSc = function () { if (selS === "todos") { $("scTxt").textContent = "Los " + SC.length + " conglomerados con p ≤ 0.05. El color oscuro marca el municipio centro de cada círculo."; return; }
    var c = SC[+selS]; $("scTxt").innerHTML = "<b>Conglomerado " + (+selS + 1) + "</b>: " + c.muns.length + " municipio" + (c.muns.length > 1 ? "s" : "") + " alrededor de " + escaparHTML(nomDe(c.centro)) + ", " + etq(c.ini) + (c.fin > c.ini ? " a " + etq(c.fin) : "") + " (" + nPer(c) + " periodo" + (nPer(c) > 1 ? "s" : "") + "). " + fmt(c.O) + " casos contra " + fmt(c.E, 0) + " esperados: RR = " + fmt(c.rr, 2) + ", LLR = " + fmt(c.llr, 1) + "."; };
  segmentado("segSc", [["todos", "Todos"]].concat(SC.map(function (c, i) { return [String(i), "#" + (i + 1)]; })), function (v) { selS = v; msc.pintar(colSc); txSc();
    if (v === "todos") msc.map.getView().fit(msc.capa.getSource().getExtent(), { padding: [12, 12, 12, 12], duration: 400 });
    else { var ext = ol.extent.createEmpty(); msc.capa.getSource().getFeatures().forEach(function (f) { if (enC[f.get("CVEGEO")] === +v) ol.extent.extend(ext, f.getGeometry().getExtent()); }); msc.map.getView().fit(ext, { padding: [40, 40, 40, 40], maxZoom: 10, duration: 400 }); } });
  txSc();
  graf("et_gantt", { type: "bar", data: { labels: SC.map(function (c, i) { return (i + 1) + ". " + nomDe(c.centro); }), datasets: [{ data: SC.map(function (c) { return [c.ini - 0.45, c.fin + 0.45]; }), backgroundColor: colS.slice(0, SC.length), borderSkipped: false }] },
    options: { indexAxis: "y", plugins: { legend: { display: false }, tooltip: { callbacks: { label: function (it) { var c = SC[it.dataIndex]; return etq(c.ini) + (c.fin > c.ini ? " a " + etq(c.fin) : "") + " · RR " + fmt(c.rr, 2); } } } },
      scales: { x: { min: tIni - 1, max: T, afterBuildTicks: function (ax) { ax.ticks = [4, 10, 16, 22, 28, 34].map(function (v) { return { value: v }; }); }, ticks: { callback: function (v) { return E.periodos[v] ? etqC(v) : ""; } }, title: { display: true, text: "periodo de 4 semanas" } } } } });
  var jit = function (k) { var x = Math.sin(k * 12.9898) * 43758.5453; return 0.15 + 0.7 * (x - Math.floor(x)); };
  graf("et_sims", { type: "scatter", data: { datasets: [{ label: "LLR máximo de cada réplica al azar (" + E.scan_sims.length + ")", data: E.scan_sims.map(function (v, k) { return { x: v, y: jit(k) }; }), backgroundColor: "rgba(90,102,112,.55)", pointRadius: 3.5 },
      { label: "Conglomerados encontrados", data: SC.map(function (c, i) { return { x: c.llr, y: 0.5, i: i }; }), backgroundColor: colS.slice(0, SC.length), pointRadius: 8, pointStyle: "rectRot" }] },
    options: { plugins: { tooltip: { callbacks: { label: function (it) { return it.datasetIndex ? "Conglomerado " + (it.raw.i + 1) + " · " + nomDe(SC[it.raw.i].centro) + ": LLR " + fmt(it.raw.x, 1) : "Réplica: LLR " + fmt(it.raw.x, 1); } } } },
      scales: { x: { type: "logarithmic", min: 5, max: 800, title: { display: true, text: "LLR (escala logarítmica)" } }, y: { display: false, min: 0, max: 1 } } } });
}
