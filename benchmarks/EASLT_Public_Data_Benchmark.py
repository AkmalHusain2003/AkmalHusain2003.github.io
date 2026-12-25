#!/usr/bin/env python3
"""Evaluate EASLT against public-data benchmarks.

Datasets
--------
1. Scikit-learn diabetes dataset: 442 cross-sectional observations. Nine
   continuous predictors are used; the binary-coded `sex` feature is excluded.
   The source features are mean-centred and scaled, so they contain negative
   and positive values but no exact zeros.
2. Wisconsin Diagnostic Breast Cancer dataset: 569 cross-sectional observations
   and 30 continuous, positive features. The binary target is excluded. The
   data include strongly right-skewed measurements and some exact zeros.
3. Statsmodels US macrodata: 203 quarterly observations (1959Q1--2009Q3).
   Inflation and real-interest-rate series contain negative, zero, and positive
   values. These are time series and remain serially dependent.

Comparators
-----------
* No transformation (input reference)
* EASLT 0.0.5
* Scikit-learn PowerTransformer with the Yeo-Johnson method
* Scikit-learn QuantileTransformer with a normal output distribution

The test measures in-sample marginal distributions only: each transformer is
fitted and assessed on the same feature sample. It does not test out-of-sample
generalization, forecasting, causal inference, downstream predictive
performance, or the independence of time-series observations. Quantile
transformation is a flexible non-parametric reference, not a like-for-like
parametric competitor.
"""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path
from typing import Dict, List, Tuple
from importlib.metadata import PackageNotFoundError, version

import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
from scipy.stats import kurtosis, normaltest, skew
from sklearn.preprocessing import PowerTransformer, QuantileTransformer

PROJECT_ROOT = Path(__file__).resolve().parents[1]
DATA_DIR = PROJECT_ROOT / "benchmarks" / "data"
DEFAULT_OUTPUT = PROJECT_ROOT / "benchmarks" / "output"
WEBSITE_FIGURE = PROJECT_ROOT / "assets" / "images" / "projects" / "easlt-public-data-transform-comparison.png"

DIABETES_COLUMNS = ["age", "bmi", "bp", "s1", "s2", "s3", "s4", "s5", "s6"]
BREAST_CANCER_DISPLAY_COLUMNS = ["mean area", "mean concavity", "worst area"]
MACRO_COLUMNS = ["infl", "realint"]
DISPLAY_ROWS = [
    ("Diabetes", "bmi", "Body mass index (scaled)"),
    ("Diabetes", "s3", "HDL (s3; scaled)"),
    ("Diabetes", "s4", "Total cholesterol / HDL (s4; scaled)"),
    ("Breast cancer", "mean area", "Mean area"),
    ("Breast cancer", "mean concavity", "Mean concavity"),
    ("Breast cancer", "worst area", "Worst area"),
    ("US macrodata", "infl", "Inflation rate (% annualized)"),
    ("US macrodata", "realint", "Real interest rate (%)"),
]
METHODS = ["Original", "EASLT 0.0.5", "Yeo-Johnson", "Quantile → normal"]


def load_datasets() -> Dict[str, pd.DataFrame]:
    """Load bundled, public data subsets prepared for this benchmark."""
    diabetes_path = DATA_DIR / "diabetes_continuous_predictors_scaled.csv"
    breast_path = DATA_DIR / "breast_cancer_wisconsin_features.csv"
    macro_path = DATA_DIR / "us_macrodata_easlt_public_test.csv"
    for path in (diabetes_path, breast_path, macro_path):
        if not path.exists():
            raise FileNotFoundError(f"Required benchmark dataset not found: {path}")

    diabetes = pd.read_csv(diabetes_path)
    breast_cancer = pd.read_csv(breast_path)
    macro = pd.read_csv(macro_path)
    if not set(DIABETES_COLUMNS).issubset(diabetes.columns):
        raise ValueError("Diabetes CSV is missing one or more continuous predictor columns.")
    if not set(BREAST_CANCER_DISPLAY_COLUMNS).issubset(breast_cancer.columns):
        raise ValueError("Breast-cancer CSV is missing one or more required display features.")
    if breast_cancer.shape[1] != 30:
        raise ValueError(f"Breast-cancer CSV should contain all 30 numeric features; got {breast_cancer.shape[1]}.")
    if not set(["year", "quarter", *MACRO_COLUMNS]).issubset(macro.columns):
        raise ValueError("Macrodata CSV is missing year, quarter, inflation, or realint.")

    diabetes = diabetes[DIABETES_COLUMNS].dropna().reset_index(drop=True)
    breast_cancer = breast_cancer.apply(pd.to_numeric, errors="raise").dropna().reset_index(drop=True)
    macro = macro[MACRO_COLUMNS].dropna().reset_index(drop=True)
    if min(len(diabetes), len(breast_cancer), len(macro)) < 20:
        raise ValueError("Each dataset must contain at least 20 complete observations.")
    return {
        "Diabetes": diabetes,
        "Breast cancer": breast_cancer,
        "US macrodata": macro,
    }


