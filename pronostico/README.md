# SEIRD-DeepForecast-MX

Pronóstico epidémico por municipio con un modelo SEIRD diferenciable guiado por un aprendiz (LSTM, Transformer o boosting). El aprendiz predice el número reproductivo efectivo, que es la cantidad que los casos notificados sí permiten identificar, y no la tasa de transmisión β.

El modelo incluye pérdida de inmunidad: los recuperados vuelven poco a poco a ser susceptibles, y un evento de escape representa la llegada de Ómicron. Los valores y sus fuentes están en `configs/v3.yaml`.

**Estado:** tercera ronda de desarrollo (Oaxaca, 25 municipios y 8 regiones, 2021). El periodo 2022 está reservado (ver `DISENO_CONFIRMATORIO.md`) para la evaluación confirmatoria y no se ha usado con los modelos híbridos.

## Estructura
| Carpeta | Contenido |
|---|---|
| `configs/` | Configuración de cada ronda, fijada antes de ver sus resultados |
| `src/` | Preprocesamiento, capa SEIRD, redes y métricas |
| `experiments/` | Identificabilidad, piloto con origen móvil, análisis y figuras |
| `tests/` | Conservación, no negatividad, fuga temporal, equivalencia de escala y WIS |
| `data/` | Series semanales agregadas; no contiene registros de pacientes |
| `results/`, `figures/` | Métricas, pruebas y figuras. Los pronósticos por semilla (`.parquet`) se regeneran con los comandos de abajo |

## Reproducir
```bash
pip install -r requirements.txt
python -m pytest -q tests
python experiments/identifiability.py          # ejemplo sintético, sin datos externos
python experiments/run_pilot.py casos.parquet poblacion.csv municipios.gpkg
python experiments/run_pilot.py casos.parquet poblacion.csv municipios.gpkg 0.1 rho01 "SEIRD+LSTM"
python experiments/run_pilot.py casos.parquet poblacion.csv municipios.gpkg 0.5 rho05 "SEIRD+LSTM"
python experiments/analyse_pilot.py
# Segunda ronda, sin pérdida de inmunidad (de aquí salen los modelos directos): D="casos.parquet poblacion.csv municipios.gpkg"
export CONFIG=configs/v2.yaml PREFIX=v2
python experiments/run_v2.py $D municipal municipal_main 0.2 all
python experiments/run_v2.py $D regional regional_main 0.2 all
python experiments/run_v2.py $D municipal onset1 0.2 "LSTM, no onset|Boosting, no onset|Transformer, no onset"
for n in 4 8; do for s in 0 1 2; do python experiments/run_v2.py $D municipal sub${n}_$s 0.2 "LSTM" $n,$s; done; done
unset CONFIG PREFIX
# Tercera ronda, con pérdida de inmunidad
sh experiments/run_round3.sh $D
python experiments/merge_rounds.py
python experiments/describe_real.py casos.parquet poblacion.csv
python experiments/stress_immunity.py casos.parquet poblacion.csv
python experiments/analyse_v2.py && python experiments/analyse_v2b.py && python experiments/analyse_omega.py
python experiments/make_figures_v2.py
```
`casos.parquet`: una fila por caso confirmado con `CVEGEO`, `FECHA_SINTOMAS` y `CONFIRMADO`. `poblacion.csv`: `cvegeo`, `pob_conapo`. `municipios.gpkg`: polígonos con `CVEGEO`.

## Alcance
Evaluación retrospectiva con cortes finales de la DGE. Los parámetros aprendidos no tienen interpretación causal. Licencia por confirmar.

Autor: Daniel Jiménez Alcantar
