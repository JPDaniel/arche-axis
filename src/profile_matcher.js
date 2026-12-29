/**
 * Archetypal Compass — Profile Matching & Diagnostic Engine
 * Module 5 of the production belt.
 * 
 * Implements the 4-part geometric compatibility matcher,
 * catalog ranking, sub-archetype pinpointer, and inner tension detector.
 */

export const SCORING_WEIGHTS = Object.freeze({
  AXIS: 0.42,
  DIRECTION: 0.33,
  MAGNITUDE: 0.18,
  OUTLIER: 0.07
});

const CENTER = 50.0;
const AXIS_SPREAD = 50.0;
const OPPOSITE_MAX_PENALTY = 0.45;
const OPPOSITE_SPREAD = 25.0;
const DIRECTION_AUGMENT_RADIUS = 8.0;
const OUTLIER_FULL_SPREAD = 100.0;
const OUTLIER_EXPONENT = 2.5;

/**
 * Calculates geometric compatibility between a user vector and a target vector.
 * Returns a score between 0.0% and 100.0%.
 * 
 * @param {Record<string, number>} userVector 
 * @param {Record<string, number>} targetVector 
 * @param {string[]} axisIds 
 * @returns {number}
 */
export function calculateCompatibility(userVector, targetVector, axisIds) {
  const sAxis = axisSimilarity(userVector, targetVector, axisIds);
  const sDir = directionSimilarity(userVector, targetVector, axisIds);
  const sMag = magnitudeSimilarity(userVector, targetVector, axisIds);
  const sOut = outlierSimilarity(userVector, targetVector, axisIds);

  const rawScore = 
    SCORING_WEIGHTS.AXIS * sAxis +
    SCORING_WEIGHTS.DIRECTION * sDir +
    SCORING_WEIGHTS.MAGNITUDE * sMag +
    SCORING_WEIGHTS.OUTLIER * sOut;

  return round1(clamp(rawScore));
}

function axisSimilarity(user, target, axisIds) {
  let sum = 0;
  for (const id of axisIds) {
    const uVal = user[id] ?? CENTER;
    const tVal = target[id] ?? CENTER;
    const diff = Math.abs(uVal - tVal);
    let sim = Math.max(0.0, 1.0 - Math.pow(diff / AXIS_SPREAD, 2));

    // Opposite-side penalty if user and target sit on opposite sides of 50.0
    if ((uVal - CENTER) * (tVal - CENTER) < 0.0) {
      const uSide = Math.abs(uVal - CENTER);
      const tSide = Math.abs(tVal - CENTER);
      const penalty = OPPOSITE_MAX_PENALTY *
        Math.tanh(uSide / OPPOSITE_SPREAD) *
        Math.tanh(tSide / OPPOSITE_SPREAD);
      sim *= (1.0 - penalty);
    }
    sum += sim;
  }
  return (100.0 * sum) / axisIds.length;
}

function directionSimilarity(user, target, axisIds) {
  let dot = 0.0;
  let uNormSq = 0.0;
  let tNormSq = 0.0;

  for (const id of axisIds) {
    const uCent = (user[id] ?? CENTER) - CENTER;
    const tCent = (target[id] ?? CENTER) - CENTER;
    dot += uCent * tCent;
    uNormSq += uCent * uCent;
    tNormSq += tCent * tCent;
  }

  // Augmented cosine: smooths out noisy vectors near center (50.0 origin)
  const augment = axisIds.length * DIRECTION_AUGMENT_RADIUS * DIRECTION_AUGMENT_RADIUS;
  const cosine = (dot + augment) / Math.sqrt((uNormSq + augment) * (tNormSq + augment));
  return CENTER + CENTER * cosine;
}

function magnitudeSimilarity(user, target, axisIds) {
  const avgDist = (vec) => 
    axisIds.reduce((sum, id) => sum + Math.abs((vec[id] ?? CENTER) - CENTER), 0.0) / axisIds.length;
  const uDist = avgDist(user);
  const tDist = avgDist(target);
  return 100.0 - 2.0 * Math.abs(uDist - tDist);
}

function outlierSimilarity(user, target, axisIds) {
  let maxDiff = 0.0;
  for (const id of axisIds) {
    const diff = Math.abs((user[id] ?? CENTER) - (target[id] ?? CENTER));
    if (diff > maxDiff) maxDiff = diff;
  }
  return 100.0 * Math.max(0.0, 1.0 - Math.pow(maxDiff / OUTLIER_FULL_SPREAD, OUTLIER_EXPONENT));
}

/**
 * Matches a user vector against the entire catalog of 12 Master Archetypes and 48 Sub-archetypes.
 * 
 * @param {Record<string, number>} userVector 
 * @param {Array} catalog - Array of archetype objects loaded from archetype_profiles.json
 * @param {Array} axes - Array of axis objects from axes.json
 * @returns {{
 *   primary: object,
 *   secondary: object,
 *   shadow: object,
 *   dominantSubArchetype: object,
 *   rankedMasterArchetypes: Array<object>,
 *   allSubArchetypesRanked: Array<object>,
 *   tensions: Array<object>
 * }}
 */
