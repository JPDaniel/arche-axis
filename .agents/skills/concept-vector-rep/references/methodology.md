# Methodology Reference: Concept Representations in Vector Space

Formal mathematical grounding, statistical formulation, and implementation nuances for the `concept-vector-rep` measurement framework.

---

## 1. Theoretical Foundation

Mental information structures capture how individuals represent categories, objects, and ideas ($Burge, 1979; Kiefer \& Pulvermüller, 2012$). Under the private model of meaning, individual concept representations diverge even when using identical lexical labels ($Hampton, 2020$).

The framework treats language as an empirical window onto mental representations ($Fodor, 1975; von Humboldt, 1836$):
1. **Target Cue ($b$):** Disambiguated noun cue word representing the target concept.
2. **Textual Traces ($T_{ib}$):** Standardized, open-ended responses from individual $i$ (e.g. 3 free-association associates $[R_1, R_2, R_3]$, feature sets, or short definitions).
3. **Synthetic Scaffold:** Unstructured word lists lack syntax and relational binds. Scaffolding into:
   $$S_{ib} = \text{"[Cue] is associated with } R_1, R_2, \text{ and } R_3\text{"}$$
   activates self-attention transformer mechanisms ($Vaswani et al., 2017$), contextualizing the associates relative to each other and the cue.

---

## 2. Mathematical Formulations

### 2.1 Vector Encoding and Normalization
Textual traces are passed through a sentence encoder $f_\theta$ (e.g. `all-mpnet-base-v2`, yielding 768-dimensional dense representations), followed by unit $L_2$ normalization:

$$v_{ib} = \frac{f_\theta(S_{ib})}{\|f_\theta(S_{ib})\|_2} \in \mathbb{R}^d$$

### 2.2 Dyadic Pairwise Dissimilarity
For a concept $b$ with $N$ participants, there are $M = \frac{N(N-1)}{2}$ unordered dyads $(i, j)$ with $i < j$. Normalized cosine dissimilarity is bounded in $[0, 1]$:

$$\delta_{ijb} = \frac{1 - v_{ib}^\top v_{jb}}{2} \in [0, 1]$$

- $\delta_{ijb} = 0 \implies$ identical semantic angle ($\cos \theta = 1$)
- $\delta_{ijb} = 0.5 \implies$ orthogonal representations ($\cos \theta = 0$)
- $\delta_{ijb} = 1.0 \implies$ diametrically opposite representations ($\cos \theta = -1$)

### 2.3 Avenue 1: Continuous Representational Sharedness ($S_b$)
The mean pairwise dissimilarity across all dyads for concept $b$ is:

$$\bar{\delta}_b = \frac{2}{N(N-1)} \sum_{i < j} \delta_{ijb}$$

Representational sharedness $S_b$ is defined as its complement:

$$S_b = 1 - \bar{\delta}_b \in [0, 1]$$

Higher $S_b$ values indicate greater representational convergence/consensus across participants.

#### Controlling for Confounds (Polysemy & Frequency)
To test whether conceptual properties (such as Concreteness $C_b$, taxonomic level, or domain) predict $S_b$:
- Cues presented without context introduce polysemy confounds.
- WordNet synset count $W_b$ (number of distinct senses) serves as a proxy for polysemy.
- Lexical frequency $F_b$ serves as a proxy for corpus density / embedding resolution.
- Compute partial correlation via weighted residualization:
  $$\text{Residual}(S_b) = S_b - \hat{S}_b(W_b, F_b)$$
  $$\text{Residual}(C_b) = C_b - \hat{C}_b(W_b, F_b)$$
  $$r_{\text{partial}} = \text{PearsonCorr}(\text{Residual}(S_b), \text{Residual}(C_b))$$
  with weighted observations ($N$ responses per concept) and bootstrap confidence intervals (e.g., 2,000 resamples).

---

## 3. Avenue 2: Locating Variation (Predictor Dyads & Mantel Test)

