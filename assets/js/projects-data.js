/**
 * projects-data.js
 * ----------------------------------------------------------------------
 * SINGLE SOURCE OF TRUTH untuk seluruh data project.
 *
 * Rasional arsitektur: alih-alih menuliskan detail tiap project dua kali
 * (sekali sebagai kartu preview di index.html, sekali lagi sebagai konten
 * halaman detail di pages/project.html), semua data disimpan di satu
 * tempat ini. index.html merender preview dari sini, dan
 * pages/project.html merender detail lengkap dari sini berdasarkan
 * parameter ?id= pada URL.
 *
 * Manfaat langsung: ketika Anda memperbarui deskripsi atau hasil suatu
 * project, cukup ubah SATU objek di bawah — preview di homepage dan
 * halaman detail otomatis konsisten. Ini mencegah risiko data yang
 * tidak sinkron antar-halaman.
 *
 * CATATAN AKURASI (harap dijaga saat mengedit):
 * - GUMM menggunakan algoritma Expectation-Maximization (EM), BUKAN
 *   Bayesian inference. Jangan ubah frasa ini tanpa verifikasi ulang.
 * - ENTRAP source repository: https://github.com/AkmalHusain2003/ENTRAP-Master-Thesis
 *   Keep the implementation and thesis-specific claims aligned with this repository.
 * - Skill/tools yang dicantumkan hanya yang benar-benar pernah dipakai:
 *   TIDAK ada Rust, CUDA, MESA, atau REBOUND. CASA benar untuk radio
 *   astronomy tools.
 * ----------------------------------------------------------------------
 */

