"use strict";
// Objetivo, variables, conclusión y referencias de cada módulo.
var FICHAS = {
 "st": {
  "objetivo": "Describir cómo evolucionaron los contagios y las muertes día a día y semana a semana, en el estado y en cada región, y modelar la propagación del virus.",
  "descripcion": "Una serie de tiempo es un dato medido de forma repetida en el tiempo. Se separa la tendencia, los ciclos semanales y el ruido; se ajustan modelos que pronostican (ARIMA y Prophet) y un modelo epidemiológico SEIRD que divide a la población en susceptibles, expuestos, infectados, recuperados y fallecidos.",
  "variables": [
   [
    "Casos y defunciones diarios",
    "Número de casos (por fecha de síntomas) y de muertes cada día."
   ],
   [
    "Promedio móvil de 7 días",
    "Promedio de la semana, que suaviza las variaciones por día de la semana."
   ],
   [
    "Estacionariedad",
    "Si la serie mantiene su nivel y variación estables; muchos modelos lo requieren."
   ],
   [
    "ARIMA",
    "Modelo que pronostica usando los valores pasados de la misma serie."
   ],
   [
    "S, E, I, R, D",
    "Personas Susceptibles, Expuestas (contagiadas sin contagiar aún), Infectadas, Recuperadas y Defunciones."
   ],
   [
    "β, σ, γ",
    "Tasas de transmisión, de paso de expuesto a infectado (1/5.2 días) y de recuperación (1/7 días)."
   ],
   [
    "Rₜ",
    "Número de personas que contagia cada enfermo en cada momento; si es mayor que 1, la epidemia crece."
   ],
   [
    "IFR",
    "Porcentaje de personas infectadas (no solo confirmadas) que fallecen."
   ]
  ],
  "conclusion": [
   "Oaxaca tuvo cinco grandes picos de contagio entre 2020 y 2022 y el inicio de una sexta ola.",
   "La letalidad bajó de 9.3 % en la primera ola a 0.4 % en la quinta, por la vacunación, la inmunidad previa y variantes menos graves.",
   "El modelo SEIRD reproduce bien las curvas (explica 97 % de la variación de los casos y 93 % de las muertes) y estima que al inicio cada persona contagiaba a unas 3 más.",
   "Las regiones no tuvieron sus picos al mismo tiempo; algunas se adelantaron varias semanas a otras."
  ],
  "clave": "La epidemia llegó en olas, y cada ola fue menos mortal que la anterior."
 },
 "sx": {
  "objetivo": "Separar, en el SEIRD de la tesis, lo que se toma de la literatura, lo que se calcula con la base y lo que se infiere de las defunciones, y medir cuánto depende el resultado de cada supuesto.",
  "descripcion": "El capítulo 5 de la tesis ajusta un SEIRD a las defunciones diarias de Oaxaca. Este experimento lo reimplementa con las mismas ecuaciones y reproduce sus cifras. Cinco valores se fijan (población, incubación, duración infecciosa, letalidad y su tasa derivada), uno se supone (el retraso) y se estiman 17: la transmisión de cada ventana de 28 días y los infecciosos iniciales. Después se cambia cada valor fijado, se vuelve a calibrar y se pronostica con origen móvil de una a cuatro semanas.",
  "variables": [
   [
    "β(t)",
    "Contactos eficaces por infeccioso y por día; se estima, constante en cada ventana de 28 días."
   ],
   [
    "ℛ = β / (γ + μ)",
    "Contagios que produce un infeccioso durante su periodo infeccioso, en cada ventana."
   ],
   [
    "c y μ",
    "Letalidad de los casos confirmados y la tasa de salida de infecciosos a fallecidos: μ = γc / (1 − c)."
   ],
   [
    "I₀",
    "Infecciosos al inicio (igual a los expuestos); se estima, con un mínimo de 0.1."
   ],
   [
    "Retraso",
    "Días entre salir del compartimento infeccioso y registrarse la defunción; se supone de 7 días."
   ],
   [
    "Tasa de ataque",
    "Porcentaje de la población infectada al final; no se observa, depende de c."
   ],
   [
    "MASE",
    "Error en la ventana reservada entre el error de un pronóstico ingenuo semanal; menor que 1 es mejor."
   ]
  ],
  "conclusion": [],
  "clave": "Las defunciones determinan la forma de la curva y la transmisión de cada ventana, pero no la escala: el número de infecciones y la tasa de ataque salen de la letalidad que se fija."
 },
 "gl": {
  "objetivo": "Reconstruir el SEIRD del artículo de GIS-LATAM 2025 con sus parámetros de la literatura y compararlo con la epidemia observada en Oaxaca.",
  "descripcion": "El artículo fija β, σ, γ y μ con la literatura, reparte las condiciones iniciales por municipio e integra 500 días. Aquí el modelo es interactivo: se cambian los valores y se ve la curva y el pico. Después se compara con lo observado y con el SEIRD que infiere β(t) con las defunciones de Oaxaca.",
  "variables": [
   [
    "β, σ, γ, μ",
    "Transmisión, 1/incubación, 1/periodo infeccioso y salida por defunción; en el artículo valen 0.3, 1/5.2, 0.1 y 0.01 por día."
   ],
   [
    "ℛ₀ = β/γ",
    "Contagios por infeccioso al inicio; con los valores del artículo vale 3.0."
   ],
   [
    "E₀ e I₀",
    "Expuestos e infecciosos iniciales: N·0.0001 y N·0.00005 (Tabla 6) o I₀ = 910 repartido por población (sección 5.3)."
   ],
   [
    "Pico por hospital",
    "Infectados en el pico entre el número de hospitales del municipio; indicador simple de presión."
   ]
  ],
  "conclusion": [],
  "clave": "Con β fijo el modelo infecta a casi toda la población y supera por mucho las defunciones observadas; por eso la tesis infiere β(t) de las defunciones."
 },
 "cal": {
  "objetivo": "Responder cómo se ajustó, calibró y eligió cada parámetro del SEIRD, con pruebas que se pueden repetir.",
  "descripcion": "El módulo clasifica cada parámetro por su origen (artículo, base de datos, derivado, supuesto, estimado o decisión de diseño). Después vuelve a calibrar el SEIRD de Oaxaca con las defunciones, cambiando una decisión a la vez, y prueba el pronóstico con origen móvil.",
  "variables": [
   [
    "λ",
    "Penalización sobre los saltos de log β entre ventanas consecutivas; el valor de la tesis es 4 en SIGES y no aparece en el Cuadro 5.3."
   ],
   [
    "Ventana",
    "Días en que β se mantiene constante; la tesis usa 28."
   ],
   [
    "Error de evaluación",
    "Error absoluto medio en los 70 días reservados, que no intervienen en la calibración."
   ],
   [
    "MASE",
    "Error de evaluación dividido entre el error de un pronóstico ingenuo con retraso de siete días."
   ],
   [
    "Tasa de ataque",
    "Fracción de la población que se infecta según el modelo calibrado."
   ],
   [
    "ℛ máximo",
    "Valor más alto de βk/(γ + μ) entre las ventanas."
   ]
  ],
  "conclusion": [],
  "clave": "Solo β por tramos e I₀ se estiman con los datos; las defunciones no identifican la letalidad ni la duración infecciosa."
 },
 "et": {
  "objetivo": "Describir dónde y cuándo se concentró la COVID-19 en Oaxaca: si el agrupamiento espacial se mantuvo a lo largo de la epidemia, qué municipios fueron focos repetidos y qué brotes localizados destacan sobre lo esperado.",
  "descripcion": "Los casos confirmados de cada municipio se agrupan en periodos de cuatro semanas. En cada periodo se mide la autocorrelación espacial (I de Moran y LISA) y los puntos calientes (Gi*); con la serie de periodos se clasifica a cada municipio como punto caliente persistente, recurrente o esporádico. Por último, el barrido de Kulldorff busca cilindros —un círculo de municipios durante una ventana de tiempo— con más casos de los esperados.",
  "variables": [
   [
    "Periodo",
    "Bloque de 4 semanas; hay 37 entre marzo de 2020 y diciembre de 2022."
   ],
   [
    "Incidencia suavizada",
    "Casos por 100 mil habitantes en el periodo, ajustada por Bayes empírico para que los municipios pequeños no exageren."
   ],
   [
    "I de Moran por periodo",
    "Qué tanto se parecen los municipios vecinos en ese periodo (0 = nada; positivo = se agrupan)."
   ],
   [
    "Gi*",
    "Puntuación z que indica si un municipio y sus vecinos tienen, juntos, más (punto caliente) o menos (frío) casos que el estado."
   ],
   [
    "Mann–Kendall",
    "Prueba de tendencia: dice si la z de Gi* de un municipio sube o baja con el tiempo."
   ],
   [
    "Punto caliente persistente / recurrente / esporádico",
    "Caliente en la mitad o más de los periodos / en varios episodios separados / en un solo episodio."
   ],
   [
    "Cilindro",
    "Círculo de municipios (base) durante una ventana de 1 a 6 periodos (altura)."
   ],
   [
    "RR y LLR",
    "Riesgo relativo (casos observados / esperados) y razón de verosimilitud que mide qué tan raro es el conglomerado."
   ]
  ],
  "conclusion": [],
  "clave": "La epidemia siempre estuvo agrupada en el espacio, pero los focos cambiaron de lugar con el tiempo."
 },
 "mas": {
  "objetivo": "Aplicar a Oaxaca el enfoque de Mas y Pérez-Vega (2021): ver la epidemia como conglomerados que aparecen y desaparecen en el tiempo, y probar si la conectividad gravitacional explica qué municipios se contagian después.",
  "descripcion": "El artículo analiza los casos confirmados de México por municipio y semana con tres herramientas: el I de Moran de cada semana, los conglomerados espacio-temporales del escaneo de Kulldorff y una comparación de distancias (euclidiana, gravitacional y por carretera) para predecir qué municipios entran a un conglomerado. Su conclusión es que la epidemia fue una suma de epidemias paralelas y que la gravitacional fue la mejor distancia, con poder predictivo bajo. Este apartado repite el análisis con los 570 municipios de Oaxaca y compara.",
  "variables": [
   [
    "Epidemias paralelas",
    "Varios conglomerados activos a la vez en lugares distintos, que nacen en puntos separados y se expanden cada uno por su lado."
   ],
   [
    "Conglomerado espacio-temporal",
    "Grupo de municipios contiguos con más casos de los esperados para su población en una misma semana."
   ],
   [
    "Riesgo relativo (RR)",
    "Riesgo dentro del conglomerado entre el riesgo fuera de él. RR = 2 significa el doble."
   ],
   [
    "Escaneo de Kulldorff",
    "Prueba que busca la ventana con más casos de los esperados y mide su significancia con simulaciones Monte Carlo."
   ],
   [
    "Modelo gravitacional",
    "La interacción entre dos municipios crece con el producto de sus poblaciones y baja con el cuadrado de la distancia."
   ],
   [
    "AUC",
    "Probabilidad de que un municipio que sí entró al conglomerado tenga un puntaje de cercanía mayor que uno que no entró. 0.5 es azar."
   ],
   [
    "I de Moran semanal",
    "Autocorrelación espacial calculada cada semana: si los vecinos tienen cifras parecidas."
   ]
  ],
  "conclusion": [],
  "clave": "En Oaxaca también hay epidemias paralelas y la gravitacional supera a la euclidiana, pero buena parte de la ventaja viene del tamaño de los municipios."
 },
 "mun": {
  "objetivo": "Ver la curva semanal de cualquier municipio de Oaxaca y compararla con la de su región.",
  "descripcion": "Las series del estado y de las regiones tienen conteos altos y se pueden modelar. Las municipales tienen muchas semanas en cero, así que se muestran sin ajustar un modelo y se comparan por ola con su región.",
  "variables": [
   [
    "Casos semanales",
    "Confirmados por semana de inicio de síntomas."
   ],
   [
    "Incidencia",
    "Casos por cada 100 mil habitantes."
   ],
   [
    "CV",
    "Desviación estándar entre la media; arriba de 1 la serie es muy irregular."
   ],
   [
    "R²",
    "Parte de la variación que reproduce el SEIRD."
   ]
  ],
  "clave": "A nivel municipal conviene describir; a nivel regional se puede pronosticar.",
  "conclusion": [
   "El municipio de Oaxaca de Juárez concentra la mayor cantidad de casos del estado.",
   "En municipios con pocos casos, una sola semana cambia la forma de la curva."
  ]
 },
 "gr": {
  "objetivo": "Comprobar si los casos de semanas pasadas ayudan a predecir las defunciones, y si ocurre al revés.",
  "descripcion": "La prueba de Granger compara dos modelos: uno predice una serie solo con su propio pasado y otro agrega el pasado de la segunda serie. Se aplica en ambos sentidos al estado y a las 8 regiones.",
  "variables": [
   [
    "Rezago",
    "Semanas de pasado que usa el modelo; se elige con AIC."
   ],
   [
    "Valor p",
    "Probabilidad de ver una mejora así si el pasado de la otra serie no aportara nada."
   ],
   [
    "Corrección de Holm",
    "Ajuste del valor p por hacer varias pruebas."
   ]
  ],
  "clave": "Precedencia en el tiempo no es causa.",
  "conclusion": [
   "__GR__"
  ]
 },
 "mod": {
  "objetivo": "Ubicar los modelos de este trabajo junto a los que usa la literatura sobre COVID-19.",
  "descripcion": "Se comparan estudios de pronóstico (ARIMA, Prophet, conjuntos y SEIRD) y los modelos epidemiológicos según sus compartimentos, con un simulador para ver qué cambia al agregar cada uno.",
  "variables": [
   [
    "ARIMA",
    "Predice con los valores pasados de la serie."
   ],
   [
    "Prophet",
    "Suma tendencia, estacionalidades y feriados."
   ],
   [
    "SEIRD",
    "Divide a la población en susceptibles, expuestos, infectados, recuperados y fallecidos."
   ],
   [
    "MASE",
    "Error entre el error del pronóstico ingenuo; menor que 1 es mejor que repetir el último valor."
   ]
  ],
  "clave": "Ningún modelo es el mejor siempre: depende de la serie, del tramo de prueba y del ajuste.",
  "conclusion": [
   "Los estudios sobre ARIMA y Prophet llegan a conclusiones contrarias.",
   "Agregar la incubación retrasa y reduce el pico de infectados."
  ]
 }
};
var SECCIONES = {
 "st": {
  "1 · Naturaleza": [
   "Grafica los casos y defunciones diarios y calcula sus medidas básicas.",
   "Es el primer vistazo: se ven las olas, los picos y la diferencia de escala entre casos y muertes."
  ],
  "2 · Componentes": [
   "Separa la serie en tendencia (dirección general), estacionalidad (patrón semanal) e irregular (ruido).",
   "En esta serie se registran más casos con inicio de síntomas en lunes. Es un efecto del registro, no del virus; separarlo ayuda a ver el comportamiento real."
  ],
  "3 · Estacionariedad": [
   "Aplica pruebas estadísticas para saber si la serie cambia de nivel o de variabilidad con el tiempo.",
   "Muchos modelos de pronóstico necesitan series estables; si no lo son, se transforman (logaritmos o diferencias)."
  ],
  "4 · Identificación": [
   "Calcula cuánto se parece la serie a sí misma con días de retraso (ACF y PACF).",
   "Estos gráficos indican cuántos días pasados conviene usar en el modelo de pronóstico."
  ],
  "5 · Suavizamiento": [
   "Aplica promedios móviles y suavización exponencial a los casos semanales.",
   "Suavizar quita el ruido para ver la tendencia y da un pronóstico sencillo de referencia."
  ],
  "6 · Modelo ARIMA": [
   "Elige, estima, revisa y prueba un modelo ARIMA para pronosticar.",
   "ARIMA predice usando los valores y errores pasados. Se entrena con una parte de la serie y se evalúa pronosticando semanas que no vio."
  ],
  "6b · Prophet": [
   "Ajusta Prophet, un modelo que descompone la serie en tendencia por tramos, ciclos y efectos de días festivos.",
   "Prophet detecta los momentos en que la tendencia cambia de dirección y se compara con ARIMA en las mismas semanas."
  ],
  "7 · Regresión en contexto de series": [
   "Relaciona las defunciones con los casos de semanas anteriores.",
   "Las muertes llegan semanas después de los contagios; se busca ese retraso y se cuida no obtener una relación falsa solo porque ambas series suben y bajan juntas."
  ],
  "8 · Modelo epidemiológico SEIRD": [
   "Simula cómo pasa la población entre susceptibles, expuestos, infectados, recuperados y fallecidos.",
   "Con una transmisión que cambia en el tiempo, el modelo reproduce las olas, estima cuántas personas se infectaron realmente y permite simular escenarios «¿y si…?»."
  ],
  "9 · Comparación entre regiones": [
   "Compara la incidencia, los picos, Rₜ y la letalidad entre las ocho regiones.",
   "Muestra qué regiones fueron alcanzadas antes, cuáles tuvieron más contagios por habitante y cuáles mayor mortalidad por infección."
  ]
 },
 "sx": {
  "1 · El modelo y sus compartimentos": [
   "Escribe las cinco ecuaciones del SEIRD y cómo se enlazan la letalidad y la tasa de salida a fallecidos.",
   "Lo importante es que solo las defunciones se comparan con los datos; lo demás se deduce."
  ],
  "2 · Qué se calibra y qué se infiere": [
   "Clasifica cada valor del modelo por su origen: literatura, base, supuesto o inferido, y separa lo observado de lo inferido.",
   "Los valores inferidos sí salen de los datos; los fijados determinan la escala del resultado."
  ],
  "3 · Cómo se calibra": [
   "Explica el modelo de observación, la función que se minimiza y la ventana reservada.",
   "Un buen ajuste en la calibración no prueba capacidad predictiva; por eso se evalúa en los últimos 70 días."
  ],
  "4 · Lo observado frente a lo inferido": [
   "Muestra las defunciones observadas y las del modelo, y las cantidades inferidas: infecciosos, infecciones, susceptibles y Rₜ.",
   "Solo las defunciones tienen una contraparte observada."
  ],
  "5 · Qué no identifican los datos": [
   "Cambia cada valor fijado, vuelve a calibrar y compara el ajuste con la tasa de ataque.",
   "Si el MASE casi no cambia y la tasa de ataque sí, los datos no identifican ese valor."
  ],
  "6 · Pronóstico con origen móvil": [
   "Calibra con datos hasta cada fecha y pronostica de una a cuatro semanas con el último β.",
   "Funciona en descenso y falla cuando la epidemia cambia de tendencia."
  ],
  "7 · Cifras de SIGES frente a la tesis": [
   "Compara las cifras de esta reimplementación con el cuadro 5.4 de la tesis.",
   "Las diferencias de centésimas vienen de dos valores que la tesis no publica."
  ]
 },
 "gl": {
  "1 · El modelo y sus parámetros": [
   "Escribe las cinco ecuaciones y la tabla de parámetros con su origen.",
   "β, σ y γ vienen de la literatura; μ es un valor supuesto."
  ],
  "2 · Simulación interactiva": [
   "Integra el SEIRD a 500 días para el estado o un municipio, con controles para β, incubación, periodo infeccioso y μ.",
   "Con los valores del artículo se reproduce su Figura 3. Un segundo simulador parte de los datos reales de Oaxaca: eliges una ventana de la pandemia, mueves las tasas y comparas con las defunciones registradas."
  ],
  "3 · Los 10 municipios más poblados y sus hospitales": [
   "Aplica el modelo a cada municipio y lo divide entre su número de hospitales.",
   "Es una medida de presión simple; el artículo no publica camas ni ocupación."
  ],
  "5 · Frente a lo observado": [
   "Compara las defunciones del modelo de β fijo con las observadas.",
   "Muestra por qué la tesis infiere β(t) en lugar de fijarla."
  ],
  "6 · Mapas interactivos de los 570 municipios": [
   "Pinta en el mapa los compartimentos del modelo por día y por municipio, los 10 municipios con sus hospitales y la comparación con los casos observados.",
   "Con los mismos parámetros en todos los municipios, la proporción es igual en todos: solo cambia el conteo, que sigue a la población."
  ],
  "7 · Series de tiempo con Prophet": [
   "Ajusta Prophet a los síntomas, confirmados y defunciones diarias y a los cinco compartimentos del SEIRD (S, E, I, R y D) construidos con los registros de Oaxaca, con intervalo del 80 %, y los compara con el SEIRD calibrado.",
   "Con los registros solo se ven los casos confirmados: el modelo calibrado estima unas 1.5 veces más infectados en el pico, que es el subregistro."
  ],
  "8 · El SEIRD calculado con los datos de Oaxaca": [
   "Muestra las cinco series del SEIRD (S, E, I, R y D) calibrado con las defunciones diarias de Oaxaca durante toda la pandemia (28-feb-2020 a 31-dic-2022, 1,038 días), la transmisión inferida y la comparación con el modelo de β fijo.",
   "Con β(t) inferido el modelo reproduce las defunciones observadas; con β fijo las multiplica por unas 80."
  ],
  "9 · Animación: el modelo y sus tasas a lo largo del tiempo": [
   "Reproduce día por día el SEIRD de Oaxaca durante toda la pandemia (1,038 días) o el del artículo (500 días), con los cinco compartimentos, las flechas de flujo y las tasas β(t), σ, γ, μ y ℛ(t).",
   "Con β inferido el modelo tiene olas; con β fijo es una sola ola."
  ]
 },
 "cal": {
  "1 · De dónde sale cada parámetro": [
   "Clasifica cada parámetro de los modelos por su origen: artículo, base de datos, supuesto, estimado, preespecificado o fijado.",
   "Del SEIRD solo β por tramos e I₀ se estiman; σ y el retraso son supuestos, γ viene del artículo y c de la base."
  ],
  "2 · Cómo se calibra el SEIRD": [
   "Explica el procedimiento y deja volver a calibrar el modelo en cada escenario de prueba.",
   "La calibración base reproduce el error de evaluación, el MASE y la tasa de ataque de la tesis."
  ],
  "3 · Pruebas de una decisión a la vez": [
   "Cambia λ, el tamaño de la ventana o el retraso y compara los errores de calibración y de evaluación.",
   "Sin penalización el pronóstico se dispara; con β único el ajuste falla."
  ],
  "4 · Lo que los datos no pueden decidir": [
   "Cambia la letalidad, la duración infecciosa o I₀ y muestra que la curva de defunciones casi no cambia aunque la epidemia implícita sí.",
   "Por eso estos parámetros se fijan y se examinan en la sensibilidad."
  ],
  "5 · ¿Predice o solo ajusta? Origen móvil": [
   "Recalibra el modelo con datos hasta cada fecha y compara su pronóstico de una a cuatro semanas con la persistencia.",
   "Un buen ajuste no demuestra capacidad predictiva."
  ],
  "6 · Lo que se fijó, lo que se estimó y sus límites": [
   "Resume qué se fijó, qué se estimó y qué no se probó en esta batería.",
   "No se probó la incubación con esta batería, ni se buscaron hiperparámetros de XGBoost en SIGES."
  ]
 },
 "et": {
  "1 · La epidemia periodo": [
   "Muestra la incidencia de cada municipio en cada periodo de 4 semanas.",
   "Mueve el deslizador o pulsa «Reproducir» para ver cómo se desplazan los focos; la barra naranja de la gráfica marca el periodo del mapa."
  ],
  "2 · ¿El agrupamiento": [
   "Calcula el I de Moran y los conglomerados LISA en cada periodo.",
   "Si la línea verde se mantiene por encima de 0 con puntos rellenos, el agrupamiento fue significativo en ese periodo, haya habido muchos o pocos casos."
  ],
  "3 · Puntos calientes emergentes": [
   "Clasifica a cada municipio según cuántas veces y en cuántos episodios fue punto caliente.",
   "Rojo oscuro = foco persistente; naranja = recurrente; rosa = esporádico. Haz clic en un municipio para ver su serie de Gi*."
  ],
  "4 · Barrido espacio-temporal": [
   "Busca los círculos de municipios y ventanas de tiempo con más casos de los esperados.",
   "Cada color es un conglomerado; la gráfica de barras horizontales dice cuándo ocurrió. El LLR observado es mucho mayor que el de cualquier réplica al azar."
  ],
  "5 · Lectura": [
   "Resume qué aporta mirar el espacio y el tiempo juntos.",
   "Sirve para ubicar brotes en lugar y fecha, algo que ni las series de tiempo ni los mapas por ola muestran por separado."
  ]
 },
 "mas": {
  "1 · Qué propone": [
   "Pone lado a lado lo que reporta el artículo para México y lo que SIGES obtiene para Oaxaca.",
   "Sirve para ver si Oaxaca se comporta como el país o se aparta. Las cifras de México son las del artículo."
  ],
  "2 · Autocorrelación": [
   "Calcula el I de Moran de cada semana con los vecinos por contigüidad.",
   "Arriba de cero indica que los municipios cercanos tienen cifras parecidas; las barras muestran la escala de la epidemia."
  ],
  "3 · Epidemias": [
   "Busca cada semana los conglomerados con casos por encima de lo esperado y los pinta, con su riesgo relativo.",
   "Si hay varios colores a la vez y separados, hay epidemias paralelas. Con el control deslizante se recorre la epidemia semana a semana."
  ],
  "4 · Fecha": [
   "Resume cuándo entró cada municipio por primera vez a un conglomerado y cuánto tiempo se quedó.",
   "Los puntos de la gráfica permiten ver si los municipios más densos entran antes y duran más."
  ],
  "5 · ¿Qué distancia": [
   "Compara cuatro formas de medir cercanía a los conglomerados de la semana anterior para adivinar qué municipios se suman.",
   "Una barra más alta significa que esa medida separa mejor a los municipios que entraron de los que no."
  ]
 },
 "mod": {
  "1 · Pronóstico": [
   "Compara estudios de pronóstico de COVID-19 con ARIMA, Prophet, conjuntos y SEIRD.",
   "Los estudios con Prophet y ARIMA llegan a conclusiones contrarias; por eso la tesis los compara con la misma métrica."
  ],
  "2 · Modelos epidemiológicos": [
   "Compara los modelos de SIR a SIDARTHE por sus compartimentos, para qué sirven y sus límites.",
   "El simulador muestra cómo el periodo de incubación retrasa y reduce el pico."
  ]
 }
};
var REFS = [
 [
  "cramer2022",
  "Cramer, E. Y., Ray, E. L., Lopez, V. K. et al. (2022). Evaluation of individual and ensemble probabilistic forecasts of COVID-19 mortality in the United States. Proceedings of the National Academy of Sciences, 119(15), e2113561119.",
  null
 ],
 [
  "capistran2021",
  "Capistrán, M. A., Capella, A. y Christen, J. A. (2021). Forecasting hospital demand in metropolitan areas during the current COVID-19 pandemic and estimates of lockdown-induced 2nd waves. PLOS ONE, 16(1), e0245669.",
  null
 ],
 [
  "peng2020",
  "Peng, L., Yang, W., Zhang, D., Zhuge, C. y Hong, L. (2020). Epidemic analysis of COVID-19 in China by dynamical modeling. arXiv:2002.06563.",
  null
 ],
 [
  "zhao2020",
  "Zhao, S. y Chen, H. (2020). Modeling the epidemic dynamics and control of COVID-19 outbreak in China. Quantitative Biology, 8(1), 11–19.",
  null
 ],
 [
  "wei2020",
  "Wei, Y., Wei, L., Jiang, Y. et al. (2020). Implementation of clinical diagnostic criteria and universal symptom survey contributed to lower magnitude and faster resolution of the COVID-19 epidemic in Wuhan. Engineering, 6(10), 1141–1146.",
  null
 ],
 [
  "prem2020",
  "Prem, K., Liu, Y., Russell, T. W. et al. (2020). The effect of control strategies to reduce social mixing on outcomes of the COVID-19 epidemic in Wuhan, China: a modelling study. The Lancet Public Health, 5(5), e261–e270.",
  null
 ],
 [
  "bubar2021",
  "Bubar, K. M., Reinholt, K., Kissler, S. M., Lipsitch, M., Cobey, S., Grad, Y. H. y Larremore, D. B. (2021). Model-informed COVID-19 vaccine prioritization strategies by age and serostatus. Science, 371(6532), 916–921.",
  null
 ],
 [
  "jimenez_gislatam2025",
  "Jiménez Alcantar, D., Chapa Vergara, S. V., Mendoza, S., Decouchant, D. y Sánchez-Adame, L. M. (2025). SEIRD model for spatial analysis of COVID-19 patients in the state of Oaxaca. En Geographical Information Systems: GIS-LATAM 2025, Communications in Computer and Information Science, 2648, 1–23. Springer. https://doi.org/10.1007/978-3-032-06760-9_1",
  "jimenez_gislatam2025"
 ],
 [
  "franch2021",
  "Franch-Pardo, I., Desjardins, M. R., Barea-Navarro, I. y Cerdà, A. (2021). A review of GIS methodologies to analyze the dynamics of COVID-19 in the second half of 2020. Transactions in GIS, 25(5), 2191–2239. https://doi.org/10.1111/tgis.12792",
  "franch2021gis"
 ],
 [
  "nunez2024",
  "Núñez Hernández, J. M., Reyes Luna, A. M., Quiroz Cazarez, G. y Galeana Pizaña, J. M. (2024). Análisis espaciotemporal de la incidencia de COVID-19 en México para la identificación de oleadas de contagios. Quivera. Revista de Estudios Territoriales, 26(1), 89–108. https://doi.org/10.36677/qrvet.v26i1.18454",
  "nunez2024oleadas"
 ],
 [
  "klein2024",
  "Klein, B. et al. (2024). Spatial scales of COVID-19 transmission in Mexico. PNAS Nexus, 3, pgae306. https://doi.org/10.1093/pnasnexus/pgae306",
  "klein2024scales"
 ],
 [
  "sanchez2025",
  "Sánchez Carrillo, C. I., Santana Castañeda, G. y Quentin, E. (2025). Dinámica espaciotemporal de la mortalidad por COVID-19 en México. Investigaciones Geográficas, 116, e60966. https://doi.org/10.14350/rig.60966",
  "sanchez2025mortalidad"
 ],
 [
  "giordano2020",
  "Giordano, G., Blanchini, F., Bruno, R., Colaneri, P., Di Filippo, A., Di Matteo, A. y Colaneri, M. (2020). Modelling the COVID-19 epidemic and implementation of population-wide interventions in Italy. Nature Medicine, 26(6), 855–860.",
  "giordano2020modelling"
 ],
 [
  "roda2020",
  "Roda, W. C., Varughese, M. B., Han, D. y Li, M. Y. (2020). Why is it difficult to accurately predict the COVID-19 epidemic? Infectious Disease Modelling, 5, 271–281.",
  "roda2020difficult"
 ],
 [
  "korolev2021",
  "Korolev, I. (2021). Identification and estimation of the SEIRD epidemic model for COVID-19. Journal of Econometrics, 220(1), 63–85. https://doi.org/10.1016/j.jeconom.2020.07.038",
  "Korolev2021geospatial"
 ],
 [
  "li2020",
  "Li, Q. et al. (2020). Early transmission dynamics in Wuhan, China, of novel coronavirus–infected pneumonia. New England Journal of Medicine, 382(13), 1199–1207. https://doi.org/10.1056/NEJMoa2001316",
  "li2020early"
 ],
 [
  "verity2020",
  "Verity, R. et al. (2020). Estimates of the severity of coronavirus disease 2019: a model-based analysis. The Lancet Infectious Diseases, 20(6), 669–677. https://doi.org/10.1016/S1473-3099(20)30243-7",
  "verity2020estimates"
 ],
 [
  "moran1950",
  "Moran, P. A. P. (1950). Notes on continuous stochastic phenomena. Biometrika, 37(1–2), 17–23.",
  "moran1950notes"
 ],
 [
  "anselin1995",
  "Anselin, L. (1995). Local indicators of spatial association—LISA. Geographical Analysis, 27(2), 93–115.",
  "anselin1995lisa"
 ],
 [
  "getis1992",
  "Getis, A. y Ord, J. K. (1992). The analysis of spatial association by use of distance statistics. Geographical Analysis, 24(3), 189–206.",
  null
 ],
 [
  "ord1995",
  "Ord, J. K. y Getis, A. (1995). Local spatial autocorrelation statistics: distributional issues and an application. Geographical Analysis, 27(4), 286–306.",
  "ord1995local"
 ],
 [
  "marshall1991",
  "Marshall, R. J. (1991). Mapping disease and mortality rates using empirical Bayes estimators. Journal of the Royal Statistical Society: Series C (Applied Statistics), 40(2), 283–294.",
  "marshall1991mapping"
 ],
 [
  "kulldorff1997",
  "Kulldorff, M. (1997). A spatial scan statistic. Communications in Statistics – Theory and Methods, 26(6), 1481–1496.",
  null
 ],
 [
  "kermack1927",
  "Kermack, W. O. y McKendrick, A. G. (1927). A contribution to the mathematical theory of epidemics. Proceedings of the Royal Society of London. Series A, 115(772), 700–721.",
  "kermack1927contribution"
 ],
 [
  "anderson1991",
  "Anderson, R. M. y May, R. M. (1991). Infectious Diseases of Humans: Dynamics and Control. Oxford University Press.",
  "anderson1991infectious"
 ],
 [
  "hethcote2000",
  "Hethcote, H. W. (2000). The mathematics of infectious diseases. SIAM Review, 42(4), 599–653.",
  "hethcote2000mathematics"
 ],
 [
  "diekmann1990",
  "Diekmann, O., Heesterbeek, J. A. P. y Metz, J. A. J. (1990). On the definition and the computation of the basic reproduction ratio R0 in models for infectious diseases in heterogeneous populations. Journal of Mathematical Biology, 28(4), 365–382.",
  "diekmann1990definition"
 ],
 [
  "cori2013",
  "Cori, A., Ferguson, N. M., Fraser, C. y Cauchemez, S. (2013). A new framework and software to estimate time-varying reproduction numbers during epidemics. American Journal of Epidemiology, 178(9), 1505–1512.",
  null
 ],
 [
  "box2015",
  "Box, G. E. P., Jenkins, G. M., Reinsel, G. C. y Ljung, G. M. (2015). Time Series Analysis: Forecasting and Control (5.ª ed.). Wiley.",
  null
 ],
 [
  "chatfield2000",
  "Chatfield, C. (2000). Time-Series Forecasting. CRC Press.",
  "chatfield2000time"
 ],
 [
  "cleveland1990",
  "Cleveland, R. B., Cleveland, W. S., McRae, J. E. y Terpenning, I. (1990). STL: a seasonal-trend decomposition procedure based on loess. Journal of Official Statistics, 6(1), 3–73.",
  null
 ],
 [
  "hyndman2021",
  "Hyndman, R. J. y Athanasopoulos, G. (2021). Forecasting: Principles and Practice (3.ª ed.). OTexts.",
  null
 ],
 [
  "hyndman2006",
  "Hyndman, R. J. y Koehler, A. B. (2006). Another look at measures of forecast accuracy. International Journal of Forecasting, 22(4), 679–688.",
  "hyndman2006mase"
 ],
 [
  "taylor2018",
  "Taylor, S. J. y Letham, B. (2018). Forecasting at scale. The American Statistician, 72(1), 37–45.",
  null
 ],
 [
  "hanley1982",
  "Hanley, J. A. y McNeil, B. J. (1982). The meaning and use of the area under a receiver operating characteristic (ROC) curve. Radiology, 143(1), 29–36.",
  "hanley1982auc"
 ],
 [
  "kulldorff2005",
  "Kulldorff, M., Heffernan, R., Hartman, J., Assunção, R. y Mostashari, F. (2005). A space–time permutation scan statistic for disease outbreak detection. PLoS Medicine, 2(3), e59.",
  null
 ],
 [
  "desjardins2020",
  "Desjardins, M. R., Hohl, A. y Delmelle, E. M. (2020). Rapid surveillance of COVID-19 in the United States using a prospective space-time scan statistic: detecting and evaluating emerging clusters. Applied Geography, 118, 102202.",
  null
 ],
 [
  "harris2017",
  "Harris, N. L., Goldman, E., Gabris, C., Nordling, J., Minnemeyer, S., Ansari, S., Lippmann, M., Bennett, L., Raad, M., Hansen, M. y Potapov, P. (2017). Using spatial statistics to identify emerging hot spots of forest loss. Environmental Research Letters, 12(2), 024012.",
  null
 ],
 [
  "mann1945",
  "Mann, H. B. (1945). Nonparametric tests against trend. Econometrica, 13(3), 245–259.",
  null
 ],
 [
  "kendall1975",
  "Kendall, M. G. (1975). Rank Correlation Methods (4.ª ed.). Charles Griffin.",
  null
 ],
 [
  "holm1979",
  "Holm, S. (1979). A simple sequentially rejective multiple test procedure. Scandinavian Journal of Statistics, 6(2), 65–70.",
  null
 ],
 [
  "granger1969",
  "Granger, C. W. J. (1969). Investigating causal relations by econometric models and cross-spectral methods. Econometrica, 37(3), 424–438.",
  null
 ],
 [
  "mas2021",
  "Mas, J.-F. y Pérez-Vega, A. (2021). Spatiotemporal patterns of the COVID-19 epidemic in Mexico at the municipality level. PeerJ, 9, e12685. https://doi.org/10.7717/peerj.12685",
  null
 ],
 [
  "tango2005",
  "Tango, T. y Takahashi, K. (2005). A flexibly shaped spatial scan statistic for detecting clusters. International Journal of Health Geographics, 4, 11.",
  null
 ],
 [
  "flowerdew1982",
  "Flowerdew, R. y Aitkin, M. (1982). A method of fitting the gravity model based on the Poisson distribution. Journal of Regional Science, 22(2), 191–202.",
  null
 ],
 [
  "fawcett2006",
  "Fawcett, T. (2006). An introduction to ROC analysis. Pattern Recognition Letters, 27(8), 861–874.",
  null
 ],
 [
  "marshall1991",
  "Marshall, R. J. (1991). Mapping disease and mortality rates using empirical Bayes estimators. Journal of the Royal Statistical Society C, 40(2), 283–294.",
  null
 ],
 [
  "ord1995",
  "Ord, J. K. y Getis, A. (1995). Local spatial autocorrelation statistics: distributional issues and an application. Geographical Analysis, 27(4), 286–306.",
  null
 ]
];
var REF_NUM = {}; REFS.forEach(function (r, i) { REF_NUM[r[0]] = i + 1; });
var CITAS = {
 "st": {
  "_": [
   "box2015",
   "chatfield2000",
   "jimenez_gislatam2025"
  ],
  "1 · Naturaleza": [
   "nunez2024"
  ],
  "9 · Comparación entre regiones": [
   "sanchez2025",
   "klein2024"
  ],
  "2 · Componentes": [
   "cleveland1990"
  ],
  "5 · Suavizamiento": [
   "hyndman2021"
  ],
  "6 · Modelo ARIMA": [
   "box2015",
   "hyndman2021",
   "hyndman2006"
  ],
  "6b · Prophet": [
   "taylor2018"
  ],
  "8 · Modelo epidemiológico SEIRD": [
   "kermack1927",
   "anderson1991",
   "hethcote2000",
   "diekmann1990",
   "korolev2021",
   "li2020",
   "verity2020",
   "giordano2020",
   "roda2020",
   "cori2013"
  ]
 },
 "sx": {
  "_": [
   "jimenez_gislatam2025",
   "korolev2021",
   "hethcote2000"
  ],
  "2 · Qué se calibra y qué se infiere": [
   "li2020",
   "verity2020"
  ],
  "3 · Cómo se calibra": [
   "hyndman2006"
  ],
  "5 · Qué no identifican los datos": [
   "korolev2021"
  ]
 },
 "gl": {
  "_": [
   "jimenez_gislatam2025",
   "hethcote2000"
  ],
  "1 · El modelo y sus parámetros": [
   "li2020",
   "verity2020"
  ],
  "7 · Series de tiempo con Prophet": [
   "taylor2018"
  ]
 },
 "cal": {},
 "et": {
  "_": [
   "kulldorff2005",
   "franch2021",
   "desjardins2020"
  ],
  "1 · La epidemia periodo": [
   "marshall1991"
  ],
  "2 · ¿El agrupamiento": [
   "moran1950",
   "anselin1995"
  ],
  "3 · Puntos calientes emergentes": [
   "getis1992",
   "ord1995",
   "harris2017",
   "mann1945",
   "kendall1975"
  ],
  "4 · Barrido espacio-temporal": [
   "kulldorff1997",
   "kulldorff2005",
   "desjardins2020"
  ]
 },
 "mas": {
  "_": [
   "mas2021",
   "kulldorff1997",
   "tango2005"
  ],
  "2 · Autocorrelación": [
   "moran1950"
  ],
  "3 · Epidemias": [
   "kulldorff1997",
   "tango2005"
  ],
  "4 · Fecha": [
   "mas2021"
  ],
  "5 · ¿Qué distancia": [
   "flowerdew1982",
   "fawcett2006",
   "hanley1982"
  ]
 },
 "mod": {
  "_": [
   "cramer2022",
   "taylor2018",
   "hyndman2021",
   "kermack1927",
   "giordano2020",
   "capistran2021",
   "peng2020",
   "zhao2020",
   "wei2020",
   "prem2020",
   "bubar2021"
  ]
 },
 "gr": {
  "_": [
   "granger1969",
   "holm1979"
  ]
 }
};
var NUM_MOD = {"st":1,"mun":2,"gr":3,"sx":4,"cal":5,"gl":6,"et":7,"mas":8,"mod":9};
var _obsNum = null, _numN = null;
function _f(v, d) { return fmt(v, d); }
function _pct(v, d) { return fmt(100 * v, d === undefined ? 1 : d) + " %"; }
var CONCL = {
  st: function () { var R = RESULTADOS, o = R.olas, S = ST.seird.Estado; return [
    "Oaxaca tuvo " + ST.picos_estado.length + " grandes picos de contagio entre 2020 y 2022 y el inicio de una sexta ola.",
    "La letalidad bajó de " + _f(o[0].letalidad, 1) + " % en la primera ola a " + _f(o[4].letalidad, 1) + " % en la quinta, por la vacunación, la inmunidad previa y variantes menos graves.",
    "El modelo SEIRD reproduce bien las curvas (explica " + _pct(S.r2_casos, 0) + " de la variación de los casos y " + _pct(S.r2_def, 0) + " de las muertes) y estima que al inicio cada persona contagiaba a unas " + _f(S.R0, 1) + " más.",
    "Las regiones no tuvieron sus picos al mismo tiempo; algunas se adelantaron varias semanas a otras."]; },
  sx: function () { var D = SEX, M = D.metricas, S = D.sens, a = S.map(function (x) { return x.ataque; }), m = S.map(function (x) { return x.mase; }); return [
    "El SEIRD se calibra solo con las defunciones diarias: se fijan la población, la incubación, la duración infecciosa y la letalidad, se supone un retraso de 7 días y se infieren " + D.beta.k.length + " valores de transmisión y los infecciosos iniciales.",
    "Con esos valores el modelo reproduce las cifras de la tesis: MAE de " + _f(M.mae_e, 2) + " defunciones por día en la ventana reservada, MASE de " + _f(M.mase, 2) + " y tasa de ataque de " + _f(M.ataque, 2) + " %.",
    "Al cambiar un valor fijado y volver a calibrar, el MASE queda entre " + _f(Math.min.apply(null, m), 2) + " y " + _f(Math.max.apply(null, m), 2) + ", pero la tasa de ataque va de " + _f(Math.min.apply(null, a), 2) + " % a " + _f(Math.max.apply(null, a), 2) + " %: los datos de defunciones no identifican la escala de la epidemia.",
    "Con origen móvil el modelo funciona en descenso y falla cuando la epidemia cambia de tendencia, porque mantener β constante no anticipa el aumento."]; },
  gl: function () { return [
    "El artículo de GIS-LATAM 2025 usa un SEIRD con β, σ, γ y μ fijados con la literatura y lo aplica a los 10 municipios más poblados de Oaxaca, con su número de hospitales.",
    "Con sus parámetros, la integración del estado completo reproduce la Figura 3 del artículo, con casi toda la población infectada hacia el día 200.",
    "El modelo con β fijo da muchas más defunciones que las observadas.",
    "La tesis resuelve esa diferencia infiriendo β(t) de las defunciones diarias (módulo 4)."]; },
  cal: function () { return [
    "Del SEIRD solo se estiman β por tramos de 28 días e I₀; σ, γ, c y el retraso se fijan porque las defunciones no los identifican.",
    "La calibración base reproduce el error de evaluación de 1.64, el MASE de 0.47 y la tasa de ataque de 2.3 % de la tesis.",
    "Sin penalización (λ = 0) el pronóstico de evaluación se dispara y con un solo β el MASE sube a 3.65.",
    "De 1 % a 10 % de letalidad el error de calibración no cambia y la tasa de ataque baja de 9.7 % a 1.0 %."]; },
  et: function () { var E = ET, H = E.conteo_emergentes, c = E.scan[0], nS = E.moran.filter(function (m) { return m[2] <= 0.05; }).length;
    var P = {}; MUNICIPIOS.features.forEach(function (f) { P[f.properties.CVEGEO] = f.properties.nom; });
    return ["El agrupamiento de los casos fue la regla durante toda la epidemia: en " + nS + " de " + E.moran.length + " periodos de cuatro semanas los municipios vecinos tuvieron incidencias parecidas.",
      "Los focos cambiaron de lugar: solo " + (H["Caliente persistente"] || 0) + " municipios fueron punto caliente en la mitad o más de los periodos; " + (H["Caliente recurrente"] || 0) + " lo fueron en varios episodios y " + (H["Caliente esporádico"] || 0) + " en uno solo.",
      "El brote localizado más fuerte se centró en " + P[c.centro] + " (" + c.muns.length + " municipios): " + _f(c.O) + " casos donde se esperaban " + _f(c.E, 0) + ", " + _f(c.rr, 1) + " veces más de lo habitual para esa zona y ese momento.",
      "Los " + E.scan.length + " conglomerados espacio-temporales son significativos (p ≤ 0.01) y ocurrieron en olas distintas: la vigilancia debe mirar dónde y cuándo a la vez."]; },
  mas: function () { var M = MAS, A = M.auc_prom, act = M.I.map(function (v, t) { return v === null ? -1 : t; }).filter(function (t) { return t >= 0; }), sig = act.filter(function (t) { return M.pI[t] < 0.05; }).length,
    mx = Math.max.apply(null, M.evol.n_clus), r = M.rho;
    return [
    "El I de Moran fue significativo en " + sig + " de " + act.length + " semanas: los municipios vecinos tienden a tener cifras parecidas, como en México.",
    "Hubo hasta " + mx + " conglomerados activos a la vez, y " + fmt(M.n_en_clus) + " de " + fmt(M.n) + " municipios (" + fmt(100 * M.n_en_clus / M.n, 1) + " %) estuvieron en alguno: la epidemia de Oaxaca también fue una suma de epidemias paralelas.",
    "Los municipios más densos entraron antes (ρ = " + fmt(r["Semana de primera entrada"][0], 2) + ") y se quedaron más tiempo (ρ = " + fmt(r["Duración (semanas)"][0], 2) + "), como en el artículo. A diferencia de México, donde el riesgo relativo baja con la densidad, en Oaxaca sube (ρ = " + fmt(r["Riesgo relativo máximo"][0], 2) + ").",
    "La conectividad gravitacional (AUC " + fmt(A.grav["20"], 2) + ") supera a la euclidiana (" + fmt(A.euc["20"], 2) + "), pero la población sola ya llega a " + fmt(A.pob["20"], 2) + ": parte de la ventaja es el tamaño de los municipios, no la interacción entre ellos."]; },
  gr: function () { var G = PE.granger, r = G.orden.filter(function (k) { return k !== "Estado"; }), n = function (c) { return r.filter(function (k) { return G.series[k][c] < 0.05; }).length; }; return ["Los casos anteceden a las defunciones en " + n("p_cd_holm") + " de las " + r.length + " regiones.", "Las defunciones anteceden a los casos en " + n("p_dc_holm") + " de las " + r.length + " regiones."]; }
};
function montarFicha(n) {
  var mod = document.getElementById("modulo"); if (!mod) return;
  var arriba = document.getElementById("fichaTop"), abajo = document.getElementById("fichaFin");
  if (!arriba) { arriba = document.createElement("div"); arriba.id = "fichaTop"; arriba.className = "ficha-cont"; mod.parentNode.insertBefore(arriba, mod); }
  if (!abajo) { abajo = document.createElement("div"); abajo.id = "fichaFin"; abajo.className = "ficha-cont"; mod.parentNode.insertBefore(abajo, mod.nextSibling); }
  var F = FICHAS[n];
  if (!F) { arriba.innerHTML = ""; abajo.innerHTML = ""; return; }
  var esc = function (s) { return String(s); };
  arriba.innerHTML = "<section class='ficha'>" +
    "<div class='ficha-obj'><span class='ficha-eti'>Objetivo</span><p>" + esc(F.objetivo) + "</p></div>" +
    "<div class='ficha-desc'><span class='ficha-eti'>Descripción</span><p>" + esc(F.descripcion) + ((window.CITAS && CITAS[n] && CITAS[n]._) ? " <span class='citas'>[" + citar(CITAS[n]._) + "]</span>" : "") + "</p></div>" +
    "<details class='ficha-vars' open><summary><span class='ficha-eti'>Definición de variables</span> <small>" + F.variables.length + " términos · clic para ocultar</small></summary>" +
    "<dl>" + F.variables.map(function (v) { return "<div><dt>" + v[0] + "</dt><dd>" + v[1] + "</dd></div>"; }).join("") + "</dl></details></section>";
  abajo.innerHTML = "<section class='ficha ficha-concl'><span class='ficha-eti'>Conclusión</span>" +
    "<p class='ficha-clave'>" + esc(F.clave) + "</p><ul>" + (function () { try { if (CONCL[n]) return CONCL[n](); } catch (e) { if (window.console) console.warn("Conclusión fija para", n, e); } return F.conclusion; })().map(function (c) { return "<li>" + c + "</li>"; }).join("") + "</ul>" +
    "<p class='ficha-pie'>Explicado para el público general. Los detalles técnicos y las pruebas estadísticas están en las tarjetas de este apartado.</p></section>";
}
function montarSecciones(n) {
  var mod = document.getElementById("modulo"), S = SECCIONES[n]; if (!mod || !S) return;
  var buscar = function (txt) { for (var k in S) if (txt.indexOf(k) === 0) return S[k]; return null; };
  var C = (window.CITAS && CITAS[n]) || {};
  var citasDe = function (txt) { for (var k in C) if (k !== "_" && txt.indexOf(k) === 0) return C[k]; return null; };
  var caja = function (d, txt) { var a = d[0].trim(); if (!/[.!?]$/.test(a)) a += "."; var c = citasDe(txt); return "<p class='sx-par'>" + a + " " + d[1].trim() + (c ? " <span class='citas'>[" + citar(c) + "]</span>" : "") + "</p>"; };
  mod.querySelectorAll("h2.sec-eda").forEach(function (h) {
    var d = buscar(h.textContent.trim()); if (!d || (h.nextElementSibling && h.nextElementSibling.classList.contains("sec-expl"))) return;
    var div = document.createElement("div"); div.className = "sec-expl"; div.innerHTML = caja(d, h.textContent.trim()); h.parentNode.insertBefore(div, h.nextSibling);
  });
  mod.querySelectorAll("section.tarj > h2").forEach(function (h) {
    var t = (h.childNodes[0].textContent || "").trim(); var d = buscar(t); if (!d || h.parentNode.querySelector(".sec-expl")) return;
    var div = document.createElement("div"); div.className = "sec-expl en-tarj"; div.innerHTML = caja(d, t); h.parentNode.insertBefore(div, h.nextSibling);
  });
}
function citar(keys) { return keys.map(function (k) { return REF_NUM[k]; }).filter(Boolean).sort(function (a, b) { return a - b; }).map(function (n) { return "<a href='#' class='cita' data-ref='" + n + "'>" + n + "</a>"; }).join(", "); }
function refsModulo(n) {
  var C = CITAS[n] || {}, set = {};
  Object.keys(C).forEach(function (k) { C[k].forEach(function (r) { set[r] = 1; }); });
  return Object.keys(set).sort(function (a, b) { return REF_NUM[a] - REF_NUM[b]; });
}
function numerar(n) {
  var mod = document.getElementById("modulo"), M = NUM_MOD[n]; if (!mod || !M) return;
  if (_obsNum) _obsNum.disconnect();
  var tit = document.getElementById("pbTit");
  if (tit) { var t = tit.textContent.replace(/^\d+\.\s+/, ""); tit.textContent = M + ". " + t; }
  mod.querySelectorAll(".pie-num, .ntit").forEach(function (e) { e.remove(); });
  var sec = 0, sub = 0, enH2 = false, cF = 0, cG = 0, cT = 0, numH2 = {};
  var pie = function (tipo, num, txt) { var d = document.createElement("div"); d.className = "pie-num pie-" + tipo; d.innerHTML = "<b>" + (tipo === "fig" ? "Figura" : tipo === "gra" ? "Gráfica" : "Tabla") + " " + M + "." + num + ".</b> " + txt; return d; };
  Array.prototype.forEach.call(mod.children, function (el) {
    var etq;
    if (el.matches("h2.sec-eda")) {
      if (!el.dataset.orig) el.dataset.orig = el.textContent;
      var m = el.dataset.orig.match(/^\s*(\d+[a-z]?)\s*·\s*/); var limpio = el.dataset.orig.replace(/^\s*\d+[a-z]?\s*·\s*/, "");
      sec++; sub = 0; enH2 = true; etq = M + "." + sec;
      if (m) numH2[m[1]] = etq;
      el.innerHTML = "<span class='ntit'>" + etq + "</span> " + limpio;
      return;
    }
    if (!el.matches("section.tarj")) return;
    if (enH2) { sub++; etq = M + "." + sec + "." + sub; } else { sec++; etq = M + "." + sec; }
    var h = el.querySelector(":scope > h2"); var titulo = "";
    if (h) { titulo = (h.childNodes[0] && h.childNodes[0].textContent || "").trim(); var s = document.createElement("span"); s.className = "ntit"; s.textContent = etq; h.insertBefore(s, h.firstChild); }
    // Elementos numerados, en orden de aparición dentro de la tarjeta
    var items = el.querySelectorAll("canvas, table, .mini, svg.arbol-svg, .diag-seird, .arbol, .rn-diag");
    var nT = el.querySelectorAll("table").length, nG = el.querySelectorAll("canvas").length, iT = 0, iG = 0;
    Array.prototype.forEach.call(items, function (it) {
      if (it.closest(".pie-num, .ayuda, .sec-expl")) return;
      if (it.matches("canvas, svg") && it.closest(".mini, .diag-seird")) return;
      if (it.matches(".arbol") && it.closest(".diag-seird")) return;
      if (it.matches("table")) {
        cT++; iT++; var cont = it.closest(".tw") || it;
        cont.parentNode.insertBefore(pie("tab", cT, titulo + (nT > 1 ? " (" + iT + " de " + nT + ")" : "")), cont);
      } else if (it.matches("canvas")) {
        cG++; iG++; var a = (window.AYUDA && AYUDA[it.id]) ? AYUDA[it.id][0] : ""; var c = it.closest(".gr") || it.parentNode;
        if (c.parentNode && c.parentNode.querySelector(":scope > .ayuda") && c.parentNode !== el) c = c.parentNode;
        var cap = a ? a : titulo + (nG > 1 ? " (" + iG + " de " + nG + ")" : "");
        c.parentNode.insertBefore(pie("gra", cG, cap), c.nextSibling);
      } else {
        cF++; var a2 = (window.AYUDA && it.id && AYUDA[it.id]) ? AYUDA[it.id][0] : ""; var ref = it;
        if (ref.nextElementSibling && ref.nextElementSibling.matches(".leyenda-m")) ref = ref.nextElementSibling;
        ref.parentNode.insertBefore(pie("fig", cF, a2 || titulo), ref.nextSibling);
      }
    });
  });
  // Referencias cruzadas entre secciones
  mod.querySelectorAll(".xref[data-sec]").forEach(function (x) { var e = numH2[x.dataset.sec]; if (e) x.textContent = "sección " + e; });
  // Re-numerar si el módulo vuelve a dibujar tablas o gráficas (selectores, laboratorio)
  _numN = n;
  if (!_obsNum) _obsNum = new MutationObserver(function (lista) {
    var util = lista.some(function (m) { if (m.target.closest && m.target.closest(".mini, .ol-viewport, .pie-num")) return false;
      return Array.prototype.some.call(m.addedNodes, function (x) { return x.nodeType === 1 && (x.matches("table, canvas, .tw, section.tarj") || (x.querySelector && x.querySelector("table, canvas"))); }); });
    if (!util) return; clearTimeout(_obsNum._t); _obsNum._t = setTimeout(function () { numerar(_numN); }, 120); });
  _obsNum.observe(mod, { childList: true, subtree: true });
}
function montarReferencias(n) {
  var fin = document.getElementById("fichaFin"); if (!fin) return;
  var vie = document.getElementById("refsMod"); if (vie) vie.remove();
  var keys = refsModulo(n);
  if (!keys.length) return;
  var d = document.createElement("section"); d.id = "refsMod"; d.className = "ficha ficha-refs";
  d.innerHTML = "<span class='ficha-eti'>Referencias</span>" +
    "<ol class='refs'>" + keys.map(function (k) { var i = REF_NUM[k]; return "<li id='ref-" + i + "' value='" + i + "'>" + REFS[i - 1][1] + "</li>"; }).join("") + "</ol>";
  fin.appendChild(d);
}
document.addEventListener("click", function (e) {
  var a = e.target.closest && e.target.closest("a.cita"); if (!a) return; e.preventDefault();
  var li = document.getElementById("ref-" + a.dataset.ref); if (li) li.scrollIntoView({ behavior: "smooth", block: "center" });
});