def metric_rows(values: np.ndarray, method: str, dataset_name: str, variables: List[str], compute_normaltest: bool = True) -> List[dict]:
    """Calculate column-wise marginal-distribution diagnostics."""
    rows = []
    for index, variable in enumerate(variables):
        x = np.asarray(values[:, index], dtype=float)
        if not np.isfinite(x).all():
            raise ValueError(f"{method} produced non-finite values for {dataset_name}/{variable}.")
        # The normaltest p-value assumes independent observations; omit it for serially dependent macrodata.
        p_value = float(normaltest(x).pvalue) if compute_normaltest and x.size >= 8 else float("nan")
        rows.append(
            {
                "dataset": dataset_name,
                "method": method,
                "variable": variable,
                "n": int(x.size),
                "mean": float(np.mean(x)),
                "std": float(np.std(x, ddof=1)),
                "skewness": float(skew(x, bias=False)),
                "excess_kurtosis": float(kurtosis(x, fisher=True, bias=False)),
                "dagostino_pearson_p": p_value,
            }
        )
    return rows


def fit_transform_methods(x: np.ndarray) -> Tuple[Dict[str, np.ndarray], dict, object]:
    """Fit the published EASLT package and reference methods on identical data."""
    try:
        from EASLT import AutomaticShiftedLogTransformer
        installed_version = version("EASLT")
    except (ImportError, PackageNotFoundError) as exc:
        raise ImportError(
            "EASLT is not installed. Install the benchmark requirements with:\n"
            "  python -m pip install -r benchmarks/requirements.txt\n"
            "This runner imports the published package; it does not replace EASLT with a local approximation."
        ) from exc

    if installed_version != "0.0.5":
        raise RuntimeError(
            f"This benchmark is configured for EASLT 0.0.5, but version {installed_version} is installed. "
            "Install the pinned requirements to keep the run reproducible."
        )

    outputs: Dict[str, np.ndarray] = {"Original": x.copy()}

    easlt = AutomaticShiftedLogTransformer(mc_iterations=1000, random_state=42)
    easlt_values = np.asarray(easlt.fit_transform(x.copy()), dtype=float)
    if easlt_values.shape != x.shape:
        raise ValueError(f"EASLT returned shape {easlt_values.shape}; expected {x.shape}.")
    outputs["EASLT 0.0.5"] = easlt_values

    yeo_johnson = PowerTransformer(method="yeo-johnson", standardize=True)
    outputs["Yeo-Johnson"] = yeo_johnson.fit_transform(x.copy())

    quantile = QuantileTransformer(
        n_quantiles=min(100, x.shape[0]),
        output_distribution="normal",
        random_state=42,
        subsample=max(10_000, x.shape[0]),
    )
    outputs["Quantile → normal"] = quantile.fit_transform(x.copy())

    inverse_max_abs_error = None
    if hasattr(easlt, "inverse_transform"):
        try:
            restored = np.asarray(easlt.inverse_transform(easlt_values.copy()), dtype=float)
            if restored.shape == x.shape and np.isfinite(restored).all():
                inverse_max_abs_error = float(np.max(np.abs(restored - x)))
        except Exception as exc:  # Preserve the transformation benchmark if optional inverse check fails.
            inverse_max_abs_error = {"error": str(exc)}

    easlt_summary = {}
    if hasattr(easlt, "get_transformation_summary"):
        try:
            raw_summary = easlt.get_transformation_summary()
            easlt_summary = raw_summary if isinstance(raw_summary, dict) else {"summary": str(raw_summary)}
        except Exception as exc:
            easlt_summary = {"summary_error": str(exc)}
    return outputs, easlt_summary, inverse_max_abs_error


