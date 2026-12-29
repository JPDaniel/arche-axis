# Design Requirements & Tasks — Sub-Module 6.1

This document outlines the design tasks and specifications for the visual identity and user interface of the Archetypal Compass.

**Status:** The design foundation and token specifications have been established from `design/specs/dark-system.md` and `design/specs/light-system.md` and encoded into `src/tokens.css`.

---

## 1. Typography System (Locked & Imported)
* **Archetypal Titles / Headings (Display Font):** `Outfit` (Google Fonts)
* **UI & Body Copy (Clean Legibility):** `Inter` (Google Fonts)
* **Metrics & Code Identifiers (Monospace):** `Space Mono` (Google Fonts)

---

## 2. Defined Design Tokens (Encoded in `src/tokens.css`)

### [x] Task 1: Quadrant Color System
* [x] **Singularity (North / Top):** Primary `#6366F1`, Deep `#4F46E5`, Glow `rgba(99, 102, 241, 0.25)`
* [x] **Liberty (East / Right):** Primary `#F59E0B`, Deep `#D97706`, Glow `rgba(245, 158, 11, 0.25)`
* [x] **Collectivity (South / Bottom):** Primary `#10B981`, Deep `#059669`, Glow `rgba(16, 185, 129, 0.25)`
* [x] **Regularity (West / Left):** Primary `#06B6D4`, Deep `#0891B2`, Glow `rgba(6, 182, 212, 0.25)`

### [x] Task 2: Axis Dual-Pole Color Mapping
* [x] **Identity:** Singularity (`#6366F1`) vs. Collectivity (`#10B981`)
* [x] **Order:** Regularity (`#06B6D4`) vs. Liberty (`#F59E0B`)
* [x] **Action:** Assertive (`#EF4444`) vs. Receptive (`#3B82F6`)
* [x] **Cognition:** Empirical (`#06B6D4`) vs. Intuitive (`#8B5CF6`)
* [x] **Expression:** Magnetic (`#EC4899`) vs. Grounded (`#10B981`)
* [x] **Horizon:** Vanguard (`#F59E0B`) vs. Heritage (`#6366F1`)

### [x] Task 3: Surface, Canvas & Elevation Palette
* [x] **Canvas Base:** Obsidian `#0B0F17` (Dark), `#F8FAFC` (Light)
* [x] **Elevated Canvas:** `#111827`
* [x] **Glass Surface Level 1:** `rgba(26, 34, 52, 0.65)` with `backdrop-filter: blur(16px)` and 1px border `rgba(255, 255, 255, 0.08)`
* [x] **Glass Surface Level 2 (Elevated/Active):** `#232E45` with 1px border `rgba(255, 255, 255, 0.20)`
* [x] **Text Hierarchy:** Primary `#F8FAFC`, Secondary `#94A3B8`, Muted `#64748B`

### [x] Task 4: 5-Point Likert Scale Selector (Defined in Screen Prototypes)
* [x] 5 Sequential response tiles with `Space Mono` keyboard badge (`1`-`5`), `Inter` label, and quadrant-tinted active glow.

### [x] Task 5: Progress Header & Navigation Elements (Defined in Screen Prototypes)
* [x] Top progress bar shifting dynamically across quadrant hues; question counter and mode indicator badge.

### [x] Task 6: Compass Wheel Visual Blueprint (Defined in SVG Prototype)
* [x] 400x400 responsive SVG with outer quadrant arcs, 12 radial spokes (`01A`-`12A`), concentric rings, 48 node markers, and glowing reticle coordinate beacon.

### [x] Task 7: Results Dashboard Components (Defined in Screen Prototypes)
* [x] Master Archetype hero banner, sub-archetype spotlight, dual-pole axis progress tracks, intensity badges, and inner tension alert cards.

### [x] Task 8: Motion, Micro-Interactions & Transitions
* [x] 200ms ease-out transitions on buttons, smooth fade between question steps, and reticle pulse animation.

### [x] Task 9: Responsive Layout & Mobile Behavior
* [x] Mobile-first 8pt vertical grid: single column for mobile (<640px), centered cockpit shell on desktop (>1024px).
