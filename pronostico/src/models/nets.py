"""Hybrid (LSTM -> R_eff path -> SEIRD) and capacity-matched direct LSTM."""
import numpy as np, torch, torch.nn as nn
from src.mechanistic.seird import simulate

H = 4
def nb_nll(y, m, log_phi):
    phi = torch.exp(log_phi).clamp(0.05, 200); m = m.clamp(min=1e-3)
    return -(torch.lgamma(y + phi) - torch.lgamma(phi) - torch.lgamma(y + 1)
             + phi * torch.log(phi / (phi + m)) + y * torch.log(m / (phi + m)))

class Net(nn.Module):
    def __init__(s, nf, hidden, hybrid):
        super().__init__(); s.hybrid = hybrid
        s.rnn = nn.LSTM(nf, hidden, batch_first=True); s.out = nn.Linear(hidden, H + 1)
        nn.init.zeros_(s.out.weight); nn.init.zeros_(s.out.bias)      # start = mechanistic / naive forecast
        s.log_phi = nn.Parameter(torch.full((H,), 1.0))
    def forward(s, b, rates):
        z = s.out(s.rnn(b["x"])[0][:, -1])
        if not s.hybrid:                                             # log-ratio to the last smoothed count
            return (b["level"] + 0.5)[:, None] * torch.exp(3 * torch.tanh(z[:, :H] / 3)), z[:, :H]
        inc = 0.7 * torch.tanh(z[:, :H])                              # weekly increment of log R_eff
        logR = (b["logR"][:, None] + torch.cumsum(inc, 1)).clamp(-1.8, 1.6)
        k = torch.exp(0.7 * torch.tanh(z[:, H]))                      # correction of E and I at the origin
        S, E, I, R, D = b["state"].unbind(1)
        N = S + E + I + R + D; E, I = E * k, I * k; S = (N - E - I - R - D).clamp(min=1.0)
        return simulate(torch.exp(logR), (S, E, I, R, D), N, rates), inc

def fit(train, nf, cfg, rates, hybrid, seed, reg=True):
    torch.manual_seed(seed); m = Net(nf, cfg["hidden"], hybrid)
    opt = torch.optim.Adam(m.parameters(), lr=cfg["lr"], weight_decay=cfg["weight_decay"])
    for _ in range(cfg["epochs"]):
        opt.zero_grad(); mu, a = m(train, rates)
        loss = (nb_nll(train["y"], mu, m.log_phi) * train["mask"]).sum() / train["mask"].sum()
        if hybrid and reg:
            loss = loss + cfg["lambda_smooth"] * ((a[:, 1:] - a[:, :-1]) ** 2).mean() + cfg["lambda_prior"] * (a ** 2).mean()
        loss.backward(); nn.utils.clip_grad_norm_(m.parameters(), 1.0); opt.step()
    return m
