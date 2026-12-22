"""Figures, tables and in-text numbers of round 2 from results/ (nothing typed by hand)."""
import json; from pathlib import Path; import numpy as np, pandas as pd, matplotlib; matplotlib.use("Agg"); import matplotlib.pyplot as plt
ROOT = Path(__file__).resolve().parents[1]; R, M, FG = ROOT / "results", ROOT / "manuscript", ROOT / "figures"; (M / "figures").mkdir(parents=True, exist_ok=True)
BLUE, ORANGE, AQUA, INK, MUTE, GRID = "#2a78d6", "#eb6834", "#1baf7a", "#1f1f1d", "#6b6a65", "#e5e4df"
plt.rcParams.update({"font.size": 9, "font.family": "DejaVu Sans", "axes.edgecolor": MUTE, "text.color": INK, "axes.labelcolor": INK, "xtick.color": MUTE, "ytick.color": MUTE, "axes.spines.top": False, "axes.spines.right": False, "axes.titlesize": 9, "axes.titleweight": "bold", "axes.titlelocation": "left", "pdf.fonttype": 42})
def save(f, n):
    for p in (FG / f"{n}.pdf", M / f"figures/{n}.pdf"): f.savefig(p, bbox_inches="tight")
    f.savefig(FG / f"{n}.png", dpi=170, bbox_inches="tight"); plt.close(f)
def grid(x, ax="y"): x.grid(axis=ax, color=GRID, lw=.6); x.set_axisbelow(True)
# 1 identifiability: synthetic (top) and observed (bottom)
J, O = json.load(open(R / "identifiability.json")), json.load(open(R / "identifiability_real.json"))
f, A = plt.subplots(2, 3, figsize=(9.2, 5.2)); st = {0: (ORANGE, "--"), 1: (BLUE, "-"), 2: (AQUA, ":")}
for a, prof, y, rs, lab, d0 in ((A[0], J["profile"], J["y"][:40], (.1, .2, 1.), "Synthetic", None), (A[1], O["Valles Centrales"]["profile"], O["Valles Centrales"]["y"][:-4], (.05, .2, 1.), "Observed", "2020-03-28")):
    P = {p["rho"]: p for p in prof}; w = np.arange(1, len(y) + 1) if d0 is None else pd.date_range(d0, periods=len(y), freq="7D")
    a[0].plot(w, y, "o", ms=3.5, color=MUTE); a[0].set_title(f"{lab}: weekly cases")
    for i, r in enumerate(rs): c, s = st[i]; a[1].plot(w, P[r]["beta"], s, color=c, lw=2, label=f"assumed ρ = {r:g}"); a[2].plot(w, P[r]["R"], s, color=c, lw=2)
    a[1].legend(frameon=False, fontsize=8); a[1].set_title("Estimated β (per day)"); a[2].set_title("Estimated effective R"); a[2].axhline(1, color=GRID, lw=1)
    for x in a:
        grid(x); x.set_ylim(0, 0.40 if x is a[1] and not d0 else None)
        if d0: x.xaxis.set_major_locator(matplotlib.dates.MonthLocator((1, 7))); x.xaxis.set_major_formatter(matplotlib.dates.DateFormatter("%b %Y"))
        else: x.set_xlabel("Week")
