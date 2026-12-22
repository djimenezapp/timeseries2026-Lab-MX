# Series de tiempo de COVID-19 en Oaxaca

Aplicación web interactiva con el análisis temporal de la pandemia en Oaxaca, 2020–2022: 152,224 casos confirmados y 6,378 defunciones por fecha de ocurrencia, para el estado, sus 8 regiones y sus municipios. Reúne los módulos de series de tiempo de SIGES (Sistema de Información Geoespacial en Salud).

## Abrir la aplicación

No necesita instalación ni servidor: descarga el repositorio y abre `index.html` en el navegador. También se puede servir en local:

```bash
python -m http.server 8000
```

Para publicarla en la web: *Settings → Pages → Deploy from a branch → main / (root)*.

## Módulos

| # | Módulo | Contenido | Dirección |
|---|---|---|---|
| 1 | Series de tiempo | STL, día de la semana, ADF, Phillips–Perron, KPSS, ACF y PACF, suavizamiento, ARIMA, medidas de error, Prophet, regresión con rezagos y SEIRD con simulador | `#st-Estado`, `#st-Mixteca`… |
| 2 | Regiones y municipios | Curva semanal de cada municipio, comparada con su región | `#mun` |
| 3 | Causalidad de Granger | Casos y defunciones, en ambos sentidos | `#gr` |
| 4 | SEIRD calibrado con defunciones | Valores fijados e inferidos, sensibilidad y origen móvil | `#sx` |
| 5 | Cómo se llegó a los parámetros | Recalibración cambiando una decisión a la vez | `#cal` |
| 6 | SEIRD con valores de la literatura | Dos simuladores, mapas, Prophet y animación | `#gl` |
| 7 | Análisis espacio-temporal | Moran por periodo, puntos calientes emergentes y Kulldorff | `#et` |
| 8 | Conglomerados semana a semana | I de Moran semanal y epidemias paralelas | `#mas` |
| 9 | Panorama de modelos | Estudios de pronóstico y modelos por compartimentos | `#mod` |

## Código de pronóstico

La carpeta [`pronostico/`](pronostico/) contiene el código en Python de un modelo SEIRD diferenciable con pérdida de inmunidad, guiado por LSTM, Transformer o boosting, con pruebas, configuración, métricas y figuras del periodo de desarrollo (2021). Tiene su propio README.

## Datos para reutilizar

En `datos/`, en CSV:

- `diaria_estado_y_regiones.csv`: casos por inicio de síntomas y defunciones por día.
- `semanal_estado_y_regiones.csv`: semanas completas de lunes a domingo; `semana` es el domingo en que termina. La última acaba el 25 de diciembre de 2022, por eso suma 151,599 casos.
- `semanal_municipios.csv`: solo las semanas con al menos un caso o una defunción.

`data/` contiene los resultados que leen los módulos, ya calculados.

## Fuentes

Datos abiertos de COVID-19 de la Dirección General de Epidemiología y Censo de Población y Vivienda 2020 del INEGI. Todo está agregado: no hay registros de pacientes.

## Alcance

El SEIRD supone población cerrada y fija la fracción de infecciones confirmadas; los casos no permiten estimarla. Los conteos dependen de cuántas pruebas se hicieron en cada lugar y momento. Los modelos describen lo ocurrido y no son un sistema de alerta.

## Bibliotecas

[Chart.js](https://www.chartjs.org), [chartjs-chart-boxplot](https://github.com/sgratzl/chartjs-chart-boxplot) y [OpenLayers](https://openlayers.org), incluidas en `js/`.

## Autor

Daniel Jiménez Alcantar · Departamento de Computación, Cinvestav
