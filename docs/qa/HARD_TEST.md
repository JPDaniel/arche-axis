# Hard Testing Manual & Quality Assurance Playbook: Archetypal Compass

> **Document:** Comprehensive Hard-Test Manual  
> **Target Application:** Archetypal Compass Self-Knowledge Engine  
> **Purpose:** Step-by-step validation protocol to hard test every subsystem, engine algorithm, mathematical model, UI component, and state transition in the application.

---

## Testing Matrix Overview

| Test Suite | Target Component | Method | Criticality |
| :--- | :--- | :--- | :--- |
| **Suite 1** | Mathematical & Psychometric Data Layer | Automated Script | Blocker |
| **Suite 2** | Quiz Engine, Slicing & Polarity Balancing | Automated Unit Tests | Blocker |
| **Suite 3** | Profile Matcher & Geometric Diagnostic Formula | Automated Simulations | Blocker |
| **Suite 4** | Coordinate Calibration & Persona Differentiation | Automated End-to-End Persona | Blocker |
| **Suite 5** | Bilingual Internationalization Engine (EN ↔ PT-BR) | Automated & Interactive | High |
| **Suite 6** | State Persistence, URL Hydration & Route Cleansing | Browser & State Simulation | High |
| **Suite 7** | Interactive Runner, Keyboard Navigation & Likert | Visual & Keyboard QA | High |
| **Suite 8** | Visual Compass Wheel Geometry & Reticle Mapping | Geometry & SVG Inspection | High |
| **Suite 9** | Dual-Pole Proportional Meter Visualization | Visual & CSS Render Check | High |
| **Suite 10** | 9:16 Social Story Card Export Engine | Canvas & Image Download QA | High |
| **Suite 11** | Semantic Item Layer (conrep Phase 0) | Automated Dispersion & Fallback | Blocker |

---

## Suite 1: Mathematical & Psychometric Data Layer

### Task 1.1: Axis Schema & Polarity Definition Validation
* **Action:** Inspect `data/axes.json` to verify schema integrity:
  1. Exactly 6 axes exist (`identity`, `order`, `action`, `cognition`, `expression`, `horizon`).
  2. Each axis has unique non-empty `id`, `label`, `leftPole`, `rightPole`, `leftColor`, and `rightColor`.
* **Verification Command:**
  ```bash
  node --input-type=module -e "
  import fs from 'node:fs';
  const axes = JSON.parse(fs.readFileSync('./data/axes.json', 'utf8').replace(/^\uFEFF/, ''));
  if (axes.length !== 6) throw new Error('Expected 6 axes, got: ' + axes.length);
  const ids = new Set(axes.map(a => a.id));
  if (ids.size !== 6) throw new Error('Duplicate axis IDs found!');
  axes.forEach(a => {
    if (!a.id || !a.label || !a.leftPole || !a.rightPole || !a.leftColor || !a.rightColor) {
      throw new Error('Axis missing required fields: ' + JSON.stringify(a));
    }
  });
  console.log('✓ Suite 1.1 Passed: 6 axes schema valid.');
  "
  ```
* **Expected Outcome:** `✓ Suite 1.1 Passed: 6 axes schema valid.` with zero errors.

### Task 1.2: Statement Pool Polarity Balance (Acquiescence Immunity)
* **Action:** Inspect `data/questions_pool.json`:
  1. Exactly 48 statements exist (8 per axis).
  2. For *every single axis*, exactly 4 statements must have `agreePole: "LEFT"` and 4 must have `agreePole: "RIGHT"`.
  3. All weights must be valid numbers $> 0.0$.
