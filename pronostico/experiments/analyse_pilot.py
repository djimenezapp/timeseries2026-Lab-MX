"""Scores, intervals, paired bootstrap, tables and figures of the pilot. Reads results/forecasts_main.parquet."""
import sys, json; from pathlib import Path; import numpy as np, pandas as pd, yaml, matplotlib; matplotlib.use("Agg"); import matplotlib.pyplot as plt
ROOT = Path(__file__).resolve().parents[1]; sys.path.insert(0, str(ROOT)); from src.evaluation.metrics import *
C = yaml.safe_load(open(ROOT / "configs/pilot.yaml")); HZ = C["horizons"]; ES = pd.Timestamp(C["origins"]["eval_start"])
def load(tag):
    r = pd.read_parquet(ROOT / f"results/forecasts_{tag}.parquet"); s = r.copy()
    return s, r.groupby(["model", "origin", "origin_date", "h", "unit"], as_index=False).agg(y=("y", "first"), f=("f", "mean"))
raw, r = load("main")
p = r[r.model == "Persistence"]; y1 = p[p.h == 1].pivot(index="origin", columns="unit", values="y"); lv = p[p.h == 1].pivot(index="origin", columns="unit", values="f")
scale = pd.read_csv(ROOT / "results/mase_scale.csv", dtype={"unit": str}).set_index("unit").scale
def score(r):
    out = []
    for (m, h), g in r.groupby(["model", "h"]):
        F = g.pivot(index="origin", columns="unit", values="f"); Y = g.pivot(index="origin", columns="unit", values="y"); E = np.log1p(Y) - np.log1p(F); dt = g.drop_duplicates("origin").set_index("origin").origin_date
        for t in F.index:
            if dt[t] < ES: continue
            q = quantiles_from_residuals(F.loc[t].values, E.loc[:t - h].values.ravel()); y = Y.loc[t].values
            o = dict(model=m, h=h, origin=t, date=dt[t], unit=F.columns, y=y, f=F.loc[t].values, ae=abs(y - F.loc[t].values), wis=wis(y, F.loc[t].values, q))
            for l, (a, b) in q.items(): o[f"c{int(l*100)}"] = (y >= a) & (y <= b); o[f"lo{int(l*100)}"] = a; o[f"hi{int(l*100)}"] = b
            out.append(pd.DataFrame(o))
    s = pd.concat(out); z = s.unit.map(scale); s["mase"] = s.ae / z; s["swis"] = s.wis / z; return s
S = score(r); S.to_parquet(ROOT / "results/scores_main.parquet")
T = S[S.h.isin(HZ)].groupby(["model", "h"]).agg(MAE=("ae", "mean"), MASE=("mase", "mean"), sWIS=("swis", "mean"), c50=("c50", "mean"), c80=("c80", "mean"), c95=("c95", "mean")).reset_index()
sd = raw[(raw.origin_date >= ES)].assign(m=lambda d: abs(d.y - d.f) / d.unit.map(scale)).groupby(["model", "h", "seed"]).m.mean().groupby(["model", "h"]).std().rename("seed_sd"); T = T.join(sd, on=["model", "h"]); T.to_csv(ROOT / "results/table_main.csv", index=False)
print(T.pivot(index="model", columns="h", values=["MASE", "sWIS", "c80", "c95"]).round(3).to_string()); print(sd.unstack().round(3))
rng = np.random.default_rng(1); B = []
def cmp(a, b, metric):
    for h in HZ:
        x = [S[(S.model == k) & (S.h == h)].groupby("origin")[metric].mean().values for k in (a, b)]
        B.append(dict(a=a, b=b, metric=metric, h=h, **dict(zip(("diff", "lo", "hi"), block_bootstrap_ratio(*x, C["bootstrap"]["block"], C["bootstrap"]["reps"], rng)))))
H = "SEIRD+LSTM"
for me in ("mase", "swis"):
    for b in ("Persistence", "ARIMA", "LightGBM", "LSTM", "SEIRD constant", "SEIRD dynamic", "SEIRD+LSTM (no reg.)"): cmp(H, b, me)
    cmp(H + "+spatial", H, me); cmp("LSTM+spatial", "LSTM", me)
    for b in ("LightGBM", "LSTM+spatial", "Persistence", "ARIMA", "SEIRD dynamic"): cmp(H + "+spatial", b, me)   # same inputs as LightGBM
B = pd.DataFrame(B); B.to_csv(ROOT / "results/bootstrap.csv", index=False); print(B.round(3).to_string())
ph = lambda d: np.select([d < pd.Timestamp("2021-06-12"), d < pd.Timestamp("2021-08-07")], ["Winter wave decline", "Delta rise"], "Delta decline")
S["phase"] = ph(S.date); PH = S[S.h.isin(HZ)].groupby(["phase", "h", "model"]).mase.mean().unstack("model"); PH.to_csv(ROOT / "results/by_phase.csv"); print(PH.round(2).T.to_string())
nat = {}
for tag in ("rho01", "rho05"):
    if (ROOT / f"results/forecasts_{tag}.parquet").exists():
        z = load(tag)[1]; z = z[z.origin_date >= ES]; nat[tag] = (abs(z.y - z.f) / z.unit.map(scale)).groupby(z.h).mean().round(4).to_dict()
print(nat); json.dump(nat, open(ROOT / "results/rho_sensitivity.json", "w"))
