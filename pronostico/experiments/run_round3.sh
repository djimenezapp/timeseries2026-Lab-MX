#!/bin/sh
# Round 3: every model with the SEIRD layer, with loss of immunity. Direct learners do not depend on it and are reused from round 2.
# usage: sh experiments/run_round3.sh cases.parquet pop.csv mun.gpkg
D="$1 $2 $3"
{
echo "OMEGA= $D municipal municipal_main 0.2 'SEIRD constant|SEIRD damped|Boosting+SEIRD|LSTM+SEIRD|Transformer+SEIRD'"
echo "OMEGA= $D regional regional_main 0.2 'SEIRD constant|SEIRD damped|Boosting+SEIRD|LSTM+SEIRD|Transformer+SEIRD'"
echo "OMEGA= $D municipal abl 0.2 'LSTM+SEIRD, no neighbours|LSTM+SEIRD, no onset|LSTM+SEIRD, beta'"
echo "OMEGA= $D municipal rho05 0.5 'LSTM+SEIRD|LSTM+SEIRD, beta|Boosting+SEIRD'"
echo "OMEGA= $D municipal rho01 0.1 'LSTM+SEIRD|LSTM+SEIRD, beta|Boosting+SEIRD'"
echo "OMEGA= $D municipal onset2 0.2 'Transformer+SEIRD, no onset'"
echo "OMEGA= $D municipal onset1 0.2 'Boosting+SEIRD, no onset'"
for n in 4 8; do for s in 0 1 2; do echo "OMEGA= $D municipal sub${n}_$s 0.2 'LSTM+SEIRD' $n,$s"; done; done
for w in 0 0.00556 0.01111; do for z in municipal regional; do echo "OMEGA=$w $D $z ${z}_omega$w 0.2 'LSTM+SEIRD|Boosting+SEIRD'"; done; done
} | sed "s/^OMEGA= /env /; s/^OMEGA=\([0-9.]*\) /env OMEGA=\1 /; s/^\(env\( OMEGA=[0-9.]*\)\{0,1\}\) /\1 python3 experiments\/run_v2.py /" | tr '\n' '\0' | xargs -0 -P 2 -I{} sh -c '{}'
