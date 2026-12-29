# Source Materials & References

Overview of source datasets, foundational papers, external repositories, and encoder models associated with the `concept-vector-rep` framework.

---

## 1. Primary Academic Sources

1. **Measurement Framework & Typology:**
   - **Durstewitz, S. J. (2026).** *Concept Representations in Vector Space: Toward an Interdisciplinary Study of Meaning Variation.* arXiv: [2610.25184v1](https://arxiv.org/abs/2610.25184).
   - **Durstewitz, S. J., & Buehler, D. (2026).** *Concept representations in vector space: Quantifying sharedness and idiosyncrasy of meaning.* arXiv: [2610.15496](https://arxiv.org/abs/2610.15496).

2. **Official Code Repository:**
   - GitHub: [github.com/simon-josef/conrep](https://github.com/simon-josef/conrep)

---

## 2. Publicly Available Datasets

### A. Small World of Words (SWOW)
- **Reference:** De Deyne, S., Navarro, D. J., Perfors, A., Brysbaert, M., & Storms, G. (2019). *The “Small World of Words” English word association norms for over 12,000 cue words.* Behavior Research Methods, 51(3), 987–1006.
- **Data Access:** [smallworldofwords.org](https://smallworldofwords.org)
- **Properties:**
  - 12,218 cue words
  - 83,864 participants
  - 3,684,600 responses (R1, R2, R3 per cue)
  - Sociodemographic records: age, gender, native language, education, city, country.

### B. Brysbaert Concreteness Norms
- **Reference:** Brysbaert, M., Warriner, A. B., & Kuperman, V. (2014). *Concreteness ratings for 40 thousand generally known English word lemmas.* Behavior Research Methods, 46(3), 904–911.
- **Data:** Mean concreteness ratings on a 1–5 scale for 37,058 English lemmas collected from over 4,000 raters.

### C. GeoNames Geographical Database
- **Reference:** GeoNames (2026). *GeoNames cities500 database.* [geonames.org](https://www.geonames.org/)
- **Usage:** Standardizing participant city and ISO country names to extract absolute latitude $|\lambda|$ and geographical coordinates.

### D. WordNet Polysemy Database
- **Reference:** Miller, G. A. (1995). *WordNet: A lexical database for English.* Communications of the ACM, 38(11), 39–41.
- **Usage:** Lookup of synset count per noun cue word to serve as a proxy for polysemy.

---

## 3. Recommended Transformer Sentence Encoders

| Model Identifier | Architecture | Embedding Dim | Notes & Benchmark Profile |
| --- | --- | --- | --- |
| `all-mpnet-base-v2` | MPNet (encoder) | 768 | Primary encoder in Durstewitz (2026); optimal balance of semantic precision and computational speed. |
| `all-MiniLM-L6-v2` | MiniLM (encoder) | 384 | Ultra-fast lightweight alternative for large datasets. |
| `bge-large-en-v1.5` | RoBERTa-based | 1024 | High retrieval and semantic clustering accuracy. |
| Decoder-based LLMs | e.g., NV-Embed, GritLM | 4096+ | Modern decoder-based embedding models with highest MTEB benchmark performance. |

---

## 4. LLM Elicitation Prompt Protocol

When evaluating an LLM as a focal actor (Machine Behavior avenue), reproduce the SWOW elicitation protocol:

```python
system_prompt = (
    "You are participating in a word association study. "
    "Respond only with the requested words, nothing else."
)

user_prompt_template = (
    "Respond with the first three words that come to mind when you see the word {cue_word}. "
    "Output format: word1, word2, word3. Nothing else."
)

# Sampling parameters:
# temperature = 0.7
# repetitions_per_concept = 20
```