def plot_comparison(
    datasets: Dict[str, pd.DataFrame],
    outputs_by_dataset: Dict[str, Dict[str, np.ndarray]],
    metrics: pd.DataFrame,
    output_path: Path,
) -> None:
    """Create a consistent before/after plot for selected variables."""
    fig, axes = plt.subplots(len(DISPLAY_ROWS), len(METHODS), figsize=(4.0 * len(METHODS), 3.0 * len(DISPLAY_ROWS)), squeeze=False)
    for row, (dataset_name, variable, label) in enumerate(DISPLAY_ROWS):
        variable_cols = list(datasets[dataset_name].columns)
        variable_index = variable_cols.index(variable)
        for col, method in enumerate(METHODS):
            ax = axes[row, col]
            values = outputs_by_dataset[dataset_name][method][:, variable_index]
            ax.hist(values, bins=22, density=True, alpha=0.78, edgecolor="white")
            metric = metrics[
                (metrics["dataset"] == dataset_name)
                & (metrics["method"] == method)
                & (metrics["variable"] == variable)
            ].iloc[0]
            ax.set_title(
                f"{method}\n|skew|={abs(metric['skewness']):.2f}; "
                f"excess kurtosis={metric['excess_kurtosis']:.2f}",
                fontsize=8.5,
            )
            ax.set_xlabel("Transformed value" if method != "Original" else "Original value")
            if col == 0:
                ax.set_ylabel(f"{dataset_name}\n{label}\nDensity")
            ax.grid(alpha=0.18)

    fig.suptitle("EASLT public-data benchmark — marginal distributions", fontsize=14)
    fig.text(
        0.5,
        0.004,
        "Diabetes: 442 cross-sectional records. Breast cancer: 569 records. US macrodata: 203 quarterly observations; serial dependence remains.",
        ha="center",
        fontsize=9,
    )
    fig.tight_layout(rect=(0, 0.025, 1, 0.97))
    output_path.parent.mkdir(parents=True, exist_ok=True)
    fig.savefig(output_path, dpi=200, bbox_inches="tight")
    plt.close(fig)



