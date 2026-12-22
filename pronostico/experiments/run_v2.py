"""Rounds 2 and 3, and confirmatory run. Options: CONFIG=configs/x.yaml PREFIX=v3 OMEGA=0.00556 ESCAPE=0 (environment), --open-2022.
usage: run_v2.py cases.parquet pop.csv mun.gpkg {municipal|regional} tag rho models(comma or 'all')"""
import os, sys, warnings, time, json, logging; from pathlib import Path
import numpy as np, pandas as pd, torch, yaml, lightgbm as lgb
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from src.preprocessing.weekly import *; from src.mechanistic.seird import *; from src.models.factorial import *
warnings.filterwarnings("ignore"); logging.disable(50); torch.set_num_threads(1)
ROOT = Path(__file__).resolve().parents[1]; OPEN = "--open-2022" in sys.argv; sys.argv = [a for a in sys.argv if a != "--open-2022"]
C = yaml.safe_load(open(ROOT / os.environ.get("CONFIG", "configs/v3.yaml"))); PX = os.environ.get("PREFIX", "v3")
if C["weeks"]["dev_end"] > "2021-12-31" and not OPEN: sys.exit("2022 is locked. Freeze the design and pass --open-2022 to run the single confirmatory evaluation.")
pq, pc, gp, scale, tag, rho, want = sys.argv[1:8]; SUB = [int(v) for v in sys.argv[8].split(",")] if len(sys.argv) > 8 else None; om = float(os.environ.get("OMEGA", C["rates"].get("omega", 0)))
day = lambda w: int((pd.Timestamp(w) - pd.Timestamp(C["weeks"]["start"])).days)          # first day of the week that ends on w
rates = Rates(**{**C["rates"], "rho": float(rho), "omega": om}, escape=[(day(e["week_ending"]), e["share"]) for e in C.get("escape", []) if os.environ.get("ESCAPE") != "0"])
W = weekly_counts(pq, C["weeks"]["start"], C["weeks"]["dev_end"]); pop = population(pc); nb = queen_neighbours(gp)
if scale == "regional":
    reg = pd.read_csv(ROOT / "data/regions.csv", dtype=str).set_index("cvegeo").region
    adj = {r: sorted({reg[b] for a in nb.index for b in nb[a] if reg.get(a) == r and reg.get(b, r) != r}) for r in reg.unique()}
    pop = pop[pop.index.isin(reg.index)].groupby(reg).sum(); W = W[[c for c in W if c in reg.index]].T.groupby(reg).sum().T; nb = adj; units = sorted(pop.index)
else:
    u = W.loc[:"2020-12-26"].sum(); units = sorted(u[u >= C["units"]["min_cases_2020"]].index)
Y = W[units].values.astype(float); N = pop[units].values.astype(float); NB = neighbour_series(W, pop, nb, units).values; ST = W.sum(1).values.astype(float)
weeks = W.index; L = C["net"]["lookback"]; U = len(units)
if tag.endswith("main"): pd.Series(np.abs(np.diff(Y[weeks <= "2020-12-26"], axis=0)).mean(0), units, name="scale").rename_axis("unit").to_csv(ROOT / f"results/scale_{scale}.csv")
def feats(t):
    st, R, ys = reconstruct(Y[: t + 1], N, rates); g = lambda a: np.diff(np.log(a + 1), axis=0, prepend=np.log(a[:1] + 1))
    tr = lambda a: np.concatenate([a[:1], (2 * a[1:] + a[:-1]) / 3]); inc = np.log1p(ys / N * 1e5); G = g(ys); n_ = tr(NB[: t + 1]); s = tr(ST[: t + 1]); sl = slice(t + 1 - L, t + 1)
    rep = lambda v: np.repeat(v[:, None], U, 1)
    x = np.stack([inc, G, np.log(R), np.repeat(np.log(N)[None] / 12, t + 1, 0), np.log1p(n_), g(n_), rep(g(s)), rep((G > 0.1).mean(1))], -1)[sl].transpose(1, 0, 2)
    x[..., 0] /= 5; x[..., 4] /= 5; return x, np.stack(st, 1), np.log(R[-1]), ys[-1]