f.tight_layout(); save(f, "fig_identifiability")
# 2 effect of the mechanism by learner, lead time and scale
T = {s: pd.read_csv(R / f"v3_tests_{s}.csv") for s in ("municipal", "regional")}; rows = [("Mechanism (three learners)", "Direct", "Three learners"), ("Boosting+SEIRD", "Boosting", "Boosting"), ("Transformer+SEIRD", "Transformer", "Transformer"), ("LSTM+SEIRD", "LSTM", "LSTM")]
f, A = plt.subplots(1, 3, figsize=(9.2, 2.9), sharey=True, sharex=True)
for x, h in zip(A, (1, 2, 4)):
    for s, c, dy, mk in (("municipal", BLUE, .15, "o"), ("regional", ORANGE, -.15, "s")):
        for i, (a, b, l) in enumerate(rows):
            z = T[s].query("metric=='swis' and h==@h and a==@a and b==@b").iloc[0]; x.plot([100 * z.lo, 100 * z.hi], [i + dy] * 2, color=c, lw=2, solid_capstyle="round"); x.plot(100 * z["diff"], i + dy, mk, ms=7.5, color=c, mec="white", mew=1.3, label={"municipal": "25 municipalities", "regional": "8 regions"}[s] if i == 0 else None)
    x.axvline(0, color=INK, lw=1); x.set_yticks(range(4), [r[2] for r in rows]); x.tick_params(axis="y", colors=INK, length=0); x.set_title(f"{7*h} days ahead"); grid(x, "x")
A[1].set_xlabel("Change in scaled WIS when the learner drives the SEIRD layer (%); negative favours the mechanism"); h_, l_ = A[0].get_legend_handles_labels(); f.legend(h_, l_, frameon=False, ncol=2, loc="upper right", bbox_to_anchor=(.99, 1.06), fontsize=8.5); f.tight_layout(); save(f, "fig_mechanism")
# 3 panel size, interface
Q = pd.read_csv(R / "v3_panel_size.csv"); B = pd.read_csv(R / "v3_ablations.csv", header=[0, 1], index_col=0); f, A = plt.subplots(1, 3, figsize=(9.2, 2.9)); xs = {4: 0, 8: 1, 25: 2}
for x, h in zip(A[:2], (2, 4)):
    for me, c, k, s in (("direct", ORANGE, "Direct LSTM", "--"), ("mech", BLUE, "LSTM + SEIRD", "-")):
        z = Q[(Q.metric == "swis") & (Q.h == h)]; m = z.groupby("n")[me].mean(); x.plot([xs[n] for n in m.index], m, s, color=c, lw=2, marker="o", ms=7, mec="white", label=k); x.plot([xs[n] for n in z.n], z[me], "o", ms=3, color=c, alpha=.55)
    x.set_xticks(range(3), [4, 8, 25]); x.set_xlabel("Municipalities used for training"); x.set_title(f"Scaled WIS, {7*h} days"); x.set_xlim(-.3, 2.3); x.set_ylim(0); grid(x)
A[0].legend(frameon=False, fontsize=8, loc="lower left")
for k, c, l, s in (("LSTM+SEIRD, beta", ORANGE, "Network outputs β", "--"), ("LSTM+SEIRD", BLUE, "Network outputs effective R", "-")):
    v = np.array([B.loc[k + e, ("swis", "2")] for e in (" @rho=0.1", "", " @rho=0.5")]); A[2].plot(range(3), v, s, color=c, lw=2, marker="o", ms=7, mec="white", label=l)
A[2].set_xticks(range(3), [.1, .2, .5]); A[2].set_xlabel("Assumed reporting fraction ρ"); A[2].set_title("Scaled WIS, 14 days"); A[2].set_ylim(.9, 1.06); A[2].set_xlim(-.3, 2.3); A[2].legend(frameon=False, fontsize=8, loc="upper right"); grid(A[2]); f.tight_layout(); save(f, "fig_scarcity")
# 4 forecasts
nm = {"20067": "Oaxaca de Juárez", "20184": "San Juan Bautista Tuxtepec", "20079": "Salina Cruz"}; S = pd.read_parquet(R / "v3_scores_municipal.parquet"); f, A = plt.subplots(2, 3, figsize=(9.2, 4.8), sharex=True)
for a, h in zip(A, (2, 4)):
    for x, (u, n) in zip(a, nm.items()):
        z = S[(S.model == "LSTM+SEIRD") & (S.h == h) & (S.unit == u)].sort_values("origin"); d = pd.to_datetime(z.date) + pd.Timedelta(days=7 * h); x.fill_between(d, z.lo80, z.hi80, color=BLUE, alpha=.18, lw=0, label="80 % interval"); x.plot(d, z.f, color=BLUE, lw=2, label="Forecast"); x.plot(d, z.y, "o", ms=3.5, color=INK, label="Observed")
        x.set_title(f"{n}, {7*h} days" if h == 2 else f"{7*h} days"); grid(x); x.set_ylim(0, 1.9 * z.y.max()); x.xaxis.set_major_locator(matplotlib.dates.MonthLocator((1, 4, 7, 10))); x.xaxis.set_major_formatter(matplotlib.dates.DateFormatter("%b"))
    a[0].set_ylabel("Weekly cases")
