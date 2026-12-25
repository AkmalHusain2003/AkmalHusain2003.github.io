# EASLT public-data benchmark design

This benchmark uses three public datasets with complementary properties.

## 1. Scikit-learn diabetes dataset

- 442 cross-sectional patient records.
- Nine continuous predictors are included (`age`, `bmi`, `bp`, `s1`–`s6`).
- The binary-coded `sex` column is excluded because a binary variable should not be assessed as though it were continuous and normally distributed.
- Source features are mean-centred and scaled in the distributed dataset, so the selected features contain negative and positive values but no exact zeros.

## 2. Wisconsin Diagnostic Breast Cancer dataset

- 569 cross-sectional observations and 30 numeric measurement features.
- The binary classification target is excluded; the benchmark transforms measurements only.
- The three input-profile features (`mean area`, `mean concavity`, and `worst area`) have right-skewness around 1.40–1.86. The `mean concavity` feature contains exact zeros.
- All 30 numeric features are included in the benchmark, while the plot highlights three representative high-skew variables.

## 3. US macrodata

- 203 quarterly observations from 1959Q1 to 2009Q3.
- The benchmark uses inflation (`infl`) and the real interest rate (`realint`).
- Both series contain negative values and one exact zero.
- The `statsmodels` dataset metadata states that the data were compiled from FRED and the US Bureau of Labor Statistics and are public domain.

The diabetes and breast-cancer datasets are the cross-sectional cases. Breast-cancer measurements provide a stronger right-skew test, while diabetes provides signed input values. Macrodata supplies an additional negative/zero stress case, but it is a time series; observations remain serially dependent. This is important because EASLT's own documentation cautions that time-series use should be treated carefully.

## Regenerate raw-input plots

The three input-profile plots and feature-summary CSVs can be regenerated without EASLT:

```bash
python benchmarks/Generate_Public_Data_Profiles.py
```

These figures show raw data only.

## Run the EASLT comparison

Use Python 3.8–3.12 for the pinned benchmark environment. NumPy is conservatively pinned below 2.0 as a reproducibility choice; this is not a claim that EASLT cannot work with NumPy 2. Python 3.13 is not validated by this pinned environment specification. The CSV subsets are bundled, so neither `statsmodels` nor a live data download is needed at runtime.

From the portfolio root:

```bash
python -m pip install -r benchmarks/requirements.txt
python benchmarks/EASLT_Public_Data_Benchmark.py
```

The runner compares the original values with:

1. EASLT 0.0.5 (`mc_iterations=1000`, `random_state=42`),
2. scikit-learn Yeo-Johnson `PowerTransformer`,
3. scikit-learn `QuantileTransformer` with normal output.

It writes a column-wise metrics CSV, a JSON run summary, and a before/after plot under `benchmarks/output/`. The plot is also copied to `assets/images/projects/easlt-public-data-transform-comparison.png` and automatically appended to the EASLT `figures` array in `assets/js/projects-data.js` after a successful run. The detail page status is updated and links to the metrics CSV and run-metadata JSON are added when those outputs are inside the portfolio tree. The current website deliberately displays only the raw-input profiles until actual EASLT output exists.

## Metrics and interpretation

The CSV includes skewness and excess kurtosis for all variables. The D'Agostino–Pearson normality-test p-value is reported only for the cross-sectional diabetes data. It is deliberately left blank for the macroeconomic series because serial dependence violates the test's independent-observation assumption. For diabetes, a lower p-value is evidence against the normality null hypothesis; it is not a standalone transformation-quality score. Interpret it alongside skewness and kurtosis, sample size, the visual distributions, and the transformation's inverse reconstruction error.

This is an in-sample marginal-distribution diagnostic: each transformer is fitted and assessed on the same feature sample. It does not establish out-of-sample generalization, improved downstream prediction, forecasting, causal inference, or independence of macroeconomic observations. Quantile transformation is a flexible non-parametric reference, not a like-for-like parametric competitor.

The three images currently embedded in the portfolio are raw-input profiles only. They must not be described as EASLT output figures. The post-transform comparison is generated only after the published EASLT 0.0.5 package has actually run successfully. The runner checks the installed package version before fitting.

## Data and package references

- EASLT package release and metadata: https://pypi.org/project/EASLT/
- EASLT source repository and usage documentation: https://github.com/AkmalHusain2003/enhanced-automatic-shifted-log
- Scikit-learn diabetes dataset documentation: https://scikit-learn.org/stable/modules/generated/sklearn.datasets.load_diabetes.html
- Scikit-learn Wisconsin Diagnostic Breast Cancer dataset documentation: https://scikit-learn.org/stable/modules/generated/sklearn.datasets.load_breast_cancer.html
- Statsmodels US macrodata documentation and provenance: https://www.statsmodels.org/stable/datasets/generated/macrodata.html
