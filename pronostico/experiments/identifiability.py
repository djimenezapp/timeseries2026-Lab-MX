"""Synthetic identifiability study: what can reported cases say about (rho, beta, R_eff)?"""
import sys, json; from pathlib import Path
import numpy as np
ROOT = Path(__file__).resolve().parents[1]; sys.path.insert(0, str(ROOT))
SIG, GAM, MU = 0.1923, 0.1, 0.01; PI, PO = 1 - np.exp(-SIG), 1 - np.exp(-(GAM + MU))

def run(beta, rho, N, E0, I0):
    S, E, I = N - E0 - I0, E0, I0; c, R = [], []
    for b in beta:
        e = S * (1 - np.exp(-b * I / N)); i = E * PI; R.append(b * S / N / PO)
        S, E, I = S - e, E + e - i, I + i - I * PO; c.append(rho * i)
    return np.array(c), np.array(R)

def equivalent_beta(beta, rho, rho2, N, E0, I0):
    """beta path that, with reporting rho2, reproduces exactly the reported cases of (beta, rho)."""
    k = rho / rho2; S, E, I = N - E0 - I0, E0, I0; S2, E2, I2 = N - k * (E0 + I0), k * E0, k * I0; out = []
    for b in beta:
        e = S * (1 - np.exp(-b * I / N)); e2 = k * e
        if e2 >= S2: raise ValueError("susceptibles exhausted: rho2 is excluded by the data")
        out.append(-np.log1p(-e2 / S2) * N / I2); i, i2 = E * PI, E2 * PI
        S, E, I = S - e, E + e - i, I + i - I * PO; S2, E2, I2 = S2 - e2, E2 + e2 - i2, I2 + i2 - I2 * PO
    return np.array(out)

def fit_path(y, rho, N, phi, lam=20.0, gamma=GAM):
    """Weekly log-beta path by penalised NB likelihood, all other quantities fixed."""
    import torch, math; T = len(y); yt = torch.tensor(y, dtype=torch.float64); po = 1 - math.exp(-(gamma + MU))
    lb = torch.full((T,), math.log(.2), dtype=torch.float64, requires_grad=True); l0 = torch.tensor(math.log(max(y[0], 1) / 7 / rho), dtype=torch.float64, requires_grad=True)
    def sim(lb):
        E = torch.exp(l0) / PI; I = torch.exp(l0) / po; S = N - E - I; m, Re = [], []
        for w in range(len(lb)):
            c = 0.; Re.append(torch.exp(lb[w]) * S / N / po)
            for _ in range(7):
                e = S * (1 - torch.exp(-torch.exp(lb[w]) * I / N)); i = E * PI; S, E, I = S - e, E + e - i, I + i - I * po; c = c + rho * i
            m.append(c)
        return torch.stack(m), torch.stack(Re)
    def nll(m): return -(torch.lgamma(yt + phi) - math.lgamma(phi) - torch.lgamma(yt + 1) + phi * torch.log(phi / (phi + m)) + yt * torch.log(m / (phi + m))).sum()
    o = torch.optim.LBFGS([lb, l0], lr=.5, max_iter=300, line_search_fn="strong_wolfe")
    def closure(): o.zero_grad(); m, _ = sim(lb); L = nll(m) + lam * ((lb[1:] - lb[:-1]) ** 2).sum(); L.backward(); return L
    o.step(closure)
    with torch.no_grad():
        m, Re = sim(lb); f, _ = sim(torch.cat([lb, lb[-1:].repeat(4)]))
        return float(nll(m)), torch.exp(lb).numpy(), Re.numpy(), f[-4:].numpy()

if __name__ == "__main__":
    rng = np.random.default_rng(7); N, phi, T = 1e6, 30.0, 44
    wk = np.arange(T); beta = 0.135 + 0.075 * np.sin(2 * np.pi * (wk - 1) / 22); bd = np.repeat(beta, 7)
    c, R = run(bd, .2, N, 600., 900.); m = c.reshape(-1, 7).sum(1); y = rng.negative_binomial(phi, phi / (phi + m)); n = T - 4
    out = dict(rho_true=.2, attack=float(c.sum() / .2 / N), profile=[], gamma=[])
    for rho in (.08, .1, .15, .2, .3, .5, 1.0):
        L, b, Re, f = fit_path(y[:n], rho, N, phi)
        out["profile"].append(dict(rho=rho, nll=L, beta_last=float(b[-1]), R_last=float(Re[-1]), f4=float(f[3]), beta=b.tolist(), R=Re.tolist()))
        print(rho, round(L, 2), "beta", b[-1].round(3), "R", Re[-1].round(3), "f", f.round(0))
    for g in (1/14, .1, 1/7):
        L, b, Re, f = fit_path(y[:n], .2, N, phi, gamma=g); out["gamma"].append(dict(gamma=g, nll=L, R_last=float(Re[-1]), Rmax=float(Re.max()), f4=float(f[3]))); print("gamma", round(g, 3), round(L, 2), Re.max().round(2), Re[-1].round(3), f.round(0))
    out.update(true_R=R.reshape(-1, 7).mean(1)[:n].tolist(), true_beta=beta[:n].tolist(), y=y.tolist(), true_mean=m.tolist())
    exact = {}
    for r2 in (.1, .15, .3, .5, 1.):
        b2 = equivalent_beta(bd[: n * 7], .2, r2, N, 600., 900.); c2, _ = run(b2, r2, N, 600. * .2 / r2, 900. * .2 / r2)
        exact[r2] = dict(max_rel_diff_cases=float(abs(c2 / c[: n * 7] - 1).max()), max_beta_ratio=float((b2 / bd[: n * 7]).max()), min_beta_ratio=float((b2 / bd[: n * 7]).min()))
    out["exact"] = exact; print(exact, "attack", out["attack"]); json.dump(out, open(ROOT / "results/identifiability.json", "w"))