* **Verification Command:**
  ```bash
  node --input-type=module -e "
  import fs from 'node:fs';
  const pool = JSON.parse(fs.readFileSync('./data/questions_pool.json', 'utf8').replace(/^\uFEFF/, ''));
  if (pool.length !== 48) throw new Error('Expected 48 statements, got: ' + pool.length);
  const byAxis = {};
  pool.forEach(q => {
    if (!byAxis[q.axisId]) byAxis[q.axisId] = { LEFT: 0, RIGHT: 0 };
    byAxis[q.axisId][q.agreePole]++;
  });
  Object.entries(byAxis).forEach(([axis, counts]) => {
    if (counts.LEFT !== 4 || counts.RIGHT !== 4) {
      throw new Error('Axis ' + axis + ' is unbalanced: ' + JSON.stringify(counts));
    }
  });
  console.log('✓ Suite 1.2 Passed: 48 statements strictly balanced (4 Left / 4 Right per axis).');
  "
  ```
* **Expected Outcome:** Strict 50/50 balance across all 6 axes.

### Task 1.3: Archetype Catalog Vector Bounds & Completeness
* **Action:** Inspect `data/archetype_profiles.json`:
  1. Exactly 12 Master Archetypes exist (`01A` through `12A`).
  2. Exactly 48 Sub-Archetypes exist (exactly 4 sub-archetypes per master).
  3. Every 6D vector must have values strictly bounded between $0.0$ and $100.0$.
* **Verification Command:**
  ```bash
  node --input-type=module -e "
  import fs from 'node:fs';
  const catalog = JSON.parse(fs.readFileSync('./data/archetype_profiles.json', 'utf8').replace(/^\uFEFF/, ''));
  if (catalog.length !== 12) throw new Error('Expected 12 master archetypes, got: ' + catalog.length);
  let totalSubs = 0;
  catalog.forEach(m => {
    if (!m.id || !m.code || !m.name || !m.quadrant || !m.vector) throw new Error('Invalid master: ' + m.id);
    if (!m.subArchetypes || m.subArchetypes.length !== 4) throw new Error('Master ' + m.id + ' does not have 4 subs');
    totalSubs += m.subArchetypes.length;
    Object.entries(m.vector).forEach(([k, v]) => {
      if (typeof v !== 'number' || v < 0 || v > 100) throw new Error('Out of bounds coordinate in ' + m.id + ': ' + k + '=' + v);
    });
    m.subArchetypes.forEach(s => {
      Object.entries(s.vector).forEach(([k, v]) => {
        if (typeof v !== 'number' || v < 0 || v > 100) throw new Error('Out of bounds coordinate in sub ' + s.id + ': ' + k + '=' + v);
      });
    });
  });
  if (totalSubs !== 48) throw new Error('Expected 48 sub-archetypes, got: ' + totalSubs);
  console.log('✓ Suite 1.3 Passed: 12 Masters and 48 Sub-Archetypes validated within [0, 100]^6 bounds.');
  "
  ```
* **Expected Outcome:** 12 Masters, 48 Subs verified within $[0, 100]^6$.

---

## Suite 2: Quiz Engine, Slicing & Polarity Balancing

### Task 2.1: Variant Slicer & Fisher-Yates Shuffler
* **Action:** Run `selectQuizQuestions(pool, 'quick')` and `selectQuizQuestions(pool, 'complete')`.
* **Execution:**
  ```bash
  node tests/hard_test_suite.js
  ```
* **Expected Outcomes:**
  * Quick mode returns exactly 24 questions (2 Left / 2 Right per axis).
  * Complete mode returns exactly 48 questions (4 Left / 4 Right per axis).
  * Adjacent questions must interleave Left and Right agree poles to avoid bias streaks.

### Task 2.2: The Acquiescence Immunity Hard Test
* **Action:** Submit `answerValue = 1.0` (Strongly Agree) to **every single statement**.
* **Mathematical Proof:**
  $$\text{Since } \sum W_{\text{LEFT}} = \sum W_{\text{RIGHT}}, \quad \text{LeftScore} = 1.0, \quad \text{RightScore} = 1.0 - 1.0 = 0.0$$
  $$\text{Mean Score} = \frac{4 \times 1.0 + 4 \times 0.0}{8} = \frac{4.0}{8.0} = 50.0\%$$