const PROJECTS = [
  {
    id: 'entrap',
    level: 'msc', // Jenjang studi: 'msc' (Magister) atau 'bsc' (Sarjana) — dipakai halaman pages/msc-projects.html dan pages/bsc-projects.html untuk memilah project sesuai jenjang
    category: ['ml-tools', 'research'],
    tag: ['M.Sc. Thesis', 'ML Algorithm'],
    title: 'ENTRAP',
    cardMetric: '13–94%',
    cardMetricLabel: 'membership increase over HDBSCAN',
    proofPoint: 'Recovery-mode membership gain across ten Gaia DR3 clusters; the thesis separately reports synthetic edge recovery above 95%.',
    titleFull: 'ENTRAP — ENtropy-based Topological Rescue of Ambiguous Points',
    shortDesc:
      'A hybrid open-cluster membership method that combines HDBSCAN with persistent homology to recover low-density outskirts while also supporting a separate topology-based decontamination mode.',
    subtitle:
      'Open cluster identification pipeline based on density-based clustering and topological data analysis, developed as part of the M.Sc. thesis research at ITB.',
    thumbnail: null,
    repoUrl: 'https://github.com/AkmalHusain2003/ENTRAP-Master-Thesis',
    isProprietary: false,
    demoUrl: null,
    tech: ['Python', 'HDBSCAN', 'Ripser (TDA)', 'scikit-learn', 'AMUSE', 'galpy'],
    stats: [
      { label: 'Baseline', value: 'HDBSCAN' },
      { label: 'Gaia DR3 sample', value: '10 clusters' },
      { label: 'Synthetic validation', value: '99 clusters' },
      { label: 'Empirical scaling', value: 'O(N^1.84)' }
    ],
    results: [
      { label: 'Recovery mode', value: '13–94%', detail: 'Increase in identified membership relative to HDBSCAN across ten Gaia DR3 clusters. This is a membership-count comparison, not a precision or recall percentage.' },
      { label: 'Synthetic validation', value: '1.00 precision', detail: 'Across 99 synthetic clusters; edge recovery exceeded 95% universally, while tidal recovery reached 100% with optimal HDBSCAN parameters.' },
      { label: 'Orion: ASCC 19', value: '234 vs 61', detail: 'ENTRAP recovered 234 members compared with 61 reported by Hunt & Reffert (2023); this is a catalogue comparison, not the HDBSCAN comparison above.' },
      { label: 'Gaia 1 decontamination', value: '285 (≈31%)', detail: 'Objects listed as members in Hunt & Reffert (2023) were rejected in the topology-based decontamination mode.' },
      { label: 'Tidal-tail extent', value: '0.6–0.7 kpc', detail: 'M44: 0.6–0.7 kpc; M45: 0.25–0.30 kpc; OCSN 61: 87 pc.' },
      { label: 'Empirical complexity', value: 'O(N^1.84)', detail: 'Empirical scaling reported in the thesis abstract; it is not a hardware-specific runtime guarantee.' }
    ],
    evaluationNote: 'The thesis reports ten Gaia DR3 clusters spanning ages of 6 Myr–3.5 Gyr and distances of 130 pc–4.75 kpc. Keep recovery-mode membership gains, synthetic validation, Orion catalogue comparisons, and Gaia 1 decontamination separate: they use different baselines and answer different questions. Synthetic validation covered 99 clusters (precision 1.00; edge recovery >95%; tidal recovery 100% with optimal HDBSCAN parameters).',
    figures: [],
    content: `
      <h2>Background</h2>
      <p>Open-cluster outskirts are difficult to separate from the Galactic field because their local density can be low and their structures can be extended. Density-based methods such as HDBSCAN provide a strong baseline, but some peripheral candidates may remain labelled as noise. ENTRAP investigates whether sequential topological information can help recover useful candidates without ignoring contamination.</p>

      <h2>Approach</h2>
      <p>ENTRAP addresses this by inserting a sequential topological data analysis (TDA) stage after the initial HDBSCAN clustering, built from four main components:</p>
      <ul>
        <li><strong>DEK (adaptive k)</strong> &mdash; adaptively determines neighbor parameters using TwoNN and the coefficient of variation (CoV), rather than a fixed k value that is sensitive to bias between clusters with different densities.</li>
        <li><strong>GPEE</strong> &mdash; Mahalanobis-distance ordering combined with sequential persistent H0 entropy (computed via <code>ripser</code>) to assess the topological significance of each candidate point step by step.</li>
        <li><strong>Memory_Manager</strong> &mdash; a memmap strategy to handle datasets above 50,000 points without overloading memory.</li>
        <li><strong>ENTRAP Class (sklearn API)</strong> &mdash; orchestrates the "chained claiming" process with knee detection via KneeLocator, with a fallback to the 75th percentile if knee detection fails to converge.</li>
      </ul>

      <h2>Test Data &amp; Validation</h2>
      <p>The mock validation pipeline combines backward orbit integration with <code>galpy</code>, N-body simulation using BHTree in AMUSE, a field-star population from GeDR3Mock, and Poisson-voxel labelling. The Gaia DR3 evaluation covers ten clusters spanning approximately 6 Myr to 3.5 Gyr in age and 130 pc to 4.75 kpc in distance. The thesis also reports a separate synthetic validation across 99 clusters. These are distinct test sets.</p>

      <h2>Main Results</h2>
      <p>In recovery mode, ENTRAP increased identified membership by 13&ndash;94% relative to HDBSCAN across the ten Gaia DR3 clusters. The thesis also reports tidal-tail detections extending 0.6&ndash;0.7 kpc for M44, 0.25&ndash;0.30 kpc for M45, and 87 pc for OCSN 61.</p>
      <p>For the Orion system, ENTRAP recovered 234 members in ASCC 19 compared with 61 reported by Hunt &amp; Reffert (2023). In a separate decontamination mode, it rejected 285 (approximately 31%) of the Gaia 1 objects listed as members in that catalogue. These counts use different comparisons and should not be conflated.</p>
      <p>On 99 synthetic clusters, the thesis reports precision of 1.00, edge recovery above 95% across the test set, and tidal recovery up to 100% with optimal HDBSCAN parameters. The reported empirical complexity is O(N<sup>1.84</sup>).</p>

      <h2>Status and sources</h2>
      <p>ENTRAP is my M.Sc. thesis work. The implementation is maintained in the <a href="https://github.com/AkmalHusain2003/ENTRAP-Master-Thesis" target="_blank" rel="noopener noreferrer">ENTRAP-Master-Thesis repository</a>. The thesis record and abstract are available from the <a href="https://digilib.itb.ac.id/gdl/view_data/algoritma-hibrida-berbasis-topologi-untuk-meningkatkan-identifikasi-anggota-open-cluster-pada-data-gaia-dr3-20924010/" target="_blank" rel="noopener noreferrer">ITB Digital Library</a>.</p>
    `,
    related: ['gumm', 'brain-tumor-tda']
  },
  {
    id: 'gumm',
    level: 'msc', // Jenjang studi: 'msc' (Magister) atau 'bsc' (Sarjana) — dipakai halaman pages/msc-projects.html dan pages/bsc-projects.html untuk memilah project sesuai jenjang
    category: 'ml-tools',
    tag: ['ML Algorithm','Open Source Package'],
    title: 'GUMM',
    cardMetric: '0.97–0.99',
    cardMetricLabel: 'recall across synthetic scenarios',
    titleFull: 'GUMM — Gaussian-Uniform Mixture Model',
    shortDesc:
      'Expectation-Maximization (EM) package for Gaussian-Uniform mixture models, implemented in Cython with OpenMP parallelization and automatic membership thresholding via Ripley\'s K spatial point-pattern analysis.',
    subtitle:
      'Open-source package for mixture-model estimation using the Expectation-Maximization algorithm, built from scratch with a focus on computational performance.',
    thumbnail: null,
    repoUrl: 'https://github.com/AkmalHusain2003/GUMM',
    isProprietary: false,
    demoUrl: null,
    tech: ['Python', 'Cython', 'OpenMP', 'NumPy', "Ripley's K"],
    stats: [
      { label: 'Core', value: 'Cython + OpenMP' },
      { label: 'Method', value: 'Expectation-Maximization' },
      { label: 'Real-data example', value: '23,651 sources' }
    ],
    results: [
      { label: 'Median recall, S1–S3', value: '≈0.97–0.99', detail: 'Plain GMM: about 0.06, 0.99 and 0.65.' },
      { label: 'Median precision, S1–S3', value: '≈0.61–0.76', detail: 'Plain GMM: about 0.04, 0.47 and 0.36.' },
      { label: 'Median ARI, S1–S3', value: '≈0.38–0.65', detail: 'Plain GMM: about 0.00, 0.19 and 0.04.' },
      { label: 'Median fit time', value: '≈9–18 s', detail: 'Plain GMM fits in under 1 s.' },
    ],
    evaluationNote: 'Medians are read by eye from the 20-seed boxplots, so they are approximate. The GMM baseline has no background component.',
    figures: [
      { filename: 'gumm-vs-gmm-synthetic.png', caption: 'Synthetic 2-D example: GUMM separates the uniform background; a plain GMM splits it among its components.' },
      { filename: 'gumm-metrics-20seeds.png', caption: 'Precision, recall and ARI over 20 seeds, scenarios S1–S3.' },
      { filename: 'gumm-efficiency-20seeds.png', caption: 'Fit time, predict time and reported peak memory over 20 seeds.' },
      { filename: 'gumm-ngc2099-spatial.png', caption: 'NGC 2099: GUMM and GMM probabilities. No ground-truth labels.' },
      { filename: 'gumm-ngc2099-cmd.png', caption: 'NGC 2099 colour–magnitude diagrams: GUMM members only (left) and all stars under GMM (right), so not like for like.' },
    ],
    content: `
      <h2>Background</h2>
      <p>GUMM (Gaussian-Uniform Mixture Model) was built to model data composed of two mixed populations: one component follows a Gaussian distribution (representing a structured signal) and the other follows a uniform distribution (representing the background or noise). This type of mixture model is common in astrometric contexts, such as separating cluster members from the field population based on the proper-motion distribution.</p>

      <h2>Methodology</h2>
      <p>Model parameters are estimated using the <strong>Expectation-Maximization (EM)</strong> algorithm &mdash; a classical iterative method for maximum-likelihood estimation in models with latent variables (here, the membership of each data point to the Gaussian or Uniform component). Each iteration consists of the E-step (computing the posterior membership probability for each point) and the M-step (updating the Gaussian parameters &mdash; mean and covariance &mdash; based on those posterior weights).</p>
      <p>The computational core is implemented in Cython with OpenMP parallelization to accelerate EM iterations on large datasets, an important design choice because EM is iterative and per-iteration overhead strongly affects total convergence time.</p>
      <p>The membership threshold is set automatically using <strong>Ripley's K</strong> spatial point-pattern analysis, avoiding the need to choose a threshold manually or arbitrarily.</p>

      <h2>Debugging &amp; Fixes</h2>
      <p>Developing this package involved identifying and fixing five significant bugs:</p>
      <ol>
        <li>A PCA projection error that affected the orientation of the Gaussian component.</li>
        <li>The <code>confidence_level</code> parameter was ignored and did not affect the final result even when changed by the user.</li>
        <li>Missing Bonferroni correction in sequential statistical tests, which risked false-positive inflation.</li>
        <li>EM state not being reset between repeated calls, causing fitting results to be influenced by prior call history.</li>
        <li>Global random seeding that was not thread-safe, leading to non-reproducible results under parallel execution.</li>
      </ol>

      <h2>Publication</h2>
      <p>The repository documents the implementation and benchmark workflow. The reported synthetic ranges provide a more useful summary than a single headline score because performance varies across scenarios and random seeds. The package is open source and its code can be inspected in the linked repository.</p>
    `,
    related: ['entrap', 'easlt']
  },
  {
    id: 'aspire',
    level: 'msc', // Jenjang studi: 'msc' (Magister) atau 'bsc' (Sarjana) — dipakai halaman pages/msc-projects.html dan pages/bsc-projects.html untuk memilah project sesuai jenjang
    category: 'research',
    tag: 'Research Internship',
    title: 'ASPIRE Exoplanet TTV',
    cardMetric: 'TTV → N-body',
    cardMetricLabel: 'from timing analysis to dynamical tests',
    proofPoint: 'Built a Kepler-221 workflow linking transit detection, multi-start fitting, and AMUSE/Huayno dynamical simulations.',
    titleFull: 'ASPIRE — Transit Timing Variation Analysis of Kepler-221',
    shortDesc:
      'A transit-timing and N-body workflow exploring whether an additional body could explain timing anomalies in the Kepler-221 system.',
    subtitle:
      'Research internship at the Anton Pannekoek Institute for Astronomy, University of Amsterdam, supervised by Dr. T. C. N. Boekholt, as part of the ASPIRE program.',
    thumbnail: null,
    repoUrl: 'https://github.com/AkmalHusain2003/ASPIRE',
    isProprietary: false,
    licenseNote:
      'Dual licensing: code is under the MIT license, while the data and research results are all-rights-reserved and require permission for use.',
    demoUrl: null,
    tech: ['Python', 'AMUSE', 'Huayno', 'Astropy', 'lightkurve', 'lmfit'],
    stats: [
      { label: 'Target', value: 'Kepler-221' },
      { label: 'Institution', value: 'University of Amsterdam' },
      { label: 'Integrator', value: 'Huayno (AMUSE)' }
    ],
    results: [
      { label: 'Analysis workflow', value: 'BLS → TTV fit → N-body', detail: 'Connected transit-period detection, multi-start parameter fitting, and dynamical scenario tests.' },
      { label: 'Initial-condition checks', value: '6 scenarios', detail: 'Recomputed the proposed planet-f initial conditions across six simulation scenario files using the full two-body Kepler relation.' }
    ],
    evaluationNote: 'This project investigates a possible explanation for the observed timing pattern. It should be presented as a modelling hypothesis and workflow, not as confirmation that an unseen planet has been discovered.',
    figures: [
      {
        filename: null, // TODO: isi nama file setelah gambar diletakkan di assets/images/projects/
        caption:
          'An O&ndash;C diagram (Observed minus Calculated) showing the transit timing variation (TTV) of planet d, indicating gravitational perturbation from an unseen body.'
      },
      {
        filename: null, // TODO: isi nama file setelah gambar diletakkan di assets/images/projects/
        caption:
          'Transit geometry and proposed orbital configuration for planet f, drawn with TikZ/pgfplots.'
      }
    ],
    content: `
      <h2>Research Context</h2>
      <p>The Kepler-221 exoplanet system exhibits a broken orbital resonance pattern for planet d &mdash; an anomaly that theoretically suggests the presence of another undiscovered planetary body in the system. This research, conducted asynchronously under the supervision of Dr. T. C. N. Boekholt at the Anton Pannekoek Institute for Astronomy, University of Amsterdam, investigated the hypothesis that "planet f" is responsible for the anomaly through N-body dynamical modeling.</p>

      <h2>TTV Analysis Pipeline</h2>
      <p>The Transit Timing Variation (TTV) analysis was built as a complete pipeline covering:</p>
      <ul>
        <li><strong>Transit period detection</strong> &mdash; using the Box Least Squares (BLS) periodogram via the <code>lightkurve</code> library.</li>
        <li><strong>Sinusoidal fitting</strong> &mdash; estimating TTV parameters using multi-start <code>lmfit</code> with a fallback to differential evolution if local optimization fails to converge to the global solution.</li>
        <li><strong>Dynamical simulation</strong> &mdash; an AMUSE-based N-body pipeline with the Huayno integrator to test orbital configurations for planet f against the observed TTV data.</li>
      </ul>

      <h2>Initial Condition Accuracy</h2>
      <p>The initial conditions for planet f were recalculated across six simulation scenario files using the full two-body Kepler III law, with the planet mass included explicitly rather than assuming it was negligible. The original numerical check reported agreement at approximately the 10<sup>&minus;16</sup> scale for the tested calculation; this is a numerical consistency check, not an observational precision claim.</p>

      <h2>Technical Debugging</h2>
      <p>One major technical challenge was a <code>TypeError</code> in the <code>OCFit</code> pipeline, traced to a mismatch between the <code>Time</code> and <code>Quantity</code> types returned by <code>astropy</code> and <code>lightkurve</code>. Another fix was replacing the global transit-duration ratio constant (previously assumed to be fixed for all planets) with the <code>estimasi_durasi_transit()</code> function derived from first principles using the geometric relation T<sub>dur</sub> = (P/&pi;) arcsin(R<sub>&#9737;</sub>/a), so transit duration is calculated specifically from each planet's orbital geometry instead of being assumed uniform.</p>

      <h2>Status</h2>
      <p>This work was carried out as a research-internship project with the Anton Pannekoek Institute for Astronomy. The linked repository contains the implementation and supporting analysis scripts; the proposed additional planet remains a hypothesis tested through modelling.</p>
    `,
    related: ['entrap']
  },
  {
    id: 'easlt',
    level: 'msc', // Jenjang studi: 'msc' (Magister) atau 'bsc' (Sarjana) — dipakai halaman pages/msc-projects.html dan pages/bsc-projects.html untuk memilah project sesuai jenjang
    category: 'ml-tools',
    tag: ['ML Preprocessing', 'Open Source Package'],
    title: 'EASLT',
    cardMetric: '3',
    cardMetricLabel: 'public datasets selected for validation',
    proofPoint: 'Two cross-sectional datasets plus a signed, zero-containing macroeconomic stress case; 41 continuous variables in total.',
    titleFull: 'Enhanced Automatic Shifted Log Transformer',
    shortDesc:
      'A Python preprocessing library that selects shifted-log transformation settings through Monte Carlo search, with Numba-accelerated computation.',
    subtitle:
      'A Python preprocessing library for adaptive shifted-log transformations, now accompanied by a reproducible public-data validation protocol.',
    thumbnail: null,
    repoUrl: 'https://github.com/AkmalHusain2003/enhanced-automatic-shifted-log',
    isProprietary: false,
    demoUrl: null,
    tech: ['Python', 'Numba', 'Monte Carlo', 'NumPy'],
    stats: [
      { label: 'Public datasets', value: '3' },
      { label: 'Cross-sectional records', value: '442 + 569' },
      { label: 'Continuous variables', value: '9 + 30 + 2' },
      { label: 'Time-series stress case', value: '203 quarters' }
    ],
    results: [
      { label: 'Diabetes dataset', value: '442 records', detail: 'Nine continuous mean-centred/scaled predictors; the binary-coded sex feature is excluded.' },
      { label: 'Breast cancer dataset', value: '569 records', detail: 'Thirty numeric measurements from the Wisconsin Diagnostic Breast Cancer dataset; the classification target is excluded. Mean area, mean concavity, and worst area have skewness of approximately 1.65, 1.40, and 1.86.' },
      { label: 'Macrodata stress case', value: '203 quarters', detail: 'Inflation (6 negative, 1 zero) and real interest rate (52 negative, 1 zero), 1959Q1–2009Q3.' },
      { label: 'Reference methods', value: 'Yeo–Johnson + Quantile', detail: 'The runner compares the published EASLT 0.0.5 package with no transformation and two reference transformations. The actual package run is still pending.' }
    ],
    evaluationNote: 'The three embedded images document raw input distributions only; they are not EASLT output plots. The published EASLT 0.0.5 transformation has not been executed in this environment, so no post-transform performance claim is made. The runner is included. Any completed comparison will be an in-sample marginal-distribution diagnostic because each transformer is fitted and assessed on the same sample; it will not establish out-of-sample generalization or downstream predictive benefit. Macrodata is a serially dependent time series and is used only as a marginal stress case.',
    figures: [
      {
        filename: 'easlt-diabetes-input-profile.png',
        caption: 'Raw input profile for three selected continuous predictors from the scikit-learn diabetes dataset (442 records). The source features are mean-centred and scaled; `sex` is excluded because it is binary-coded. This is a cross-sectional signed-input case, before transformation.'
      },
      {
        filename: 'easlt-breast-cancer-input-profile.png',
        caption: 'Raw input profile for three strongly right-skewed features from the 569-record Wisconsin Diagnostic Breast Cancer dataset. All 30 numeric features are included in the benchmark; the binary target is excluded. This figure shows raw values before transformation.'
      },
      {
        filename: 'easlt-public-data-input-profile.png',
        caption: 'Raw input profile for the public US macrodata test: inflation and real interest rates across 203 quarters (1959Q1–2009Q3). Both series contain negative and zero observations. This is a time-series stress case, before transformation.'
      }
    ],
    content: `
      <h2>Motivation</h2>
      <p>Many statistical and machine-learning workflows are sensitive to highly skewed input variables. A logarithmic transformation can reduce right-skewness, but ordinary logarithms are undefined for zero and negative values. Shifted-log methods address this by introducing a shift, although choosing that shift manually can be inconvenient and data-dependent.</p>

      <h2>Approach</h2>
      <p>EASLT (Enhanced Automatic Shifted Log Transformer) is a scikit-learn-compatible Python package that uses Monte Carlo optimization to select shifted-log transformation settings. Its public documentation describes multiple distribution-quality metrics, adaptive handling of non-positive values and outliers, Numba-accelerated numerical routines, and an inverse-transform interface. The package is available from <a href="https://pypi.org/project/EASLT/" target="_blank" rel="noopener noreferrer">PyPI</a> and its <a href="https://github.com/AkmalHusain2003/enhanced-automatic-shifted-log" target="_blank" rel="noopener noreferrer">source repository</a>.</p>

      <h2>Public-data validation design</h2>
      <p>The benchmark uses three public datasets with complementary properties. The first is the scikit-learn diabetes dataset, containing 442 cross-sectional records. I use nine continuous predictors and exclude the binary-coded <code>sex</code> feature. The distributed predictors are mean-centred and scaled, so they include negative and positive values without exact zeros.</p>
      <p>The second is the Wisconsin Diagnostic Breast Cancer dataset, available through scikit-learn. It contains 569 cross-sectional observations and 30 positive numeric measurements. The binary classification target is not used. Three strongly right-skewed variables are highlighted in the input-profile figure, while all 30 measurements are included in the benchmark.</p>
      <p>The third is the US macroeconomic dataset distributed with <code>statsmodels</code>. It contains 203 quarterly observations from 1959Q1 to 2009Q3, compiled from FRED and the US Bureau of Labor Statistics. The benchmark uses annualized inflation (<code>infl</code>) and real interest rate (<code>realint</code>); both series contain negative values and an exact zero.</p>
      <p>The three figures show raw input distributions only. Diabetes and breast-cancer data are the cross-sectional cases; macrodata adds a signed-and-zero time-series stress case. EASLT's documentation cautions that time-series use should be treated carefully, so macrodata is not used to make claims about forecasting or independent observations.</p>

      <h2>Reproducible comparison</h2>
      <p>The included benchmark script compares the published EASLT package (version 0.0.5) with no transformation, scikit-learn's Yeo–Johnson power transformation, and a quantile transformation with normal output. It records skewness and excess kurtosis for every variable and method. D’Agostino–Pearson normality-test p-values are reported for the two cross-sectional datasets only; they are omitted for serially dependent macrodata. It also checks EASLT's inverse-transform reconstruction when that interface is available.</p>
      <p><a href="../benchmarks/EASLT_Public_Data_Benchmark.py" target="_blank" rel="noopener noreferrer">View the benchmark script</a> · <a href="../benchmarks/data/diabetes_continuous_predictors_scaled.csv" target="_blank" rel="noopener noreferrer">Download diabetes test subset</a> · <a href="../benchmarks/data/breast_cancer_wisconsin_features.csv" target="_blank" rel="noopener noreferrer">Download breast-cancer test subset</a> · <a href="../benchmarks/data/us_macrodata_easlt_public_test.csv" target="_blank" rel="noopener noreferrer">Download macrodata test subset</a> · <a href="https://scikit-learn.org/stable/modules/generated/sklearn.datasets.load_breast_cancer.html" target="_blank" rel="noopener noreferrer">Breast cancer dataset documentation</a> · <a href="https://www.statsmodels.org/stable/datasets/generated/macrodata.html" target="_blank" rel="noopener noreferrer">Macrodata documentation</a> · <a href="https://scikit-learn.org/stable/modules/generated/sklearn.datasets.load_diabetes.html" target="_blank" rel="noopener noreferrer">Diabetes dataset documentation</a></p>

      <h2>Limitations</h2>
      <p>The EASLT transformation itself has not yet been executed in this build because the isolated environment could not download the package. No post-transformation improvement or speedup is claimed. When run, the benchmark fits and assesses each transformation on the same sample, so it is an in-sample marginal-distribution diagnostic rather than an out-of-sample or downstream predictive evaluation. It is not a forecasting or causal experiment. The macroeconomic series remain serially dependent.</p>
    `,
    related: ['gumm']
  },
  {
    id: 'brain-tumor-tda',
    level: 'msc', // Jenjang studi: 'msc' (Magister) atau 'bsc' (Sarjana) — dipakai halaman pages/msc-projects.html dan pages/bsc-projects.html untuk memilah project sesuai jenjang
    category: 'deep-learning',
    tag: 'Medical Imaging',
    title: 'Brain Tumor Detection',
    cardMetric: '94.4%',
    cardMetricLabel: 'accuracy on a 36-image held-out test',
    proofPoint: 'Reported AUC: 0.991. The held-out test is small, so the result is preliminary—not clinical validation.',
    titleFull: 'Brain Tumour Classification with TDA + Grad-CAM++',
    shortDesc:
      'An experimental MRI classification project combining a VGG19-based model, Grad-CAM++ visual explanations, and topological data analysis.',
    subtitle:
      'A brain tumor classification approach that combines deep learning performance with topological interpretability.',
    thumbnail: null,
    repoUrl: 'https://github.com/AkmalHusain2003/brain-tumor-tda-gradcam',
    isProprietary: false,
    demoUrl: null,
    tech: ['Python', 'TensorFlow/Keras', 'VGG19', 'Grad-CAM++', 'Persistent Homology'],
    stats: [
      { label: 'Backbone', value: 'VGG19' },
      { label: 'Interpretability', value: 'Grad-CAM++' },
      { label: 'Topological analysis', value: 'Persistent homology' }
    ],
    results: [
      { label: 'Accuracy', value: '94.4%', detail: 'Reported on the held-out test set used in this project.' },
      { label: 'AUC', value: '0.991', detail: 'Reported alongside the held-out classification result.' },
      { label: 'Held-out test size', value: '36 images', detail: 'A small test set; the result is exploratory and should not be generalized to clinical use.' }
    ],
    evaluationNote: 'The held-out evaluation contains only 36 images. These figures describe this project experiment; they do not establish clinical readiness, diagnostic safety, or performance on an independent hospital dataset.',
    figures: [],
    content: `
      <h2>Motivation</h2>
      <p>This project explores how visual explanations and topological summaries can complement a convolutional classifier. The aim is to inspect what image regions influence a prediction, not to present the model as a clinical diagnostic tool.</p>

      <h2>Two-Stage Architecture</h2>
      <p>The pipeline combines a VGG19 backbone for feature extraction and classification, Grad-CAM++ to highlight image regions associated with model decisions, and persistent-homology features to investigate the topology of those regions. The held-out result is reported with the test-set size and should be interpreted as an initial experiment rather than a general medical claim.</p>
    `,
    related: ['entrap']
  },
  {
    id: 'speech-denoising',
    level: 'msc', // Jenjang studi: 'msc' (Magister) atau 'bsc' (Sarjana) — dipakai halaman pages/msc-projects.html dan pages/bsc-projects.html untuk memilah project sesuai jenjang
    category: 'deep-learning',
    tag: 'Audio Processing',
    title: 'Speech Denoising RCNN',
    cardMetric: '2.445',
    cardMetricLabel: 'PESQ after denoising',
    proofPoint: 'PESQ improved from 1.34 to 2.445 and STOI from 0.884 to 0.922 in a single-utterance 0 dB demonstration.',
    titleFull: 'Speech Denoising with a Recurrent-Convolutional Neural Network',
    shortDesc:
      'A recurrent-convolutional model for speech enhancement, evaluated through perceptual-quality and intelligibility metrics on a held-out audio example.',
    subtitle:
      'A deep-learning model for improving conversational audio quality through automatic noise reduction.',
    thumbnail: null,
    repoUrl: 'https://github.com/AkmalHusain2003/Simple-Denoising-Using-Deep-Learning',
    isProprietary: false,
    demoUrl: null,
    tech: ['Python', 'TensorFlow/Keras', 'RCNN', 'Signal Processing'],
    stats: [
      { label: 'Architecture', value: 'RCNN' },
      { label: 'Task', value: 'Speech enhancement' },
      { label: 'Evaluation', value: 'PESQ + STOI' }
    ],
    results: [
      { label: 'PESQ', value: '1.34 → 2.445', detail: 'Perceptual Evaluation of Speech Quality before and after denoising.' },
      { label: 'STOI', value: '0.884 → 0.922', detail: 'Short-Time Objective Intelligibility before and after denoising.' },
      { label: 'Evaluation example', value: 'One utterance · 0 dB', detail: 'A single held-out utterance at 0 dB input SNR; not a multi-speaker or corpus-wide benchmark.' }
    ],
    evaluationNote: 'These before/after scores come from a single held-out utterance demonstration. They are useful as an example of the pipeline output, but are not an estimate of average performance across speakers, recording conditions, or a larger test corpus.',
    figures: [],
    content: `
      <h2>Approach</h2>
      <p>The model combines convolutional layers (to capture local spectral patterns in the audio representation) with recurrent layers (to capture long-term temporal dependencies in conversational signals), a hybrid architecture that is commonly effective for speech-enhancement tasks.</p>

      <h2>Evaluation</h2>
      <p>In the documented held-out example, PESQ increased from 1.34 to 2.445 and STOI increased from 0.884 to 0.922 after denoising. Because this is a single-utterance demonstration at 0 dB input SNR, it should be treated as an illustrative result rather than a general performance estimate.</p>
    `,
    related: []
  }
];

