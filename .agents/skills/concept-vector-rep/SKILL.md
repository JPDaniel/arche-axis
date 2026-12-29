---
name: concept-vector-rep
description: 'Model individual concept representations and analyze interindividual meaning variation in high-dimensional vector space using standardized textual traces (free association, definitions, feature listing) and dyadic distance modeling. Triggers on: "concept representation", "meaning variation", "concept sharedness", "dyadic semantic distance", "conrep", "semantic divergence", "representational alignment".'
metadata:
  version: 1.0.0
  category: research
  tags: [concept-representation, vector-space, sentence-embeddings, semantic-variation, psycholinguistics, cognitive-science, machine-behavior, mantel-test]
  difficulty: advanced
  source: 'https://arxiv.org/abs/2610.25184'
---

# Concept Representations in Vector Space (conrep)

A quantitative measurement framework to model private, individual-level concept representations and analyze their interindividual variation using standardized textual traces, transformer-based sentence embeddings, and dyadic distance analysis.

Based on the methodology developed in:
> **Concept Representations in Vector Space: Toward an Interdisciplinary Study of Meaning Variation**  
> Simon Josef Durstewitz (2026), SODAS, University of Copenhagen.  
> Preprint: [arXiv:2610.25184](https://arxiv.org/abs/2610.25184) | Code: [github.com/simon-josef/conrep](https://github.com/simon-josef/conrep)

---

## Reference Files

| File | Contents | Load When |
| --- | --- | --- |
| `references/methodology.md` | Formal mathematical definitions, dyadic modeling, Mantel test, permutation mechanics | Need mathematical grounding or formulation details |
| `references/source-materials.md` | Norm databases (SWOW, Brysbaert), encoders, external repositories | Sourcing benchmark datasets or encoder baselines |
| `scripts/conrep_pipeline.py` | Complete Python reference implementation of the 3 analytical pipelines | Executing or scripting the analysis |

---

## Core Analytical Architecture

The framework translates open-ended textual traces of concepts into high-dimensional points in a shared vector space, constructs an unordered round-robin dyadic distance network for each concept, and analyzes representational variation across three distinct avenues:

```text
Elicitation (Free association, definitions, features)
       │
       ▼
Textual Transformation (Clean + Synthetic sentence scaffolding)
       │
       ▼
Transformer-Based Sentence Encoding (e.g., all-mpnet-base-v2 -> unit vectors)
       │
       ▼
Dyadic Cosine Dissimilarity Matrix (δ_ijb for all participant pairs)
       │
       ├───────────────────────────────┬───────────────────────────────┐
       ▼                               ▼                               ▼
Avenue 1: Sharedness            Avenue 2: Locating              Avenue 3: Deviation
How widely shared is a          Which external variables        How does a focal actor
concept's meaning?              correlate with variation?       or subgroup (e.g. LLM)
S_b = 1 - mean(δ_ijb)           Mantel test (δ_ijb vs x_ij)     deviate from population?
                                                                Δ_AR,b vs Δ_RR,b
```

---

## Three Analytical Avenues

### Avenue 1: Comparing Sharedness
**Question:** *Which concepts exhibit greater representational consensus, and which show idiosyncratic fragmentation?*
- For concept $b$, compute mean pairwise dissimilarity across all $N(N-1)/2$ dyads:
  $$\bar{\delta}_b = \frac{2}{N(N-1)} \sum_{i<j} \delta_{ijb}$$
- Continuous representational sharedness:
  $$S_b = 1 - \bar{\delta}_b \in [0, 1]$$
- Relate $S_b$ to conceptual properties (e.g., concreteness, taxonomic level, abstractness, affective valence) using partial correlation controlling for lexical frequency and WordNet polysemy/synset count.

### Avenue 2: Locating Variation
**Question:** *What sociodemographic, cultural, or ecological exposure variables structure representational divergence?*
- For any participant-level continuous or categorical variable $p$ (e.g., age, geographic absolute latitude, political ideology, cultural capital), compute pairwise predictor distance:
  $$x_{ij} = |p_i - p_j|$$
- Evaluate the dyadic correlation $r_b = \text{corr}(\delta_{ijb}, x_{ij})$ using a **Mantel permutation test** (minimum 9,999 iterations) to account for dyadic interdependencies.

### Avenue 3: Examining Subgroup / Actor Deviation
**Question:** *Does a specific subpopulation, clinical group, expert cohort, or artificial model (LLM) systematically diverge from a reference population?*
- Build two dissimilarity distributions:
  - **Within-reference distribution:** $\Delta_{RR,b} = \{\delta_{ijb} \mid i, j \in R, i < j\}$
  - **Cross-group distribution:** $\Delta_{AR,b} = \{\delta_{ijb} \mid i \in A, j \in R\}$
- Assess statistical significance of mean deviation using two-sided permutation tests.
- Compare intra-group variance ($M_{\text{SD}}$) to identify representational compression (e.g., RLHF collapsing output diversity in LLMs toward the centroid).

---

## Step-by-Step Execution Workflow

### Step 1: Elicitation and Data Ingestion
1. **Response formats supported:**
   - **Free Association:** 3 rapid associates $[R_1, R_2, R_3]$ per cue word (e.g., from SWOW norms).
   - **Feature Listing:** Participant-generated properties and attributes.
   - **Definitions / Reflections:** Short open-ended definitions of concept $b$.
2. **Filtering criteria:**
   - Retain only responses with all required components (e.g., exactly 3 valid associates; drop placeholder tokens like `"No more responses"` or `"Unknown word"`).
   - Minimum sample size threshold: $N \ge 75$ participants per concept for stable dyadic estimation.
   - Disambiguate polysemous cue words when necessary.

### Step 2: Synthetic Sentence Scaffolding
Isolated token lists lack relational and syntactic syntax, causing transformer self-attention to treat them as unstructured sets.
- Transform word-level responses into a uniform compositional syntactic scaffold:
  $$\text{"[Cue word] is associated with } [R_1], [R_2], \text{ and } [R_3].\text{"}$$
- For definitions or feature listings, maintain a consistent sentence template across all participants.

### Step 3: Sentence-Level Vector Encoding
- Encode the synthetic sentences using a transformer sentence encoder fine-tuned on semantic similarity (default: `all-mpnet-base-v2`; or decoder-based embedding LLMs).
- Extract dense embeddings and $L_2$-normalize each participant vector:
  $$v_{ib} = \frac{\mathbf{e}_{ib}}{\|\mathbf{e}_{ib}\|_2}$$

### Step 4: Dyadic Dissimilarity Computation
- For all unordered participant pairs $(i, j)$ with $i < j$, compute normalized cosine dissimilarity:
  $$\delta_{ijb} = \frac{1 - v_{ib}^\top v_{jb}}{2} \in [0, 1]$$
- Where $0$ indicates identical vector orientation and $1$ represents complete opposition.

### Step 5: Execute Target Analytical Avenue

#### For Avenue 1 (Sharedness):
```python
from scripts.conrep_pipeline import compute_concept_sharedness
sharedness_df = compute_concept_sharedness(embeddings_dict)
# Calculate partial correlation with predictor (e.g., concreteness)
# controlling for WordNet synset count
```

#### For Avenue 2 (Predictor Correlation via Mantel Test):
```python
from scripts.conrep_pipeline import run_mantel_test
r_mantel, p_value = run_mantel_test(
    dyadic_dist_matrix=delta_matrix,
    predictor_dist_matrix=x_matrix,
    permutations=9999
)
```

#### For Avenue 3 (Focal Actor / LLM vs Human Reference):
```python
from scripts.conrep_pipeline import compare_subgroup_deviation
results = compare_subgroup_deviation(
    actor_embeddings=llm_embeddings,
    reference_embeddings=human_embeddings,
    n_permutations=9999
)
# Returns mean_delta_AR, mean_delta_RR, p_value, and variance compression ratio
```

---

## Methodological Constraints & Failure Modes

| Pitfall | Risk / Manifestation | Mitigation Strategy |
| --- | --- | --- |
| **Small Dyadic N** | Unstable distance distributions if $N < 75$. | Enforce $N \ge 75$ valid participants per concept. |
| **Raw Token List Encoding** | Unstructured tokens yield weak positional/syntactic attention. | Always wrap in synthetic sentence template: `"[Cue] is associated with [R1], [R2], and [R3]."`. |
| **Polysemy Confound** | Cues with multiple senses inflate dissimilarity artificially. | Include WordNet synset count or word sense count as a nuisance covariate. |
| **Non-Uniform Embedding Space** | Encoders resolve dense training domains with higher granularity. | Control for general word frequency or perform intra-domain comparisons. |
| **Dyadic Non-Independence** | Pairwise dyads share participants ($i$ appears in multiple pairs), invalidating standard OLS / Pearson $p$-values. | Always assess significance via **Mantel permutation tests** or round-robin network permutation. |
| **RLHF Representation Collapse** | LLMs appear deceptively close to human average but suffer extreme variance compression. | Always evaluate both mean deviation ($\Delta_{AR}$) AND within-group variance ($M_{\text{SD}}$). |

---

## Attribution

This skill implements the measurement framework and analytical pipelines from:
> **Concept Representations in Vector Space: Toward an Interdisciplinary Study of Meaning Variation**  
> Simon Josef Durstewitz (2026)  
> Copenhagen Center for Social Data Science (SODAS), University of Copenhagen  
> arXiv: [2610.25184](https://arxiv.org/abs/2610.25184)  
> Code Repository: [github.com/simon-josef/conrep](https://github.com/simon-josef/conrep)
