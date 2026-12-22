"""Differentiable SEIRD in effective-reproduction coordinates.

Daily exponential transitions keep every compartment non-negative and conserve the population
by construction. The driver is R_eff(t) = beta(t) S(t) / [N (gamma + mu)], not beta(t):
beta, S and the reporting fraction are not separately identifiable from reported cases.
Immunity is not permanent: recovered people return to S at rate omega, and a scheduled immune-escape
event can return a share of them at once. omega = 0 without events gives the closed SEIRD model.
"""
import math, numpy as np, torch

class Rates:
    def __init__(s, sigma, gamma, mu, rho, omega=0.0, escape=()):
        # escape: ((day index of the series, share of R returned to S), ...); an origin only sees events already past
        s.omega, s.escape, s.p_wan = omega, tuple(map(tuple, escape)), 1 - math.exp(-omega)
        s.sigma, s.gamma, s.mu, s.rho = sigma, gamma, mu, rho
        s.p_inf = 1 - math.exp(-sigma); s.p_out = 1 - math.exp(-(gamma + mu)); s.fd = mu / (gamma + mu)

def simulate(R_path, state, N, r, return_states=False):
    """R_path: (batch, weeks), effective number at the susceptible level of the origin.
    state = (S, E, I, R, D). Returns expected reported cases per week (batch, weeks)."""
    S, E, I, Rr, D = state; S0 = S
    out, traj = [], []
    for k in range(R_path.shape[1]):
        c = 0.0
        for _ in range(7):
            force = R_path[:, k] * r.p_out * I / S0.clamp(min=1e-6)   # = beta I / N
            new_e = S * (1 - torch.exp(-force)); new_i = E * r.p_inf; out_i = I * r.p_out; back = Rr * r.p_wan
            S, E, I = S - new_e + back, E + new_e - new_i, I + new_i - out_i
            Rr, D = Rr - back + (1 - r.fd) * out_i, D + r.fd * out_i
            c = c + r.rho * new_i
            if return_states: traj.append(torch.stack([S, E, I, Rr, D], 1))
        out.append(c)
    out = torch.stack(out, 1)
    return (out, torch.stack(traj, 1)) if return_states else out

def reconstruct(y, N, r, s_floor=0.05):
    """States at the end of the last week and weekly R_eff history, from y[0..t] only.
    y: (weeks, units) reported cases. Smoothing is strictly trailing."""
    y = np.asarray(y, float); T, U = y.shape
    ys = np.vstack([y[:1], (2 * y[1:] + y[:-1]) / 3])
    centres = np.arange(T) * 7 + 3; days = np.arange(T * 7)
    c = np.stack([np.interp(days, centres, ys[:, u]) for u in range(U)], 1) / 7 / r.rho + 1e-3
    E = c / r.p_inf
    I = np.zeros_like(c); I[0] = c[0] / r.p_out
    for d in range(1, T * 7): I[d] = I[d - 1] * (1 - r.p_out) + c[d - 1]
    new_e = np.zeros_like(c); new_e[:-1] = E[1:] - E[:-1] + c[:-1]; new_e[-1] = c[-1]
    wk = lambda a: a.reshape(T, 7, U).sum(1)
    R = np.clip(wk(new_e) / (r.p_out * wk(I)), 0.2, 4.0)
    cum = c.sum(0); D = r.fd * np.maximum(cum - I[-1], 0); Rr = np.maximum(cum - I[-1], 0) - D
    if r.omega or any(d <= T * 7 for d, _ in r.escape):
        ev = dict(r.escape); Rr = np.zeros(U)
        for d in range(T * 7):
            if d in ev: Rr = Rr * (1 - ev[d])
            if d: Rr = Rr * (1 - r.p_wan) + (1 - r.fd) * r.p_out * I[d - 1]
    S = np.maximum(N - E[-1] - I[-1] - Rr - D, s_floor * N)
    return (S, E[-1], I[-1], Rr, D), R, ys
