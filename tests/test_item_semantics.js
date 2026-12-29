/**
 * Suite 11 (Phase 0): Semantic item layer — conrep max-dispersion selection & audit artefact.
 * Runs without any ML model: only consumes the precomputed data/item_semantics.json.
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { selectQuizQuestions, scoreQuiz, subsetDispersion, LIKERT_VALUES, DISPERSION_TOP_K } from '../src/quiz_engine.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const readJson = (rel) => JSON.parse(fs.readFileSync(path.resolve(__dirname, rel), 'utf8').replace(/^\uFEFF/, ''));

const axes = readJson('../data/axes.json');
const pool = readJson('../data/questions_pool.json');
const semantics = readJson('../data/item_semantics.json');

let passed = 0;
function assert(cond, name) {
  if (!cond) { console.error(`❌ [FAIL] ${name}`); process.exit(1); }
  passed++;
  console.log(`✓ [PASS] ${name}`);
}

console.log('=== SUITE 11: SEMANTIC ITEM LAYER (conrep Phase 0) ===\n');

// 11.0 Artefact integrity
assert(semantics.schema === 'arche-item-semantics/1', '11.0 item_semantics.json schema tag present');
const buckets = new Map();
for (const q of pool) {
  const key = `${q.axisId}:${q.agreePole}`;
  if (!buckets.has(key)) buckets.set(key, []);
  buckets.get(key).push(q);
}
let expectedDyads = 0;
for (const b of buckets.values()) expectedDyads += (b.length * (b.length - 1)) / 2;
assert(Object.keys(semantics.dissimilarity).length === expectedDyads, `11.0 Every within-bucket dyad present (${expectedDyads})`);
assert(Object.values(semantics.dissimilarity).every(d => d >= 0 && d <= 1), '11.0 All δ bounded in [0, 1]');
assert(semantics.audit.length === pool.length, '11.0 Audit covers all 48 items');

// 11.1 δ metric sanity
const fakeQ = (id) => ({ id });
assert(subsetDispersion([fakeQ('a'), fakeQ('b')], { 'a|b': 0.3 }) === 0.3, '11.1 subsetDispersion reads sorted dyad key');
assert(subsetDispersion([fakeQ('b'), fakeQ('a')], { 'a|b': 0.3 }) === 0.3, '11.1 subsetDispersion is order-invariant');
assert(subsetDispersion([fakeQ('a'), fakeQ('c')], { 'a|b': 0.3 }) === null, '11.1 Missing dyad → null (triggers random fallback)');

// 11.6 Pole balance preserved under max-dispersion (regression for Task 2.1)
for (let run = 0; run < 200; run++) {
  const quick = selectQuizQuestions(pool, 'quick', semantics);
  if (quick.length !== 24) assert(false, `11.6 Quick mode length 24 (run ${run})`);
  const counts = {};
  for (const q of quick) {
    counts[q.axisId] ??= { LEFT: 0, RIGHT: 0 };
    counts[q.axisId][q.agreePole]++;
  }
  for (const [ax, c] of Object.entries(counts)) {
    if (c.LEFT !== 2 || c.RIGHT !== 2) assert(false, `11.6 ${ax} balanced 2L/2R (run ${run}): ${JSON.stringify(c)}`);
  }
  if (new Set(quick.map(q => q.id)).size !== 24) assert(false, `11.6 No duplicate items (run ${run})`);
}
assert(true, '11.6 200 semantic quick-mode draws: always 24 items, 2L/2R per axis, no duplicates');

const complete = selectQuizQuestions(pool, 'complete', semantics);
assert(complete.length === 48 && new Set(complete.map(q => q.id)).size === 48, '11.6 Complete mode with semantics still returns all 48 unique items');

// 11.8 Selected pairs always come from the top-K most dispersed subsets
const topKAllowed = new Map();
for (const [key, bucket] of buckets) {
  const pairs = [];
  for (let i = 0; i < bucket.length; i++)
    for (let j = i + 1; j < bucket.length; j++)
      pairs.push({ ids: [bucket[i].id, bucket[j].id].sort().join('|'), d: subsetDispersion([bucket[i], bucket[j]], semantics.dissimilarity) });
  pairs.sort((x, y) => y.d - x.d);
  topKAllowed.set(key, new Set(pairs.slice(0, DISPERSION_TOP_K).map(p => p.ids)));
}
let semDispSum = 0, randDispSum = 0;
const RUNS = 300;
for (let run = 0; run < RUNS; run++) {
  const sem = selectQuizQuestions(pool, 'quick', semantics);
  const rnd = selectQuizQuestions(pool, 'quick');
  for (const key of buckets.keys()) {
    const [ax, pole] = key.split(':');
    const sPair = sem.filter(q => q.axisId === ax && q.agreePole === pole);
    const rPair = rnd.filter(q => q.axisId === ax && q.agreePole === pole);
    const ids = sPair.map(q => q.id).sort().join('|');
    if (!topKAllowed.get(key).has(ids)) assert(false, `11.8 ${key} pair ${ids} is within top-${DISPERSION_TOP_K} dispersion`);
    semDispSum += subsetDispersion(sPair, semantics.dissimilarity);
    randDispSum += subsetDispersion(rPair, semantics.dissimilarity);
  }
}
const semMean = semDispSum / (RUNS * buckets.size);
const rndMean = randDispSum / (RUNS * buckets.size);
assert(true, `11.8 All semantic picks lie within the top-${DISPERSION_TOP_K} most dispersed pairs per bucket`);
assert(semMean > rndMean, `11.8 Mean within-bucket δ: semantic ${semMean.toFixed(4)} > random ${rndMean.toFixed(4)} (+${(((semMean / rndMean) - 1) * 100).toFixed(1)}%)`);

// 11.9 Acquiescence immunity still holds on semantically selected quick quizzes
const quickSem = selectQuizQuestions(pool, 'quick', semantics);
const agreeAll = scoreQuiz(quickSem.map(q => ({ questionId: q.id, answerValue: LIKERT_VALUES.STRONGLY_AGREE })), quickSem, axes);
assert(Object.values(agreeAll.userVector).every(v => v === 50.0), '11.9 Acquiescence immunity preserved on semantic quick mode (all axes 50.0)');

// 11.3 Graceful fallback: null / malformed semantics behave exactly like v1
for (const bad of [null, {}, { dissimilarity: {} }]) {
  const q = selectQuizQuestions(pool, 'quick', bad);
  const counts = {};
  for (const it of q) { counts[it.axisId] ??= { LEFT: 0, RIGHT: 0 }; counts[it.axisId][it.agreePole]++; }
  assert(q.length === 24 && Object.values(counts).every(c => c.LEFT === 2 && c.RIGHT === 2),
    `11.3 Fallback with semantics=${JSON.stringify(bad)} → valid v1 quick quiz`);
}

console.log(`\n>>> SUITE 11: ${passed} / ${passed} SEMANTIC LAYER TESTS PASSED <<<`);
