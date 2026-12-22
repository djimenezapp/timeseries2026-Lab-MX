"use strict";
// Explicación de cada gráfica, glosario y vista esencial o completa.
var GLOSARIO = [
 [
  "CVEGEO",
  "Datos",
  "Clave geoestadística de INEGI: 2 dígitos de entidad + 3 de municipio (20067 = Oaxaca de Juárez). Es la llave para unir todas las fuentes."
 ],
 [
  "Confirmado",
  "Datos",
  "Paciente con CLASIFICACION_FINAL 1, 2 o 3 en la base de la DGE: confirmado por laboratorio, por asociación epidemiológica o por dictaminación."
 ],
 [
  "Ola",
  "Datos",
  "Periodo de crecimiento y descenso de casos. Se detectan como los valles de la curva semanal suavizada; Oaxaca tuvo 6 entre 2020 y 2022."
 ],
 [
  "Fecha de inicio de síntomas",
  "Datos",
  "Día en que el paciente dice que empezó a sentirse mal. Se usa para las curvas de casos porque está más cerca del contagio que la fecha de registro."
 ],
 [
  "Comorbilidad",
  "Datos",
  "Enfermedad previa del paciente (diabetes, hipertensión, obesidad, EPOC, asma, inmunosupresión, cardiovascular, renal crónica, tabaquismo). Los códigos 97/98/99 significan dato faltante."
 ],
 [
  "Letalidad",
  "Datos",
  "Defunciones / casos confirmados × 100. Depende de cuántas pruebas se hagan: con pocas pruebas solo se confirma a los graves y la letalidad sube."
 ],
 [
  "Pruebas por 1,000",
  "Datos",
  "Personas a las que se les hizo prueba por cada 1,000 habitantes. Mide el acceso al diagnóstico."
 ],
 [
  "Pobreza extrema (%)",
  "Datos",
  "Porcentaje de la población en pobreza extrema según CONEVAL 2020."
 ],
 [
  "W (matriz de pesos)",
  "Espacial",
  "Tabla que dice quién es vecino de quién. Contigüidad reina: comparten frontera o vértice. Estandarizada por filas: los pesos de cada municipio suman 1."
 ],
 [
  "I de Moran",
  "Espacial",
  "Mide si municipios vecinos se parecen. Cerca de 0: sin patrón; positivo: los altos están junto a altos y los bajos junto a bajos; negativo: alternan."
 ],
 [
  "LISA",
  "Espacial",
  "Moran local: identifica dónde están los grupos. HH (alto–alto) = punto caliente, LL (bajo–bajo) = punto frío, HL/LH = municipio atípico respecto a sus vecinos, ns = no significativo."
 ],
 [
  "MAUP",
  "Espacial",
  "Problema de la unidad de área modificable: los resultados cambian al agregar los datos (municipio → distrito → región)."
 ],
 [
  "δ (vector de diagnóstico)",
  "Espacial",
  "Tres indicadores 0/1 del paso 4: dependencia espacial, heterogeneidad entre regiones y efecto de escala. Deciden qué método usar."
 ],
 [
  "Falacia ecológica",
  "Espacial",
  "Error de atribuir a cada persona lo que se observó en el grupo (municipio)."
 ],
 [
  "Serie de tiempo",
  "Series",
  "Observaciones ordenadas en el tiempo (casos por día o por semana)."
 ],
 [
  "Tendencia / estacionalidad / irregular",
  "Series",
  "Componentes de una serie: dirección de largo plazo, patrón que se repite (aquí, semanal por el registro) y ruido."
 ],
 [
  "STL",
  "Series",
  "Descomposición estacional por regresión local (Loess): separa tendencia, estacional e irregular de forma robusta."
 ],
 [
  "Estacionariedad",
  "Series",
  "La serie tiene media y varianza constantes en el tiempo. Los modelos ARIMA la necesitan."
 ],
 [
  "ADF / Phillips–Perron",
  "Series",
  "Pruebas de raíz unitaria. H₀: la serie NO es estacionaria. p < 0.05 → estacionaria."
 ],
 [
  "KPSS",
  "Series",
  "Prueba complementaria. H₀: la serie SÍ es estacionaria. p < 0.05 → no estacionaria."
 ],
 [
  "Levene",
  "Series",
  "Prueba de igualdad de varianzas entre periodos. p < 0.05 → la varianza cambia (heterocedasticidad)."
 ],
 [
  "ACF",
  "Series",
  "Función de autocorrelación: correlación de la serie consigo misma k periodos antes. Barras fuera de la banda roja son significativas."
 ],
 [
  "PACF",
  "Series",
  "Autocorrelación parcial: correlación con el rezago k quitando el efecto de los rezagos intermedios. Ayuda a elegir el orden p del AR."
 ],
 [
  "AR(p) / MA(q)",
  "Series",
  "Autorregresivo: el valor depende de los p anteriores. Media móvil: depende de los q errores anteriores."
 ],
 [
  "ARIMA(p,d,q)",
  "Series",
  "Modelo con parte AR de orden p, d diferencias para volverla estacionaria y parte MA de orden q (metodología Box–Jenkins)."
 ],
 [
  "AIC / BIC",
  "Series",
  "Criterios de información: premian el ajuste y castigan el número de parámetros. Menor = mejor."
 ],
 [
  "Ljung–Box",
  "Series",
  "Prueba de que los residuos son ruido blanco. p > 0.05 → no queda autocorrelación: el modelo capturó la estructura."
 ],
 [
  "Ruido blanco",
  "Series",
  "Errores sin patrón: media cero, varianza constante y sin autocorrelación."
 ],
 [
  "Suavización exponencial (α)",
  "Series",
  "Pronóstico que promedia el dato actual y el pronóstico anterior: Aₜ = αDₜ + (1−α)Aₜ₋₁. α cerca de 1 = reacciona rápido; cerca de 0 = suaviza mucho."
 ],
 [
  "Pronóstico ingenuo",
  "Series",
  "Predice que la próxima semana será igual a esta. Es la referencia mínima que cualquier modelo debe superar."
 ],
 [
  "MAE / RMSE / MAPE",
  "Series",
  "Errores de pronóstico: promedio del error absoluto, raíz del error cuadrático medio (castiga errores grandes) y error porcentual medio."
 ],
 [
  "Durbin–Watson",
  "Series",
  "Detecta autocorrelación en los residuos de una regresión. ≈ 2 bien; ≪ 2 residuos autocorrelacionados (regresión posiblemente espuria)."
 ],
 [
  "Newey–West",
  "Series",
  "Errores estándar corregidos por autocorrelación y heterocedasticidad."
 ],
 [
  "Correlación cruzada (CCF)",
  "Series",
  "Correlación entre dos series con un desfase k. Aquí: ¿cuántas semanas después de los casos llegan las defunciones?"
 ],
 [
  "Prophet",
  "Series",
  "Modelo de Meta que suma tendencia por tramos, estacionalidades (Fourier) y feriados. No modela la autocorrelación."
 ],
 [
  "Punto de cambio",
  "Series",
  "Fecha en que la tendencia de Prophet cambia de pendiente."
 ],
 [
  "SEIRD",
  "Epidemiología",
  "Modelo de compartimentos: Susceptibles → Expuestos (infectados sin contagiar) → Infecciosos → Recuperados o Defunciones."
 ],
 [
  "β(t)",
  "Epidemiología",
  "Tasa de transmisión: contactos efectivos por día. Cambia en el tiempo por medidas, comportamiento y variantes."
 ],
 [
  "σ",
  "Epidemiología",
  "1 / periodo de latencia (5.2 días): rapidez con la que un expuesto se vuelve contagioso."
 ],
 [
  "γ",
  "Epidemiología",
  "1 / periodo infeccioso (7 días): rapidez con la que un infeccioso deja de contagiar."
 ],
 [
  "ρ (confirmación)",
  "Epidemiología",
  "Fracción de las infecciones que llegan a confirmarse. Supuesto de 0.10: por cada caso confirmado hubo unas 10 infecciones."
 ],
 [
  "Rₜ",
  "Epidemiología",
  "Número reproductivo efectivo: a cuántas personas contagia en promedio cada infectado en el tiempo t. Rₜ > 1 la epidemia crece; < 1 decrece."
 ],
 [
  "Método de Cori",
  "Epidemiología",
  "Estimación estadística de Rₜ a partir de los casos diarios y del intervalo serial (4.7 días)."
 ],
 [
  "IFR",
  "Epidemiología",
  "Letalidad por infección: defunciones / todas las infecciones (no solo las confirmadas). Siempre menor que la letalidad por caso."
 ],
 [
  "Tasa de ataque",
  "Epidemiología",
  "Fracción de la población que se infectó en el periodo."
 ],
 [
  "IoU",
  "Modelos espaciales",
  "Intersección sobre unión: área común de dos polígonos dividida entre el área que cubren juntos."
 ],
 [
  "Efecto de escala",
  "Modelos espaciales",
  "Cambio de los resultados espaciales al cambiar el área de referencia o el nivel de agregación; una forma del MAUP."
 ],
 [
  "Estandarización indirecta",
  "Epidemiología",
  "Cálculo de las defunciones esperadas aplicando una tasa de referencia a la población de cada área."
 ],
 [
  "Punto caliente emergente",
  "Modelos espaciales",
  "Clasificación de un lugar según cuántas veces y en cuántos episodios fue punto caliente (Gi*) a lo largo del tiempo."
 ],
 [
  "Mann–Kendall",
  "Estadística",
  "Prueba no paramétrica de tendencia monótona en una serie de tiempo."
 ],
 [
  "Barrido espacio-temporal",
  "Modelos espaciales",
  "Estadístico de Kulldorff que busca cilindros (círculo × ventana de tiempo) con más casos de los esperados."
 ],
 [
  "Modelo de permutación espacio-temporal",
  "Modelos espaciales",
  "Variante del barrido que calcula los casos esperados solo con los totales por lugar y por periodo, sin datos de población."
 ],
 [
  "Kriging",
  "Modelos espaciales",
  "Interpolación geoestadística que estima valores en lugares sin datos con un promedio ponderado óptimo y entrega su varianza."
 ],
 [
  "Semivariograma",
  "Modelos espaciales",
  "Función γ(h) que mide cuánto difieren dos lugares según su distancia h."
 ],
 [
  "Pepita (nugget)",
  "Modelos espaciales",
  "Valor del semivariograma a distancia casi cero: variación local o error de medición."
 ],
 [
  "Meseta (sill)",
  "Modelos espaciales",
  "Valor máximo del semivariograma; aproximadamente la varianza de la variable."
 ],
 [
  "Rango (geoestadística)",
  "Modelos espaciales",
  "Distancia a partir de la cual dos lugares dejan de estar correlacionados."
 ],
 [
  "Kriging con regresión",
  "Modelos espaciales",
  "Regresión con covariables más kriging de sus residuos."
 ],
 [
  "IDW",
  "Modelos espaciales",
  "Interpolación por distancia inversa: promedio de vecinos con pesos 1/dᵖ."
 ],
 [
  "MSSE",
  "Modelos espaciales",
  "Error cuadrático medio estandarizado de la validación cruzada; cercano a 1 si la varianza de kriging es correcta."
 ],
 [
  "MCO",
  "Modelos espaciales",
  "Mínimos cuadrados ordinarios: regresión lineal global que supone observaciones independientes."
 ],
 [
  "Pruebas LM",
  "Modelos espaciales",
  "Multiplicadores de Lagrange sobre los residuos del MCO: indican si la dependencia es de rezago (SAR) o de error (SEM). Las versiones robustas controlan una por la otra."
 ],
 [
  "SAR (rezago espacial)",
  "Modelos espaciales",
  "y = ρWy + Xβ + ε: la variable de un municipio depende de la de sus vecinos. ρ mide esa dependencia."
 ],
 [
  "SEM (error espacial)",
  "Modelos espaciales",
  "y = Xβ + u, u = λWu + ε: los vecinos comparten factores no medidos. λ mide la correlación de los errores."
 ],
 [
  "SDM (Durbin espacial)",
  "Modelos espaciales",
  "Agrega al SAR las covariables de los vecinos (WX)."
 ],
 [
  "Efectos directos e indirectos",
  "Modelos espaciales",
  "En modelos con rezago: efecto de una variable sobre el propio municipio (directo) y derrame sobre los demás (indirecto)."
 ],
 [
  "GWR",
  "Modelos espaciales",
  "Regresión geográficamente ponderada: estima coeficientes distintos para cada lugar usando a sus vecinos más cercanos."
 ],
 [
  "MGWR",
  "Modelos espaciales",
  "GWR multiescala: cada variable tiene su propio ancho de banda; anchos grandes = efecto global, pequeños = efecto local."
 ],
 [
  "Ancho de banda",
  "Modelos espaciales",
  "Número de vecinos (o distancia) que se usan para estimar cada coeficiente local."
 ],
 [
  "Getis-Ord Gi*",
  "Modelos espaciales",
  "Estadístico local que identifica puntos calientes (concentración de valores altos) y fríos (bajos)."
 ],
 [
  "SKATER",
  "Modelos espaciales",
  "Regionalización que corta el árbol de expansión mínima de la red de vecinos para formar regiones contiguas y homogéneas."
 ],
 [
  "Estadístico de barrido de Kulldorff",
  "Modelos espaciales",
  "Recorre círculos de municipios y encuentra el conglomerado con mayor exceso de casos respecto a lo esperado (LLR), con p por Monte Carlo."
 ],
 [
  "AICc",
  "Modelos espaciales",
  "AIC corregido para muestras pequeñas; se usa en GWR y MGWR."
 ],
 [
  "p (valor p)",
  "Estadística",
  "Probabilidad de ver un resultado así de extremo si no hubiera efecto. p < 0.05 se considera significativo."
 ],
 [
  "Spearman ρ",
  "Estadística",
  "Correlación por rangos (−1 a 1): mide si dos variables suben o bajan juntas, sin suponer una relación lineal."
 ],
 [
  "Diagrama de caja",
  "Estadística",
  "La caja va del primer al tercer cuartil (50 % central), la raya es la mediana, los bigotes llegan a 1.5 veces el rango intercuartil y los puntos son atípicos."
 ],
 [
  "Mann–Whitney / Kruskal–Wallis",
  "Estadística",
  "Pruebas no paramétricas que comparan dos o varios grupos usando rangos."
 ],
 [
  "Escala logarítmica",
  "Estadística",
  "Cada marca del eje multiplica por 10. Permite ver en la misma gráfica municipios con 5 y con 50,000 casos."
 ]
];
var AYUDA = {
 "mST": [
  "La región que estás analizando.",
  "Toca una región para cambiar todo el módulo a sus datos."
 ],
 "gs1": [
  "Casos y defunciones de cada día.",
  "Barras = casos por día de inicio de síntomas; línea azul = promedio de 7 días; línea roja = defunciones (eje derecho). Franjas = olas."
 ],
 "gs2a": [
  "La tendencia de la epidemia sin el ruido diario.",
  "Gris = datos (en logaritmo); verde = tendencia estimada por STL."
 ],
 "gs2b": [
  "El patrón que se repite cada semana.",
  "Oscila con periodo de 7 días: es el efecto del día de la semana en el registro."
 ],
 "gs2c": [
  "Lo que no es tendencia ni patrón semanal.",
  "Ruido alrededor de cero; picos grandes = días atípicos."
 ],
 "gs2d": [
  "En qué días de la semana se registran más inicios de síntomas.",
  "% por encima (rojo) o por debajo (azul) de la tendencia."
 ],
 "gs3a": [
  "Si el día de la semana cambia los casos registrados.",
  "Cada caja = casos del día ÷ promedio de su semana. Si la caja del lunes está arriba de 1, los lunes se registra más."
 ],
 "gs3b": [
  "Lo mismo para las defunciones.",
  "Cajas cercanas a 1 = poco efecto del día de la semana."
 ],
 "gs4": [
  "Si la variabilidad cambia con el tiempo.",
  "Desviación estándar móvil de 8 semanas: si sube en las olas, la varianza no es constante."
 ],
 "gs5a": [
  "La memoria de la serie.",
  "Barra k = correlación con k periodos antes. De color = significativa (fuera de las líneas rojas)."
 ],
 "gs5b": [
  "La memoria directa de la serie.",
  "Si se corta después del rezago p, sugiere un AR(p)."
 ],
 "gs6": [
  "Tres formas de suavizar la curva semanal.",
  "Gris = casos reales; cada línea es un método. La que sigue mejor la forma sin retraso es la mejor."
 ],
 "gs7": [
  "Si al ARIMA le quedó patrón sin explicar.",
  "Todas las barras dentro de las líneas rojas = residuos de ruido blanco (bien)."
 ],
 "gs8": [
  "Qué tan bien pronostica el ARIMA semanas que no vio.",
  "Puntos negros = lo ocurrido; franja naranja = periodo de prueba. «A una semana» re-pronostica cada semana; «a 12 semanas» pronostica todo desde el corte."
 ],
 "gp1": [
  "El ajuste y el pronóstico de Prophet.",
  "Puntos = casos reales por semana; línea azul = Prophet; franja = intervalo del 80 %. Franja naranja = prueba."
 ],
 "gp2": [
  "La tendencia de largo plazo de Prophet.",
  "Gris = datos; línea = tendencia. Las líneas rojas punteadas son los puntos de cambio de pendiente más grandes."
 ],
 "gp3": [
  "Patrón semanal según Prophet.",
  "% sobre la tendencia por día de la semana."
 ],
 "gp4": [
  "Patrón anual según Prophet.",
  "Si sube en julio y enero, Prophet está tomando las olas como si fueran estacionales."
 ],
 "gs9": [
  "Cuántas semanas tardan las defunciones en seguir a los casos.",
  "Barra k = correlación entre casos k semanas antes y defunciones. La roja es la más alta."
 ],
 "gs10": [
  "La relación entre casos y defunciones posteriores.",
  "Cada punto es una semana; la línea roja es la regresión."
 ],
 "gs11": [
  "Si el modelo SEIRD reproduce la epidemia.",
  "Puntos = observado; línea = SEIRD. Cambia a defunciones o a escala log."
 ],
 "gs12": [
  "Cuántos contagiaba cada infectado, según dos métodos.",
  "Línea gruesa = SEIRD; punteada gris = Cori; roja = 1. Naranja (eje derecho) = fracción de la población aún susceptible."
 ],
 "gs13": [
  "Qué habría pasado con menos transmisión en una ola.",
  "Rojo = lo que ocurrió (modelo); verde punteado = escenario. Mueve los controles."
 ],
 "gs14": [
  "Las olas en cada región, comparables entre sí.",
  "Casos por 100 mil habitantes: corrige el tamaño de la población. La línea gruesa es la región elegida."
 ],
 "gs15": [
  "Rₜ de cada región según el SEIRD.",
  "Si las curvas suben y bajan juntas, las regiones estaban sincronizadas."
 ],
 "gs16": [
  "Cuánta población se infectó y qué tan letal fue la infección en cada región.",
  "Barras = % infectado (eje izquierdo); líneas = IFR de las olas 1 y 4 (eje derecho)."
 ],
 "mComp": [
  "La epidemia semana a semana en el mapa, por municipio o por región.",
  "«Municipios» pinta los 570 con sus casos observados, los infecciosos estimados (el SEIRD de su región repartido según los casos de cada municipio), el % ya infectado o las defunciones. «Regiones» pinta los compartimentos del SEIRD de cada región. Mueve la semana o pulsa Animar para ver cómo viajan las olas."
 ],
 "gs19": [
  "Cómo cambiaron en el tiempo la transmisión β y la fuerza de infección λ.",
  "Azul = β (contactos que contagian por día, eje izquierdo); rojo = λ = β·I/N, la fracción de los susceptibles que se infecta cada día (eje derecho). λ sube en las olas porque hay más infecciosos."
 ],
 "gs17": [
  "Cómo se reparte la población entre los cinco compartimentos a lo largo del tiempo.",
  "Áreas apiladas que suman 100 %: azul S, naranja E, rojo I, verde R, negro D. El azul baja cuando la gente se infecta y el verde crece. La línea punteada es la semana elegida."
 ],
 "gs18": [
  "Los compartimentos que en la otra gráfica casi no se ven.",
  "Naranja = expuestos y rojo = infecciosos en cada semana (eje izquierdo): sus picos son las olas. Negro punteado = defunciones acumuladas (eje derecho)."
 ],
 "diagSEIRD": [
  "El modelo SEIRD en la semana elegida.",
  "Cada caja es un compartimento con su número de personas; las flechas son los flujos. Mueve el control de semana o pulsa Animar."
 ],
 "pr_s1": [
  "Casos (barras) y defunciones (línea roja) de la región, semana a semana.",
  "Las franjas de color son las olas. La línea roja usa el eje de la derecha."
 ],
 "pr_s2": [
  "La incidencia de las 8 regiones, por 100 mil habitantes.",
  "La línea gruesa es la región elegida. Si dos líneas suben juntas, la ola llegó al mismo tiempo."
 ],
 "pr_s3": [
  "Lo que contó cada semana (gris) frente a lo que reproduce el modelo SEIRD (rojo).",
  "Si la línea roja sigue a la gris, el modelo describe bien las olas. R² cerca de 1 = buen ajuste."
 ],
 "pr_m1": [
  "Casos y defunciones semanales del municipio elegido.",
  "Con pocos casos la serie salta mucho; no se ajusta un modelo de series de tiempo a este nivel."
 ],
 "pr_m2": [
  "Casos por 100 mil en cada ola: el municipio (rojo) frente a su región (gris).",
  "Barras de igual forma = el municipio siguió el ritmo de su región."
 ],
 "et_tasa": [
  "Incidencia de COVID-19 de cada municipio en el periodo elegido.",
  "Naranja más oscuro = más casos por 100 mil habitantes. Mueve el deslizador o pulsa «Reproducir» para ver la epidemia avanzar."
 ],
 "et_casos": [
  "Casos confirmados en todo el estado en cada periodo de 4 semanas.",
  "La barra naranja es el periodo que muestra el mapa."
 ],
 "et_moran": [
  "Autocorrelación espacial de la incidencia en cada periodo.",
  "Puntos verdes rellenos = agrupamiento significativo; las barras claras son los casos del periodo, para comparar."
 ],
 "et_lisa": [
  "Cuántos municipios forman conglomerados Alto–Alto y Bajo–Bajo en cada periodo.",
  "Más municipios Alto–Alto = focos más extendidos."
 ],
 "et_em": [
  "Patrón de puntos calientes de cada municipio en toda la epidemia.",
  "Cambia entre la categoría y la tendencia; haz clic en un municipio para ver su serie."
 ],
 "et_gi": [
  "Puntuación Gi* del municipio elegido en cada periodo.",
  "Por encima de la línea roja (1.96) el municipio fue punto caliente en ese periodo."
 ],
 "et_sc": [
  "Municipios que forman cada conglomerado espacio-temporal.",
  "Elige un conglomerado con los botones para acercarte; el tono oscuro es el municipio centro."
 ],
 "et_gantt": [
  "Ventana de tiempo de cada conglomerado.",
  "Cada barra va del primer al último periodo del conglomerado."
 ],
 "et_sims": [
  "LLR de los conglomerados encontrados frente al máximo de cada réplica al azar.",
  "Cada punto gris es una réplica sin conglomerados reales; los rombos de color son los conglomerados. Si quedan muy a la derecha de los grises, no se explican por azar."
 ],
 "gl_g1": [
  "Los cinco compartimentos del SEIRD como porcentaje de la población, durante 500 días.",
  "Con los valores del artículo es su Figura 3: los susceptibles caen y los recuperados suben hasta cerca del 83 %."
 ],
 "gl_g2": [
  "Infectados en el pico entre el número de hospitales de cada municipio.",
  "Barras más largas indican más presión por hospital con los supuestos del modelo; no es ocupación real."
 ],
 "gl_g3": [
  "Defunciones por 100,000 habitantes: lo que da el modelo con β fijo y lo observado, en escala logarítmica.",
  "La diferencia de más de un orden de magnitud muestra que un β constante no describe la epidemia observada."
 ],
 "sx_g1": [
  "Defunciones observadas y las que reproduce el modelo; en las demás vistas, las cantidades que el modelo infiere.",
  "Azul = observado; naranja = inferido. La franja gris son los 70 días que no entraron al ajuste."
 ],
 "sx_g2": [
  "La transmisión que el modelo infiere en cada ventana de 28 días, como número de contagios por infeccioso (ℛ).",
  "Por debajo de la línea punteada (ℛ = 1) la epidemia decrece. La banda es aproximada."
 ],
 "sx_g3": [
  "Defunciones observadas, el ajuste base y el ajuste con un valor fijado distinto, vuelto a calibrar.",
  "Si las dos curvas casi coinciden, los datos de defunciones no distinguen entre ese supuesto y el base."
 ],
 "sx_g4": [
  "Error relativo del modelo en la ventana reservada, en cada escenario.",
  "Las barras casi iguales muestran que el ajuste no cambia con el supuesto."
 ],
 "sx_g5": [
  "Porcentaje de la población infectada al final, en cada escenario.",
  "Las barras muy distintas muestran que la escala de la epidemia depende del supuesto, sobre todo de la letalidad."
 ],
 "sx_g6": [
  "Pronóstico de 28 días con los datos hasta la fecha elegida, frente a lo observado y a la persistencia.",
  "El fondo gris es lo pronosticado. Si la línea naranja queda más cerca de los puntos que la gris, el modelo gana."
 ],
 "gmas_i": [
  "I de Moran de cada semana (línea) y casos semanales (barras).",
  "Arriba de cero: los municipios vecinos tienen cifras parecidas. Cerca de cero: distribución al azar."
 ],
 "gmas_n": [
  "Número de conglomerados activos (línea) y municipios dentro de ellos (barras) en cada semana.",
  "Varias unidades a la vez, en regiones separadas, indican epidemias paralelas."
 ],
 "gmas_e": [
  "Cómo cambia la composición de los conglomerados de una semana a otra.",
  "Rojo = municipios que entran por primera vez; ámbar = regresan; gris = siguen."
 ],
 "gmas_d": [
  "Cada punto es un municipio que estuvo en algún conglomerado, contra su densidad de población.",
  "Una nube que sube a la derecha indica que los municipios más densos tienen valores mayores."
 ],
 "gmas_a": [
  "AUC promedio de cada medida de cercanía para adivinar qué municipios entran a un conglomerado.",
  "0.5 es azar; barras más altas separan mejor a los municipios que entraron de los que no."
 ],
 "gmas_w": [
  "AUC de cada medida de cercanía en cada semana, con los 20 vecinos más cercanos.",
  "Las curvas que se mantienen arriba de las demás son mejores casi siempre, no solo en promedio."
 ],
 "gpe_gr": [
  "Valor p de la prueba de Granger en cada rezago, en ambos sentidos, para la serie elegida.",
  "Una línea por debajo de la punteada (0.05) indica que el pasado de una serie ayuda a predecir la otra."
 ]
};
var ESENCIAL = {
 "ids": [
  "mm1",
  "mm2",
  "mComp",
  "gs17",
  "diagSEIRD",
  "m3",
  "mST",
  "gs1",
  "gs2a",
  "gs8",
  "gp1",
  "gs11",
  "gs12",
  "gs13",
  "gs14"
 ],
 "titulos": [
  "Coeficientes del modelo SEIRD",
  "En qué consiste",
  "Elige la serie",
  "Defunciones esperadas",
  "Prophet frente a ARIMA",
  "Evaluación",
  "Letalidad por infección",
  "Autocorrelación espacial",
  "Decisión",
  "Elige la serie"
 ]
};
var MODULOS_FILTRABLES = ["st"];
function _ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
var vistaCompleta = _ls("ts_vista") === "completa";
var verAyuda = _ls("ts_ayuda") !== "no";
function aplicarAyuda(n) {
  var mod = document.getElementById("modulo"); if (!mod) return;
  // 1) explicación de cada gráfica o mapa
  Object.keys(AYUDA).forEach(function (id) {
    var el = document.getElementById(id); if (!el) return;
    var card = el.closest("section.tarj"); if (!card || card.querySelector(".ayuda[data-id='" + id + "']")) return;
    var a = AYUDA[id], box = document.createElement("div");
    box.className = "ayuda"; box.setAttribute("data-id", id); box.hidden = !verAyuda;
    box.innerHTML = "<span class='ay-i'>i</span><div><b>Qué muestra:</b> " + a[0] + "<br><b>Cómo se lee:</b> " + a[1] + "</div>";
    var cont = el.closest(".gr") || el, padre = cont.parentNode;
    if (padre && !padre.matches("section") && getComputedStyle(padre).display === "grid") {
      var envol = document.createElement("div"); padre.insertBefore(envol, cont); envol.appendChild(cont); padre = envol;
    }
    padre.insertBefore(box, cont);
  });
  // 2) vista esencial / completa
  var filtrable = MODULOS_FILTRABLES.indexOf(String(n)) >= 0;
  var cards = Array.prototype.slice.call(mod.querySelectorAll("section.tarj"));
  cards.forEach(function (c) {
    var t = (c.querySelector("h2") || {}).textContent || "";
    var esencial = ESENCIAL.titulos.some(function (s) { return t.indexOf(s) === 0; }) || ESENCIAL.ids.some(function (id) { return c.querySelector("#" + id); });
    c.classList.toggle("oculta-esencial", filtrable && !vistaCompleta && !esencial);
  });
  Array.prototype.slice.call(mod.querySelectorAll("h2.sec-eda")).forEach(function (h) {
    var sib = h.nextElementSibling, vis = [];
    while (sib && !(sib.matches && sib.matches("h2.sec-eda"))) { if (sib.matches("section.tarj") && !sib.classList.contains("oculta-esencial")) vis.push(sib); sib = sib.nextElementSibling; }
    h.classList.toggle("oculta-esencial", !vis.length);
    var sec = []; sib = h.nextElementSibling; while (sib && !(sib.matches && sib.matches("h2.sec-eda"))) { if (sib.matches("section.tarj")) sec.push(sib); sib = sib.nextElementSibling; }
    sec.forEach(function (c) { c.classList.toggle("ancho-completo", vis.length === 1 && vis[0] === c); });
  });
  var ocultas = mod.querySelectorAll("section.tarj.oculta-esencial").length;
  var barra = document.getElementById("barraVista");
  if (barra) {
    barra.hidden = !filtrable;
    barra.querySelector("#bvTxt").innerHTML = vistaCompleta ? "Vista <b>completa</b>: todas las gráficas y pruebas." : "Vista <b>esencial</b>: " + ocultas + " tarjetas de detalle ocultas.";
    barra.querySelector("#bvVista").textContent = vistaCompleta ? "Ver solo lo esencial" : "Ver todo el análisis";
    barra.querySelector("#bvAyuda").textContent = verAyuda ? "Ocultar explicaciones" : "Mostrar explicaciones";
  }
  setTimeout(function () { Object.values(Chart.instances || {}).forEach(function (c) { try { c.resize(); } catch (e) {} }); }, 50);
}
function montarGlosario() {
  if (document.getElementById("glosario")) return;
  var b = document.createElement("button"); b.id = "btnGlosario"; b.className = "btn-glosario"; b.title = "Glosario de variables y siglas"; b.innerHTML = "<span>?</span> Glosario";
  var p = document.createElement("aside"); p.id = "glosario"; p.className = "glosario"; p.hidden = true;
  var cats = []; GLOSARIO.forEach(function (g) { if (cats.indexOf(g[1]) < 0) cats.push(g[1]); });
  p.innerHTML = "<div class='gl-cab'><b>Glosario</b><button id='glCerrar' title='Cerrar'>✕</button></div>" +
    "<input id='glBuscar' placeholder='Buscar: RR, LISA, ARIMA, silueta…' aria-label='Buscar en el glosario'>" +
    "<div class='gl-cats'>" + ["Todas"].concat(cats).map(function (c, i) { return "<button data-c='" + c + "'" + (i === 0 ? " class='act'" : "") + ">" + c + "</button>"; }).join("") + "</div><div id='glLista' class='gl-lista'></div>";
  document.body.appendChild(b); document.body.appendChild(p);
  var cat = "Todas";
  var pintar = function () {
    var q = (document.getElementById("glBuscar").value || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
    document.getElementById("glLista").innerHTML = GLOSARIO.filter(function (g) {
      var t = (g[0] + " " + g[2]).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
      return (cat === "Todas" || g[1] === cat) && (!q || t.indexOf(q) >= 0); }).map(function (g) {
      return "<dl><dt>" + g[0] + " <small>" + g[1] + "</small></dt><dd>" + g[2] + "</dd></dl>"; }).join("") || "<p>Sin resultados.</p>";
  };
  b.onclick = function () { p.hidden = !p.hidden; if (!p.hidden) { pintar(); document.getElementById("glBuscar").focus(); } };
  document.getElementById("glCerrar").onclick = function () { p.hidden = true; };
  document.getElementById("glBuscar").oninput = pintar;
  p.querySelectorAll(".gl-cats button").forEach(function (x) { x.onclick = function () { cat = x.getAttribute("data-c"); p.querySelectorAll(".gl-cats button").forEach(function (y) { y.classList.toggle("act", y === x); }); pintar(); }; });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") p.hidden = true; });
}
function montarBarraVista() {
  var mod = document.getElementById("modulo"); if (!mod || document.getElementById("barraVista")) return;
  var d = document.createElement("div"); d.id = "barraVista"; d.className = "barra-vista";
  d.innerHTML = "<span id='bvTxt'></span><button id='bvVista' class='btn'></button><button id='bvAyuda' class='btn sec'></button><button class='btn sec' onclick=\"document.getElementById('btnGlosario').click()\">Glosario</button>";
  mod.parentNode.insertBefore(d, mod);
  d.querySelector("#bvVista").onclick = function () { vistaCompleta = !vistaCompleta; _ls("ts_vista", vistaCompleta ? "completa" : "esencial"); aplicarAyuda(window.pasoActual); };
  d.querySelector("#bvAyuda").onclick = function () { verAyuda = !verAyuda; _ls("ts_ayuda", verAyuda ? "si" : "no"); document.querySelectorAll(".ayuda").forEach(function (a) { a.hidden = !verAyuda; }); aplicarAyuda(window.pasoActual); };
}
montarGlosario();
montarBarraVista();
