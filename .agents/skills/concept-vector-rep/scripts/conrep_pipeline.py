"""
conrep_pipeline.py
Executable reference implementation of the Concept Representations in Vector Space
measurement framework and analytical avenues (Durstewitz, 2026).
"""

from typing import Dict, List, Optional, Tuple, Union
import numpy as np


def format_synthetic_sentence(cue: str, r1: str, r2: str, r3: str) -> str:
    """
    Transforms 3 free-association responses into a standardized synthetic sentence scaffold.
    Template: "[Cue word] is associated with [R1], [R2], and [R3]."
    """
    cue_clean = cue.strip()
    r1_clean = r1.strip().strip(",")
    r2_clean = r2.strip().strip(",")
    r3_clean = r3.strip().strip(",")
    return f"{cue_clean} is associated with {r1_clean}, {r2_clean}, and {r3_clean}."


def compute_pairwise_cosine_dissimilarity(embeddings: np.ndarray) -> np.ndarray:
    """
    Computes pairwise normalized cosine dissimilarity matrix between all participant embeddings.
    delta_ij = (1 - v_i.T @ v_j) / 2  in [0, 1]

    Parameters
    ----------
    embeddings : np.ndarray, shape (N, D)
        L2-normalized sentence embeddings.

    Returns
    -------
    dist_matrix : np.ndarray, shape (N, N)
        Symmetric matrix of pairwise dissimilarities with zeros on the diagonal.
    """
    # Ensure L2-normalized
    norms = np.linalg.norm(embeddings, axis=1, keepdims=True)
    norms[norms == 0] = 1e-12
    v_norm = embeddings / norms

    sim_matrix = np.clip(np.matmul(v_norm, v_norm.T), -1.0, 1.0)
    dissim_matrix = (1.0 - sim_matrix) / 2.0
    np.fill_diagonal(dissim_matrix, 0.0)
    return dissim_matrix


def compute_concept_sharedness(embeddings: np.ndarray) -> Dict[str, float]:
    """
    Computes representational sharedness (S_b = 1 - mean(delta_ijb)) for a concept.
    Yields N(N - 1)/2 dyads.

    Parameters
    ----------
    embeddings : np.ndarray, shape (N, D)

    Returns
    -------
    dict with:
        'n_participants': N
        'n_dyads': N * (N - 1) / 2
        'mean_dissimilarity': mean(delta_ijb)
        'sharedness': S_b
    """
    n = len(embeddings)
    if n < 2:
        raise ValueError("At least 2 participants required to compute dyadic sharedness.")

    dissim_matrix = compute_pairwise_cosine_dissimilarity(embeddings)
    upper_tri_idx = np.triu_indices(n, k=1)
    dyadic_dissims = dissim_matrix[upper_tri_idx]

    mean_delta = float(np.mean(dyadic_dissims))
    sharedness = 1.0 - mean_delta

    return {
        "n_participants": n,
        "n_dyads": len(dyadic_dissims),
        "mean_dissimilarity": mean_delta,
        "sharedness": sharedness,
        "std_dissimilarity": float(np.std(dyadic_dissims)),
    }


def run_mantel_test(
    dyadic_dist_matrix: np.ndarray,
    predictor_dist_matrix: np.ndarray,
    permutations: int = 9999,
    alternative: str = "greater",
    random_state: Optional[int] = 42,
) -> Tuple[float, float]:
    """
    Performs a Mantel permutation test between representational distance matrix (delta_ij)
    and predictor distance matrix (x_ij = |p_i - p_j|).

    Parameters
    ----------
    dyadic_dist_matrix : np.ndarray, shape (N, N)
    predictor_dist_matrix : np.ndarray, shape (N, N)
    permutations : int, default 9999
    alternative : str, 'greater', 'less', or 'two-sided'
    random_state : int, optional

    Returns
    -------
    (r_obs, p_val) : (float, float)
    """
    n = dyadic_dist_matrix.shape[0]
    if dyadic_dist_matrix.shape != predictor_dist_matrix.shape:
        raise ValueError("Both distance matrices must have identical shape (N, N).")

    upper_idx = np.triu_indices(n, k=1)
    y_vec = dyadic_dist_matrix[upper_idx]
    x_vec = predictor_dist_matrix[upper_idx]

    # Standardize vectors
    def pearson_corr(a, b):
        a_diff = a - np.mean(a)
        b_diff = b - np.mean(b)
        denom = np.sqrt(np.sum(a_diff**2) * np.sum(b_diff**2))
        return 0.0 if denom == 0 else float(np.sum(a_diff * b_diff) / denom)

    r_obs = pearson_corr(y_vec, x_vec)

    rng = np.random.default_rng(random_state)
    null_corrs = np.empty(permutations, dtype=np.float64)

    for k in range(permutations):
        perm_idx = rng.permutation(n)
        perm_y_mat = dyadic_dist_matrix[np.ix_(perm_idx, perm_idx)]
        perm_y_vec = perm_y_mat[upper_idx]
        null_corrs[k] = pearson_corr(perm_y_vec, x_vec)

    if alternative == "greater":
        p_val = float((1.0 + np.sum(null_corrs >= r_obs)) / (permutations + 1))
    elif alternative == "less":
        p_val = float((1.0 + np.sum(null_corrs <= r_obs)) / (permutations + 1))
    else:  # two-sided
        p_val = float((1.0 + np.sum(np.abs(null_corrs) >= np.abs(r_obs))) / (permutations + 1))

    return r_obs, p_val


