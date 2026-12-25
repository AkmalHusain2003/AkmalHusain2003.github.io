#!/usr/bin/env python3
"""Regenerate the public-data input-profile plots and CSV diagnostics.

This script uses only the CSV subsets bundled in ``benchmarks/data``; it does
not download data or run EASLT. The generated figures therefore document raw
inputs only and must not be presented as transformation results.
"""

from __future__ import annotations

from pathlib import Path

import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
from scipy.stats import kurtosis, normaltest, skew

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "benchmarks" / "data"
PROFILE_DIR = ROOT / "benchmarks"
FIGURES = ROOT / "assets" / "images" / "projects"

DIABETES_COLUMNS = ["age", "bmi", "bp", "s1", "s2", "s3", "s4", "s5", "s6"]
BREAST_DISPLAY = ["mean area", "mean concavity", "worst area"]
MACRO_COLUMNS = ["infl", "realint"]


def distribution_stats(values: np.ndarray, include_normality: bool = True) -> dict:
    """Return descriptive marginal statistics for one numeric feature."""
    x = np.asarray(values, dtype=float)
    result = {
        "n": int(x.size),
        "minimum": float(np.min(x)),
        "maximum": float(np.max(x)),
        "negative_count": int(np.sum(x < 0)),
        "zero_count": int(np.sum(x == 0)),
        "positive_count": int(np.sum(x > 0)),
        "skewness": float(skew(x, bias=False)),
        "excess_kurtosis": float(kurtosis(x, fisher=True, bias=False)),
    }
    # D'Agostino-Pearson assumes independent observations; do not report it
    # for serially dependent quarterly macroeconomic observations.
    result["dagostino_pearson_p"] = (
        float(normaltest(x).pvalue) if include_normality and x.size >= 8 else np.nan
    )
    return result


def save_cross_sectional_profile(frame: pd.DataFrame, dataset: str, columns: list[str], output_csv: Path) -> pd.DataFrame:
    """Save one row per selected feature for cross-sectional datasets."""
    rows = []
    for column in columns:
        stats = distribution_stats(frame[column].to_numpy(dtype=float), include_normality=True)
        rows.append({"dataset": dataset, "variable": column, **stats})
    profile = pd.DataFrame(rows)
    profile.to_csv(output_csv, index=False)
    return profile


def save_diabetes_plot(frame: pd.DataFrame) -> None:
    columns = ["bmi", "s3", "s4"]
    labels = ["Body mass index (scaled)", "HDL (s3; scaled)", "Total cholesterol / HDL (s4; scaled)"]
    fig, axes = plt.subplots(1, 3, figsize=(18, 5.3))
    for ax, column, label in zip(axes, columns, labels):
        x = frame[column].to_numpy(dtype=float)
        stats = distribution_stats(x)
        ax.hist(x, bins=22, density=True, alpha=0.78, edgecolor="white")
        ax.axvline(0, linestyle="--", linewidth=1.2)
        ax.set_title(label)
        ax.set_xlabel("Mean-centred, scaled value")
        ax.set_ylabel("Density")
        ax.grid(alpha=0.18)
        note = (
            f"n = {stats['n']}\nnegative = {stats['negative_count']}\nzero = {stats['zero_count']}\n"
            f"skewness = {stats['skewness']:.2f}\nexcess kurtosis = {stats['excess_kurtosis']:.2f}\n"
            f"normality p = {stats['dagostino_pearson_p']:.1e}"
        )
        ax.text(0.97, 0.97, note, transform=ax.transAxes, ha="right", va="top", fontsize=8.5,
                bbox={"boxstyle": "round,pad=.35", "facecolor": "white", "alpha": 0.88})
    fig.suptitle("Public cross-sectional data — scikit-learn diabetes predictors (n = 442)", fontsize=14)
    fig.text(0.5, 0.01, "Selected continuous features; the binary-coded sex feature is excluded. Source values are mean-centred and scaled.",
             ha="center", fontsize=9)
    fig.tight_layout(rect=(0, 0.045, 1, 0.93))
    fig.savefig(FIGURES / "easlt-diabetes-input-profile.png", dpi=200, bbox_inches="tight")
    plt.close(fig)


