"""Leakage-controlled EASLT benchmark: fit on train only, score on holdout."""
import json, time
from pathlib import Path
import numpy as np, pandas as pd, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
from scipy import stats
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import PowerTransformer, QuantileTransformer
from EASLT import AutomaticShiftedLogTransformer as EASLT
from EASLT_Public_Data_Benchmark import load_datasets

OUT = Path("holdout"); OUT.mkdir(exist_ok=True)
rows, params = [], {}
for name, df in load_datasets().items():
    if name == "US macrodata":  # time series: chronological split, stress test only
        cut = int(.7 * len(df)); tr, te = df.iloc[:cut], df.iloc[cut:]
    else:
        tr, te = train_test_split(df, test_size=.3, random_state=42)
    models = {"EASLT": EASLT(mc_iterations=1000, random_state=42),
              "Yeo-Johnson": PowerTransformer(),
              "Quantile": QuantileTransformer(n_quantiles=min(1000, len(tr)), output_distribution="normal", random_state=42)}
    out = {"Original": te.to_numpy(float)}
    for m, model in [("Original", None), *models.items()]:
        fit_s = err = batch = np.nan
        if model is not None:
            t = time.perf_counter(); model.fit(tr.copy()); fit_s = time.perf_counter() - t
            z = model.transform(te.copy()); out[m] = np.asarray(z, float)
            back = np.asarray(model.inverse_transform(z), float)
            err = np.nanmax(np.abs(back - te.to_numpy(float)) / df.std().to_numpy(), axis=0)
            # A fitted transform must give a row the same value in any batch.
            half = np.asarray(model.transform(te.iloc[:10].copy()), float)
            batch = np.nanmax(np.abs(half - out[m][:10]), axis=0)
        for j, col in enumerate(df.columns):
            v = out[m][:, j]
            rows.append(dict(dataset=name, method=m, feature=col, n_train=len(tr), n_test=len(te),
                train_skew=stats.skew(tr[col]), skew=stats.skew(v), excess_kurtosis=stats.kurtosis(v),
                anderson_darling=stats.anderson(v).statistic,
                max_recon_err_sd=np.nan if model is None else err[j],
                max_batch_diff=np.nan if model is None else batch[j], fit_seconds_all_features=fit_s))
    params[name] = {"EASLT": models["EASLT"].get_transformation_summary(),
                    "YeoJohnson_lambda": dict(zip(df.columns, models["Yeo-Johnson"].lambdas_))}
    top = np.argsort(-np.abs(stats.skew(tr)))[:3]
    fig, ax = plt.subplots(len(top), 4, figsize=(12, 2.5 * len(top)), squeeze=False)
    for i, j in enumerate(top):
        for k, m in enumerate(out):
            ax[i, k].hist(out[m][:, j], bins=25); ax[i, k].set_title(f"{df.columns[j]} | {m}", fontsize=8)
    fig.suptitle(f"{name}: held-out data (n={len(te)})"); fig.tight_layout()
    fig.savefig(OUT / f"easlt-holdout-{name.split()[0].lower()}.png", dpi=130); plt.close(fig)
r = pd.DataFrame(rows); r.to_csv(OUT / "metrics.csv", index=False)
(OUT / "params.json").write_text(json.dumps(params, indent=1, default=str))
r["abs_skew"], r["abs_kurt"] = r.skew.abs() if False else r["skew"].abs(), r["excess_kurtosis"].abs()
s = r.groupby(["dataset", "method"]).agg(skew=("abs_skew", "median"), kurt=("abs_kurt", "median"),
    AD=("anderson_darling", "median"), recon=("max_recon_err_sd", "max"), batch=("max_batch_diff", "max"), fit_s=("fit_seconds_all_features", "first"))
s.to_csv(OUT / "summary.csv"); print(s.round(3).to_string())
