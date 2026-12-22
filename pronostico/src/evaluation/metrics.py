"""Scores, trailing empirical intervals and block bootstrap."""
import numpy as np
LEVELS = (0.5, 0.8, 0.95)

def quantiles_from_residuals(point, resid):
    """resid = log1p(y) - log1p(forecast) of already observed targets."""
    q = {}
    for l in LEVELS:
        lo, hi = np.quantile(resid, [(1 - l) / 2, (1 + l) / 2])
        q[l] = (np.maximum(np.expm1(np.log1p(point) + lo), 0), np.maximum(np.expm1(np.log1p(point) + hi), 0))
    return q

def wis(y, med, q):
    s = 0.5 * np.abs(y - med)
    for l, (lo, hi) in q.items():
        a = 1 - l
        s = s + a / 2 * ((hi - lo) + 2 / a * np.maximum(lo - y, 0) + 2 / a * np.maximum(y - hi, 0))
    return s / (len(q) + 0.5)

def block_bootstrap_ratio(a, b, block, reps, rng):
    """a, b: mean score per origin (time ordered). CI of sum(a)/sum(b)-1 with circular moving blocks."""
    n = len(a); k = int(np.ceil(n / block)); st = rng.integers(0, n, (reps, k))
    ix = ((st[..., None] + np.arange(block)) % n).reshape(reps, -1)[:, :n]
    r = a[ix].sum(1) / b[ix].sum(1) - 1
    return a.sum() / b.sum() - 1, *np.quantile(r, [0.025, 0.975])

def adaptive_intervals(F, E, h, step, warm=4):
    """Adaptive conformal intervals (Gibbs & Candes, 2021) for a panel. F, E: origins x units (point forecasts, log-scale errors).
    One working miscoverage per level; it moves with the panel's mean miss rate of the interval issued h origins earlier."""
    n = len(F); a = {l: np.full(n, 1 - l) for l in LEVELS}; out = {l: np.full((n, 2, F.shape[1]), np.nan) for l in LEVELS}
    for t in range(n):
        past = E[: t - h + 1] if t >= h else E[:0]
        for l in LEVELS:
            if t: a[l][t] = a[l][t - 1]
            j = t - h                                             # origin whose target has just been observed
            if j >= 0 and np.isfinite(out[l][j]).all():
                y = np.log1p(F[j]) + E[j]; miss = np.mean((y < np.log1p(out[l][j, 0]) - 1e-9) | (y > np.log1p(out[l][j, 1]) + 1e-9)); a[l][t] += step * ((1 - l) - miss)
            if len(past) >= warm:
                k = np.clip(a[l][t], 1e-3, 0.999); lo, hi = np.quantile(past, [k / 2, 1 - k / 2])
                out[l][t] = np.maximum(np.expm1(np.log1p(F[t]) + lo), 0), np.maximum(np.expm1(np.log1p(F[t]) + hi), 0)
    return out, a

def dm_hln(a, b, h):
    """Diebold-Mariano test on mean loss per origin with the Harvey-Leybourne-Newbold correction. Returns statistic, two-sided p."""
    from scipy.stats import t as T
    d = np.asarray(a) - np.asarray(b); n = len(d); e = d - d.mean(); g = [np.sum(e[k:] * e[: n - k]) / n for k in range(h)]
    v = (g[0] + 2 * sum(g[1:])) / n
    if v <= 0: v = g[0] / n
    s = d.mean() / np.sqrt(v) * np.sqrt((n + 1 - 2 * h + h * (h - 1) / n) / n); return s, 2 * T.sf(abs(s), n - 1)

def holm(p):
    p = np.asarray(p, float); o = np.argsort(p); q = np.empty(len(p)); m = 0.0
    for i, k in enumerate(o): m = max(m, (len(p) - i) * p[k]); q[k] = min(m, 1)
    return q
