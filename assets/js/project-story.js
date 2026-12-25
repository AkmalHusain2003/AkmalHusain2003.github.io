// Places every figure next to the text that cites it. Loaded only by project.html.
// Entry: [file, caption, what the figure shows, what it supports or does not]
(() => {
  const STORY = {
    entrap: {
      steps: ['HDBSCAN finds dense groups and labels the leftover stars as noise.', 'Each noise star is ranked by how plausibly it fits a group (a Mahalanobis-based distance).', 'Candidates are accepted until the persistence entropy curve, a measure of the group’s shape, reaches its bend (knee).'],
      figures: [
        ['entrap-m45-sky.png', 'M45 sky positions: HDBSCAN (left), ENTRAP (right)', 'the Pleiades (M45) members: 1,450 from HDBSCAN and 1,689 with ENTRAP.', 'The 239 extra stars widen the outskirts. This shows more recovery, not proven accuracy.'],
        ['entrap-m45-cmd.png', 'M45 colour–magnitude diagram', 'brightness against colour for both samples. Stars born together should follow one narrow track.', 'The larger sample stays on that track, a useful consistency check.'],
        ['entrap-9cluster-xy.png', 'ENTRAP (green) and Hunt & Reffert 2023 (red)', 'nine clusters compared with a published catalogue.', 'ENTRAP lists more members in eight; ASCC 19 goes from 61 to 234. UBC 17a is the exception (93 against 102). A catalogue is not ground truth.'],
      ],
    },
    gumm: {
      steps: ['Model the data as K Gaussian groups plus one uniform background.', 'Expectation-Maximization alternates between scoring each point and updating the groups.', 'An automatic threshold (rotation elbow, optionally refined by Ripley’s K) decides who is a member.'],
      figures: [
        ['gumm-vs-gmm-synthetic.png', 'GUMM (left) and plain GMM (right)', 'two dense groups inside uniform noise.', 'GUMM isolates both groups. A plain GMM has to force every point into a group.'],
        ['gumm-metrics-20seeds.png', 'Precision, recall and ARI, 20 seeds', 'precision (selected points that are real members), recall (real members found) and ARI (agreement with the truth; 1 is perfect).', 'GUMM finds nearly all members but also admits background points. S3 is its hardest case.'],
        ['gumm-efficiency-20seeds.png', 'Time and memory, 20 seeds', 'the computing cost of both models.', 'GUMM takes seconds to fit while GMM is almost instant. The accuracy gain is paid for in training time.'],
        ['gumm-ngc2099-spatial.png', 'NGC 2099: GUMM (top), GMM (bottom)', 'membership probabilities on real star data.', 'GUMM highlights the compact central clump; GMM splits the field into broad bands. There are no true labels, so this is a visual check.'],
        ['gumm-ngc2099-cmd.png', 'NGC 2099 colour–magnitude diagrams', 'GUMM members (left) and all stars under GMM (right).', 'GUMM members form one narrow track. The panels hold different samples, and some GUMM members have low probability.'],
      ],
    },
    easlt: {
      steps: ['Try a shifted logarithm, which also accepts zero and negative values.', 'Score the result, including the Anderson–Darling distance from a normal curve (lower is better).', 'Use a Monte Carlo search to weight the scores and keep the best setting.'],
      figures: [
        ['easlt-breast-cancer-input-profile.png', 'Breast cancer inputs', 'measurements with long right tails.', 'This is the problem the transform tries to fix.'],
        ['easlt-diabetes-input-profile.png', 'Diabetes inputs', 'predictors that are only mildly skewed.', 'There is little to gain here.'],
        ['easlt-public-data-input-profile.png', 'US macroeconomic inputs', 'inflation and real interest rates, including negative values.', 'This time series is a stress test.'],
        ['easlt-holdout-breast.png', 'Breast cancer, held-out data', 'original, EASLT, Yeo-Johnson and Quantile results, left to right.', 'EASLT improves area error, but concavity and fractal dimension errors keep a long tail that Yeo-Johnson removes.'],
        ['easlt-holdout-diabetes.png', 'Diabetes, held-out data', 'the same four columns.', 'The methods look alike. Column s4 clumps at a few values, which no transform repairs.'],
        ['easlt-holdout-us.png', 'US macroeconomic, held-out data', 'the later part of each series.', 'EASLT makes inflation more lopsided. Leaving the data unchanged is the better choice here.'],
      ],
    },
    'brain-tumor-tda': {
      steps: ['A VGG19 network reads the MRI image.', 'Its Grad-CAM++ attention map becomes a point cloud, whose shape is summarised by persistent homology.', 'Image and shape features are combined to decide tumour or no tumour.'],
      figures: [
        ['brain-tda-sample.png', 'One scan through the pipeline', 'the image, attention map, overlay, point cloud and persistence diagram.', 'Warm colours mark where the model looked. It is an explanation aid, not a tumour outline.'],
        ['confusion_matrix.png', 'Confusion matrix, 36 held-out images', '34 correct answers, 1 false alarm and 1 missed tumour.', 'For screening, the missed tumour is the costlier error.'],
        ['roc_curve.png', 'ROC curve', 'tumours caught against false alarms as the decision threshold moves.', 'AUC 0.991 is high, but with 36 images a single case matters.'],
      ],
    },
    'speech-denoising': {
      steps: ['Convert audio into a spectrogram (frequency over time).', 'The recurrent-convolutional network predicts a mask that suppresses noise.', 'Apply the mask and convert the result back to audio.'],
      figures: [
        ['Results.png', 'Noisy (top), clean (middle), output (bottom)', 'waveforms and spectrograms of one utterance; brighter means louder.', 'The output keeps the speech and lowers the noise, though it is not as quiet as the clean reference. PESQ rises from 1.34 to 2.45.'],
      ],
    },
    aspire: {
      steps: ['Integrate the planetary orbits with an N-body simulation (AMUSE, Huayno).', 'Project the positions onto the sky.', 'Model each transit’s dimming (Mandel–Agol) and compare transit times.'],
      figures: [],
    },
  };
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

  PROJECTS.forEach((p) => {
    const story = STORY[p.id];
    if (!story) return;
    const cards = (p.results || []).map((r) => `<article class="project-result-card"><p class="project-result-card__label">${esc(r.label)}</p><p class="project-result-card__value">${esc(r.value)}</p><p class="project-result-card__detail">${esc(r.detail)}</p></article>`).join('');
    const figures = story.figures.map(([file, caption, shows, means], i) => {
      const n = i + 1;
      return `<p><a href="#fig-${n}"><strong>Figure ${n}</strong></a> shows ${shows} ${means}</p>
        <figure class="story-figure" id="fig-${n}"><button type="button" class="zoom" aria-label="Enlarge Figure ${n}"><img src="../assets/images/projects/${file}" alt="${esc(caption)}" loading="lazy"></button><figcaption>Figure ${n}. ${esc(caption)}</figcaption></figure>`;
    }).join('') || '<p>No result figure is published yet. Preliminary results show non-zero timing residuals for planet e.</p>';
    const results = `<h2>Experimental results</h2>${cards && `<div class="project-results__grid">${cards}</div>`}${p.evaluationNote ? `<p><em>${esc(p.evaluationNote)}</em></p>` : ''}${figures}`;
    p.content = p.content
      .replace(/<h2>Methodology<\/h2><p>[\s\S]*?<\/p>/, () => `<h2>How it works</h2><ol>${story.steps.map((s) => `<li>${s}</li>`).join('')}</ol>`)
      .replace(/<h2>Experimental results<\/h2>[\s\S]*?(?=<h2>Interpretation)/, () => results)
      .replace(/The first (three )?figures show[^<]*/, '');
    p.results = [];
    p.figures = [];
  });
})();