def compare_subgroup_deviation(
    actor_embeddings: np.ndarray,
    reference_embeddings: np.ndarray,
    permutations: int = 9999,
    random_state: Optional[int] = 42,
) -> Dict[str, Union[float, int]]:
    """
    Compares a focal actor / subgroup A (e.g., an LLM repeated outputs) against a
    reference population R (e.g. human sample) using:
      1. Cross-group dissimilarity Delta_{AR}
      2. Within-reference dissimilarity Delta_{RR}
      3. Within-actor dissimilarity Delta_{AA}
      4. Two-sided permutation test comparing mean(Delta_{AR}) vs mean(Delta_{RR})
      5. Representational variability ratio (compression test: SD_R / SD_A)
    """
    n_a = len(actor_embeddings)
    n_r = len(reference_embeddings)
    if n_a < 2 or n_r < 2:
        raise ValueError("Actor and reference cohorts must each have at least 2 samples.")

    # Unit normalize
    v_a = actor_embeddings / np.linalg.norm(actor_embeddings, axis=1, keepdims=True)
    v_r = reference_embeddings / np.linalg.norm(reference_embeddings, axis=1, keepdims=True)

    # 1. Delta_RR (Within reference)
    rr_sim = np.clip(np.matmul(v_r, v_r.T), -1.0, 1.0)
    rr_dissim = (1.0 - rr_sim) / 2.0
    upper_r = np.triu_indices(n_r, k=1)
    delta_rr = rr_dissim[upper_r]

    # 2. Delta_AR (Cross group)
    ar_sim = np.clip(np.matmul(v_a, v_r.T), -1.0, 1.0)
    delta_ar = (1.0 - ar_sim) / 2.0
    delta_ar_flat = delta_ar.flatten()

    # 3. Delta_AA (Within actor)
    aa_sim = np.clip(np.matmul(v_a, v_a.T), -1.0, 1.0)
    aa_dissim = (1.0 - aa_sim) / 2.0
    upper_a = np.triu_indices(n_a, k=1)
    delta_aa = aa_dissim[upper_a]

    mean_delta_ar = float(np.mean(delta_ar_flat))
    mean_delta_rr = float(np.mean(delta_rr))
    obs_diff = abs(mean_delta_ar - mean_delta_rr)

    # Permutation test: pool all observations and re-assign A and R
    pooled_v = np.vstack([v_a, v_r])
    total_n = n_a + n_r
    rng = np.random.default_rng(random_state)
    exceed_count = 0

    for _ in range(permutations):
        perm_idx = rng.permutation(total_n)
        pseudo_a = pooled_v[perm_idx[:n_a]]
        pseudo_r = pooled_v[perm_idx[n_a:]]

        # Pseudo Delta_RR
        p_rr_sim = np.clip(np.matmul(pseudo_r, pseudo_r.T), -1.0, 1.0)
        p_delta_rr = ((1.0 - p_rr_sim) / 2.0)[upper_r]

        # Pseudo Delta_AR
        p_ar_sim = np.clip(np.matmul(pseudo_a, pseudo_r.T), -1.0, 1.0)
        p_delta_ar = ((1.0 - p_ar_sim) / 2.0).flatten()

        p_diff = abs(float(np.mean(p_delta_ar)) - float(np.mean(p_delta_rr)))
        if p_diff >= obs_diff:
            exceed_count += 1

    p_value = float((1.0 + exceed_count) / (permutations + 1))

    sd_r = float(np.std(delta_rr))
    sd_a = float(np.std(delta_aa))
    compression_ratio = float(sd_r / sd_a) if sd_a > 0 else float("inf")

    return {
        "mean_delta_ar": mean_delta_ar,
        "mean_delta_rr": mean_delta_rr,
        "diff_ar_minus_rr": mean_delta_ar - mean_delta_rr,
        "p_value_two_sided": p_val if "p_val" in locals() else p_value,
        "sd_within_reference": sd_r,
        "sd_within_actor": sd_a,
        "compression_ratio": compression_ratio,
        "n_actor": n_a,
        "n_reference": n_r,
    }


if __name__ == "__main__":
    # Self-test demonstration
    print("conrep_pipeline: Running self-test verification...")
    rng = np.random.default_rng(123)
    dummy_human_embeddings = rng.normal(0, 1, size=(80, 768))
    dummy_human_embeddings /= np.linalg.norm(dummy_human_embeddings, axis=1, keepdims=True)

    sharedness_stats = compute_concept_sharedness(dummy_human_embeddings)
    print(f"Avenue 1 (Sharedness): S_b = {sharedness_stats['sharedness']:.4f} across {sharedness_stats['n_dyads']} dyads")

    # Avenue 2 (Mantel test with synthetic age distance)
    dummy_ages = rng.integers(18, 75, size=80)
    dyadic_dist = compute_pairwise_cosine_dissimilarity(dummy_human_embeddings)
    age_dist = np.abs(dummy_ages[:, None] - dummy_ages[None, :])
    r_mantel, p_mantel = run_mantel_test(dyadic_dist, age_dist, permutations=999)
    print(f"Avenue 2 (Mantel test): r = {r_mantel:.4f}, p = {p_mantel:.4f}")

    # Avenue 3 (LLM vs Human deviation)
    dummy_llm_embeddings = dummy_human_embeddings[:1] + rng.normal(0, 0.05, size=(20, 768))
    subgroup_stats = compare_subgroup_deviation(dummy_llm_embeddings, dummy_human_embeddings, permutations=999)
    print(f"Avenue 3 (Deviation): mean(AR)={subgroup_stats['mean_delta_ar']:.4f}, mean(RR)={subgroup_stats['mean_delta_rr']:.4f}, compression={subgroup_stats['compression_ratio']:.2f}x")
    print("Self-test completed successfully.")
