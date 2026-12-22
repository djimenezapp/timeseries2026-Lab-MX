"""Rolling-origin pilot on Oaxaca. usage: python experiments/run_pilot.py cases.parquet pop.csv mun.gpkg [rho] [tag]"""
import sys, warnings, time, json; from pathlib import Path
import numpy as np, pandas as pd, torch, yaml
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from src.preprocessing.weekly import *; from src.mechanistic.seird import *; from src.models.nets import *
warnings.filterwarnings("ignore"); torch.set_num_threads(1)
ROOT = Path(__file__).resolve().parents[1]; C = yaml.safe_load(open(ROOT / "configs/pilot.yaml"))
pq, pc, gp = sys.argv[1:4]; rho = float(sys.argv[4]) if len(sys.argv) > 4 else C["rates"]["rho"]; tag = sys.argv[5] if len(sys.argv) > 5 else "main"
only = sys.argv[6].split(",") if len(sys.argv) > 6 else None
rates = Rates(**{**C["rates"], "rho": rho})
W = weekly_counts(pq, C["weeks"]["start"], C["weeks"]["dev_end"]); pop = population(pc)
units = W.loc[:"2020-12-26"].sum(); units = sorted(units[units >= C["units"]["min_cases_2020"]].index)
nbs = neighbour_series(W, pop, queen_neighbours(gp), units)
Y = W[units].values.astype(float); N = pop[units].values.astype(float); NB = nbs.values; weeks = W.index; L = C["net"]["lookback"]
print(len(units), "units", Y.shape, "neighbourless:", int((NB.sum(0) == 0).sum()))

def feats(t):
    """Everything at origin t is rebuilt from rows 0..t."""
    st, R, ys = reconstruct(Y[: t + 1], N, rates); inc = np.log1p(ys / N * 1e5); g = np.diff(np.log(ys + 1), axis=0, prepend=np.log(ys[:1] + 1))
    nb = np.log1p(NB[: t + 1]); sl = slice(t + 1 - L, t + 1)
    x = np.stack([inc[sl] / 5, g[sl], np.log(R[sl]), np.repeat(np.log(N)[None] / 12, L, 0), nb[sl] / 5], -1).transpose(1, 0, 2)
    return x, np.stack(st, 1), np.log(R[-1]), ys[-1]
F = {t: feats(t) for t in range(L + 3, len(weeks))}
def batch(ts, last, nf):
    y = np.zeros((len(ts), len(units), H)); m = np.zeros_like(y)
    for i, t in enumerate(ts):
        for h in range(H):
            if t + h + 1 <= last: y[i, :, h] = Y[t + h + 1]; m[i, :, h] = 1
    T = lambda a: torch.tensor(np.concatenate(a), dtype=torch.float32)
    return dict(x=T([F[t][0] for t in ts])[..., :nf], state=T([F[t][1] for t in ts]), logR=T([F[t][2] for t in ts]), level=T([F[t][3] for t in ts]),
                y=torch.tensor(y.reshape(-1, H), dtype=torch.float32), mask=torch.tensor(m.reshape(-1, H), dtype=torch.float32))

def mech(t, logR):
    s = torch.tensor(F[t][1], dtype=torch.float32)
    return simulate(torch.tensor(np.exp(logR), dtype=torch.float32), tuple(s.unbind(1)), None, rates).numpy()
def arima(t):
    from statsmodels.tsa.arima.model import ARIMA
    o = np.zeros((len(units), H))
    for u in range(len(units)):
        z = np.log1p(Y[: t + 1, u]); best = None
        for od in ((0, 1, 1), (1, 1, 0), (1, 1, 1), (2, 1, 0)):
            try:
                r = ARIMA(z, order=od).fit()
                if best is None or r.aicc < best.aicc: best = r
            except Exception: pass
        o[u] = np.maximum(np.expm1(np.clip(best.forecast(H), 0, 12)), 0)
    return o
def lgb_fit(t):
    import lightgbm as lgb; ms = []
    for h in range(1, H + 1):
        ts = [k for k in F if k + h <= t]; X = np.concatenate([F[k][0].reshape(len(units), -1) for k in ts])
        z = np.concatenate([np.log1p(Y[k + h]) - np.log1p(F[k][3]) for k in ts])
        ms.append(lgb.LGBMRegressor(n_estimators=150, learning_rate=0.05, num_leaves=15, min_child_samples=30, subsample=.8, subsample_freq=1, colsample_bytree=.8, random_state=0, verbose=-1, n_jobs=1).fit(X, z))
    return ms
D = lambda s: weeks.get_loc(pd.Timestamp(s)); o0, o1 = D(C["origins"]["calibration_start"]), D(C["origins"]["eval_end"])
nets = {"SEIRD+LSTM": (4, True, True), "SEIRD+LSTM+spatial": (5, True, True), "SEIRD+LSTM (no reg.)": (4, True, False), "LSTM": (4, False, True), "LSTM+spatial": (5, False, True)}
if only: nets = {k: v for k, v in nets.items() if k in only}
rows, secs = [], {}
def add(name, t, f, seed=0):
    for h in range(H): rows.append(pd.DataFrame(dict(model=name, seed=seed, origin=t, h=h + 1, unit=units, y=Y[t + h + 1], f=f[:, h])))
for t in range(o0, o1 + 1):
    if not only:
        x, st, lr, lv = F[t]; hist = np.log(np.clip(np.exp(x[:, -4:, 2]), .2, 4)).mean(1)
        add("Persistence", t, np.repeat(Y[t][:, None], H, 1)); add("SEIRD constant", t, mech(t, np.repeat(hist[:, None], H, 1)))
        d = C["damping_per_week"] ** np.arange(1, H + 1); add("SEIRD dynamic", t, mech(t, lr[:, None] * d))
        t0 = time.time(); add("ARIMA", t, arima(t)); secs["ARIMA"] = secs.get("ARIMA", 0) + time.time() - t0
    if (t - o0) % C["net"]["refit_every"] == 0:
        ts = [k for k in F if k < t]; t0 = time.time()
        if not only: lg = lgb_fit(t); secs["LightGBM"] = secs.get("LightGBM", 0) + time.time() - t0
        M = {}
        for k, (nf, hy, rg) in nets.items():
            t0 = time.time(); tr = batch(ts, t, nf); M[k] = [fit(tr, nf, C["net"], rates, hy, s, rg) for s in C["seed_list"]]; secs[k] = secs.get(k, 0) + time.time() - t0
        print(weeks[t].date(), len(ts) * len(units), {k: round(v) for k, v in secs.items()}, flush=True)
    if not only: add("LightGBM", t, np.stack([np.maximum(np.expm1(np.log1p(F[t][3]) + m.predict(F[t][0].reshape(len(units), -1))), 0) for m in lg], 1))
    for k, ms in M.items():
        b = batch([t], t, nets[k][0])
        with torch.no_grad():
            for s, m in zip(C["seed_list"], ms): add(k, t, m(b, rates)[0].numpy(), s)
r = pd.concat(rows); r["origin_date"] = weeks[r.origin]; r["rho"] = rho
r.to_parquet(ROOT / f"results/forecasts_{tag}.parquet"); json.dump(secs, open(ROOT / f"results/seconds_{tag}.json", "w"))