/**
 * Helper: mengambil satu project berdasarkan id.
 * Dipakai oleh pages/project.html.
 */
function getProjectById(id) {
  return PROJECTS.find((p) => p.id === id) || null;
}

/**
 * Helper: mengambil beberapa project berdasarkan daftar id (untuk related projects).
 */
function getProjectsByIds(ids) {
  return ids
    .map((id) => getProjectById(id))
    .filter((p) => p !== null);
}

/**
 * Helper: mengambil seluruh project berdasarkan jenjang studi ('msc'
 * atau 'bsc'). Dipakai oleh pages/msc-projects.html dan
 * pages/bsc-projects.html untuk menampilkan daftar project sesuai
 * jenjang tanpa perlu menuliskan ulang daftar id secara manual di
 * kedua halaman tersebut — menjaga PROJECTS di file ini sebagai
 * satu-satunya sumber kebenaran, konsisten dengan arsitektur
 * keseluruhan projects-data.js.
 */
function getProjectsByLevel(level) {
  return PROJECTS.filter((p) => p.level === level);
}

// Evidence layer: every figure is listed in FIGURE_PROVENANCE.md.
(() => {
  const byId = (id) => PROJECTS.find((p) => p.id === id);
  const fig = (filename, caption) => ({ filename, caption });
  const e = byId('easlt');
  e.figures = e.figures.concat(['diabetes', 'breast', 'us'].map((k) =>
    fig(`easlt-holdout-${k}.png`, `Newly generated: held-out transform outputs (${k})`)));
  e.results = [
    { label: 'Median Anderson–Darling, breast cancer (test)', value: '4.94 → 1.72', detail: 'Yeo-Johnson reached 0.59 on the same split. Lower is closer to normal.' },
    { label: 'Largest inverse error', value: '4.42 SD', detail: 'EASLT 0.0.5 did not reconstruct all held-out values.' },
    { label: 'Batch dependence', value: 'up to 1.58', detail: 'The same row can transform differently depending on the batch.' }
  ];
  e.evaluationNote = 'One 70/30 split (chronological for macrodata). EASLT did not outperform Yeo-Johnson on median Anderson–Darling for the two cross-sectional datasets.';
  e.content = e.content.replace('The three figures show raw input distributions only.', 'The first three figures show raw inputs; the last three show held-out outputs.');
  byId('brain-tumor-tda').figures = [fig('confusion_matrix.png', 'Original repository figure: confusion matrix'), fig('roc_curve.png', 'Original repository figure: ROC curve')];
  byId('speech-denoising').figures = [fig('Results.png', 'Original repository figure: denoising results')];
})();

