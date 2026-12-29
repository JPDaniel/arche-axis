import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { selectQuizQuestions, scoreQuiz, LIKERT_VALUES } from '../src/quiz_engine.js';
import { matchProfile, calculateCompatibility, detectInnerTensions } from '../src/profile_matcher.js';
import { UI_STRINGS, AXIS_TRANSLATIONS, ARCHETYPE_TRANSLATIONS, STATEMENTS } from '../src/i18n.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function readJsonClean(relPath) {
  const fullPath = path.resolve(__dirname, relPath);
  const raw = fs.readFileSync(fullPath, 'utf8').replace(/^\uFEFF/, '');
  return JSON.parse(raw);
}

const axes = readJsonClean('../data/axes.json');
const pool = readJsonClean('../data/questions_pool.json');
const catalog = readJsonClean('../data/archetype_profiles.json');

console.log("======================================================================");
console.log("        ARCHETYPAL COMPASS: COMPREHENSIVE AUTOMATED HARD TEST SUITE");
console.log("======================================================================\n");

let passedCount = 0;
let totalCount = 0;

function assert(condition, testName) {
  totalCount++;
  if (!condition) {
    console.error(`❌ [FAIL] ${testName}`);
    process.exit(1);
  } else {
    passedCount++;
    console.log(`✓ [PASS] ${testName}`);
  }
}

// -------------------------------------------------------------
// SUITE 1: DATA LAYER INTEGRITY
// -------------------------------------------------------------
console.log("\n--- SUITE 1: DATA LAYER INTEGRITY ---");
assert(axes.length === 6, "Suite 1.1: Exactly 6 axes exist");
const axisIds = new Set(axes.map(a => a.id));
assert(axisIds.size === 6, "Suite 1.1: 6 unique axis IDs");

assert(pool.length === 48, "Suite 1.2: Exactly 48 statements exist");
const byAxisCounts = {};
pool.forEach(q => {
  if (!byAxisCounts[q.axisId]) byAxisCounts[q.axisId] = { LEFT: 0, RIGHT: 0 };
  byAxisCounts[q.axisId][q.agreePole]++;
});
Object.entries(byAxisCounts).forEach(([ax, c]) => {
  assert(c.LEFT === 4 && c.RIGHT === 4, `Suite 1.2: Axis ${ax} is balanced (4 LEFT / 4 RIGHT)`);
});

assert(catalog.length === 12, "Suite 1.3: Exactly 12 master archetypes in catalog");
let totalSubs = 0;
catalog.forEach(m => {
  totalSubs += m.subArchetypes.length;
  Object.values(m.vector).forEach(val => {
    assert(val >= 0 && val <= 100, `Suite 1.3: Master ${m.id} vector value ${val} within [0, 100]`);
  });
});
assert(totalSubs === 48, "Suite 1.3: Exactly 48 sub-archetypes cataloged (4 per master)");

// -------------------------------------------------------------
// SUITE 2: QUIZ ENGINE, BALANCING & ACQUIESCENCE IMMUNITY
// -------------------------------------------------------------
console.log("\n--- SUITE 2: QUIZ ENGINE & BIAS IMMUNITY ---");
const quickQ = selectQuizQuestions(pool, 'quick');
assert(quickQ.length === 24, "Suite 2.1: Quick mode selects exactly 24 questions");
const quickByAxis = {};
quickQ.forEach(q => {
  if (!quickByAxis[q.axisId]) quickByAxis[q.axisId] = { LEFT: 0, RIGHT: 0 };
  quickByAxis[q.axisId][q.agreePole]++;
});
Object.entries(quickByAxis).forEach(([ax, c]) => {
  assert(c.LEFT === 2 && c.RIGHT === 2, `Suite 2.1: Quick mode axis ${ax} is balanced (2 LEFT / 2 RIGHT)`);
});

const completeQ = selectQuizQuestions(pool, 'complete');
assert(completeQ.length === 48, "Suite 2.1: Complete mode selects exactly 48 questions");

// Acquiescence Bias (All 1.0)
const allAgree = completeQ.map(q => ({ questionId: q.id, answerValue: LIKERT_VALUES.STRONGLY_AGREE }));
const acquiesceResult = scoreQuiz(allAgree, completeQ, axes);
Object.entries(acquiesceResult.userVector).forEach(([ax, val]) => {
  assert(val === 50.0, `Suite 2.2: Acquiescence bias immunity on axis ${ax} (exact 50.0)`);
});

// Neutral (All 0.5)
const allNeutral = completeQ.map(q => ({ questionId: q.id, answerValue: LIKERT_VALUES.NEUTRAL }));
const neutralResult = scoreQuiz(allNeutral, completeQ, axes);
Object.entries(neutralResult.userVector).forEach(([ax, val]) => {
  assert(val === 50.0, `Suite 2.3: All-neutral score on axis ${ax} (exact 50.0)`);
});

// -------------------------------------------------------------
// SUITE 3: PROFILE MATCHER & GEOMETRIC FORMULA
// -------------------------------------------------------------
console.log("\n--- SUITE 3: PROFILE MATCHER & GEOMETRIC FORMULA ---");
const alchemist = catalog.find(c => c.id === 'alchemist');
const selfMatch = calculateCompatibility(alchemist.vector, alchemist.vector, axes.map(a => a.id));
assert(selfMatch === 100.0, "Suite 3.1: Perfect self-similarity produces exact 100.0%");

const paradoxVector = { identity: 0.0, order: 0.0, action: 100.0, cognition: 0.0, expression: 100.0, horizon: 0.0 };
const tensions = detectInnerTensions(paradoxVector, catalog, axes);
assert(tensions.length > 0, `Suite 3.2: Paradox detector isolated ${tensions.length} psychological tensions`);

