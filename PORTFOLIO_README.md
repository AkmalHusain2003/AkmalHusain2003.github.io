# Portfolio — Muhammad Akmal Husain

Personal portfolio built with plain HTML, CSS, and JavaScript. The current visual identity is retained from the original dark navy / cyan design direction inspired by the Forty theme; there is no framework or build step.

## Run locally

From this directory:

```bash
python3 -m http.server 8080
```

Open `http://localhost:8080`.

## Main files

- `index.html` — homepage and profile sections.
- `pages/project.html` — one reusable project-detail template (`?id=<project-id>`).
- `assets/js/projects-data.js` — single source of truth for all project content and evidence.
- `assets/js/main.js` — homepage interactions and project-card rendering.
- `assets/js/project-page.js` — project-detail rendering.
- `assets/css/main.css` — site-wide design system and responsive styling.

## Updating a project

Edit the matching object in `assets/js/projects-data.js`. In addition to the title, description, links, tags, and technologies, each project can include:

| Field | Purpose |
|---|---|
| `cardMetric` | Short value or phrase shown in the project-card visual panel. |
| `cardMetricLabel` | Explanation immediately below that card value. |
| `proofPoint` | One evidence-led sentence shown on the homepage card. |
| `results` | Array of `{ label, value, detail }` objects rendered on the detail page. |
| `evaluationNote` | Caveat explaining the evaluation scope and how to interpret the results. |
| `figures` | Array of `{ filename, caption }`; a figure is displayed only when its original file exists in `assets/images/projects/`. |
| `content` | HTML string containing the project narrative. |

Use `null` or omit `repoUrl` when source code is not public. Do not imply that proprietary code is available. Do not publish a metric without its baseline, evaluation scope, and a clear definition. A dataset size is not a performance score; a one-example demonstration is not a corpus-wide benchmark; candidate-count gains are not automatically recall gains.

## Adding original figures

Create `assets/images/projects/`, add the original plot or screenshot, then set its filename in the relevant project's `figures` array. Missing figures are intentionally not replaced with fabricated charts or broken-image placeholders.

## Design notes

- Fonts: Source Sans 3 and JetBrains Mono.
- Palette: dark navy with cyan highlight and subdued violet/blue accents.
- Layout, spacing, animation, and colors are controlled in `assets/css/main.css`.
- Respect `prefers-reduced-motion`; keep keyboard navigation and semantic headings intact.

## Contact form

The homepage form currently posts to Web3Forms. Its access key is included in the client-side page as required by this static integration; monitor the provider dashboard for abuse/spam and use its available spam-protection settings.

## EASLT public-data benchmark

A reproducible benchmark runner and three public-data subsets (scikit-learn diabetes, Wisconsin Diagnostic Breast Cancer, and US macrodata) are included under `benchmarks/`. Use Python 3.8–3.12, install `benchmarks/requirements.txt`, then run `python benchmarks/EASLT_Public_Data_Benchmark.py`. Regenerate the three raw-input plots with `python benchmarks/Generate_Public_Data_Profiles.py`. They are not EASLT transformation results. The actual EASLT 0.0.5 comparison is pending until the published package is installed and the runner completes successfully. The pinned environment uses Python 3.8–3.12 and NumPy below 2.0 as a reproducibility choice.

## Evidence status

