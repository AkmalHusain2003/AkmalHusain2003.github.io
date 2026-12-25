# Figure provenance
- easlt-holdout-*: new, benchmarks/easlt_holdout.py (fit on 70%, scored on 30%, seed 42; macrodata split chronologically).
- easlt-*-input-profile: already on the site (raw inputs).
- entrap-*: ENTRAP thesis notebook, cells 56, 58, 109.
- gumm-*: supplied by the author as images; generating code and raw metrics not included.
- confusion_matrix, roc_curve, brain-tda-sample: brain tumor repository, result/.
- Results.png: speech repository. speech-spectrogram: new, benchmarks/audio_evidence.py.
- ASPIRE: no figure.

## Reproduce the EASLT benchmark
cd benchmarks && pip install -r requirements.txt && python easlt_holdout.py
Output goes to benchmarks/holdout/; copy its PNGs to assets/images/projects/ to update the site.
