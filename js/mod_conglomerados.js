"use strict";
function pasoMAS() {
  var M = MAS, T = M.semana.length, html = "", EV = M.evol;
  var pvr = function (p) { return p === null || p === undefined ? "—" : p < 0.001 ? "&lt; 0.001" : fmt(p, 3); };
  var act = []; for (var t = 0; t < T; t++) if (M.I[t] !== null) act.push(t);
  var nSig = act.filter(function (t) { return M.pI[t] < 0.05; }).length;
  var iMed = act.reduce(function (a, t) { return a + M.I[t]; }, 0) / act.length;
  var iMax = Math.max.apply(null, act.map(function (t) { return M.I[t]; }));
  var idx = {}; M.mun.forEach(function (m, i) { idx[m[0]] = i; });
  var enCl = M.n_en_clus, pico = EV.n_mun.indexOf(Math.max.apply(null, EV.n_mun));
  var nWk = act.filter(function (t) { return EV.n_clus[t] > 0; }).length;
  var maxCl = Math.max.apply(null, EV.n_clus);
  var A = M.auc_prom, g20 = A.grav["20"], e20 = A.euc["20"];
  var lbl = function (t) { return M.semana[t]; };

  html += tarj("w12", "En qué consiste", "<div class='met'><div><h3>Entradas</h3><ul><li>Casos semanales de " + fmt(M.n) + " municipios (inicio de síntomas) y su población 2020</li><li>Vecindad por contigüidad reina y distancia entre centroides</li></ul></div>" +
    "<div><h3>Cómo se hace</h3><ol><li>I de Moran para cada semana, con " + M.np_moran + " permutaciones</li><li>Conglomerados semanales con el escaneo de Poisson de Kulldorff (" + M.ns_scan + " simulaciones Monte Carlo) y su riesgo relativo</li><li>Fecha de formación y duración de cada conglomerado; correlación con la densidad</li><li>Qué distancia explica mejor qué municipios se suman: euclidiana, gravitacional, contigüidad y población, con AUC</li></ol></div>" +
    "<div><h3>Produce</h3><div class='produce'>una lectura de la epidemia de Oaxaca como epidemias paralelas, con la prueba del modelo gravitacional</div></div>" +
    "<div><h3>Criterio de cierre</h3>Un conglomerado se retiene con p ≤ 0.05; una distancia es mejor si su AUC promedio es mayor con los mismos municipios candidatos.</div></div>" +
    "<p class='nota'>Réplica con datos de Oaxaca del enfoque de Mas y Pérez-Vega (2021) para México. El artículo usa ventanas de forma libre de Tango y Takahashi; aquí son ventanas conexas de hasta " + M.K + " municipios (variante simplificada). Las distancias de costo mínimo y de resistencia necesitan la red carretera, que SIGES no incluye.</p>");

  html += "<h2 class='sec-eda w12'>1 · Qué propone el autor</h2>";
  html += tarj("w12", "Cuatro ideas del artículo y su versión en SIGES", tabla(["Idea de Mas y Pérez-Vega (2021)", "Resultado en México (2,465 municipios)", "Aquí, en Oaxaca (570 municipios)"], [
    ["Autocorrelación espacial semana a semana (I de Moran)", "Positiva y cambiante: de patrones agrupados a más aleatorios", "I medio = " + fmt(iMed, 2) + "; significativo en " + nSig + " de " + act.length + " semanas"],
    ["Conglomerados espacio-temporales (escaneo de forma libre)", "Surgen en lugares lejanos: epidemias paralelas; 36.5 % de los municipios", fmt(enCl) + " de " + fmt(M.n) + " municipios (" + fmt(100 * enCl / M.n, 1) + " %) en algún conglomerado"],
    ["La densidad de población y el momento de entrada", "Más densidad: entran antes y duran más, con menor riesgo relativo (|ρ| de 0.24 a 0.31)", "ρ = " + fmt(M.rho["Semana de primera entrada"][0], 2) + " (entrada), " + fmt(M.rho["Duración (semanas)"][0], 2) + " (duración), " + fmt(M.rho["Riesgo relativo máximo"][0], 2) + " (riesgo)"],
    ["Conectividad gravitacional frente a otras distancias (AUC)", "Gravitacional 0.60, euclidiana 0.49, costo mínimo 0.49, resistencia 0.42", "Gravitacional " + fmt(g20, 2) + ", euclidiana " + fmt(e20, 2) + ", contigüidad " + fmt(A.cont["20"], 2) + ", población " + fmt(A.pob["20"], 2)]]) +
    "<p class='nota'>Fuente: Mas, J.-F. y Pérez-Vega, A. (2021). Spatiotemporal patterns of the COVID-19 epidemic in Mexico at the municipality level. <i>PeerJ</i> 9:e12685. Las cifras de México son las que reporta el artículo; las de Oaxaca las calcula SIGES con sus propios datos.</p>");

  html += "<h2 class='sec-eda w12'>2 · Autocorrelación semanal</h2>";
  html += tarj("w12", "I de Moran por semana <small>pesos binarios de contigüidad reina · barras = casos semanales</small>", "<div class='gr alto'><canvas id='gmas_i'></canvas></div>" +
    "<p>El I de Moran fue positivo en casi todas las semanas (máximo " + fmt(iMax, 2) + "): los municipios vecinos tienden a tener cifras parecidas. Cuando la epidemia es chica y dispersa, el índice baja; cuando una región se enciende junta, sube. " + nSig + " de " + act.length + " semanas son significativas (p &lt; 0.05).</p>");

  html += "<h2 class='sec-eda w12'>3 · Epidemias paralelas</h2>";
  html += tarj("w12", "Conglomerados de cada semana <small>cada color es un conglomerado distinto · riesgo relativo en el cuadro</small>",
    "<div class='ctl' style='justify-content:center'><b>Semana:</b><input type='range' id='mas_sem' min='" + M.t0 + "' max='" + (T - 1) + "' value='" + pico + "' style='width:min(620px,70%)'><span id='mas_semV' style='min-width:190px'></span><button class='btn-anim' id='mas_play'>▶ Animar</button></div>" +
    "<div style='display:grid;grid-template-columns:1fr 1fr;gap:16px' class='rejilla-movil'><div><div class='mini alto' id='mas_m1'></div><div class='leyenda-m' id='mas_l1'></div></div><div><div id='mas_tab'></div></div></div>" +
    "<p class='nota' id='mas_nota'></p>");
  html += tarj("w7", "Cuántos conglomerados hay y cuántos municipios abarcan", "<div class='gr alto'><canvas id='gmas_n'></canvas></div><p>Hubo conglomerados en " + nWk + " de " + act.length + " semanas, hasta " + maxCl + " al mismo tiempo. Que haya varios a la vez, en regiones separadas, es lo que el autor llama epidemias paralelas.</p>");
  html += tarj("w5", "Cómo se renueva el conglomerado", "<div class='gr alto'><canvas id='gmas_e'></canvas></div><p class='nota'>Nuevos = municipios que entran por primera vez; reincorporados = ya habían estado y regresan; permanecen = estaban la semana anterior.</p>");

  html += "<h2 class='sec-eda w12'>4 · Fecha de formación, duración y densidad</h2>";
  html += tarj("w12", "Cuándo entró cada municipio y cuánto tiempo se quedó", "<div class='ctl'><span class='seg' id='mas_modo'></span></div><div class='mini alto' id='mas_m2'></div><div class='leyenda-m' id='mas_l2'></div>");
  html += tarj("w7", "Densidad de población frente a la duración <small>cada punto es un municipio que estuvo en algún conglomerado</small>", "<div class='ctl'><b>Eje vertical:</b><select id='mas_var'><option value='dur'>Duración (semanas)</option><option value='primera'>Semana de primera entrada</option><option value='rr'>Riesgo relativo máximo</option></select></div><div class='gr alto'><canvas id='gmas_d'></canvas></div><p id='mas_dt'></p>");
  html += tarj("w5", "Correlación de Spearman con la densidad (log)", tabla(["Variable", "ρ", "p"], Object.keys(M.rho).map(function (k) { return [k, fmt(M.rho[k][0], 2), pvr(M.rho[k][1])]; }), [1, 2]) +
    "<p class='nota'>Los municipios más densos entran antes y se quedan más tiempo en un conglomerado. En el artículo, además, tienen menor riesgo relativo; en Oaxaca ocurre lo contrario (ρ = " + fmt(M.rho["Riesgo relativo máximo"][0], 2) + "): los conglomerados de riesgo más alto son de municipios más densos, aunque los valores extremos vienen de municipios pequeños con pocos casos esperados. Con " + fmt(enCl) + " municipios, una ρ pequeña puede salir significativa: se interpreta el tamaño, no solo p.</p>");

  html += "<h2 class='sec-eda w12'>5 · ¿Qué distancia explica el contagio entre municipios?</h2>";
  html += tarj("w7", "AUC promedio por tipo de conectividad", "<div class='ctl'><b>Vecinos más cercanos (n):</b><span class='seg' id='mas_nv'></span></div><div class='gr alto'><canvas id='gmas_a'></canvas></div><p id='mas_at'></p>");
  html += tarj("w5", "AUC semana a semana <small>n = 20</small>", "<div class='gr alto'><canvas id='gmas_w'></canvas></div>");
  html += tarj("w12", "Cómo leer esta sección", "<p>Cada semana se toman los municipios que estaban en un conglomerado y se pregunta, para los demás, qué tan cerca estaban de ellos. Un puntaje de cercanía es mejor si los municipios que <b>sí</b> entraron al conglomerado tenían puntajes más altos que los que no entraron: eso mide el AUC (0.5 = azar, 1 = perfecto). La conectividad gravitacional multiplica las poblaciones y divide entre la distancia al cuadrado, por lo que une ciudades grandes aunque estén lejos.</p>" +
    "<p>En Oaxaca la gravitacional supera a la euclidiana (" + fmt(g20, 2) + " frente a " + fmt(e20, 2) + "), igual que en el artículo, pero con AUC mucho más altos que el 0.60 que obtuvieron en todo México. La población sola ya alcanza " + fmt(A.pob["20"], 2) + ": parte de la ventaja de la gravitacional es que los municipios grandes se suman primero. Que los AUC sean altos no los hace una predicción: los conglomerados persisten de una semana a otra, y esa continuidad también favorece a cualquier medida de cercanía.</p>" +
    "<p class='nota'>Límites: centroides en lugar de cabeceras municipales; sin distancias por carretera; ventanas de escaneo simplificadas; casos confirmados, no infecciones; municipios como unidad (problema de la unidad de área modificable).</p>");
  $("modulo").innerHTML = html;

  // ---------- Moran ----------
  graf("gmas_i", { data: { labels: M.semana.map(function (s) { return s.slice(2); }), datasets: [
    { type: "line", label: "I de Moran", data: M.I, borderColor: ROJO, backgroundColor: ROJO, pointRadius: 2, tension: 0.2, yAxisID: "y" },
    { type: "bar", label: "casos semanales", data: M.casos, backgroundColor: "rgba(0,104,74,.25)", yAxisID: "y1" }] },
    options: { scales: { y: { min: -0.1, max: 1, title: { display: true, text: "I de Moran" } }, y1: { position: "right", grid: { drawOnChartArea: false }, title: { display: true, text: "casos" } }, x: { ticks: { maxTicksLimit: 12 } } } } });
  // ---------- evolución ----------
  var lab = M.semana.map(function (s) { return s.slice(2); });
  graf("gmas_n", { data: { labels: lab, datasets: [
    { type: "bar", label: "municipios en conglomerados", data: EV.n_mun, backgroundColor: "rgba(33,102,172,.35)", yAxisID: "y1" },
    { type: "line", label: "número de conglomerados", data: EV.n_clus, borderColor: ROJO, backgroundColor: ROJO, pointRadius: 2, stepped: true, yAxisID: "y" }] },
    options: { scales: { y: { beginAtZero: true, title: { display: true, text: "conglomerados" } }, y1: { position: "right", beginAtZero: true, grid: { drawOnChartArea: false }, title: { display: true, text: "municipios" } }, x: { ticks: { maxTicksLimit: 10 } } } } });
  graf("gmas_e", { type: "bar", data: { labels: lab, datasets: [
    { label: "permanecen", data: EV.permanecen, backgroundColor: "#9AA5B1" }, { label: "reincorporados", data: EV.reinc, backgroundColor: ACENTO }, { label: "nuevos", data: EV.nuevos, backgroundColor: ROJO }] },
    options: { scales: { x: { stacked: true, ticks: { maxTicksLimit: 10 } }, y: { stacked: true, title: { display: true, text: "municipios" } } } } });
  // ---------- mapa por semana ----------
  var PAL = ["#D0021B", "#2166AC", "#E9A23B", "#00684A", "#7A3E9D", "#0E6E73", "#B35806", "#6B1E3A", "#4D4D4D", "#8C510A"];
  var sel = {}, semAct = pico;
  var m1 = mapaMini("mas_m1", function (p) { return sel[p.CVEGEO] ? sel[p.CVEGEO].c : "#EDEDED"; }, { tip: function (p) { var s = sel[p.CVEGEO], i = idx[p.CVEGEO];
    return "<b>" + escaparHTML(p.nom) + "</b><br>" + (s ? "Conglomerado " + (s.k + 1) + " · RR " + fmt(s.rr, 2) : "fuera de conglomerados") + "<br>Casos: " + (M.casosMun ? "" : "") + fmt(p.PTOT20 || 0) + " hab."; } });
  function semana(t) {
    semAct = t; sel = {}; var L = M.clus[String(t)] || [], filas = [];
    L.forEach(function (c, k) { c[2].forEach(function (q) { sel[M.mun[q][0]] = { c: PAL[k % PAL.length], k: k, rr: c[0] }; });
      filas.push([ "<i class='cuad' style='background:" + PAL[k % PAL.length] + "'></i>" + (k + 1), escaparHTML(M.mun[c[2][0]][1]) + (c[2].length > 1 ? " y " + (c[2].length - 1) + " más" : ""), fmt(c[2].length), fmt(c[0], 2), pvr(c[1])]); });
    m1.pintar(function (p) { return sel[p.CVEGEO] ? sel[p.CVEGEO].c : "#EDEDED"; });
    $("mas_semV").textContent = M.semana[t] + " · " + (M.casos[t]) + " casos";
    $("mas_tab").innerHTML = L.length ? tabla(["#", "Municipio ancla", "Municipios", "RR", "p"], filas, [2, 3, 4]) : "<p>Sin conglomerados significativos esta semana.</p>";
    $("mas_nota").innerHTML = "RR = riesgo relativo: riesgo dentro del conglomerado entre riesgo fuera de él (Ec. 2 del artículo). Gris = municipios fuera de cualquier conglomerado. " + M.ns_scan + " simulaciones Monte Carlo; se retienen los conglomerados con p ≤ 0.05 que no se traslapan.";
  }
  semana(pico); $("mas_sem").oninput = function () { semana(+$("mas_sem").value); };
  var timer = null; $("mas_play").onclick = function () { if (timer) { clearInterval(timer); timer = null; $("mas_play").textContent = "▶ Animar"; return; }
    var i = M.t0; $("mas_play").textContent = "❚❚ Pausa"; timer = setInterval(function () { if (!document.getElementById("mas_sem")) { clearInterval(timer); return; } $("mas_sem").value = i; semana(i); i++; if (i >= T) { clearInterval(timer); timer = null; $("mas_play").textContent = "▶ Animar"; } }, 140); };
  // ---------- mapas fecha / duración ----------
  var corP = escala([13, 26, 52, 78, 104], ["#2166AC", "#67A9CF", "#F9D9DD", "#EC6B79", "#B2182B", "#67001F"]);
  var corD = escala([2, 5, 10, 20, 40], VERDES.concat(["#06291D"]).slice(0, 6));
  var modoM = "primera";
  function fc(p) { var i = idx[p.CVEGEO]; if (M.dur[i] === 0) return "#EDEDED"; return modoM === "primera" ? corP(M.primera[i]) : corD(M.dur[i]); }
  var m2 = mapaMini("mas_m2", fc, { tip: function (p) { var i = idx[p.CVEGEO]; return "<b>" + escaparHTML(p.nom) + "</b><br>" + (M.dur[i] ? "Primera entrada: " + M.semana[M.primera[i]] + "<br>Duración: " + M.dur[i] + " semanas<br>RR máximo: " + fmt(M.rrmax[i], 2) : "nunca estuvo en un conglomerado") + "<br>Densidad: " + fmt(M.mun[i][3], 1) + " hab/km²"; } });
  function leyM() { if (modoM === "primera") leyendaEscala("mas_l2", [13, 26, 52, 78, 104], ["#2166AC", "#67A9CF", "#F9D9DD", "#EC6B79", "#B2182B", "#67001F"], 0); else leyendaEscala("mas_l2", [2, 5, 10, 20, 40], VERDES.concat(["#06291D"]).slice(0, 6), 0); $("mas_l2").insertAdjacentHTML("beforeend", "<span><i style='background:#EDEDED'></i>nunca</span>"); }
  segmentado("mas_modo", [["primera", "Semana de primera entrada"], ["dur", "Duración (semanas)"]], function (v) { modoM = v; m2.pintar(fc); leyM(); }); leyM();
  // ---------- dispersión ----------
  function disp() { var c = Chart.getChart ? Chart.getChart("gmas_d") : null; if (c) c.destroy();
    var v = $("mas_var").value, pts = []; M.mun.forEach(function (m, i) { if (M.dur[i] > 0) pts.push({ x: m[3], y: v === "dur" ? M.dur[i] : v === "primera" ? M.primera[i] : M.rrmax[i], n: m[1] }); });
    var nom = { dur: "Duración (semanas)", primera: "Semana de primera entrada", rr: "Riesgo relativo máximo" }[v], k = { dur: "Duración (semanas)", primera: "Semana de primera entrada", rr: "Riesgo relativo máximo" }[v];
    graf("gmas_d", { type: "scatter", data: { datasets: [{ data: pts, backgroundColor: "rgba(0,104,74,.45)", pointRadius: 3 }] }, options: { plugins: { legend: { display: false }, tooltip: { callbacks: { label: function (c) { return c.raw.n + ": " + fmt(c.raw.x, 1) + " hab/km², " + fmt(c.raw.y, 1); } } } },
      scales: { x: { type: "logarithmic", title: { display: true, text: "densidad (hab/km², escala logarítmica)" } }, y: v === "rr" ? { type: "logarithmic", title: { display: true, text: nom + " (escala logarítmica)" } } : { title: { display: true, text: nom } } } } });
    var r = M.rho[k]; $("mas_dt").innerHTML = "ρ de Spearman = <b>" + fmt(r[0], 2) + "</b> (p " + pvr(r[1]) + "). " + (r[0] > 0 ? "A mayor densidad, mayor valor." : "A mayor densidad, menor valor."); }
  $("mas_var").onchange = disp; disp();
  // ---------- AUC ----------
  var NM = { euc: "Euclidiana", grav: "Gravitacional", cont: "Contigüidad", pob: "Población sola" }, CO = { euc: AZUL, grav: ROJO, cont: ACENTO, pob: "#9AA5B1" };
  function aucDib() { var c = Chart.getChart ? Chart.getChart("gmas_a") : null; if (c) c.destroy(); var k = M._nv || "20";
    graf("gmas_a", { type: "bar", data: { labels: Object.keys(NM).map(function (m) { return NM[m]; }), datasets: [{ data: Object.keys(NM).map(function (m) { return A[m][k]; }), backgroundColor: Object.keys(NM).map(function (m) { return CO[m]; }) }] },
      options: { plugins: { legend: { display: false } }, scales: { y: { min: 0.4, max: 1, title: { display: true, text: "AUC promedio (0.5 = azar)" } } } } });
    var o = Object.keys(NM).sort(function (a, b) { return A[b][k] - A[a][k]; });
    $("mas_at").innerHTML = "Con n = " + k + " vecinos: " + o.map(function (m) { return NM[m] + " " + fmt(A[m][k], 3); }).join(" · ") + ". Promedio sobre " + M.auc_n.grav[k] + " semanas con al menos un municipio nuevo." + (k !== "20" ? "" : " Con contigüidad y población el valor no depende de n."); }
  segmentado("mas_nv", M.nv.map(function (k) { return [String(k), String(k)]; }), function (v) { M._nv = v; aucDib(); });
  M._nv = String(M.nv[0]); $("mas_nv").querySelectorAll("button").forEach(function (b) { b.classList.toggle("act", b.dataset.v === "20"); }); M._nv = "20"; aucDib();
  graf("gmas_w", { type: "line", data: { labels: lab, datasets: Object.keys(NM).map(function (m) { return { label: NM[m], data: M.auc[m]["20"], borderColor: CO[m], backgroundColor: CO[m], pointRadius: 1.5, tension: 0, spanGaps: false }; }) },
    options: { scales: { y: { min: 0, max: 1, title: { display: true, text: "AUC" } }, x: { ticks: { maxTicksLimit: 10 } } } } });
}
