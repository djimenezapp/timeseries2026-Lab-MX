# Diseño confirmatorio para 2022 (propuesta, sin congelar)

**Estado:** propuesta del 22 de diciembre de 2026. Se congela cuando los autores la aprueben; a partir de ahí no se cambia. El periodo 2022 no se ha evaluado con ninguno de los modelos con capa SEIRD.

## Qué se corre
`configs/confirmatory.yaml`, una sola vez y con la opción explícita `--open-2022`. Sin ella, `experiments/run_v2.py` se detiene.

| Elemento | Valor |
|---|---|
| Orígenes evaluados | 48 semanas, del 1 de enero al 26 de noviembre de 2022 |
| Entrenamiento | Ventana creciente desde marzo de 2020, reajuste cada 4 semanas, 5 semillas |
| Escalas | 25 municipios (al menos 200 casos en 2020) y 8 regiones |
| Horizontes | 7, 14 y 28 días |
| Intervalos | Conformes adaptativos, paso 0.05 |
| Fracción notificada | 0.2; sensibilidad con 0.1 y 0.5 |
| Pérdida de inmunidad | 0.00086 por día; sensibilidad con 0, 1/180 y 1/90 |
| Escape de Ómicron | 54.7 % de los recuperados vuelve a ser susceptible al inicio de la semana que termina el 1 de enero de 2022; sensibilidad sin escape |

Con fracción notificada de 0.1, la prueba de estrés (`results/immunity_stress.csv`) indica que algunos municipios podrían quedarse sin susceptibles si 2022 fuera mucho mayor que 2021: ese análisis se lee como prueba extrema.

## Comparaciones principales
Métrica: WIS escalado a 14 días. Para LSTM, Transformer y boosting, con capa SEIRD contra el mismo aprendiz sin ella. Prueba de Diebold–Mariano con corrección de muestra pequeña, ajuste de Holm por escala e intervalo por bootstrap de bloques.

## Qué se espera, dicho de antemano
1. En las 8 regiones, la capa SEIRD reduce el error.
2. En los 25 municipios, la capa SEIRD no cambia el error de forma apreciable.
3. Los modelos entrenados superan a la persistencia en ambas escalas.

Si no se cumplen, se informa así. Todo lo demás es secundario o exploratorio.

## Pendiente antes de congelar
- Aprobación de los autores.
- Decidir si se agregan las referencias por ecuación de renovación y bayesiana secuencial.
- Registrar la versión exacta del código con una etiqueta de Git.
