import sys; from pathlib import Path; sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import numpy as np, torch
from src.mechanistic.seird import *; from src.evaluation.metrics import wis
r = Rates(0.1923, 0.1, 0.01, 0.2)
def _state(): N = 1e5; return tuple(torch.tensor([v], dtype=torch.float64) for v in (N - 700, 200., 300., 190., 10.)), N
def test_conservation_and_nonnegativity():
    s, N = _state()
    for R in (0.2, 1.0, 4.9):
        _, tr = simulate(torch.full((1, 60), R, dtype=torch.float64), s, N, r, True)
        assert (tr >= 0).all() and (tr.sum(2) - N).abs().max() / N < 1e-10
def test_gradients_flow():
    s, N = _state(); p = torch.ones(1, 4, dtype=torch.float64, requires_grad=True)
    simulate(p, s, N, r).sum().backward(); assert (p.grad.abs() > 0).all()
def test_no_temporal_leakage():
    g = np.random.default_rng(0); y = g.poisson(50, (40, 3)).astype(float); N = np.full(3, 1e5)
    a = reconstruct(y[:25], N, r); z = y.copy(); z[25:] = 9999; b = reconstruct(z[:25], N, r)
    assert all(np.array_equal(p, q) for p, q in zip(a[0], b[0])) and np.array_equal(a[1], b[1])
def test_reconstruction_recovers_R():
    s, N = _state(); y = simulate(torch.full((1, 12), 1.3, dtype=torch.float64), s, N, r).numpy().T
    assert abs(reconstruct(y, np.array([N]), r)[1][-3, 0] - 1.3) < 0.1
def test_scaling_equivalence():
    """Proposition 1: beta' = the value that scales new exposures by k = rho/rho' leaves reported cases unchanged."""
    from experiments.identifiability import run, equivalent_beta
    beta = np.r_[np.full(80, .3), np.full(60, .08), np.full(60, .22)]
    c1, _ = run(beta, 0.2, N=1e6, E0=200., I0=300.); b2 = equivalent_beta(beta, 0.2, 0.5, N=1e6, E0=200., I0=300.)
    c2, _ = run(b2, 0.5, N=1e6, E0=80., I0=120.); assert np.allclose(c1, c2, rtol=1e-9) and abs(b2 / beta - 1).max() > .1
def test_wis_is_abs_error_for_point_mass():
    y = np.array([10.]); f = np.array([7.]); q = {l: (f, f) for l in (.5, .8, .95)}; assert np.allclose(wis(y, f, q), 3)
def test_implied_R_inverts_the_layer():
    from src.models.factorial import implied_logR
    s, N = _state(); st = torch.stack(s, 1); lr = torch.tensor([0.35], dtype=torch.float64)
    y = simulate(torch.exp(lr)[:, None].repeat(1, 3), s, N, r)[:, -1]; assert abs(implied_logR(st, y, 3, r) - lr) < 1e-5
def test_untrained_hybrid_equals_constant_R():
    from src.models.factorial import Net
    s, N = _state(); b = dict(x=torch.randn(1, 8, 8), state=torch.stack(s, 1).float(), logR=torch.tensor([0.2]), level=torch.tensor([50.]))
    f = Net("LSTM", "reff", 8, 16, 8)(b, r); g = simulate(torch.full((1, 4), float(np.exp(0.2))), tuple(b["state"].unbind(1)), N, r); assert torch.allclose(f, g, rtol=1e-4)
def test_adaptive_intervals_use_only_observed_targets():
    from src.evaluation.metrics import adaptive_intervals
    g = np.random.default_rng(0); F = np.full((40, 5), 50.); E = g.normal(0, .3, (40, 5)); o, _ = adaptive_intervals(F, E, 2, .05); E2 = E.copy(); E2[29:] += 5
    p, _ = adaptive_intervals(F, E2, 2, .05); assert np.allclose(o[.8][:31], p[.8][:31], equal_nan=True) and not np.allclose(o[.8][31:], p[.8][31:])
def test_holm(): 
    from src.evaluation.metrics import holm
    assert np.allclose(holm([.01, .04, .03]), [.03, .06, .06])
rw = Rates(0.1923, 0.1085, 0.0015, 0.2, omega=0.005)
def test_waning_conserves_population_and_returns_people():
    s, N = _state(); _, a = simulate(torch.full((1, 60), .8, dtype=torch.float64), s, N, rw, True); _, b = simulate(torch.full((1, 60), .8, dtype=torch.float64), s, N, Rates(0.1923, 0.1085, 0.0015, 0.2), True)
    assert (a >= 0).all() and (a.sum(2) - N).abs().max() / N < 1e-10 and a[0, -1, 0] > b[0, -1, 0]
def test_reconstruction_tracks_waning_and_escape():
    s, N = _state(); y, tr = simulate(torch.full((1, 30), 1.2, dtype=torch.float64), s, N, rw, True); st = reconstruct(y.numpy().T, np.array([N]), rw)[0]
    assert abs(st[3][0] - float(tr[0, -1, 3])) / float(tr[0, -1, 3]) < .15
    e = Rates(0.1923, 0.1085, 0.0015, 0.2, 0.005, ((140, .5),)); f = lambda n, q: reconstruct(y.numpy().T[:n], np.array([N]), q)[0]
    assert f(30, e)[0][0] > f(30, rw)[0][0] and f(20, e)[0][0] == f(20, rw)[0][0]      # not visible before the event
def test_waning_keeps_the_scaling_equivalence():
    """Proposition 1 with R -> S at rate omega and an escape event: same reported cases and same effective R."""
    po, pi, w = rw.p_out, rw.p_inf, .005; N = 1e6; k = .4
    def run(beta, m, target=None):
        E, I, R, D = m * 500., m * 800., m * 1000., m * 10.; S = N - E - I - R - D; c, Re, bs = [], [], []
        for t in range(300):
            if t == 150: x = .5 * R; R -= x; S += x
            b = beta[t] if target is None else -np.log1p(-m * target[t] / S) * N / I
            e = S * (1 - np.exp(-b * I / N)); i = pi * E; o = po * I; v = w * R; c.append(e); Re.append(e / (po * I)); bs.append(b)
            S, E, I, R, D = S - e + v, E + e - i, I + i - o, R - v + .98 * o, D + .02 * o
        return np.array(c), np.array(Re), np.array(bs)
    a = run(.12 + .04 * np.sin(np.arange(300) / 25), 1.); b = run(None, k, a[0]); assert np.allclose(b[0], k * a[0]) and np.allclose(a[1], b[1]) and abs(b[2] / a[2] - 1).max() > .05
