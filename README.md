# Archetypal Compass

Interactive psychometric self-knowledge engine and Progressive Web App (PWA) mapping human behavior across **12 Master Archetypes**, **48 Sub-Archetypes**, and **6 Polar Dimensions**.

---

## Core Capabilities

- **6D Psychometric Vector Engine:** Evaluates 48 polarity-balanced statements (4 Left / 4 Right per axis) across *Identity*, *Order*, *Action*, *Cognition*, *Expression*, and *Horizon*, guaranteeing mathematical immunity to acquiescence bias.
- **Max-Dispersion Quick Slicing (`conrep` Phase 0):** Uses precomputed multilingual dyadic semantic distances (`data/item_semantics.json`) to select maximally diverse 24-item Quick Assessments while preserving strict 50/50 pole balance.
- **4-Part Geometric Profile Matcher:** Ranks compatibility across all 12 Master Archetypes and 48 Sub-Archetypes using weighted Manhattan closeness (42%), augmented cosine similarity (33%), magnitude closeness (18%), and outlier penalty (7%), plus automated inner-tension (paradox) and shadow-archetype detection.
- **Interactive SVG Compass Wheel ("Roda Arquetípica"):** Real-time 12-spoke astrolabe plotting user coordinates across the 4 cardinal quadrants (*Singularity*, *Liberty*, *Collectivity*, *Regularity*) alongside a free-roam Wheel Explorer view.
- **9:16 Social Story Card Exporter:** Zero-dependency HTML5 Canvas generator producing downloadable `1080×1920` PNG story cards.
- **Bilingual i18n & Dual Theme:** Instant state-preserving switching between English (`EN`) and Brazilian Portuguese (`PT-BR`), paired with Dark/Light glassmorphic design tokens.
- **Offline-First PWA:** Installable standalone Web App Manifest and self-updating Service Worker (`sw.js`) with Network-First JSON data freshness and Stale-While-Revalidate app shell caching.

---

## Directory Architecture

