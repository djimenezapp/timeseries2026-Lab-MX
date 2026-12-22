"""Weekly municipal series from the DGE line list, and the contiguity matrix."""
import geopandas as gpd, numpy as np, pandas as pd

def weekly_counts(parquet, start, end):
    """Counts by symptom-onset week (Sunday-Saturday, labelled by Saturday)."""
    d = pd.read_parquet(parquet, columns=["CVEGEO", "FECHA_SINTOMAS", "CONFIRMADO"])
    d = d[d.CONFIRMADO == 1]
    w = d.groupby([pd.Grouper(key="FECHA_SINTOMAS", freq="W-SAT"), "CVEGEO"]).size().unstack(fill_value=0)
    return w.reindex(pd.date_range(start, end, freq="W-SAT"), fill_value=0)

def population(csv):
    return pd.read_csv(csv, dtype={"cvegeo": str}).set_index("cvegeo").pob_conapo

def queen_neighbours(gpkg):
    g = gpd.read_file(gpkg)[["CVEGEO", "geometry"]].to_crs(6372)
    g["geometry"] = g.buffer(20)      # closes digitising gaps
    j = gpd.sjoin(g, g, predicate="intersects")
    j = j[j.CVEGEO_left != j.CVEGEO_right]
    return j.groupby("CVEGEO_left").CVEGEO_right.apply(list)

def neighbour_series(w, pop, nb, units):
    """Incidence per 100 000 pooled over contiguous municipalities."""
    out = {}
    for u in units:
        k = [c for c in nb.get(u, []) if c in pop.index]
        out[u] = w.reindex(columns=k, fill_value=0).sum(axis=1) / pop[k].sum() * 1e5
    return pd.DataFrame(out)
