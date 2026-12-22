"""Interactions: mechanism x onset signals, mechanism x panel size, and effects under fixed intervals. Exploratory."""
from analyse_v2 import *
rng = np.random.default_rng(2); BB = lambda a, b: block_bootstrap_ratio(a, b, C["bootstrap"]["block"], C["bootstrap"]["reps"], rng)
scale = pd.read_csv(RES / "scale_municipal.csv", dtype={"unit": str}).set_index("unit").scale; S = pd.read_parquet(RES / "v3_scores_municipal.parquet"); abl = load("abl", False)[1]
O = pd.concat([score(pd.concat([load("onset1", False)[1], load("onset2", False)[1], abl[abl.model == "LSTM+SEIRD, no onset"]]), scale, C["aci_step"]), S]); L3 = ("LSTM", "Transformer", "Boosting"); R = []
for me in ("swis", "mase"):
    for h in HZ:
        for su in ("", ", no onset"):
            X = {k: (origin_mean(O, k + "+SEIRD" + su, h, me), origin_mean(O, k + su, h, me)) for k in L3}; X["Three learners"] = tuple(sum(v[i] for v in X.values()) for i in (0, 1))
            for k, (a, b) in X.items(): d, lo, hi = BB(a, b); R.append(dict(metric=me, h=h, onset=su == "", learner=k, score_mech=a.mean(), score_direct=b.mean(), diff=d, lo=lo, hi=hi, p=dm_hln(a, b, h)[1]))
        for m in ("", "+SEIRD"):
            a, b = (sum(origin_mean(O, k + m + su, h, me) for k in L3) for su in ("", ", no onset")); d, lo, hi = BB(a, b); R.append(dict(metric=me, h=h, onset=None, learner="onset effect" + m, diff=d, lo=lo, hi=hi, p=dm_hln(a, b, h)[1]))
R = pd.DataFrame(R); R.to_csv(RES / "v3_onset.csv", index=False); print(R.round(3).to_string())
Q = []
for n in (4, 8, 25):
    for s in range(3) if n < 25 else [None]:
        Z = S if s is None else score(load(f"sub{n}_{s}", False)[1], scale, C["aci_step"])
        for me in ("swis", "mase"):
            for h in HZ:
                a, b = origin_mean(Z, "LSTM+SEIRD", h, me), origin_mean(Z, "LSTM", h, me); d, lo, hi = BB(a, b); Q.append(dict(n=n, subset=s, metric=me, h=h, mech=a.mean(), direct=b.mean(), diff=d, lo=lo, hi=hi))
Q = pd.DataFrame(Q); Q.to_csv(RES / "v3_panel_size.csv", index=False); print(Q.round(3).to_string())
F = []
for sc in ("municipal", "regional"):
    z = score(load(sc + "_main")[1], pd.read_csv(RES / f"scale_{sc}.csv", dtype={"unit": str}).set_index("unit").scale, 0.0)
    for h in HZ:
        a, b = (sum(origin_mean(z, k + m, h, "swis") for k in L3) for m in ("+SEIRD", "")); F.append(dict(scale=sc, h=h, what="mechanism", **dict(zip(("diff", "lo", "hi"), BB(a, b)))))
        F.append(dict(scale=sc, h=h, what="Ensemble all six vs persistence", **dict(zip(("diff", "lo", "hi"), BB(origin_mean(z, "Ensemble all six", h, "swis"), origin_mean(z, "Persistence", h, "swis"))))))
F = pd.DataFrame(F); F.to_csv(RES / "v3_fixed_intervals.csv", index=False); print(F.round(3).to_string())