* **Expected Outcome:** All 6 axes must evaluate to **exact 50.0%** (Intensity: `Balanced`).

### Task 2.3: The Pure Neutral Hard Test
* **Action:** Submit `answerValue = 0.50` (Neutral) to **every single statement**.
* **Expected Outcome:** All 6 axes must evaluate to **exact 50.0%** (Intensity: `Balanced`).

---

## Suite 3: Profile Matcher & Geometric Diagnostic Formula

### Task 3.1: Perfect Self-Similarity Match (100.0%)
* **Action:** Pass an identical catalog vector (e.g. Alchemist $V_{\text{alchemist}}$) into `calculateCompatibility(V, V)`.
* **Execution:**
  ```bash
  node tests/hard_test_suite.js
  ```
* **Expected Outcome:** Compatibility must be **exact 100.0%** with $0.0\%$ error.

### Task 3.2: 4-Part Geometric Composite Metric
* **Action:** Verify the 4 components of profile similarity:
  1. Manhattan Axis Closeness: $42\%$ weight.
  2. Augmented Cosine Similarity: $33\%$ weight.
  3. Magnitude Closeness: $18\%$ weight.
  4. Outlier Penalty: $7\%$ weight.
* **Expected Outcome:** Any archetype with high cosine similarity but an extreme divergence on a cardinal axis is penalized by the outlier penalty.

### Task 3.3: Paradox & Inner Tension Isolation
* **Action:** Pass a vector with contradictory extremes (e.g. $100\%$ Singularity combined with $100\%$ Receptive posture).
* **Expected Outcome:** `detectInnerTensions()` identifies the tension, labels the two axes, and provides the catalog correlation discrepancy ($r \ge 0.40$).

---

## Suite 4: Coordinate Calibration & Persona Differentiation

### Task 4.1: End-to-End Persona Discrimination Suite
* **Action:** Run the automated end-to-end 4-persona test simulation:
  ```bash
  node tests/hard_test_suite.js
  ```
* **Tested Personas & Expected Matches:**
  1. **The Radical Rebel:**
     * Inputs: $100\%$ Liberty, $100\%$ Vanguard, $100\%$ Assertive, $100\%$ Singularity.
     * **Expected Primary:** `Rebel (05A)` in `Liberty` quadrant ($> 90\%$ compatibility).
     * **Expected Dominant Sub:** `Anarchist (05B)`.
     * **Expected Shadow:** `Inhabitant (09A)`.
  2. **The Caring Altruist:**
     * Inputs: $100\%$ Collectivity, $100\%$ Receptive, $100\%$ Grounded.
     * **Expected Primary:** `Altruist (08A)` in `Collectivity` quadrant ($> 90\%$ compatibility).
     * **Expected Dominant Sub:** `Therapist (08D)`.
     * **Expected Shadow:** `Rebel (05A)`.
  3. **The Sovereign Ruler:**
     * Inputs: $100\%$ Regularity, $100\%$ Assertive, $100\%$ Heritage.
     * **Expected Primary:** `Ruler (11A)` in `Regularity` quadrant ($> 85\%$ compatibility).
     * **Expected Dominant Sub:** `Aristocrat (11B)`.
     * **Expected Shadow:** `Comedian (06A)`.
  4. **The Visionary Alchemist:**
     * Inputs: $100\%$ Singularity, $100\%$ Empirical, $100\%$ Vanguard.
     * **Expected Primary:** `Alchemist (01A)` in `Singularity` quadrant ($> 85\%$ compatibility).
     * **Expected Dominant Sub:** `Futurist (01C)`.
     * **Expected Shadow:** `Altruist (08A)`.
* **Expected Outcome:** $100\%$ discrimination across all 4 quadrants without collapse.

---

## Suite 5: Bilingual Internationalization Engine (EN ↔ PT-BR)

### Task 5.1: Device Language Auto-Detection
* **Action:**
  1. Clear `localStorage.removeItem('arche_lang')`.
  2. In browser with Portuguese locale (`pt-BR`), open `http://localhost:8080`.