For an individual-level trait or exposure variable $p$ (e.g., participant age $a_i$ or absolute latitude $|\lambda_i|$):

$$x_{ij} = |p_i - p_j|$$

For categorical variables (e.g., native language, gender):
$$x_{ij} = \mathbb{I}(p_i \neq p_j) \quad \text{or categorical distance}$$

### The Mantel Permutation Test
Because dyads $(i, j)$ and $(i, k)$ share participant $i$, standard independence assumptions are violated. Standard regression or Pearson correlation yields severely inflated Type I errors.

The Mantel test permutes the rows and columns of one distance matrix simultaneously:
1. Compute observed Pearson correlation:
   $$r_{\text{obs}} = \text{corr}(\text{vec}(\mathbf{D}_\delta), \text{vec}(\mathbf{D}_x))$$
2. For iteration $k \in \{1, \dots, K\}$ (where $K \ge 9,999$):
   - Draw random permutation $\pi$ of the $N$ participant indices.
   - Reorder matrix rows and columns: $\mathbf{D}_\delta^{(\pi)} = \mathbf{P}_\pi \mathbf{D}_\delta \mathbf{P}_\pi^\top$.
   - Recompute correlation $r^{(k)} = \text{corr}(\text{vec}(\mathbf{D}_\delta^{(\pi)}), \text{vec}(\mathbf{D}_x))$.
3. Calculate one-tailed or two-tailed empirical $p$-value:
   $$p = \frac{1 + \sum_{k=1}^K \mathbb{I}(r^{(k)} \ge r_{\text{obs}})}{K + 1}$$

---

## 4. Avenue 3: Subgroup & LLM Deviation Analysis

To evaluate how a focal actor or group $A$ (e.g., clinical subpopulation, expert cohort, or LLM with repeated temperature-sampled outputs) compares against a reference population $R$:

### 4.1 Distributions
1. **Within-Reference Distribution ($\Delta_{RR,b}$):**
   $$\Delta_{RR,b} = \{\delta_{ijb} \mid i, j \in R, i < j\}$$
2. **Cross-Group Distribution ($\Delta_{AR,b}$):**
   $$\Delta_{AR,b} = \{\delta_{ijb} \mid i \in A, j \in R\}$$
3. **Within-Actor Distribution ($\Delta_{AA,b}$):**
   $$\Delta_{AA,b} = \{\delta_{ijb} \mid i, j \in A, i < j\}$$

### 4.2 Two-Sided Permutation Test on Mean Deviation
Test $H_0: \mu(\Delta_{AR,b}) = \mu(\Delta_{RR,b})$:
- Pool all actors $A$ and reference members $R$ into combined set $U = A \cup R$ (size $N_A + N_R$).
- Under the null, group assignment is arbitrary. In each permutation $k$, randomly partition $U$ into pseudo-$A'$ ($N_A$) and pseudo-$R'$ ($N_R$).
- Calculate $\Delta\mu^{(k)} = |\bar{\delta}_{A'R',b} - \bar{\delta}_{R'R',b}|$.
- Compute empirical $p$-value over 9,999 iterations.

### 4.3 Representational Variability & Compression Test
A focal actor (especially an RLHF-aligned LLM) can appear closer to the human population mean simply because it outputs "centrist" or averaged tokens, while completely lacking individual variability.

Quantify internal variability:
$$\sigma_{R,b} = \text{std}(\Delta_{RR,b}), \quad \sigma_{A,b} = \text{std}(\Delta_{AA,b})$$
$$\text{Compression Ratio}_b = \frac{\sigma_{R,b}}{\sigma_{A,b}}$$

In empirical tests (Durstewitz, 2026), human variability was on average **3.4 times greater** than Gemini 2.5 Flash variability ($M_{\text{SD}} = .042$ vs $.012$, $p < .001$), demonstrating that LLMs learn the central consensus but compress human representational diversity.
