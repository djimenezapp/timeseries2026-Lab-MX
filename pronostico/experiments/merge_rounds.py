"""Adds the direct learners and statistical references of round 2 (identical in round 3) to the round-3 files."""
import json; from pathlib import Path; import pandas as pd
R = Path(__file__).resolve().parents[1] / "results"
for t in ["municipal_main", "regional_main", "onset1"] + [f"sub{n}_{s}" for n in (4, 8) for s in range(3)]:
    a, b = pd.read_parquet(R / f"v3_{t}.parquet"), pd.read_parquet(R / f"v2_{t}.parquet"); b = b[~b.model.str.contains("SEIRD")]; a = a[a.model.str.contains("SEIRD")]
    pd.concat([a, b]).to_parquet(R / f"v3_{t}.parquet"); x, y = (json.load(open(R / f"{p}_seconds_{t}.json")) for p in ("v2", "v3")); json.dump({**{k: v for k, v in x.items() if "SEIRD" not in k}, **{k: v for k, v in y.items() if "SEIRD" in k}}, open(R / f"v3_seconds_{t}.json", "w"))
