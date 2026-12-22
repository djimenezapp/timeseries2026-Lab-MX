"""Sensitivity to the rate of loss of immunity (development period)."""
from analyse_v2 import *
rng = np.random.default_rng(3); O = []
for sc in ("municipal", "regional"):
    scale = pd.read_csv(RES / f"scale_{sc}.csv", dtype={"unit": str}).set_index("unit").scale; base = pd.read_parquet(RES / f"v3_scores_{sc}.parquet")
    for w in ("0", "0.00556", "0.01111"):
        Z = score(load(f"{sc}_omega{w}", False)[1], scale, C["aci_step"])
        for m in ("LSTM+SEIRD", "Boosting+SEIRD"):
            for h in HZ: a, b = origin_mean(Z, m, h, "swis"), origin_mean(base, m, h, "swis"); O.append(dict(scale=sc, omega=float(w), model=m, h=h, swis=a.mean(), main=b.mean(), **dict(zip(("diff", "lo", "hi"), block_bootstrap_ratio(a, b, 8, 5000, rng)))))
O = pd.DataFrame(O); O.to_csv(RES / "v3_omega.csv", index=False); print(O.round(3).to_string())
