# Archetypal Compass — Production Packaging & Netlify Deployment Guide

This guide details how **Archetypal Compass** is packaged as a **Progressive Web App (PWA)**, optimized for zero-cost static hosting on **Netlify**, and structured for effortless, friction-free updates.

---

## 1. What Was Configured & Built

### A. Progressive Web App (PWA) Layer
1. **Manifest File (`manifest.json`):**
   - Configures standalone display mode (removes browser URL bar on mobile).
   - Theme color `#0B0F17` (Deep Obsidian) matching dark mode.
   - Declares high-res icon assets (`192x192`, `512x512`, and maskable).
2. **App Icons (`icons/`):**
   - `icons/icon.svg`: Master vector asset featuring the Astrolabe Compass Reticle with 4 cardinal quadrant glows (*Singularity*, *Liberty*, *Collectivity*, *Regularity*).
   - `icons/icon-512.png`: High-resolution 512×512 PNG.
   - `icons/icon-192.png`: Standard 192×192 Android home screen icon.
   - `icons/icon-maskable-512.png`: Android 13+ adaptive maskable icon with safe-zone margin (vector source archived at `design/assets/icon-maskable.svg`).
   - `icons/apple-touch-icon.png`: 180×180 iOS Safari home screen icon.
   - `icons/favicon-32.png`: 32×32 desktop browser tab icon.
3. **PWA Service Worker (`sw.js`):**
   - Pre-caches core offline application shell (`index.html`, CSS, JS, icons).
   - **Network-First for Psychometric Data (`data/*.json`):** Always attempts to fetch live data so edits to questions and archetypes take effect immediately without requiring cache clears.
   - **Stale-While-Revalidate for Application Code:** Delivers instant offline load times while revalidating in the background.
   - **Immediate Activation (`self.skipWaiting()` + `clients.claim()`):** Eliminates the legacy "waiting worker" trap.
4. **PWA Manager (`src/components/pwa_manager.js`):**
   - Automatically registers the service worker.
   - Re-checks for updates on visibility change (when unlocking phone or switching back to the app).
   - Displays a glassmorphic **"New version available — [Update]"** notification pill when an update is ready.

---

### B. Production Minification & Build Pipeline
- **Script:** `scripts/build.mjs` (triggered via `npm run build`).
- **Target Folder:** `dist/` (completely self-contained, standalone production bundle).
- **Optimizations:**
  - Minifies all 13 ES modules with `esbuild` (preserving native ESM browser imports).
  - Minifies `src/tokens.css` (26.4% size reduction).
  - Strips whitespace from `data/*.json` (18–24% size reduction).
  - Copies `manifest.json` and `icons/*`, and emits `dist/_headers` and `dist/_redirects` for standalone deployments.

---

### C. Netlify Production Configurations
- `netlify.toml` (repository root): Primary configuration file for Git integration (`command = "npm run build"`, `publish = "dist"`), defining SPA routing, security headers, and cache-control rules.
- `dist/_headers` (emitted by `npm run build`): Standalone header rules for direct Netlify Drop deployments of `dist/`.
  - `/sw.js` -> `Cache-Control: no-cache, no-store, must-revalidate` (Prevents CDN caching of service worker).
  - `/data/*` -> `Cache-Control: no-cache, must-revalidate` (Ensures live question edits).
  - Global Security Headers: `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`.
- `dist/_redirects` (emitted by `npm run build`): Single-Page Application (SPA) routing fallback rule (`/* /index.html 200`).

---

## 2. How to Deploy to Netlify (Zero Cost)

### Option 1: Netlify Drop (Fastest, Drag & Drop — No Git Required)
1. Run the production build command in your terminal:
   ```bash
   npm run build
   ```
2. Open your browser and navigate to **[app.netlify.com/drop](https://app.netlify.com/drop)**.
3. Drag and drop the **`dist`** folder directly into the browser upload box.
4. Netlify will provision an SSL certificate and give you a live production URL (e.g. `arche-compass.netlify.app`) in under 10 seconds!

---

### Option 2: GitHub + Netlify Continuous Deployment (Recommended)
1. Push your `arche-axis` repository to GitHub.
2. In the Netlify Dashboard, click **"Add new site" -> "Import an existing project" -> "GitHub"**.
3. Select your `arche-axis` repository.
4. Configure Build Settings (auto-detected from `netlify.toml`):
   - **Base directory:** *(leave empty)*
   - **Build command:** `npm run build`
   - **Publish directory:** `dist`
5. Click **"Deploy site"**.
   *Every time you push a commit to `main`, Netlify automatically builds, tests, and deploys the update!*

---

### Option 3: Netlify CLI
```bash
npm install -g netlify-cli
npm run build
netlify deploy --prod --dir=dist
```

---

## 3. How Updates Work ("Opening to Easily Updates")

To keep your maintenance friction near zero, Archetypal Compass was specifically engineered so you never get trapped in stale caches:

### Scenario A: Editing Questions or Archetype Profiles
1. Edit `data/questions_pool.json` (e.g., adjust a statement text or translation in `src/i18n.js`).
2. Run `npm run build` and redeploy (or git push).
3. **What happens on user devices:**
   - Because `data/*.json` uses the **Network-First** caching strategy and Netlify serves `Cache-Control: no-cache`, users on mobile and desktop instantly receive the new statements on their next quiz attempt!

### Scenario B: Updating Engine Code or Visual Components
1. Edit any file in `src/`.
2. In `sw.js`, bump the version string:
   ```javascript
   // sw.js
   const CACHE_VERSION = 'arche-compass-v1.1.1'; // <-- bump version
   ```
3. Run `npm run build` and redeploy.
4. **What happens on user devices:**
   - On the user's next visit or tab focus, the browser detects the 1-byte change in `sw.js`.
   - The new Service Worker installs, purges the old `arche-static-v1.0.0` cache, and downloads fresh assets.
   - A discreet notification pill appears: **"New version available — [Update]"**.
   - Tapping **[Update]** (or simply opening the app later) activates the new version seamlessly!

---

## 4. Mobile Installation (PWA Experience)

- **On iOS (Safari):** Tap the Share button -> Select **"Add to Home Screen"**. The app will launch in full-screen standalone mode with its golden astrolabe icon.
- **On Android (Chrome / Brave / Edge):** An automated install banner will prompt: **"Install Arche Compass"**. Alternatively, tap the 3-dots menu -> **"Install app"**.