F = {t: feats(t) for t in range(L + 3, len(weeks))}
SET = {"full": [0, 1, 2, 3, 4, 5, 6, 7], "no_nb": [0, 1, 2, 3, 6, 7], "no_onset": [0, 1, 2, 3, 4]}
def batch(ts, last, fs):
    y = np.zeros((len(ts), U, H)); m = np.zeros_like(y)
    for i, t in enumerate(ts):
        for h in range(H):
            if t + h + 1 <= last: y[i, :, h] = Y[t + h + 1]; m[i, :, h] = 1
    T = lambda a: torch.tensor(np.concatenate(a), dtype=torch.float32)
    return dict(x=T([F[t][0] for t in ts])[..., SET[fs]], state=T([F[t][1] for t in ts]), logR=T([F[t][2] for t in ts]), level=T([F[t][3] for t in ts]),
                y=torch.tensor(y.reshape(-1, H), dtype=torch.float32), mask=torch.tensor(m.reshape(-1, H), dtype=torch.float32))
KEEP = None if SUB is None else np.sort(np.random.default_rng(SUB[1]).choice(U, SUB[0], replace=False))
def subset(b):
    if KEEP is None: return b
    k = torch.tensor(np.isin(np.arange(len(b["y"])) % U, KEEP)); return {a: v[k] for a, v in b.items()}
def mech(t, logR, k=H): return simulate(torch.tensor(np.exp(logR), dtype=torch.float32), tuple(torch.tensor(F[t][1], dtype=torch.float32).unbind(1)), None, rates).numpy()
def arima(t):
    from statsmodels.tsa.arima.model import ARIMA
    o = np.zeros((U, H))
    for u in range(U):
        z = np.log1p(Y[: t + 1, u]); best = None
        for od in ((0, 1, 1), (1, 1, 0), (1, 1, 1), (2, 1, 0)):
            try:
                r = ARIMA(z, order=od).fit(); best = r if best is None or r.aicc < best.aicc else best
            except Exception: pass
        o[u] = np.maximum(np.expm1(np.clip(best.forecast(H), 0, 12)), 0)
    return o
def prophet(t):
    from prophet import Prophet; o = np.zeros((U, H))
    for u in range(U):
        m = Prophet(yearly_seasonality=False, weekly_seasonality=False, daily_seasonality=False, uncertainty_samples=0).fit(pd.DataFrame(dict(ds=weeks[: t + 1], y=np.log1p(Y[: t + 1, u]))), seed=0)
        o[u] = np.maximum(np.expm1(np.clip(m.predict(pd.DataFrame(dict(ds=weeks[t + 1: t + 1 + H]))).yhat.values, 0, 12)), 0)
    return o
def bx(t, fs): return F[t][0][..., SET[fs]].reshape(U, -1)
def boost(t, hybrid, fs="full"):
    out = []
    for h in range(1, H + 1):
        ts = [k for k in F if k + h <= t]; X = np.concatenate([bx(k, fs) for k in ts]); y = np.concatenate([Y[k + h] for k in ts])
        if hybrid:
            s = torch.tensor(np.concatenate([F[k][1] for k in ts]), dtype=torch.float32); lr = np.concatenate([F[k][2] for k in ts])
            z = implied_logR(s, torch.tensor(y, dtype=torch.float32), h, rates).numpy() - lr
        else: z = np.log1p(y) - np.log1p(np.concatenate([F[k][3] for k in ts]))
        out.append([lgb.LGBMRegressor(**C["boost"], random_state=s, verbose=-1, n_jobs=1).fit(X, z) for s in C["seed_list"]])
    return out