// Structured write-ups. Order: overview, motivation, method, contribution, results, interpretation, limitations.
(() => {
  const H = ['Project overview', 'Motivation', 'Methodology', 'My contribution', 'Experimental results', 'Interpretation', 'Limitations'];
  const D = {
    entrap: ['AkmalHusain2003/ENTRAP-Master-Thesis', 'entrap-m45-sky', 'M45 in the thesis notebook: 1,450 HDBSCAN members, 1,689 with ENTRAP.',
      'Can a clustering system recover true members that it first rejects as noise?', 'Density clustering can miss sparse outskirts and tidal structures.', 'A hybrid of HDBSCAN and sequential persistent-homology entropy.', 'My master’s thesis; the citation lists Arifyanto and Detiena as co-authors.', 'Figures compare ENTRAP with HDBSCAN and with Hunt & Reffert (2023) members.', 'ENTRAP recovers a wider member set.', 'More members does not prove higher accuracy: real clusters have no ground truth.'],
    gumm: ['AkmalHusain2003/GUMM', 'gumm-vs-gmm-synthetic', 'Across three synthetic scenarios and 20 seeds: median recall about 0.97–0.99, precision about 0.61–0.76.',
      'Separate structured populations from a uniform background.', 'Membership needs probabilities, not only hard labels.', 'K Gaussians plus one uniform component, fitted by EM, with a rotation-elbow threshold, optionally refined by a Ripley’s K test, and OpenMP.', 'Implementation of the GUMM package in my repository.', 'Synthetic comparison with a plain GMM, and an application to NGC 2099.', 'GUMM recovers nearly all injected members but admits contaminants: about a quarter to 40% of predicted members at median precision.', 'A plain GMM has no background class, so it is a weak baseline. GUMM fits far more slowly. NGC 2099 has no ground truth.'],
    easlt: ['AkmalHusain2003/enhanced-automatic-shifted-log', 'easlt-holdout-breast', 'Breast cancer test median Anderson–Darling 4.94 → 1.72 (Yeo-Johnson: 0.59).',
      'Make skewed features closer to normal automatically.', 'Choosing a transform per feature by hand does not scale.', 'Shifted log with Monte Carlo weighted quality scoring.', 'Author of the EASLT package.', 'Held-out comparison with Yeo-Johnson and Quantile transforms.', 'It improves breast cancer data but trails Yeo-Johnson; on macrodata it made normality worse.', 'Version 0.0.5 output depends on the batch, and inversion is not exact.'],
    'brain-tumor-tda': ['AkmalHusain2003/brain-tumor-tda-gradcam', 'brain-tda-sample', 'Held-out AUC 0.991 on 36 images (35 of 36... 34 correct).',
      'Classify brain MRI images as tumour or not.', 'Predictions should be inspectable.', 'VGG19, Grad-CAM++ attention and persistent-homology features in two stages.', 'Model, training and visualisation code in my repository.', 'Test confusion matrix [[18, 1], [1, 16]]; 10-fold CV AUC 0.980 ± 0.060.', 'Promising on this dataset only.', 'Small test set and no external or clinical validation. The split protocol was not audited.'],
    'speech-denoising': ['AkmalHusain2003/Simple-Denoising-Using-Deep-Learning', 'speech-spectrogram', 'Demo utterance: PESQ 1.34 → 2.45, STOI 0.884 → 0.922 (recomputed from the WAV files).',
      'Remove background noise from speech.', 'Noise lowers perceived quality and intelligibility.', 'A recurrent-convolutional network (RCNN).', 'The notebook and model in my repository.', 'PESQ and STOI recomputed from the published audio.', 'Both metrics improve on this utterance.', 'One utterance is not a performance estimate.'],
    aspire: ['AkmalHusain2003/ASPIRE', null, 'Ongoing study; the repository publishes the pipeline, not result figures.',
      'Can an unseen outer planet explain the Kepler-221 configuration?', 'Planet d is out of the resonant chain.', 'Transit timing variations with N-body simulation.', 'In a three-person team with Dr. Silvia Toonen and Dr. Tjarda C. N. Boekholt, I built the pipeline from N-body output to synthetic transit light curves.', 'Preliminary results show non-zero timing residuals for planet e.', 'The planet f scenario is a hypothesis under test.', 'Not a detection.'],
  };
  const EXTRA = { entrap: ['entrap-m45-sky', 'entrap-m45-cmd', 'entrap-9cluster-xy'], 
    'brain-tumor-tda': ['brain-tda-sample'], 'speech-denoising': ['speech-spectrogram'] };
  PROJECTS.forEach((p) => {
    const [repo, thumb, proof, ...text] = D[p.id];
    p.proofPoint = proof.replace('(35 of 36... 34 correct)', '(34 correct)');
    p.thumbnail = thumb && `${thumb}.png`;
    p.figures = (p.figures || []).filter((f) => f.filename).concat((EXTRA[p.id] || []).map((n) => ({
      filename: `${n}.png`, caption: `${n === 'speech-spectrogram' ? 'New, from repository audio' : 'Original repository output'}: ${n.replaceAll('-', ' ')}` })));
    p.content = text.map((t, i) => `<h2>${H[i]}</h2><p>${t}</p>`).join('')
      + `<h2>Resources</h2><p><a href="https://github.com/${repo}" target="_blank" rel="noopener noreferrer">Source repository</a></p>`
      + `<details><summary>Earlier project notes</summary>${p.content}</details>`;
  });
})();