def register_website_figure(
    project_data_path: Path, filename: str, metrics_path: Path | None = None, summary_path: Path | None = None
) -> None:
    """Add the generated benchmark figure to the EASLT project page once.

    This only runs after EASLT and all comparison methods have completed.
    It keeps the raw-input profile figures and appends the actual result plot.
    """
    if not project_data_path.exists():
        raise FileNotFoundError(f"Project data file not found: {project_data_path}")
    text = project_data_path.read_text(encoding="utf-8")
    easlt_start = text.find("id: 'easlt'")
    if easlt_start < 0:
        raise ValueError("Could not find the EASLT project entry in projects-data.js")
    next_project = text.find("\n  {\n    id:", easlt_start + 1)
    if next_project < 0:
        next_project = len(text)
    segment = text[easlt_start:next_project]
    if filename not in segment:
        marker = "figures: ["
        marker_pos = segment.find(marker)
        if marker_pos < 0:
            raise ValueError("Could not find the EASLT figures array in projects-data.js")
        insert_at = marker_pos + len(marker)
        figure = (
            "\n      {\n"
            f"        filename: '{filename}',\n"
            "        caption: 'Before/after marginal distributions from the public-data benchmark, comparing EASLT 0.0.5 with the untransformed input, Yeo–Johnson, and quantile-normal reference methods. Interpret macrodata rows as time-series marginal diagnostics only.'\n"
            "      },"
        )
        segment = segment[:insert_at] + figure + segment[insert_at:]

    pending_evaluation = (
        "The three embedded images document raw input distributions only; they are not EASLT output plots. "
        "The published EASLT 0.0.5 transformation has not been executed in this environment, so no post-transform "
        "performance claim is made. The runner is included. Any completed comparison will be an in-sample "
        "marginal-distribution diagnostic because each transformer is fitted and assessed on the same sample; it "
        "will not establish out-of-sample generalization or downstream predictive benefit. Macrodata is a serially "
        "dependent time series and is used only as a marginal stress case."
    )
    completed_evaluation = (
        "The three input-profile figures document the raw datasets. The fourth figure and linked metrics file come "
        "from an actual run of the published EASLT 0.0.5 package using the benchmark's fixed random seed and Monte "
        "Carlo iteration setting. This remains an in-sample marginal-distribution diagnostic: every transformer is "
        "fitted and assessed on the same sample, so the results do not establish out-of-sample generalization or "
        "downstream predictive benefit. Macrodata is a serially dependent time series and is used only as a marginal "
        "stress case; no forecasting or causal claim is made."
    )
    segment = segment.replace(pending_evaluation, completed_evaluation)

    pending_result_detail = (
        "The runner compares the published EASLT 0.0.5 package with no transformation and two reference "
        "transformations. The actual package run is still pending."
    )
    completed_result_detail = (
        "The published EASLT 0.0.5 package was executed alongside the original inputs, Yeo–Johnson, and "
        "quantile-to-normal references. See the generated comparison figure and metrics CSV."
    )
    segment = segment.replace(pending_result_detail, completed_result_detail)

    pending_limit = (
        "The EASLT transformation itself has not yet been executed in this build because the isolated environment "
        "could not download the package. No post-transformation improvement or speedup is claimed. When run, the "
        "benchmark fits and assesses each transformation on the same sample, so it is an in-sample marginal-"
        "distribution diagnostic rather than an out-of-sample or downstream predictive evaluation. It is not a "
        "forecasting or causal experiment. The macroeconomic series remain serially dependent."
    )
    completed_limit = (
        "This is an in-sample marginal-distribution diagnostic: each transformer is fitted and assessed on the same "
        "sample. It does not establish out-of-sample generalization or downstream predictive benefit. It is not a "
        "forecasting or causal experiment, and the macroeconomic series remain serially dependent. Interpret the "
        "metrics together with the plots and inverse-transform reconstruction check, not as a universal claim that "
        "one method is best."
    )
    segment = segment.replace(pending_limit, completed_limit)
    segment = segment.replace(
        "The three figures show raw input distributions only. Diabetes and breast-cancer data are the cross-sectional cases; macrodata adds a signed-and-zero time-series stress case. EASLT's documentation cautions that time-series use should be treated carefully, so macrodata is not used to make claims about forecasting or independent observations.",
        "The first three figures document the raw inputs. The final comparison figure shows the distributions after each method (EASLT 0.0.5, Yeo–Johnson, and quantile-to-normal) alongside the original values. Diabetes and breast-cancer data are the cross-sectional cases; macrodata remains a signed-and-zero time-series stress case, so no forecasting or causal claim is made."
    )

    # Link generated artifacts only when they live inside the portfolio tree.
    if metrics_path is not None and summary_path is not None:
        try:
            metrics_rel = "../" + metrics_path.resolve().relative_to(PROJECT_ROOT.resolve()).as_posix()
            summary_rel = "../" + summary_path.resolve().relative_to(PROJECT_ROOT.resolve()).as_posix()
        except ValueError:
            metrics_rel = summary_rel = None
        if metrics_rel and summary_rel and "<h2>Benchmark output</h2>" not in segment:
            output_section = (
                "<h2>Benchmark output</h2>\n"
                f'<p><a href="{metrics_rel}" target="_blank" rel="noopener noreferrer">Download per-feature metrics CSV</a> '
                f'· <a href="{summary_rel}" target="_blank" rel="noopener noreferrer">View run metadata JSON</a></p>\n'
            )
            segment = segment.replace("<h2>Limitations</h2>", output_section + "<h2>Limitations</h2>")

    text = text[:easlt_start] + segment + text[next_project:]
    project_data_path.write_text(text, encoding="utf-8")

