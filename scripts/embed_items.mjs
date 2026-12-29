/**
 * Archetypal Compass — Semantic Item Audit (conrep Phase 0)
 *
 * Offline build-time script. Embeds all 48 Likert statements (EN + PT-BR) with a
 * multilingual sentence encoder and produces:
 *   1. data/item_semantics.json  — within-bucket dyadic dissimilarities used by the
 *      max-dispersion quick-mode selector (runtime needs NO model).
 *   2. docs/item_semantic_audit.md — human-readable validity audit (axis loading,
 *      pole consistency, redundancy, cross-lingual drift).
 *
 * Method (Durstewitz, 2026 — concept-vector-rep):
 *   v = e / ||e||₂           (L2-normalised sentence embedding)
 *   δ(i,j) = (1 − vᵢ·vⱼ) / 2  (normalised cosine dissimilarity ∈ [0,1])
 *
 * Usage:  node scripts/embed_items.mjs
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { pipeline } from '@huggingface/transformers';
import { STATEMENTS } from '../src/i18n.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const MODEL_ID = 'Xenova/paraphrase-multilingual-MiniLM-L12-v2';

// Audit thresholds
const WEAK_AXIS_MARGIN = 0.02;   // own-axis loading must beat best other axis by this much
const REDUNDANT_DELTA = 0.10;    // δ below this (cos > 0.80) → near-duplicate items
const DRIFT_MAD_K = 2.5;         // EN↔PT cosine below median − k·(1.4826·MAD) → translation drift
// Note: pole margin is reported but NOT flagged — sentence encoders capture topic, not stance,
// so pole consistency from embeddings performs at chance level (verified on this pool).

const readJson = (rel) =>
  JSON.parse(fs.readFileSync(path.join(ROOT, rel), 'utf8').replace(/^\uFEFF/, ''));

const dot = (a, b) => a.reduce((s, x, k) => s + x * b[k], 0);
const norm = (a) => { const n = Math.sqrt(dot(a, a)); return a.map(x => x / n); };
const delta = (a, b) => (1 - dot(a, b)) / 2;
const centroid = (vecs) => norm(vecs[0].map((_, k) => vecs.reduce((s, v) => s + v[k], 0) / vecs.length));
const r4 = (x) => Math.round(x * 10000) / 10000;

async function main() {
  const pool = readJson('data/questions_pool.json');
  const axes = readJson('data/axes.json');
  const ptText = STATEMENTS.pt;

  console.log(`Loading encoder ${MODEL_ID} ...`);
  const extractor = await pipeline('feature-extraction', MODEL_ID, { dtype: 'q8' });

  const encode = async (texts) => {
    const out = await extractor(texts, { pooling: 'mean', normalize: true });
    return out.tolist().map(norm);
  };

  console.log(`Encoding ${pool.length} statements × 2 languages ...`);
  const enVecs = await encode(pool.map(q => q.text));
  const ptVecs = await encode(pool.map(q => ptText[q.id] ?? q.text));

  // Language-neutral item representation: renormalised mean of EN + PT vectors
  const items = pool.map((q, i) => ({
    ...q,
    en: enVecs[i],
    pt: ptVecs[i],
    v: centroid([enVecs[i], ptVecs[i]]),
    crossLingualCos: dot(enVecs[i], ptVecs[i])
  }));

  // ---- 1. Within-bucket dyadic dissimilarities (axis × pole) ----
  const dissimilarity = {};
  const redundant = [];
  for (const a of items) {
    for (const b of items) {
      if (a.id >= b.id || a.axisId !== b.axisId) continue;
      const d = r4(delta(a.v, b.v));
      if (a.agreePole === b.agreePole) dissimilarity[`${a.id}|${b.id}`] = d;
      if (d < REDUNDANT_DELTA) redundant.push({ a: a.id, b: b.id, d, samePole: a.agreePole === b.agreePole });
    }
  }

  // ---- 2. Item validity audit (leave-one-out centroids) ----
  const median = (xs) => { const s = [...xs].sort((a, b) => a - b); const m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
  const clCos = items.map(it => it.crossLingualCos);
  const clMed = median(clCos);
  const clMad = 1.4826 * median(clCos.map(c => Math.abs(c - clMed)));
  const LANG_DRIFT_COS = r4(clMed - DRIFT_MAD_K * clMad);

  const audit = items.map(it => {
    const others = items.filter(o => o.id !== it.id);
    const axisLoading = {};
    for (const ax of axes) {
      const group = others.filter(o => o.axisId === ax.id).map(o => o.v);
      axisLoading[ax.id] = r4(dot(it.v, centroid(group)));
    }
    const own = axisLoading[it.axisId];
    const [bestOther, bestOtherVal] = Object.entries(axisLoading)
      .filter(([k]) => k !== it.axisId)
      .sort((x, y) => y[1] - x[1])[0];

    const samePole = others.filter(o => o.axisId === it.axisId && o.agreePole === it.agreePole).map(o => o.v);
    const oppPole = others.filter(o => o.axisId === it.axisId && o.agreePole !== it.agreePole).map(o => o.v);
    const poleMargin = r4(dot(it.v, centroid(samePole)) - dot(it.v, centroid(oppPole)));

    const flags = [];
    if (bestOtherVal > own) flags.push('OFF_AXIS');
    if (own - bestOtherVal < WEAK_AXIS_MARGIN && bestOtherVal <= own) flags.push('WEAK_AXIS');
    if (it.crossLingualCos < LANG_DRIFT_COS) flags.push('LANG_DRIFT');

    return {
      id: it.id,
      axisId: it.axisId,
      agreePole: it.agreePole,
      ownAxisLoading: own,
      strongestOtherAxis: bestOther,
      strongestOtherLoading: bestOtherVal,
      axisMargin: r4(own - bestOtherVal),
      poleMargin,
      crossLingualCos: r4(it.crossLingualCos),
      flags
    };
  });

  // ---- 3. Write runtime artefact ----
  const artefact = {
    schema: 'arche-item-semantics/1',
    model: MODEL_ID,
    metric: 'normalized_cosine_dissimilarity',
    generatedAt: new Date().toISOString(),
    thresholds: { weakAxisMargin: WEAK_AXIS_MARGIN, redundantDelta: REDUNDANT_DELTA, langDriftCos: LANG_DRIFT_COS },
    dissimilarity,
    audit
  };
  fs.writeFileSync(path.join(ROOT, 'data/item_semantics.json'), JSON.stringify(artefact, null, 2) + '\n', 'utf8');
  console.log(`✓ Wrote data/item_semantics.json (${Object.keys(dissimilarity).length} bucket dyads)`);

  // ---- 4. Write human-readable report ----
  const flagged = audit.filter(a => a.flags.length);
  const axisLabel = Object.fromEntries(axes.map(a => [a.id, a]));
  const poleName = (a) => a.agreePole === 'LEFT' ? axisLabel[a.axisId].leftPole : axisLabel[a.axisId].rightPole;
  const textOf = Object.fromEntries(pool.map(q => [q.id, q.text]));

  let md = `# Semantic Item Audit\n\n`;
  md += `> Generated by \`scripts/embed_items.mjs\` on ${artefact.generatedAt}  \n`;
  md += `> Encoder: \`${MODEL_ID}\` (EN + PT-BR averaged). Metric: δ = (1 − cos)/2.\n\n`;
  md += `## Summary\n\n| Metric | Value |\n|---|---|\n`;
  md += `| Items audited | ${audit.length} |\n| Items flagged | ${flagged.length} |\n`;
  for (const f of ['OFF_AXIS', 'WEAK_AXIS', 'LANG_DRIFT']) {
    md += `| \`${f}\` | ${audit.filter(a => a.flags.includes(f)).length} |\n`;
  }
  md += `| Near-duplicate pairs (δ < ${REDUNDANT_DELTA}) | ${redundant.length} |\n`;
  md += `| Items with negative pole margin (info only) | ${audit.filter(a => a.poleMargin < 0).length} |\n\n`;

  md += `## Flag meanings\n\n`;
  md += `- **OFF_AXIS**: the item is semantically closer to another axis's statements than to its own.\n`;
  md += `- **WEAK_AXIS**: own-axis loading beats the next axis by < ${WEAK_AXIS_MARGIN}.\n`;
  md += `- **LANG_DRIFT**: EN↔PT cosine < ${LANG_DRIFT_COS} (robust outlier: median ${r4(clMed)} − ${DRIFT_MAD_K}·MAD). The PT text likely says something different from the EN text.\n`;
  md += `- *Pole margin* (info only): similarity to same-pole minus opposite-pole statements. This is not a flag, because encoders capture topic rather than stance; values near chance are expected.\n\n`;

  md += `## Per-axis loading table\n\n| Axis | Mean own loading | Mean margin | Flagged |\n|---|---|---|---|\n`;
  for (const ax of axes) {
    const g = audit.filter(a => a.axisId === ax.id);
    const mean = (k) => (g.reduce((s, a) => s + a[k], 0) / g.length).toFixed(3);
    md += `| ${ax.id} | ${mean('ownAxisLoading')} | ${mean('axisMargin')} | ${g.filter(a => a.flags.length).length}/8 |\n`;
  }

  md += `\n## Flagged items\n\n`;
  if (!flagged.length) md += `_None._\n`;
  else {
    md += `| Item | Pole | Flags | Own | Strongest other | Axis margin | Pole margin | EN↔PT | Text |\n|---|---|---|---|---|---|---|---|---|\n`;
    for (const a of flagged.sort((x, y) => x.axisMargin - y.axisMargin)) {
      md += `| \`${a.id}\` | ${poleName(a)} | ${a.flags.join(', ')} | ${a.ownAxisLoading} | ${a.strongestOtherAxis} (${a.strongestOtherLoading}) | ${a.axisMargin} | ${a.poleMargin} | ${a.crossLingualCos} | ${textOf[a.id]} |\n`;
    }
  }

  md += `\n## Near-duplicate pairs\n\n`;
  if (!redundant.length) md += `_None._\n`;
  else {
    md += `| Pair | δ | Same pole? |\n|---|---|---|\n`;
    for (const r of redundant.sort((x, y) => x.d - y.d)) md += `| \`${r.a}\` ↔ \`${r.b}\` | ${r.d} | ${r.samePole ? 'yes' : 'no'} |\n`;
  }

  fs.mkdirSync(path.join(ROOT, 'docs'), { recursive: true });
  fs.writeFileSync(path.join(ROOT, 'docs/item_semantic_audit.md'), md, 'utf8');
  console.log(`✓ Wrote docs/item_semantic_audit.md (${flagged.length} flagged, ${redundant.length} near-duplicates)`);
}

main().catch(err => { console.error(err); process.exit(1); });