def boost_pred(ms, t, hybrid, s, fs="full"):
    X = bx(t, fs); f = np.zeros((U, H))
    for h in range(1, H + 1):
        d = ms[h - 1][s].predict(X)
        f[:, h - 1] = mech(t, np.repeat(np.clip(F[t][2] + d, -1.8, 1.6)[:, None], h, 1))[:, -1] if hybrid else np.maximum(np.expm1(np.log1p(F[t][3]) + d), 0)
    return f
NETS = {"LSTM": ("LSTM", "direct", "full"), "LSTM+SEIRD": ("LSTM", "reff", "full"), "Transformer": ("TF", "direct", "full"), "Transformer+SEIRD": ("TF", "reff", "full"),
        "LSTM+SEIRD, no neighbours": ("LSTM", "reff", "no_nb"), "LSTM+SEIRD, no onset": ("LSTM", "reff", "no_onset"), "LSTM+SEIRD, beta": ("LSTM", "beta", "full"),
        "LSTM, no onset": ("LSTM", "direct", "no_onset"), "Transformer, no onset": ("TF", "direct", "no_onset"), "Transformer+SEIRD, no onset": ("TF", "reff", "no_onset")}
ALL = ["Persistence", "ARIMA", "Prophet", "SEIRD constant", "SEIRD damped", "Boosting", "Boosting+SEIRD", "LSTM", "LSTM+SEIRD", "Transformer", "Transformer+SEIRD"]
want = ALL if want == "all" else want.split("|"); D = lambda s: weeks.get_loc(pd.Timestamp(s)); o0, o1 = D(C["origins"]["calibration_start"]), D(C["origins"]["eval_end"]); rows, secs = [], {}
def add(name, t, f, seed=0):
    for h in range(H): rows.append(pd.DataFrame(dict(model=name, seed=seed, origin=t, h=h + 1, unit=units, y=Y[t + h + 1], f=f[:, h])))
class Clock:
    def __init__(s, k): s.k = k
    def __enter__(s): s.t = time.time()
    def __exit__(s, *a): secs[s.k] = secs.get(s.k, 0) + time.time() - s.t
for t in range(o0, o1 + 1):
    if "Persistence" in want: add("Persistence", t, np.repeat(Y[t][:, None], H, 1))
    if "SEIRD constant" in want: add("SEIRD constant", t, mech(t, np.repeat(F[t][0][:, -4:, 2].mean(1)[:, None], H, 1)))
    if "SEIRD damped" in want: add("SEIRD damped", t, mech(t, F[t][2][:, None] * C["damping_per_week"] ** np.arange(1, H + 1)))
    for k, fn in (("ARIMA", arima), ("Prophet", prophet)):
        if k in want:
            with Clock(k): add(k, t, fn(t))
    if (t - o0) % C["net"]["refit_every"] == 0:
        M = {}; ts = [k for k in F if k < t]
        for k in want:
            with Clock(k):
                if k.startswith("Boosting"): M[k] = boost(t, "SEIRD" in k, "no_onset" if "onset" in k else "full")
                elif k in NETS: a, i, fs = NETS[k]; tr = subset(batch(ts, t, fs)); M[k] = [fit_net(tr, a, i, C["net"], rates, s) for s in C["seed_list"]]
        print(weeks[t].date(), {k: round(v) for k, v in secs.items()}, flush=True)
    for k, ms in M.items():
        for j, s in enumerate(C["seed_list"]):
            if k.startswith("Boosting"): add(k, t, boost_pred(ms, t, "SEIRD" in k, j, "no_onset" if "onset" in k else "full"), s)
            else:
                with torch.no_grad(): add(k, t, ms[j](batch([t], t, NETS[k][2]), rates).numpy(), s)
r = pd.concat(rows); r["origin_date"] = weeks[r.origin]; r.to_parquet(ROOT / f"results/{PX}_{tag}.parquet"); json.dump(secs, open(ROOT / f"results/{PX}_seconds_{tag}.json", "w"))