// Plain-language summaries and possible business uses (not deployments).
(() => {
  const B = {
    entrap: ['Recovers borderline records that clustering would discard as noise.', 'customer segmentation, anomaly triage', 'A second pass over rejected records could widen a target audience or prioritise alerts for review. Tested on astronomy data only.'],
    gumm: ['Separates a target group from background noise, with a probability for every record.', 'niche customer groups, sensor filtering', 'A team can choose its cut-off: reach more prospects, or fewer with more confidence. Not tested on business data.'],
    easlt: ['Python package that reshapes skewed numbers before modelling.', 'revenue, transaction and claim data', 'Skewed values can distort finance and operations models. Version 0.0.5 is not ready for production scoring: a record can change with its batch.'],
    'brain-tumor-tda': ['Classifies MRI images and highlights the regions behind each decision.', 'explainable visual inspection', 'A classifier with a heatmap suits inspection work where a person verifies each call. This is not a medical device.'],
    'speech-denoising': ['Removes background noise from recorded speech.', 'call centres, meetings, transcription', 'Cleaner audio could help reviewers and speech-to-text. Transcription accuracy has not been measured.'],
    aspire: ['Turns physics simulations into synthetic signals to test hypotheses.', 'simulation and digital twins', 'The redesign cut runtime from about 1–2 days to about 5 minutes, so more scenarios fit in the same compute budget.'],
  };
  PROJECTS.forEach((p) => {
    const [summary, use, detail] = B[p.id];
    p.shortDesc = `${summary} Possible business use: ${use}.`;
    p.subtitle = summary;
    p.content = p.content.replace('<h2>Methodology</h2>', `<h2>Business applications</h2><p>${detail}</p><h2>Methodology</h2>`);
    if (p.id === 'gumm') p.content = p.content.replace('Source repository</a>', 'Source repository</a> · <a href="https://arxiv.org/abs/2604.23093" target="_blank" rel="noopener noreferrer">Paper</a>');
  });
})();