* **Expected Outcome:**
  * Title reads: `"Bússola Arquetípica"`.
  * Buttons read: `"Iniciar Avaliação Rápida"` / `"Iniciar Avaliação Completa"`.
  * Language toggle highlights `"PT"`.

### Task 5.2: Instant Language Switching (Zero State Loss)
* **Action:**
  1. Start a quiz and answer 5 questions.
  2. Click the `EN | PT` toggle button in the header.
* **Expected Outcome:**
  * Statements, options, and axis titles toggle between English and Portuguese instantly.
  * Answered questions, current index, and progress bar **remain 100% intact**.

### Task 5.3: URL Language Parameter Override
* **Action:** Open `http://localhost:8080/?lang=en` and `http://localhost:8080/?lang=pt`.
* **Expected Outcome:** Forces English or Portuguese respectively, overwriting device defaults.

---

## Suite 6: State Persistence, URL Hydration & Route Cleansing

### Task 6.1: Progress Auto-Save & Resume
* **Action:**
  1. Start Complete Mode (48 questions).
  2. Answer 10 questions.
  3. Refresh the browser (F5) or navigate to Welcome.
* **Expected Outcome:**
  * Welcome view renders banner: *"10 of 48 questions answered (complete mode)"* (or Portuguese equivalent).
  * Clicking **"Resume"** restores Question 11 with the previous 10 answers intact.

### Task 6.2: URL State Hydration
* **Action:** Navigate directly to:
  `http://localhost:8080/?v=0,100,0,50,50,0`
* **Expected Outcome:**
  * Bypasses welcome view immediately.
  * Hydrates full results for The Rebel ($94.9\%$).
  * Renders 6 dual-pole progress tracks with exact reconstructed percentages.

### Task 6.3: Stale Parameter Route Cleansing
* **Action:** On the results view, click **"Retake Assessment"** or **"Restart Quiz"**.
* **Expected Outcome:**
  * `?v=...` is automatically stripped from the browser URL bar via `history.pushState`.
  * Refreshing the browser returns the user to the Welcome view rather than trapping them in old results.

---

## Suite 7: Interactive Runner, Keyboard Navigation & Likert

### Task 7.1: Keyboard Hotkeys (`1`–`5`)
* **Action:** On any quiz question, press keys `1`, `2`, `3`, `4`, `5` on the physical keyboard.
* **Expected Outcome:**
  * `1` selects *Strongly Disagree*.
  * `2` selects *Disagree*.
  * `3` selects *Neutral*.
  * `4` selects *Agree*.
  * `5` selects *Strongly Agree*.
  * Selected tile illuminates with quadrant glow.
  * Automatically advances after $180$ms ripple acknowledgment.

### Task 7.2: Back Navigation & Answer Modification
* **Action:** Press `Backspace` or `ArrowLeft`, or click the top back arrow button.
* **Expected Outcome:**
  * Returns to the preceding question.
  * Shows the previously selected answer marked with active radio circle.
  * Pressing a new option updates the saved answer and advances.

---

## Suite 8: Visual Compass Wheel Geometry & Reticle Mapping

### Task 8.1: Cardinal Reticle $(X, Y)$ Mathematical Positioning
* **Action:** Verify coordinate mapping formula:
  $$\Delta X = \frac{\text{order} - 50.0}{50.0} \times R, \quad \Delta Y = \frac{\text{identity} - 50.0}{50.0} \times R \quad (R = 158)$$
* **Test Coordinates & Quadrants:**
  * High Singularity (`identity: 0`): Beacon must plot at $(X=200, Y=42)$ (Due North).
  * High Liberty (`order: 100`): Beacon must plot at $(X=358, Y=200)$ (Due East).
  * High Collectivity (`identity: 100`): Beacon must plot at $(X=200, Y=358)$ (Due South).
  * High Regularity (`order: 0`): Beacon must plot at $(X=42, Y=200)$ (Due West).