// Sub-archetype pinpointing & Shadow archetype isolation
const scientistVector = {
  identity: 20.0,
  order: 25.0,
  action: 40.0,
  cognition: 10.0,
  expression: 70.0,
  horizon: 15.0
};
const scientistMatch = matchProfile(scientistVector, catalog, axes);
assert(scientistMatch.primary.id === 'alchemist', `Suite 3.3: Master archetype pinpointing matched Alchemist (${scientistMatch.primary.compatibility}%)`);
assert(scientistMatch.dominantSubArchetype.id === 'scientist', `Suite 3.3: Sub-archetype pinpointing isolated Scientist (${scientistMatch.dominantSubArchetype.compatibility}%)`);
assert(
  Boolean(scientistMatch.shadow?.id) && scientistMatch.shadow.compatibility < scientistMatch.primary.compatibility,
  `Suite 3.4: Shadow archetype isolated (${scientistMatch.shadow?.id} at ${scientistMatch.shadow?.compatibility}% < ${scientistMatch.primary.compatibility}%)`
);

// -------------------------------------------------------------
// SUITE 4: END-TO-END PERSONA SIMULATIONS (ALL 4 QUADRANTS)
// -------------------------------------------------------------
console.log("\n--- SUITE 4: PERSONA SIMULATIONS (ALL 4 QUADRANTS) ---");
function simulate(pickFn) {
  const answers = completeQ.map(q => ({ questionId: q.id, answerValue: pickFn(q) }));
  const scored = scoreQuiz(answers, completeQ, axes);
  return matchProfile(scored.userVector, catalog, axes);
}

// 1. REBEL (Liberty)
const rebelMatch = simulate(q => {
  if (q.axisId === 'order') return q.agreePole === 'RIGHT' ? 1.0 : 0.0;
  if (q.axisId === 'horizon') return q.agreePole === 'LEFT' ? 1.0 : 0.0;
  if (q.axisId === 'action') return q.agreePole === 'LEFT' ? 1.0 : 0.0;
  if (q.axisId === 'identity') return q.agreePole === 'LEFT' ? 1.0 : 0.0;
  return 0.5;
});
assert(rebelMatch.primary.id === 'rebel', `Suite 4.1: Rebel simulation matched Rebel (${rebelMatch.primary.compatibility}%)`);
assert(rebelMatch.primary.quadrant === 'Liberty', "Suite 4.1: Rebel placed in Liberty quadrant");

// 2. ALTRUIST (Collectivity)
const altruistMatch = simulate(q => {
  if (q.axisId === 'identity') return q.agreePole === 'RIGHT' ? 1.0 : 0.0;
  if (q.axisId === 'action') return q.agreePole === 'RIGHT' ? 1.0 : 0.0;
  if (q.axisId === 'expression') return q.agreePole === 'RIGHT' ? 1.0 : 0.0;
  return 0.5;
});
assert(altruistMatch.primary.id === 'altruist', `Suite 4.2: Altruist simulation matched Altruist (${altruistMatch.primary.compatibility}%)`);
assert(altruistMatch.primary.quadrant === 'Collectivity', "Suite 4.2: Altruist placed in Collectivity quadrant");

// 3. RULER (Regularity)
const rulerMatch = simulate(q => {
  if (q.axisId === 'order') return q.agreePole === 'LEFT' ? 1.0 : 0.0;
  if (q.axisId === 'action') return q.agreePole === 'LEFT' ? 1.0 : 0.0;
  if (q.axisId === 'horizon') return q.agreePole === 'RIGHT' ? 1.0 : 0.0;
  return 0.5;
});
assert(rulerMatch.primary.id === 'ruler', `Suite 4.3: Ruler simulation matched Ruler (${rulerMatch.primary.compatibility}%)`);
assert(rulerMatch.primary.quadrant === 'Regularity', "Suite 4.3: Ruler placed in Regularity quadrant");

// 4. ALCHEMIST (Singularity)
const alchemistMatch = simulate(q => {
  if (q.axisId === 'identity') return q.agreePole === 'LEFT' ? 1.0 : 0.0;
  if (q.axisId === 'cognition') return q.agreePole === 'LEFT' ? 1.0 : 0.0;
  if (q.axisId === 'horizon') return q.agreePole === 'LEFT' ? 1.0 : 0.0;
  return 0.5;
});
assert(alchemistMatch.primary.id === 'alchemist', `Suite 4.4: Alchemist simulation matched Alchemist (${alchemistMatch.primary.compatibility}%)`);
assert(alchemistMatch.primary.quadrant === 'Singularity', "Suite 4.4: Alchemist placed in Singularity quadrant");

// -------------------------------------------------------------
// SUITE 5: BILINGUAL I18N DICTIONARY COMPLETENESS
// -------------------------------------------------------------
console.log("\n--- SUITE 5: BILINGUAL I18N DICTIONARY COMPLETENESS ---");
assert(Object.keys(STATEMENTS.pt).length === 48, "Suite 5.1: Exactly 48 Portuguese statements translated");
assert(Object.keys(ARCHETYPE_TRANSLATIONS.pt).length === 12, "Suite 5.2: All 12 master archetypes translated in Portuguese");
assert(Object.keys(AXIS_TRANSLATIONS.pt).length === 6, "Suite 5.3: All 6 axes and 12 poles translated in Portuguese");
assert(Object.keys(UI_STRINGS.pt).length >= 25, "Suite 5.4: Portuguese UI dictionary covers all key interfaces");

console.log("\n======================================================================");
console.log(` >>> TOTAL SCORECARD: ${passedCount} / ${totalCount} TESTS PASSED (100% SUCCESS) <<<`);
console.log("======================================================================\n");
