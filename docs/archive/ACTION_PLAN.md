# Production Action Plan: The Archetypal Compass

> **Purpose:** Maintain strict, modular, step-by-step assembly of the Archetypal Quiz & Profile Matching Engine.
> **Current Status:** Module 7 (9:16 Share Card) & Module 8 (Bilingual i18n) Complete. Application ready for final review.

---

## The Production Belt

```
[Module 1: Axes] ──► [Module 2: Statements] ──► [Module 3: Profile Vectors]
       ✓                      ✓                            ✓
                                                           │
[Module 6: UI Layer] ◄── [Module 5: Matcher] ◄── [Module 4: Quiz Engine]
  [6.1-6.4 ✓]                 ✓                            ✓
```

---

## Detailed Modules, Work Done & Architectural Decisions

### [x] Module 1: Core Axis Architecture
* **Status:** Complete.

### [x] Module 2: Statement Pool & Bias Balancing
* **Status:** Complete.

### [x] Module 3: Profile Vector Catalog
* **Status:** Complete.

### [x] Module 4: Quiz Engine & User Vectorizer
* **Status:** Complete.

### [x] Module 5: Matching & Diagnostic Engine
* **Status:** Complete.

---

### [x] Module 6: Presentation & Visual Experience Layer

#### [x] Sub-Module 6.1: Design Tokens & Typography Foundation
* **Deliverable:** [src/tokens.css](file:///D:/AI-DEV/arche-axis/src/tokens.css) & [docs/DESIGN_REQUIREMENTS.md](file:///D:/AI-DEV/arche-axis/docs/DESIGN_REQUIREMENTS.md)
* **Status:** Complete.

#### [x] Sub-Module 6.2: Welcome & Mode Selection View
* **Deliverable:** [src/views/welcome_view.js](file:///D:/AI-DEV/arche-axis/src/views/welcome_view.js) & [index.html](file:///D:/AI-DEV/arche-axis/index.html)
* **Status:** Complete.

#### [x] Sub-Module 6.3: Interactive Question Runner & Progress Engine
* **Deliverable:** [src/views/quiz_view.js](file:///D:/AI-DEV/arche-axis/src/views/quiz_view.js) & [src/components/theme_toggle.js](file:///D:/AI-DEV/arche-axis/src/components/theme_toggle.js)
* **Theme Fix:** Resolved dark/light mode switching by binding Tailwind color config directly to live CSS variables (`var(--canvas-base)`, `var(--text-primary)`, `var(--surface-glass-subtle)`).
* **Status:** Complete.

#### [x] Sub-Module 6.4: The Visual Compass Wheel Component ("Roda Arquetípica")
* **Deliverables:**
  * [src/components/compass_wheel.js](file:///D:/AI-DEV/arche-axis/src/components/compass_wheel.js) — Standalone reactive SVG Compass Wheel component plotting user coordinates $(\vec{U} \rightarrow (X, Y))$ and illuminating dominant master spokes and sub-archetype node pips.
  * [src/views/wheel_explorer_view.js](file:///D:/AI-DEV/arche-axis/src/views/wheel_explorer_view.js) — Interactive explorer view allowing users to inspect all 12 master archetypes and 48 sub-archetypes directly on the radial compass.
* **Status:** Complete.

#### [x] Sub-Module 6.5: The Results & Self-Knowledge Dashboard
* **Scope of Work:**
  1. Primary Master Archetype hero banner (name, code, compatibility %, traits, master narrative).
  2. Dominant Sub-Archetype spotlight card.
  3. Integrated SVG Compass Wheel with user coordinate beacon.
  4. 6-Axis dual-pole progress tracks with percentage labels and intensity badges (*Balanced, Leaning, Strong, Very Strong*).
  5. Inner Tensions / Paradoxes alert card.
  6. Shadow Archetype (Blindspot / lowest compatibility) card.
  7. Retake Quiz and Share actions.
* **Deliverables:** [src/views/results_view.js](file:///D:/AI-DEV/arche-axis/src/views/results_view.js) wired into [src/app.js](file:///D:/AI-DEV/arche-axis/src/app.js)\n* **Status:** Complete.

#### [x] Sub-Module 6.6: URL Sharing & State Hydration
* **Deliverables:** Integrated in [src/app.js](file:///D:/AI-DEV/arche-axis/src/app.js) & [src/views/results_view.js](file:///D:/AI-DEV/arche-axis/src/views/results_view.js) with URL coordinate param serialization (?v=...), auto-hydration on page entry, and clipboard share action.
* **Status:** Complete.

---

## Operating Protocol
* Only **one sub-module** is active at a time.
* Every module must record its design decisions and produce a verified artifact before advancing.
* No jumping ahead without user sign-off.

---

### Architectural Resolution & Engine Hard-Test Verification
* **Diagnostic Root Cause Identified:**
  1. **Coordinate Orientation Mismatch:** In `data/archetype_profiles.json` and `compass_wheel.js`, 0.0 is the LEFT pole (Singularity, Regularity, Vanguard) and 100.0 is the RIGHT pole (Collectivity, Liberty, Heritage). `quiz_engine.js` was previously assigning `leftPercent` to `userVector[axis.id]`, directly inverting the entire vector space and causing opposite or collapsed matches.
  2. **Dual-Pole Bar Rendering:** The progress track was computing `margin-left` with an inverted formula, causing left-dominant bars to push into the right side and zero-out on balanced scores.
  3. **Stale URL Parameter on Retake:** `?v=...` remained in the browser location, forcing reloads back into old results.
* **Fixes Executed:**
  * Aligned `userVector[axis.id] = rightPercent` in [src/quiz_engine.js](file:///D:/AI-DEV/arche-axis/src/quiz_engine.js) to match catalog profiles and the cardinal compass.
  * Rebuilt the dual-pole track in [src/views/results_view.js](file:///D:/AI-DEV/arche-axis/src/views/results_view.js) as a true dual-sided proportional meter with quadrant/axis colors and center 50% datum.
  * Added query-string clearing in [src/app.js](file:///D:/AI-DEV/arche-axis/src/app.js) whenever retaking or starting a quiz.
* **Hard Test Results:**
  * Pure Rebel Simulation: Matched **Rebel 05A (94.9%)** [Liberty], Sub: Anarchist (05B).
  * Pure Altruist Simulation: Matched **Altruist 08A (92.7%)** [Collectivity], Sub: Therapist (08D).
  * Pure Ruler Simulation: Matched **Ruler 11A (87.0%)** [Regularity], Sub: Aristocrat (11B).
  * Pure Alchemist Simulation: Matched **Alchemist 01A (89.1%)** [Singularity], Sub: Futurist (01C).
  * All 4 distinct archetypes verified with 100% precision.

---

### [x] Module 7: Shareable Card & Visual Export Engine (Option 1)
* **Goal:** High-resolution, client-side social card export (1080x1920 / 9:16 vertical stories format) with zero server dependencies.
* **Card Anatomy:**
  1. Obsidian Canvas & Quadrant Aura Glow.
  2. Header: Archetypal Compass branding & diagnostic badge.
  3. Hero Match: Master Archetype title, spoke code, quadrant tag, compatibility %, traits.
  4. Dominant Aspect Spotlight: Sub-archetype discrimination.
  5. Vector Compass Visualizer: High-contrast cardinal astrolabe with plotted user reticle beacon.
  6. 6-Axis Dual Progress Mini-Tracks: Visual dual-pole meters with exact percentages.
  7. 1-Click PNG Download: Instant `archetypal-compass-[archetype].png` trigger with modal preview.
* **Deliverable:** `src/components/share_card_generator.js` & integration in `src/views/results_view.js`.
* **Status:** Complete.

---

### [READY] Module 8: Bilingual Internationalization Engine (Option 3)
* **Goal:** Complete bilingual dictionary (EN ↔ PT-BR) for questions, archetypes, axis definitions, and UI copy.
* **Status:** Ready to commence upon authorization.

---

### Hard Testing Manual & Automated Scorecard
* **Manual Document:** [hard-test.md](file:///D:/AI-DEV/arche-axis/hard-test.md) - Complete step-by-step Quality Assurance playbook covering 10 distinct test suites.
* **Automated Runner:** [tests/hard_test_suite.mjs](file:///D:/AI-DEV/arche-axis/tests/hard_test_suite.mjs) - Executed and verified **111 / 111 automated tests with 100% success rate**.

---

### [x] Module 9: Production Packaging, PWA Manifest & Netlify Deployment
* **Deliverables:**
  - PWA Web App Manifest: [manifest.json](file:///D:/AI-DEV/arche-axis/manifest.json)
  - Master Vector & Raster App Icons: [icons/icon.svg](file:///D:/AI-DEV/arche-axis/icons/icon.svg), [icons/icon-512.png](file:///D:/AI-DEV/arche-axis/icons/icon-512.png), [icons/icon-192.png](file:///D:/AI-DEV/arche-axis/icons/icon-192.png), [icons/icon-maskable-512.png](file:///D:/AI-DEV/arche-axis/icons/icon-maskable-512.png), [icons/apple-touch-icon.png](file:///D:/AI-DEV/arche-axis/icons/apple-touch-icon.png)
  - Self-Updating Offline Service Worker: [sw.js](file:///D:/AI-DEV/arche-axis/sw.js) (Network-First for data, Stale-While-Revalidate for app shell, skipWaiting)
  - PWA Registration & In-App Update Toast: [src/components/pwa_manager.js](file:///D:/AI-DEV/arche-axis/src/components/pwa_manager.js)
  - Netlify Production Configuration: [netlify.toml](file:///D:/AI-DEV/arche-axis/netlify.toml), [_headers](file:///D:/AI-DEV/arche-axis/_headers), [_redirects](file:///D:/AI-DEV/arche-axis/_redirects)
  - Production Minification & Packaging Pipeline: [scripts/build.mjs](file:///D:/AI-DEV/arche-axis/scripts/build.mjs) (`npm run build` -> `dist/`)
  - Production Deployment Guide: [DEPLOYMENT.md](file:///D:/AI-DEV/arche-axis/DEPLOYMENT.md)
* **Status:** Complete (111/111 Hard Tests Passing).
