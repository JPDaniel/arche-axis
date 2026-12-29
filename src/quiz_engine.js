/**
 * Archetypal Compass — Quiz Engine & Vectorizer
 * Module 4 of the production belt.
 */

export const LIKERT_VALUES = Object.freeze({
  STRONGLY_AGREE: 1.00,
  AGREE: 0.75,
  NEUTRAL: 0.50,
  DISAGREE: 0.25,
  STRONGLY_DISAGREE: 0.00
});

export const INTENSITY_THRESHOLDS = Object.freeze({
  BALANCED: 7.5,
  LEANING: 22.5,
  STRONG: 37.5
});

/**
 * Categorizes the psychological intensity based on distance from the 50.0 neutral center.
 * @param {number} leftPercent 
 * @returns {'Balanced' | 'Leaning' | 'Strong' | 'Very Strong'}
 */
export function getIntensity(leftPercent) {
  const dist = Math.abs(leftPercent - 50.0);
  if (dist < INTENSITY_THRESHOLDS.BALANCED) return 'Balanced';
  if (dist < INTENSITY_THRESHOLDS.LEANING) return 'Leaning';
  if (dist < INTENSITY_THRESHOLDS.STRONG) return 'Strong';
  return 'Very Strong';
}

/**
 * Fisher-Yates array shuffle.
 */
