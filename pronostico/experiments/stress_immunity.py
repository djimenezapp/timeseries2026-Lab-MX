"""Before opening 2022: would the closed model run out of susceptibles? Uses observed 2020-21 and a hypothetical 2022 built from 2021 (no 2022 data)."""
import sys, json; from pathlib import Path; import numpy as np, pandas as pd, yaml
ROOT = Path(__file__).resolve().parents[1]; sys.path.insert(0, str(ROOT)); from src.preprocessing.weekly import *; from src.mechanistic.seird import *
C = yaml.safe_load(open(ROOT / "configs/v3.yaml")); W = weekly_counts(sys.argv[1], C["weeks"]["start"], C["weeks"]["dev_end"]); pop = population(sys.argv[2])
u = W.loc[:"2020-12-26"].sum(); u = sorted(u[u >= 200].index); Y = W[u].values.astype(float); N = pop[u].values.astype(float); Y21 = Y[-52:]; o = []
for k in (1, 2, 3, 4):
    Z = np.vstack([Y, k * Y21])
    for name, om, es in (("closed", 0, ()), ("waning", .00086, ()), ("waning + escape", .00086, ((len(Y) * 7, .547),)), ("fast waning + escape", .00556, ((len(Y) * 7, .547),))):
        for rho in (.1, .2):
            r = Rates(.1923, .108088, .001912, rho, om, es); S = np.stack([reconstruct(Z[:t], N, r)[0][0] / N for t in range(len(Y), len(Z) + 1)]); o.append(dict(multiple=k, model=name, rho=rho, units_at_floor=int((S.min(0) <= .0501).sum()), min_S=float(S.min()), median_end=float(np.median(S[-1]))))
o = pd.DataFrame(o); o.to_csv(ROOT / "results/immunity_stress.csv", index=False); print(o.pivot(index=["rho", "model"], columns="multiple", values=["units_at_floor", "median_end"]).round(2).to_string())