* **Expected Outcome:** Glowing reticle beacon plots exactly in the corresponding quadrant without inversion.

### Task 8.2: 12-Spoke Active Illumination
* **Action:** In Results View and Wheel Explorer, click through spokes `01A` to `12A`.
* **Expected Outcome:** Active master spoke illuminates with a brighter radial beam and glows with the quadrant color.

---

## Suite 9: Dual-Pole Proportional Meter Visualization

### Task 9.1: Proportional Split & 50% Datum Line
* **Action:** Inspect the 6 dual-pole progress tracks on the Results Dashboard.
* **Expected Outcome:**
  * Left segment width equals `res.leftPercent%` and uses `theme.left` color.
  * Right segment width equals `res.rightPercent%` and uses `theme.right` color.
  * Solid white vertical marker indicates the exact 50% midpoint.
  * In balanced ($50\%/50\%$) results, both tracks meet cleanly at the center datum line (no blank/disappearing bars).
  * Leaning text reads: `+X.X% Leaning [DominantPole]` with intensity tag (`Balanced`, `Leaning`, `Strong`, `Very Strong`).

---

## Suite 10: 9:16 Social Story Card Export Engine

### Task 10.1: Vertical Canvas Export ($1080 \times 1920$)
* **Action:** Click **"Download Story Card (PNG 9:16)"**.
* **Expected Outcome:**
  * Toast displays: *"Generating high-res social story card..."*.
  * Client-side canvas renders $1080 \times 1920$ image with zero network lag.
  * Browser downloads file: `archetypal-compass-[archetype]-story.png`.
  * Open downloaded PNG:
    * Ratio is exact $9:16$ (perfect for Instagram Stories / WhatsApp Status).
    * Includes Header branding, Hero title, compatibility %, traits, Dominant Sub-archetype box, Cardinal Astrolabe with reticle beacon, and 6-axis dimensional bars.
    * In Portuguese mode, all labels (*"O Rebelde"*, *"Aspecto Dominante"*, etc.) render in Portuguese.

---

## Suite 11: Semantic Item Layer (conrep Phase 0)

### Task 11.1: Precomputed Dyadic Semantics & Boundedness
* **Action:** Inspect `data/item_semantics.json`:
  1. Valid schema tag `arche-item-semantics/1`.
  2. Exactly 72 within-bucket dyads present ($6 \text{ axes} \times 2 \text{ poles} \times \binom{4}{2} = 72$).
  3. Every dissimilarity $\delta = \frac{1 - \cos\theta}{2}$ strictly bounded in $[0.0, 1.0]$.
  4. Audit covers all 48 statements with own-axis loading, strongest other axis, and margin.
* **Verification Command:**
  ```bash
  npm run test:semantics
  ```
* **Expected Outcome:** `✓ [PASS] 11.0 Every within-bucket dyad present (72)` with 100% bounds compliance.

### Task 11.2: Max-Dispersion Quick-Mode Slicing & Balance
* **Action:** Run 200 random simulations of `selectQuizQuestions(pool, 'quick', semantics)`.
* **Mathematical Invariants:**
  1. Output size is always exactly 24 items without duplicates.
  2. Every axis preserves strict $2 \text{ Left} / 2 \text{ Right}$ balance.
  3. Selected item pairs are constrained to the top-3 most dispersed combinations per bucket.
  4. Mean pairwise dissimilarity across quick quizzes increases by $>10\%$ compared to uniform random sampling.
* **Expected Outcome:** All 200 iterations pass with zero balance violations and strictly higher semantic diversity.

### Task 11.3: Graceful Degradation & Zero-Regression Fallback
* **Action:** Invoke `selectQuizQuestions(pool, 'quick', null)` and test acquiescence immunity.
* **Expected Outcome:** Engine falls back to uniform random selection identical to v1, passing Task 2.1 and Task 2.2 with exact 50.0% scores across all axes.

---

## Automated QA Runner Script

To run the complete automated portion of this manual in a single command:

```bash
npm test
```