A[1, 1].set_xlabel("Target week, 2021"); A[0, 1].legend(frameon=False, fontsize=8); f.tight_layout(); save(f, "fig_forecasts")
# tables
def tex(n, L): (M / n).write_text("\n".join(L) + "%\n")
order = ["Persistence", "ARIMA", "Prophet", "SEIRD constant", "SEIRD damped", None, "Boosting", "Boosting+SEIRD", "LSTM", "LSTM+SEIRD", "Transformer", "Transformer+SEIRD", None, "Ensemble direct", "Ensemble SEIRD", "Ensemble all six"]; n_ = lambda m: m.replace("+SEIRD", " + SEIRD").replace("Ensemble", "Ensemble,")
for s in T:
    t = pd.read_csv(R / f"v3_table_{s}.csv").set_index(["model", "h"]); L = []
    for m in order:
        if m is None: L.append(r"\addlinespace"); continue
        c = []
        for k in ("mase", "swis"):
            for h in (1, 2, 4): v = f"{t.loc[(m,h),k]:.2f}"; c.append(rf"\textbf{{{v}}}" if v == f"{t.xs(h,level='h')[k].min():.2f}" else v)
        L.append(n_(m) + " & " + " & ".join(c + [f"{100*t.loc[(m,h),'c80']:.0f}" for h in (1, 2, 4)]) + r"\\")
    tex(f"table_{s}.tex", L)
D = pd.read_csv(R / "series_description.csv"); D = pd.concat([D[D.series == "State"], D[D.series != "State"].sort_values("cases", ascending=False)]); t0 = lambda v: f"{v:,.0f}".replace(",", r"\,")
tex("table_series.tex", [f"{r.series} & {t0(r.population)} & {t0(r.cases)} & {t0(r.incidence)} & {r['median']:.0f} & {r.cv:.2f} & {r.zeros} & {r.acf1:.2f} & {r.acf4:.2f}\\\\" for _, r in D.iterrows()])
L = []
for s, nme in (("municipal", "25 municipalities"), ("regional", "8 regions")):
    for a, b, l in rows[::-1]:
        z = T[s].query("metric=='swis' and h==2 and a==@a and b==@b").iloc[0]; L.append(f"{nme if l=='LSTM' else ''} & {l} & ${100*z['diff']:+.1f}$ & ${100*z.lo:+.1f}$ to ${100*z.hi:+.1f}$ & {z.p:.3f} & " + (f"{z.p_holm:.3f}" if z.p_holm == z.p_holm else "--") + r"\\")
    if s == "municipal": L.append(r"\addlinespace")
tex("table_tests.tex", L)
G = json.load(open(R / "v3_aci_steps.json")); L = []
for s, nme in (("municipal", "25 municipalities"), ("regional", "8 regions")):
    for g in ("0", "0.05", "0.1", "0.2"): L.append(f"{nme if g=='0' else ''} & {'Fixed' if g=='0' else g} & " + " & ".join(f"{100*G[s][g][h]['c80']:.0f}" for h in "124") + " & " + " & ".join(f"{100*G[s][g][h]['c95']:.0f}" for h in "124") + " & " + " & ".join(f"{G[s][g][h]['swis']:.2f}" for h in "124") + r"\\")
    if s == "municipal": L.append(r"\addlinespace")
tex("table_calibration.tex", L)
