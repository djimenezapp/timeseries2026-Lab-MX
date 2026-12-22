"""Series description and profile over the reporting fraction with observed data up to December 2021 (2022 not read)."""
import sys, json, warnings; from pathlib import Path; import numpy as np, pandas as pd; warnings.filterwarnings("ignore")
ROOT = Path(__file__).resolve().parents[1]; sys.path.insert(0, str(ROOT / "experiments")); sys.path.insert(0, str(ROOT)); from identifiability import fit_path; from src.preprocessing.weekly import *
W = weekly_counts(sys.argv[1], "2020-03-28", "2021-12-25"); pop = population(sys.argv[2]); reg = pd.read_csv(ROOT / "data/regions.csv", dtype=str).set_index("cvegeo").region; W = W[[c for c in W if c in reg.index]]
Z = W.T.groupby(reg).sum().T; Z["State"] = W.sum(1); N = pop[pop.index.isin(reg.index)].groupby(reg).sum(); N["State"] = pop[pop.index.isin(reg.index)].sum()
from statsmodels.tsa.stattools import adfuller, kpss, acf
D = []
for c in Z:
    y = Z[c]; l = np.log1p(y); D.append(dict(series=c, population=int(N[c]), cases=int(y.sum()), incidence=y.sum() / N[c] * 1e5, median=y.median(), cv=y.std() / y.mean(), zeros=int((y == 0).sum()), dispersion=float(((y - y.rolling(3, center=True).mean()) ** 2 / y.rolling(3, center=True).mean().clip(lower=.5)).mean() * 1.5), acf1=acf(l)[1], acf4=acf(l)[4], adf_p=adfuller(l)[1], kpss_p=kpss(l, nlags="auto")[1]))
D = pd.DataFrame(D); D.to_csv(ROOT / "results/series_description.csv", index=False); print(D.round(3).to_string()); out = {}
for c in ("State", "Valles Centrales", "Istmo"):
    y = Z[c].values.astype(float); n = len(y) - 4; o = []
    for rho in (.05, .1, .15, .2, .3, .5, 1.):
        if y.sum() / rho > .95 * N[c]: print(c, rho, "excluded"); o.append(dict(rho=rho, excluded=True)); continue
        try: L, b, Re, f = fit_path(y[:n], rho, float(N[c]), 30.); o.append(dict(rho=rho, nll=L, beta_last=float(b[-1]), R_last=float(Re[-1]), beta=b.tolist(), R=Re.tolist(), f=f.tolist(), attack=float(y[:n].sum() / rho / N[c]))); print(c, rho, round(L, 2), "beta", b[-1].round(3), "R", Re[-1].round(3), "f4", f.round(0), "attack", round(o[-1]["attack"], 3), flush=True)
        except Exception as e: print(c, rho, e); o.append(dict(rho=rho, excluded=True))
    out[c] = dict(y=y.tolist(), start="2020-03-28", profile=o)
json.dump(out, open(ROOT / "results/identifiability_real.json", "w"))
