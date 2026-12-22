"""Same learner, two interfaces: a direct log-ratio, or a path of R_eff propagated by the SEIRD layer."""
import numpy as np, torch, torch.nn as nn
from src.mechanistic.seird import simulate
from src.models.nets import nb_nll, H

class Encoder(nn.Module):
    def __init__(s, kind, nf, d, L):
        super().__init__(); s.kind = kind
        if kind == "LSTM": s.net = nn.LSTM(nf, d, batch_first=True)
        else:
            s.inp = nn.Linear(nf, d); s.pos = nn.Parameter(torch.zeros(L, d))
            s.net = nn.TransformerEncoderLayer(d, 2, 2 * d, dropout=0.0, batch_first=True, norm_first=True)
    def forward(s, x): return s.net(x)[0][:, -1] if s.kind == "LSTM" else s.net(s.inp(x) + s.pos)[:, -1]

class Net(nn.Module):
    """interface: direct | reff | beta (absolute bounded transmission rate, the usual choice)."""
    def __init__(s, kind, interface, nf, d, L):
        super().__init__(); s.interface = interface; s.enc = Encoder(kind, nf, d, L); s.out = nn.Linear(d, H + 1)
        nn.init.zeros_(s.out.weight); nn.init.zeros_(s.out.bias); s.log_phi = nn.Parameter(torch.full((H,), 1.0))
        if interface == "beta":
            with torch.no_grad(): s.out.bias[:H] = float(np.log(0.11 / 0.89))      # beta = 0.11 per day
    def forward(s, b, r):
        z = s.out(s.enc(b["x"]))
        if s.interface == "direct": return (b["level"] + 0.5)[:, None] * torch.exp(3 * torch.tanh(z[:, :H] / 3))
        S, E, I, R, D = b["state"].unbind(1); N = S + E + I + R + D
        k = torch.exp(0.7 * torch.tanh(z[:, H])); E, I = E * k, I * k; S = (N - E - I - R - D).clamp(min=1.0)
        if s.interface == "reff": Rp = torch.exp((b["logR"][:, None] + torch.cumsum(0.7 * torch.tanh(z[:, :H]), 1)).clamp(-1.8, 1.6))
        else: Rp = torch.sigmoid(z[:, :H]) * (S / N)[:, None] / r.p_out
        return simulate(Rp, (S, E, I, R, D), N, r)

def fit_net(tr, kind, interface, cfg, r, seed):
    torch.manual_seed(seed); m = Net(kind, interface, tr["x"].shape[2], cfg["hidden"], cfg["lookback"])
    opt = torch.optim.Adam(m.parameters(), lr=cfg["lr"], weight_decay=cfg["weight_decay"])
    for _ in range(cfg["epochs"]):
        opt.zero_grad(); loss = (nb_nll(tr["y"], m(tr, r), m.log_phi) * tr["mask"]).sum() / tr["mask"].sum()
        loss.backward(); nn.utils.clip_grad_norm_(m.parameters(), 1.0); opt.step()
    return m

def implied_logR(state, y, h, r, it=22):
    """Constant log R_eff over h weeks for which the SEIRD layer gives y in week h (bisection; bounded)."""
    s = tuple(state.unbind(1)); lo = torch.full_like(y, -1.8); hi = torch.full_like(y, 1.6)
    for _ in range(it):
        m = (lo + hi) / 2; up = simulate(torch.exp(m)[:, None].repeat(1, h), s, None, r)[:, -1] < y
        lo, hi = torch.where(up, m, lo), torch.where(up, hi, m)
    return (lo + hi) / 2
