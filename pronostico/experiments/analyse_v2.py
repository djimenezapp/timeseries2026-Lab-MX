"""Scores, adaptive intervals, tests and tables of round 2."""
import sys, json; from pathlib import Path; import numpy as np, pandas as pd, yaml
ROOT = Path(__file__).resolve().parents[1]; sys.path.insert(0, str(ROOT)); from src.evaluation.metrics import *
C = yaml.safe_load(open(ROOT / "configs/v3.yaml")); HZ = C["horizons"]; ES = pd.Timestamp(C["origins"]["eval_start"]); RES = ROOT / "results"
ENS = {"Ensemble direct": ["LSTM", "Transformer", "Boosting"], "Ensemble SEIRD": ["LSTM+SEIRD", "Transformer+SEIRD", "Boosting+SEIRD"]}; ENS["Ensemble all six"] = ENS["Ensemble direct"] + ENS["Ensemble SEIRD"]
def load(tag, ens=True):
    raw = pd.read_parquet(RES / f"v3_{tag}.parquet"); K = ["origin", "origin_date", "h", "unit"]
    r = raw.groupby(["model"] + K, as_index=False).agg(y=("y", "first"), f=("f", "mean"))
    if ens:
        for n, m in ENS.items():
            z = r[r.model.isin(m)]; z = z.assign(l=np.log1p(z.f)).groupby(K, as_index=False).agg(y=("y", "first"), l=("l", "mean")); z["f"] = np.expm1(z.l); z["model"] = n; r = pd.concat([r, z.drop(columns="l")])
    return raw, r
def score(r, scale, step):
    out = []
    for (m, h), g in r.groupby(["model", "h"]):
        if h not in HZ: continue
        F, Y = (g.pivot(index="origin", columns="unit", values=v) for v in "fy"); dt = g.drop_duplicates("origin").set_index("origin").origin_date.loc[F.index]; k = (dt >= ES).values
        A, _ = adaptive_intervals(F.values, np.log1p(Y.values) - np.log1p(F.values), h, step); y, f = Y.values[k], F.values[k]; q = {l: (A[l][k, 0], A[l][k, 1]) for l in LEVELS}
        z = scale.loc[F.columns].values; o = dict(origin=np.repeat(F.index[k], F.shape[1]), date=np.repeat(dt.values[k], F.shape[1]), unit=np.tile(F.columns, k.sum()), y=y.ravel(), f=f.ravel(), mase=(abs(y - f) / z).ravel(), swis=(wis(y, f, q) / z).ravel(), ale=abs(np.log1p(y) - np.log1p(f)).ravel(), bias=(np.log1p(f) - np.log1p(y)).ravel())
        for l, (a, b) in q.items(): o[f"c{int(l*100)}"] = ((y >= a) & (y <= b)).ravel(); o[f"lo{int(l*100)}"] = a.ravel(); o[f"hi{int(l*100)}"] = b.ravel()
        out.append(pd.DataFrame(o).assign(model=m, h=h))
    return pd.concat(out)
