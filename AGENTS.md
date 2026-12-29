# AGENTS.md — Archetypal Compass (`arche-axis`)

Project guide and architectural invariants for AI agents working in this repository.

## Overview

**Archetypal Compass** is a zero-runtime-dependency Progressive Web App (PWA) for psychometric navigation across **6 polar axes**, **12 Master Archetypes**, and **48 Sub-archetypes**, supporting bilingual **EN / PT-BR** localization and offline execution.

## Commands

| Command | Purpose |
| --- | --- |
| `npm test` | Run automated hard test suite (`tests/hard_test_suite.js`) and semantic item layer suite (`tests/test_item_semantics.js`) |
| `npm run test:semantics` | Run only the semantic item dispersion & fallback tests |
| `npm run build` | Minify ESM modules (`esbuild`), CSS, and JSON data into `dist/` for production / Netlify |
| `npm run serve` | Launch local zero-build static dev server (`npx live-server --port=8080`) |
| `npm run audit:items` | Offline semantic audit (`scripts/embed_items.mjs`): regenerates `data/item_semantics.json` and `docs/item_semantic_audit.md` using `@huggingface/transformers` |

## Architectural Invariants

1. **Native Vanilla ESM (`"type": "module"`) & Zero Runtime Dependencies**
   - All browser code in `src/` and Node scripts in `scripts/` and `tests/` run as native ES modules.
   - `devDependencies` (`esbuild`, `@huggingface/transformers`) are offline build/audit tools only; never import Node or npm packages in `src/` or `sw.js`.
   - Always resolve filesystem paths in Node scripts/tests relative to `fileURLToPath(import.meta.url)` — never hardcode machine-specific absolute paths.

2. **Root Web Shell & Service Worker Scope**
   - `index.html`, `manifest.json`, and `sw.js` live at the repository root so local zero-build serving (`npm run serve`) and production builds (`dist/`) share identical relative asset URLs (`./src/...`, `./data/...`, `./icons/...`) and root `/` Service Worker scope.
   - Whenever files in `src/` or `icons/` are added, renamed, or removed, update **both** `PRECACHE_ASSETS` in `sw.js` and the file list in `scripts/build.mjs`.
   - Whenever editing `src/` or static shell assets for release, bump `CACHE_VERSION` in `sw.js` so installed PWAs evict stale caches cleanly.

3. **Psychometric Balance & Vector Orientation**
   - `data/axes.json` defines 6 axes where `0.0` = `LEFT` pole and `100.0` = `RIGHT` pole (`userVector[axisId] = rightPercent`).
   - `data/questions_pool.json` must remain strictly balanced: 48 statements total, **4 `LEFT` and 4 `RIGHT` per axis** (preserving acquiescence-bias immunity so all-agree and all-neutral inputs score `50.0` on every axis).
   - Quick mode (`24` items) selects `2 LEFT` and `2 RIGHT` per axis using precomputed max-dispersion dyadic dissimilarities from `data/item_semantics.json` (with graceful random fallback if absent). Re-run `npm run audit:items` whenever statement wording changes.

4. **Bilingual Parity (EN ↔ PT-BR)**
   - Every UI label, axis/pole description, master archetype narrative, sub-archetype name, and 48-item Likert statement must maintain full English and Portuguese parity across `data/*.json` and `src/i18n.js`.

## Workspace Customizations (`.agents/`)

- `.agents/` contains agent/skill packages preserved in the workspace (including `.agents/skills/concept-vector-rep/`, the methodological basis for `scripts/embed_items.mjs` and `data/item_semantics.json`). Keep `.agents/` intact unless explicitly asked by the user to reorganize workspace skills.