def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output-dir", type=Path, default=DEFAULT_OUTPUT, help="Directory for CSV/JSON/PNG outputs.")
    parser.add_argument(
        "--website-figure",
        type=Path,
        default=WEBSITE_FIGURE,
        help="Where to write the before/after figure used by the portfolio page after a successful run.",
    )
    args = parser.parse_args()

    datasets = load_datasets()
    outputs_by_dataset: Dict[str, Dict[str, np.ndarray]] = {}
    summaries = {}
    metric_records = []
    inverse_errors = {}

    for dataset_name, frame in datasets.items():
        x = frame.to_numpy(dtype=float)
        outputs, easlt_summary, inverse_error = fit_transform_methods(x)
        outputs_by_dataset[dataset_name] = outputs
        summaries[dataset_name] = easlt_summary
        inverse_errors[dataset_name] = inverse_error
        for method, values in outputs.items():
            metric_records.extend(
                metric_rows(
                    values, method, dataset_name, list(frame.columns),
                    compute_normaltest=(dataset_name != "US macrodata")
                )
            )

    metrics = pd.DataFrame(metric_records)
    args.output_dir.mkdir(parents=True, exist_ok=True)
    metrics_path = args.output_dir / "easlt_public_data_metrics.csv"
    summary_path = args.output_dir / "easlt_public_data_run_summary.json"
    plot_path = args.output_dir / "easlt_public_data_transform_comparison.png"

    metrics.to_csv(metrics_path, index=False)
    with summary_path.open("w", encoding="utf-8") as f:
        json.dump(
            {
                "package": "EASLT",
                "package_version_expected": "0.0.5",
                "random_state": 42,
                "mc_iterations": 1000,
                "datasets": {
                    "Diabetes": {
                        "n_observations": len(datasets["Diabetes"]),
                        "variables": list(datasets["Diabetes"].columns),
                        "design": "Cross-sectional; nine continuous predictors; binary-coded sex excluded.",
                    },
                    "Breast cancer": {
                        "n_observations": len(datasets["Breast cancer"]),
                        "n_features": datasets["Breast cancer"].shape[1],
                        "variables": list(datasets["Breast cancer"].columns),
                        "design": "Cross-sectional Wisconsin Diagnostic Breast Cancer data; 30 numeric features; binary classification target excluded.",
                    },
                    "US macrodata": {
                        "n_observations": len(datasets["US macrodata"]),
                        "variables": list(datasets["US macrodata"].columns),
                        "period": "1959Q1–2009Q3",
                        "design": "Quarterly time series; signed values and exact zeros are present.",
                    },
                },
                "easlt_transformation_summaries": summaries,
                "inverse_transform_max_abs_error": inverse_errors,
                "interpretation": (
                    "In-sample marginal-distribution diagnostics only: each transformer is fitted and assessed on the same "
                    "sample. No out-of-sample generalization, downstream predictive performance, forecast, or causal claim "
                    "is tested. US macrodata observations remain serially dependent."
                ),
            },
            f,
            indent=2,
            default=str,
        )

    plot_comparison(datasets, outputs_by_dataset, metrics, plot_path)
    if args.website_figure.resolve() != plot_path.resolve():
        args.website_figure.parent.mkdir(parents=True, exist_ok=True)
        args.website_figure.write_bytes(plot_path.read_bytes())
    register_website_figure(
        PROJECT_ROOT / "assets" / "js" / "projects-data.js",
        args.website_figure.name,
        metrics_path=metrics_path,
        summary_path=summary_path,
    )

    print(metrics.to_string(index=False))
    print(f"\nMetrics: {metrics_path}")
    print(f"Run metadata: {summary_path}")
    print(f"Plot: {plot_path}")
    print(f"Portfolio figure: {args.website_figure}")
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except Exception as exc:
        print(f"Benchmark could not be completed: {exc}", file=sys.stderr)
        raise SystemExit(2)