function shuffle(array) {
  const copy = [...array];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Returns all k-combinations of an array.
 */
function combinations(arr, k) {
  if (k === 0) return [[]];
  if (arr.length < k) return [];
  const [head, ...rest] = arr;
  return [
    ...combinations(rest, k - 1).map(c => [head, ...c]),
    ...combinations(rest, k)
  ];
}

/** Number of top-dispersion candidate subsets to randomise among (keeps quizzes varied). */
export const DISPERSION_TOP_K = 3;

/**
 * Mean pairwise semantic dissimilarity δ = (1 − cos)/2 of a subset of items,
 * looked up from the precomputed `item_semantics.json` dyad table.
 * Returns null if any dyad is missing (caller falls back to random selection).
 */
export function subsetDispersion(subset, dissimilarity) {
  if (subset.length < 2) return 0;
  let sum = 0;
  let n = 0;
  for (let i = 0; i < subset.length; i++) {
    for (let j = i + 1; j < subset.length; j++) {
      const [a, b] = [subset[i].id, subset[j].id].sort();
      const d = dissimilarity[`${a}|${b}`];
      if (typeof d !== 'number') return null;
      sum += d;
      n++;
    }
  }
  return sum / n;
}

/**
 * Picks `k` items from a single axis×pole bucket.
 * With semantics: max-dispersion (conrep) — rank all k-subsets by mean pairwise δ and
 * pick uniformly among the top DISPERSION_TOP_K, avoiding near-duplicate statements.
 * Without semantics (or incomplete dyad table): uniform random, as in v1.
 */
function pickFromBucket(bucket, k, dissimilarity) {
  if (!dissimilarity || k >= bucket.length || k < 2) {
    return shuffle(bucket).slice(0, k);
  }
  const scored = [];
  for (const subset of combinations(bucket, k)) {
    const disp = subsetDispersion(subset, dissimilarity);
    if (disp === null) return shuffle(bucket).slice(0, k);
    scored.push({ subset, disp });
  }
  scored.sort((x, y) => y.disp - x.disp);
  const top = scored.slice(0, Math.min(DISPERSION_TOP_K, scored.length));
  return top[Math.floor(Math.random() * top.length)].subset;
}

/**
 * Samples and balances questions for the quiz variant.
 * Guarantees a strict 50/50 split between LEFT and RIGHT poles per axis to cancel acquiescence bias.
 * 
 * @param {Array} pool - All available questions
 * @param {'quick' | 'complete'} variant - 'quick' (24 items) or 'complete' (48 items)
 * @param {{dissimilarity: Record<string, number>} | null} [semantics] - Optional contents of
 *   data/item_semantics.json. When provided, quick mode uses max-dispersion selection.
 * @returns {Array} Shuffled and interleaved questions ready for display
 */
export function selectQuizQuestions(pool, variant = 'complete', semantics = null) {
  const questionsPerAxis = variant === 'quick' ? 4 : 8;
  const targetPerPole = questionsPerAxis / 2; // e.g. 2 for quick, 4 for complete
  const dissimilarity = semantics && semantics.dissimilarity ? semantics.dissimilarity : null;

  const byAxis = new Map();
  for (const q of pool) {
    if (!byAxis.has(q.axisId)) byAxis.set(q.axisId, []);
    byAxis.get(q.axisId).push(q);
  }

  const selected = [];
  for (const [axisId, axisQuestions] of byAxis.entries()) {
    const leftPicked = pickFromBucket(axisQuestions.filter(q => q.agreePole === 'LEFT'), targetPerPole, dissimilarity);
    const rightPicked = pickFromBucket(axisQuestions.filter(q => q.agreePole === 'RIGHT'), targetPerPole, dissimilarity);

    selected.push(...leftPicked, ...rightPicked);
  }

  // Interleave questions so LEFT and RIGHT statements alternate
  const leftQueue = shuffle(selected.filter(q => q.agreePole === 'LEFT'));
  const rightQueue = shuffle(selected.filter(q => q.agreePole === 'RIGHT'));
  const interleaved = [];

  let pickLeft = Math.random() < 0.5;
  while (leftQueue.length > 0 || rightQueue.length > 0) {
    if (pickLeft && leftQueue.length > 0) {
      interleaved.push(leftQueue.shift());
    } else if (!pickLeft && rightQueue.length > 0) {
      interleaved.push(rightQueue.shift());
    } else if (leftQueue.length > 0) {
      interleaved.push(leftQueue.shift());
    } else if (rightQueue.length > 0) {
      interleaved.push(rightQueue.shift());
    }
    pickLeft = !pickLeft;
  }

  return interleaved;
}

/**
 * Converts submitted user answers into the 6D coordinate vector and detailed axis results.
 * 
 * @param {Array<{questionId: string, answerValue: number}>} answers - Submitted answers
 * @param {Array} questions - Reference questions
 * @param {Array} axes - Reference axes
 * @returns {{
 *   userVector: Record<string, number>,
 *   axisResults: Array<{
 *     axisId: string,
 *     label: string,
 *     leftPole: string,
 *     rightPole: string,
 *     leftPercent: number,
 *     rightPercent: number,
 *     dominantPole: string,
 *     intensity: string
 *   }>
 * }}
 */
export function scoreQuiz(answers, questions, axes) {
  const qMap = new Map(questions.map(q => [q.id, q]));
  const scores = new Map();

  for (const axis of axes) {
    scores.set(axis.id, { totalWeightedScore: 0, totalWeight: 0 });
  }

  for (const ans of answers) {
    const q = qMap.get(ans.questionId);
    if (!q) continue;

    const val = typeof ans.answerValue === 'number' ? ans.answerValue : LIKERT_VALUES[ans.answerValue];
    // If statement agrees with LEFT pole: score toward LEFT = val
    // If statement agrees with RIGHT pole: score toward LEFT = (1.0 - val)
    const leftScore = q.agreePole === 'LEFT' ? val : (1.0 - val);
    const weight = q.weight || 1.0;

    const entry = scores.get(q.axisId);
    if (entry) {
      entry.totalWeightedScore += leftScore * weight;
      entry.totalWeight += weight;
    }
  }

  const userVector = {};
  const axisResults = [];

  for (const axis of axes) {
    const entry = scores.get(axis.id);
    const rawLeftPercent = entry.totalWeight > 0
      ? (entry.totalWeightedScore / entry.totalWeight) * 100.0
      : 50.0;

    const leftPercent = Math.round(Math.max(0.0, Math.min(100.0, rawLeftPercent)) * 10) / 10;
    const rightPercent = Math.round((100.0 - leftPercent) * 10) / 10;
    const dominantPole = leftPercent >= rightPercent ? axis.leftPole : axis.rightPole;
    const intensity = getIntensity(leftPercent);

    // Vector coordinate aligns with catalog & compass wheel:
    // 0.0 = 100% Left Pole (Singularity, Regularity, etc.)
    // 100.0 = 100% Right Pole (Collectivity, Liberty, etc.)
    userVector[axis.id] = rightPercent;
    axisResults.push({
      axisId: axis.id,
      label: axis.label,
      leftPole: axis.leftPole,
      rightPole: axis.rightPole,
      leftPercent,
      rightPercent,
      dominantPole,
      intensity
    });
  }

  return { userVector, axisResults };
}