def save_breast_cancer_plot(frame: pd.DataFrame) -> None:
    fig, axes = plt.subplots(1, 3, figsize=(15, 4.6))
    for ax, column in zip(axes, BREAST_DISPLAY):
        x = frame[column].to_numpy(dtype=float)
        stats = distribution_stats(x)
        ax.hist(x, bins=24, density=True, alpha=0.78, edgecolor="white")
        ax.axvline(0, linestyle="--", linewidth=1.2)
        ax.set_title(column.replace("_", " ").title())
        ax.set_xlabel("Original feature value")
        ax.set_ylabel("Density")
        ax.grid(alpha=0.18)
        note = (
            f"n = {stats['n']}\nzero = {stats['zero_count']}\n"
            f"skewness = {stats['skewness']:.2f}\nexcess kurtosis = {stats['excess_kurtosis']:.2f}\n"
            f"normality p = {stats['dagostino_pearson_p']:.1e}"
        )
        ax.text(0.97, 0.97, note, transform=ax.transAxes, ha="right", va="top", fontsize=8.5,
                bbox={"boxstyle": "round,pad=.35", "facecolor": "white", "alpha": 0.88})
    fig.suptitle("Public cross-sectional data — Wisconsin Diagnostic Breast Cancer (n = 569)", fontsize=14)
    fig.text(0.5, 0.015, "Three strongly right-skewed numeric features shown; all 30 numeric features are included in the benchmark. Binary target excluded. Source: UCI Wisconsin Diagnostic Breast Cancer dataset.",
             ha="center", fontsize=9)
    fig.tight_layout(rect=(0, 0.05, 1, 0.93))
    fig.savefig(FIGURES / "easlt-breast-cancer-input-profile.png", dpi=200, bbox_inches="tight")
    plt.close(fig)


def save_macrodata_plot(frame: pd.DataFrame) -> None:
    fig, axes = plt.subplots(2, 2, figsize=(14, 8.2))
    time = frame["year"].to_numpy(dtype=float) + (frame["quarter"].to_numpy(dtype=float) - 1) / 4
    labels = [("infl", "Inflation rate", "Annualized rate (%)"), ("realint", "Real interest rate", "Rate (%)")]
    for row, (column, label, y_label) in enumerate(labels):
        x = frame[column].to_numpy(dtype=float)
        stats = distribution_stats(x, include_normality=False)
        ax = axes[row, 0]
        ax.hist(x, bins=22, density=True, alpha=0.78, edgecolor="white")
        ax.axvline(0, linestyle="--", linewidth=1.2)
        ax.set_title(f"{label}: raw distribution")
        ax.set_xlabel(y_label)
        ax.set_ylabel("Density")
        ax.grid(alpha=0.18)
        note = (
            f"n = {stats['n']}\nnegative = {stats['negative_count']}\nzero = {stats['zero_count']}\n"
            f"skewness = {stats['skewness']:.2f}\nexcess kurtosis = {stats['excess_kurtosis']:.2f}"
        )
        ax.text(0.97, 0.97, note, transform=ax.transAxes, ha="right", va="top", fontsize=9,
                bbox={"boxstyle": "round,pad=.35", "facecolor": "white", "alpha": 0.88})
        ax = axes[row, 1]
        ax.plot(time, x, linewidth=1.5)
        ax.axhline(0, linestyle="--", linewidth=1.0)
        ax.set_title(f"{label}: quarterly observations")
        ax.set_xlabel("Quarter")
        ax.set_ylabel(y_label)
        ax.grid(alpha=0.18)
        tick_indices = np.linspace(0, len(frame) - 1, 6, dtype=int)
        tick_labels = [f"{int(frame.iloc[i]['year'])} Q{int(frame.iloc[i]['quarter'])}" for i in tick_indices]
        ax.set_xticks(time[tick_indices], tick_labels)
    fig.suptitle("Public-data input profile — US macroeconomic series (1959Q1–2009Q3)", fontsize=14)
    fig.text(0.5, 0.012, "Source: statsmodels macrodata (compiled from FRED and BLS). Descriptive marginal diagnostics only; no normality-test p-values are shown because the series are serially dependent.",
             ha="center", fontsize=8.5)
    fig.tight_layout(rect=(0, 0.045, 1, 0.95))
    fig.savefig(FIGURES / "easlt-public-data-input-profile.png", dpi=200, bbox_inches="tight")
    plt.close(fig)


def main() -> None:
    FIGURES.mkdir(parents=True, exist_ok=True)
    diabetes = pd.read_csv(DATA / "diabetes_continuous_predictors_scaled.csv")[DIABETES_COLUMNS]
    breast = pd.read_csv(DATA / "breast_cancer_wisconsin_features.csv")
    macro = pd.read_csv(DATA / "us_macrodata_easlt_public_test.csv")

    save_cross_sectional_profile(
        diabetes, "Diabetes", DIABETES_COLUMNS, PROFILE_DIR / "easlt_diabetes_input_profile.csv"
    )
    save_cross_sectional_profile(
        breast, "Breast cancer", list(breast.columns), PROFILE_DIR / "easlt_breast_cancer_input_profile.csv"
    )
    macro_rows = []
    for column, label in (("infl", "Inflation rate"), ("realint", "Real interest rate")):
        stats = distribution_stats(macro[column].to_numpy(dtype=float), include_normality=False)
        macro_rows.append({"variable": column, "description": label, **stats})
    pd.DataFrame(macro_rows).to_csv(PROFILE_DIR / "easlt_public_data_input_profile.csv", index=False)

    save_diabetes_plot(diabetes)
    save_breast_cancer_plot(breast)
    save_macrodata_plot(macro)
    print("Raw-input profile CSVs and plots regenerated. These are not EASLT transformation results.")


if __name__ == "__main__":
    main()