def origin_mean(S, m, h, v): return S[(S.model == m) & (S.h == h)].groupby("origin")[v].mean().values
if __name__ == "__main__":
    rng = np.random.default_rng(1); BB = lambda a, b: block_bootstrap_ratio(a, b, C["bootstrap"]["block"], C["bootstrap"]["reps"], rng); out = {}
    for sc in ("municipal", "regional"):
        scale = pd.read_csv(RES / f"scale_{sc}.csv", dtype={"unit": str}).set_index("unit").scale; raw, r = load(sc + "_main"); S = score(r, scale, C["aci_step"]); S.to_parquet(RES / f"v3_scores_{sc}.parquet")
        T = S.groupby(["model", "h"])[["mase", "swis", "ale", "bias", "c50", "c80", "c95"]].mean(); T.to_csv(RES / f"v3_table_{sc}.csv"); print("\n==", sc); print(T[["mase", "swis", "c80", "c95"]].unstack().round(3).to_string())
        P = []
        for me in ("swis", "mase"):
            for h in HZ:
                L = [("LSTM+SEIRD", "LSTM"), ("Transformer+SEIRD", "Transformer"), ("Boosting+SEIRD", "Boosting"), ("Ensemble SEIRD", "Ensemble direct"), ("Ensemble all six", "Ensemble direct"), ("Ensemble all six", "Boosting"), ("Ensemble all six", "Persistence"), ("Ensemble SEIRD", "Persistence"), ("Ensemble SEIRD", "SEIRD damped"), ("Boosting+SEIRD", "SEIRD damped"), ("SEIRD damped", "Persistence"), ("LSTM+SEIRD", "Boosting"), ("Boosting+SEIRD", "Persistence"), ("Boosting", "Persistence")]
                for a, b in L:
                    x, y = origin_mean(S, a, h, me), origin_mean(S, b, h, me); d, lo, hi = BB(x, y); st, p = dm_hln(x, y, h); P.append(dict(metric=me, h=h, a=a, b=b, diff=d, lo=lo, hi=hi, dm=st, p=p))
                x = sum(origin_mean(S, a, h, me) for a, _ in L[:3]); y = sum(origin_mean(S, b, h, me) for _, b in L[:3]); d, lo, hi = BB(x, y); st, p = dm_hln(x, y, h); P.append(dict(metric=me, h=h, a="Mechanism (three learners)", b="Direct", diff=d, lo=lo, hi=hi, dm=st, p=p))
        P = pd.DataFrame(P); pr = [tuple(q) for q in C["primary"]["pairs"]]; k = (P.metric == "swis") & (P.h == C["primary"]["horizon_weeks"]) & np.array([(a, b) in pr for a, b in zip(P.a, P.b)]); P.loc[k, "p_holm"] = holm(P[k].p); P.to_csv(RES / f"v3_tests_{sc}.csv", index=False); print(P.round(3).to_string())
        S["phase"] = np.select([S.date < "2021-06-12", S.date < "2021-08-07"], ["Decline to June", "Delta rise"], "Delta decline"); H = S.groupby(["phase", "h", "model"])[["mase", "bias"]].mean().unstack("phase"); H.to_csv(RES / f"v3_phase_{sc}.csv"); print(H.round(2).to_string())
        sd = raw[raw.origin_date >= ES].assign(m=lambda d: abs(d.y - d.f) / d.unit.map(scale)).groupby(["model", "h", "seed"]).m.mean().groupby(["model", "h"]).std().unstack().dropna(); sd.to_csv(RES / f"v3_seed_sd_{sc}.csv"); print(sd.round(3))
        st = {}
        for g in (0, .05, .1, .2): z = score(r, scale, g).groupby("h")[["c50", "c80", "c95", "swis"]].mean(); st[g] = z.round(4).to_dict("index"); print("step", g, z.round(3).to_dict("index"))
        out[sc] = st
    json.dump(out, open(RES / "v3_aci_steps.json", "w"))
    scale = pd.read_csv(RES / "scale_municipal.csv", dtype={"unit": str}).set_index("unit").scale; X = []
    S = pd.read_parquet(RES / "v3_scores_municipal.parquet")
    for tag, rho in (("abl", .2), ("rho01", .1), ("rho05", .5)): z = score(load(tag, False)[1], scale, C["aci_step"]); z["model"] += "" if tag == "abl" else f" @rho={rho}"; X.append(z)
    X = pd.concat(X); A = pd.concat([X, S[S.model.isin(["LSTM+SEIRD", "Boosting+SEIRD"])]]); T = A.groupby(["model", "h"])[["mase", "swis", "c80"]].mean().unstack(); T.to_csv(RES / "v3_ablations.csv"); print(T.round(3).to_string())
    B = []
    for m in X.model.unique():
        base = "Boosting+SEIRD" if m.startswith("Boost") else ("LSTM+SEIRD, beta" if "beta @" in m else "LSTM+SEIRD")
        for h in HZ: B.append(dict(a=m, b=base, h=h, **dict(zip(("diff", "lo", "hi"), BB(origin_mean(A, m, h, "swis"), origin_mean(A, base, h, "swis"))))))
    B = pd.DataFrame(B); B.to_csv(RES / "v3_ablation_tests.csv", index=False); print(B.round(3).to_string())
