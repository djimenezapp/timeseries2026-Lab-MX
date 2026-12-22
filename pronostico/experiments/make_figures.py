"""Figures, LaTeX numbers and table from results/ (nothing typed by hand)."""
import json; from pathlib import Path; import numpy as np, pandas as pd, matplotlib; matplotlib.use("Agg"); import matplotlib.pyplot as plt
ROOT = Path(__file__).resolve().parents[1]; R, M, FG = ROOT / "results", ROOT / "manuscript", ROOT / "figures"
BLUE, ORANGE, AQUA, INK, MUTE, GRID = "#2a78d6", "#eb6834", "#1baf7a", "#1f1f1d", "#6b6a65", "#e5e4df"
plt.rcParams.update({"font.size": 9, "font.family": "DejaVu Sans", "axes.edgecolor": MUTE, "text.color": INK, "axes.labelcolor": INK, "xtick.color": MUTE, "ytick.color": MUTE, "axes.spines.top": False, "axes.spines.right": False, "axes.titlesize": 9, "axes.titleweight": "bold", "axes.titlelocation": "left", "pdf.fonttype": 42})
M.mkdir(exist_ok=True)
def save(f, n): f.savefig(FG / f"{n}.pdf", bbox_inches="tight"); f.savefig(FG / f"{n}.png", dpi=180, bbox_inches="tight"); plt.close(f)
# 1. identifiability
J = json.load(open(R / "identifiability.json")); P = {p["rho"]: p for p in J["profile"]}; w = np.arange(1, 41)
f, a = plt.subplots(1, 3, figsize=(9.2, 2.9)); cols = {.1: ORANGE, .2: BLUE, 1.0: AQUA}; st = {.1: "--", .2: "-", 1.0: ":"}
a[0].plot(w, J["y"][:40], "o", ms=4, color=MUTE, label="Simulated counts"); a[0].plot(w, J["true_mean"][:40], color=INK, lw=1.5, label="True mean"); a[0].legend(frameon=False, fontsize=8); a[0].set_title("(a) Weekly reported cases")
for r in cols: a[1].plot(w, P[r]["beta"], st[r], color=cols[r], lw=2, label=f"assumed ρ = {r:g}"); a[2].plot(w, P[r]["R"], st[r], color=cols[r], lw=2)
a[1].legend(frameon=False, fontsize=8, loc="lower left"); a[1].set_title("(b) Estimated β (per day)"); a[2].axhline(1, color=GRID, lw=1); a[2].set_title("(c) Estimated effective R")
for x in a: x.set_xlabel("Week"); x.grid(axis="y", color=GRID, lw=.6); x.set_axisbelow(True); x.set_ylim(0)
f.tight_layout(); save(f, "fig_identifiability")
# 2. comparisons
B = pd.read_csv(R / "bootstrap.csv"); B = B[(B.metric == "swis") & (B.a == "SEIRD+LSTM+spatial")]
ref = ["LightGBM", "LSTM+spatial", "SEIRD+LSTM", "SEIRD dynamic", "ARIMA", "Persistence"]; lab = {"LSTM+spatial": "LSTM (same inputs)", "SEIRD+LSTM": "Proposed, no neighbours"}
f, a = plt.subplots(1, 3, figsize=(9.2, 2.7), sharey=True, sharex=True)
for x, h in zip(a, (1, 2, 4)):
    for i, b in enumerate(ref[::-1]):
        z = B[(B.b == b) & (B.h == h)].iloc[0]; x.plot([100 * z.lo, 100 * z.hi], [i, i], color=BLUE, lw=2, solid_capstyle="round"); x.plot(100 * z["diff"], i, "o", ms=8, color=BLUE, mec="white", mew=1.5)
    x.axvline(0, color=INK, lw=1); x.set_yticks(range(len(ref)), [lab.get(b, b) for b in ref[::-1]]); x.set_title(f"{7*h} days ahead"); x.grid(axis="x", color=GRID, lw=.6); x.set_axisbelow(True); x.tick_params(axis="y", colors=INK, length=0)
a[1].set_xlabel("Change in scaled WIS of the proposed model with neighbours (%); negative favours it"); f.tight_layout(); save(f, "fig_comparison")
# 3. forecasts, 14 days
S = pd.read_parquet(R / "scores_main.parquet"); nm = {"20067": "Oaxaca de Juárez", "20184": "San Juan Bautista Tuxtepec", "20079": "Salina Cruz"}
f, a = plt.subplots(1, 3, figsize=(9.2, 2.8))
for x, (u, n) in zip(a, nm.items()):
    z = S[(S.model == "SEIRD+LSTM+spatial") & (S.h == 2) & (S.unit == u)].sort_values("origin"); d = pd.to_datetime(z.date) + pd.Timedelta(days=14)
    x.fill_between(d, z.lo80, z.hi80, color=BLUE, alpha=.18, lw=0, label="80 % interval"); x.plot(d, z.f, color=BLUE, lw=2, label="Forecast"); x.plot(d, z.y, "o", ms=4, color=INK, label="Observed")
    x.set_title(n); x.grid(axis="y", color=GRID, lw=.6); x.set_axisbelow(True); x.set_ylim(0); x.xaxis.set_major_locator(matplotlib.dates.MonthLocator((1, 4, 7, 10))); x.xaxis.set_major_formatter(matplotlib.dates.DateFormatter("%b"))
a[0].set_ylabel("Weekly cases"); a[1].set_xlabel("Target week, 2021"); a[1].legend(frameon=False, fontsize=8); f.tight_layout(); save(f, "fig_forecasts")
# numbers
W = pd.read_csv(ROOT / "data/oaxaca_weekly_cases_25_municipalities.csv", index_col=0); nl = [p["nll"] for p in J["profile"]]; bl = [p["beta_last"] for p in J["profile"]]; rl = [p["R_last"] for p in J["profile"]]
mac = dict(nUnits=W.shape[1], shareCases=68, nllRange=f"{max(nl)-min(nl):.2f}", betaLo=f"{min(bl):.3f}", betaHi=f"{max(bl):.3f}", RLo=f"{min(rl):.2f}", RHi=f"{max(rl):.2f}")
T = pd.read_csv(R / "table_main.csv").set_index(["model", "h"]); sec = json.load(open(R / "seconds_main.json")); nfit = 15 * 5
mac.update(fitHyb=f"{sec['SEIRD+LSTM']/nfit:.1f}", fitDir=f"{sec['LSTM']/nfit:.1f}"); (M / "numbers.tex").write_text("".join(f"\\newcommand{{\\{k}}}{{{v}}}\n" for k, v in mac.items()))
o = ["Persistence", "ARIMA", "SEIRD constant", "SEIRD dynamic", "LightGBM", "LSTM", "LSTM+spatial", "SEIRD+LSTM", "SEIRD+LSTM (no reg.)", "SEIRD+LSTM+spatial"]
best = {(c, h): T.xs(h, level="h")[c].min() for c in ("MASE", "sWIS") for h in (1, 2, 4)}
L = []
for m in o:
    c = [f"{T.loc[(m,h),k]:.2f}" if T.loc[(m, h), k] > best[(k, h)] else f"\\textbf{{{T.loc[(m,h),k]:.2f}}}" for k in ("MASE", "sWIS") for h in (1, 2, 4)] + [f"{100*T.loc[(m,h),'c80']:.0f}" for h in (1, 2, 4)]
    L.append(m.replace("+spatial", " + neighbours") + " & " + " & ".join(c) + r"\\")
(M / "table_pilot.tex").write_text("\n".join(L))