```text
arche-axis/
├── index.html                      # Application shell, meta tags & Tailwind config
├── manifest.json                   # PWA Web App Manifest
├── sw.js                           # Offline-first Service Worker
├── netlify.toml                    # Netlify build, header & SPA redirect configuration
├── package.json                    # ESM package config & automation scripts
├── AGENTS.md                       # Project architecture invariants for AI agents
│
├── data/                           # Psychometric datasets (JSON)
│   ├── axes.json                   # 6 behavioral dimensions & dual-pole color tokens
│   ├── questions_pool.json         # 48 calibrated statements (strictly 50/50 balanced)
│   ├── archetype_profiles.json     # 6D coordinate vectors for 12 masters & 48 sub-archetypes
│   └── item_semantics.json         # Precomputed multilingual item dissimilarity & audit data
│
├── src/                            # Native ES Module runtime (zero runtime npm deps)
│   ├── app.js                      # Main router, state persistence & URL (?v=...) hydration
│   ├── quiz_engine.js              # Max-dispersion slicer, interleaver & 6D vectorizer
│   ├── profile_matcher.js          # 4-part geometric matcher & inner-tension detector
│   ├── i18n.js                     # Bilingual dictionary & reactive EN / PT-BR state
│   ├── tokens.css                  # Dark & Light CSS custom property design tokens
│   ├── components/
│   │   ├── compass_wheel.js        # Reactive 400×400 SVG astrolabe & reticle plotter
│   │   ├── share_card_generator.js # Client-side 1080×1920 PNG social story renderer
│   │   ├── pwa_manager.js          # Service Worker registration & update notification pill
│   │   ├── theme_toggle.js         # Dark / Light theme controller
│   │   └── lang_toggle.js          # EN / PT-BR language switch component
│   └── views/
│       ├── welcome_view.js         # Mode selection (Quick 24 / Complete 48) & resume banner
│       ├── quiz_view.js            # Interactive Likert runner with keyboard hotkeys (1–5)
│       ├── results_view.js         # Archetype dossier, 6-axis meters, tensions & shadow card
│       └── wheel_explorer_view.js  # Interactive 12-class / 48-sub-archetype radial explorer
│
├── icons/                          # Production PWA & browser icon assets
│   ├── icon.svg                    # Master vector astrolabe icon
│   ├── favicon-32.png              # 32×32 browser favicon
│   ├── apple-touch-icon.png        # 180×180 iOS home screen icon
│   ├── icon-192.png                # 192×192 standard PWA icon
│   ├── icon-512.png                # 512×512 high-res PWA & OpenGraph image
│   └── icon-maskable-512.png       # 512×512 Android adaptive maskable icon
│
├── scripts/                        # Build & psychometric offline tooling
│   ├── build.mjs                   # Production minifier & dist/ packager (esbuild)
│   └── embed_items.mjs             # Multilingual sentence-transformer item audit & dyad builder
│
├── tests/                          # Automated verification suites
│   ├── hard_test_suite.js          # End-to-end data, quiz engine, matcher, i18n & state tests
│   └── test_item_semantics.js      # Semantic dyad bounds & max-dispersion slicing tests
│
├── docs/                           # Project documentation & psychometric references
│   ├── item_semantic_audit.md      # Auto-generated semantic validity report (from embed_items.mjs)
│   ├── ops/
│   │   └── DEPLOYMENT.md           # PWA packaging, cache invalidation & Netlify deployment guide
│   ├── qa/
│   │   └── HARD_TEST.md            # 11-suite QA manual & verification playbook
│   ├── reference/
│   │   ├── archetypes.md           # Canonical descriptions of all 12 classes & 48 sub-archetypes
│   │   └── questions_pool.md       # Human-readable table of all 48 calibrated statements
│   └── archive/
│       ├── ACTION_PLAN.md          # Historical module-by-module engineering log
│       └── creative_personality_profile.md
│
└── design/                         # Design system specifications & screen prototypes
    ├── assets/
    │   └── icon-maskable.svg       # Source vector master for adaptive maskable icon
    ├── specs/
    │   ├── dark-system.md          # Mystic Dark Glassmorphism design system specification
    │   ├── light-system.md         # Luminous Precision Light design system specification
    │   └── requirements.md         # Design token & component implementation checklist
    └── mockups/
        ├── welcome/                # Dark & Light HTML/PNG prototypes for Welcome screen
        ├── quiz/                   # Dark & Light HTML/PNG prototypes for Quiz runner
        ├── wheel-explorer/         # Dark & Light HTML/PNG prototypes for Compass Explorer
        └── results/                # Dark & Light HTML/PNG prototypes for Results Dashboard
```

---

## Commands & Workflows

```bash
# Start local zero-build development server (http://localhost:8080)
npm run serve

# Run full automated verification suites (engine, matcher, i18n, and semantic slicing)
npm test

# Run semantic item layer tests only
npm run test:semantics

# Build minified production bundle into dist/
npm run build

# Recompute multilingual item embeddings & regenerate docs/item_semantic_audit.md
npm run audit:items
```

---

## Further Documentation

- **Deployment & PWA Updates:** [docs/ops/DEPLOYMENT.md](docs/ops/DEPLOYMENT.md)
- **Quality Assurance Playbook:** [docs/qa/HARD_TEST.md](docs/qa/HARD_TEST.md)
- **Psychometric Item Audit:** [docs/item_semantic_audit.md](docs/item_semantic_audit.md)
- **Archetype & Statement Catalogs:** [docs/reference/archetypes.md](docs/reference/archetypes.md) · [docs/reference/questions_pool.md](docs/reference/questions_pool.md)
- **Design System Specs:** [design/specs/dark-system.md](design/specs/dark-system.md) · [design/specs/light-system.md](design/specs/light-system.md)