export function matchProfile(userVector, catalog, axes) {
  const axisIds = axes.map(a => a.id);

  // 1. Score and rank all 12 Master Archetypes
  const rankedMasters = catalog.map(master => {
    const score = calculateCompatibility(userVector, master.vector, axisIds);
    return {
      id: master.id,
      code: master.code,
      name: master.name,
      quadrant: master.quadrant,
      traits: master.traits,
      compatibility: score,
      vector: master.vector,
      subArchetypes: master.subArchetypes
    };
  }).sort((a, b) => b.compatibility - a.compatibility);

  // 2. Score all 48 Sub-archetypes
  const allSubArchetypes = [];
  for (const master of catalog) {
    for (const sub of master.subArchetypes) {
      const score = calculateCompatibility(userVector, sub.vector, axisIds);
      allSubArchetypes.push({
        id: sub.id,
        code: sub.code,
        name: sub.name,
        masterClass: master.name,
        masterCode: master.code,
        compatibility: score,
        vector: sub.vector
      });
    }
  }
  allSubArchetypes.sort((a, b) => b.compatibility - a.compatibility);

  // Dominant sub-archetype within the primary master class
  const primaryMaster = rankedMasters[0];
  const primarySubCandidates = allSubArchetypes.filter(s => s.masterCode === primaryMaster.code);
  const dominantSubInPrimary = primarySubCandidates[0] || allSubArchetypes[0];

  // 3. Detect Inner Tensions / Paradoxes
  const tensions = detectInnerTensions(userVector, catalog, axes);

  return {
    primary: primaryMaster,
    secondary: rankedMasters[1],
    shadow: rankedMasters[rankedMasters.length - 1], // Lowest compatibility
    dominantSubArchetype: dominantSubInPrimary,
    overallBestSubArchetype: allSubArchetypes[0],
    rankedMasterArchetypes: rankedMasters,
    allSubArchetypesRanked: allSubArchetypes,
    tensions
  };
}

/**
 * Identifies paradoxical pairs of traits where the user combines attitudes that rarely coexist in the catalog.
 */
export function detectInnerTensions(userVector, catalog, axes) {
  const tensions = [];
  const MIN_LEAN = 15.0; // User must lean at least 15 points away from 50.0 on both axes

  const axisIds = axes.map(a => a.id);
  const axisMap = new Map(axes.map(a => [a.id, a]));

  for (let i = 0; i < axisIds.length; i++) {
    for (let j = i + 1; j < axisIds.length; j++) {
      const ax1 = axisIds[i];
      const ax2 = axisIds[j];

      const u1 = userVector[ax1] ?? CENTER;
      const u2 = userVector[ax2] ?? CENTER;

      const lean1 = u1 - CENTER;
      const lean2 = u2 - CENTER;

      if (Math.abs(lean1) < MIN_LEAN || Math.abs(lean2) < MIN_LEAN) continue;

      // Calculate Pearson correlation of these two axes across the catalog
      let sum1 = 0, sum2 = 0, sum1Sq = 0, sum2Sq = 0, prodSum = 0;
      const n = catalog.length;

      for (const item of catalog) {
        const v1 = (item.vector[ax1] ?? CENTER) - CENTER;
        const v2 = (item.vector[ax2] ?? CENTER) - CENTER;
        sum1 += v1;
        sum2 += v2;
        sum1Sq += v1 * v1;
        sum2Sq += v2 * v2;
        prodSum += v1 * v2;
      }

      const num = n * prodSum - sum1 * sum2;
      const den = Math.sqrt((n * sum1Sq - sum1 * sum1) * (n * sum2Sq - sum2 * sum2));
      const correlation = den !== 0 ? num / den : 0;

      // Tension criteria: catalog has strong positive correlation (r >= 0.40),
      // but user exhibits opposing signs (lean1 * lean2 < 0)
      if (correlation >= 0.40 && (lean1 * lean2) < 0) {
        const axisObj1 = axisMap.get(ax1);
        const axisObj2 = axisMap.get(ax2);
        const pole1 = lean1 > 0 ? axisObj1.rightPole : axisObj1.leftPole;
        const pole2 = lean2 > 0 ? axisObj2.rightPole : axisObj2.leftPole;

        tensions.push({
          axis1: ax1,
          axis2: ax2,
          pole1,
          pole2,
          correlation: round1(correlation),
          description: `Combines high ${pole1} with high ${pole2}, defying the typical catalog tendency.`
        });
      }
    }
  }

  return tensions;
}

function clamp(val) {
  return Math.max(0.0, Math.min(100.0, val));
}

function round1(val) {
  return Math.round(val * 10.0) / 10.0;
}
