/**
 * Archetypal Compass — Compass Wheel Explorer View (Sub-Module 6.4)
 */

import { createCompassWheelSVG } from '../components/compass_wheel.js';
import { createThemeToggleButton } from '../components/theme_toggle.js';
import { createLangToggleButton } from '../components/lang_toggle.js';
import { t, currentLang, getArchetypeTranslation } from '../i18n.js';

export function renderWheelExplorerView(container, { catalog, onBack }) {
  let selectedArchetype = catalog[0]; // Default to Alchemist (01A)

  function update() {
    container.innerHTML = `
      <!-- Top Navigation Header -->
      <header class="fixed top-0 left-0 w-full z-50 bg-surface-glass-subtle backdrop-blur-md shadow-[0_8px_32px_0_rgba(0,0,0,0.37)] border-b border-border-glass">
        <div class="max-w-screen-sm mx-auto px-4 py-2.5 flex items-center justify-between">
          <button id="explorer-back-btn" type="button" aria-label="Go Back" class="w-9 h-9 rounded-xl bg-surface-glass-elevated border border-border-glass text-text-secondary hover:text-text-primary hover:border-border-glass-active active:scale-95 flex items-center justify-center transition-all duration-200">
            <span class="material-symbols-outlined text-[20px]">arrow_back</span>
          </button>

          <div class="flex flex-col items-center">
            <span class="font-display font-semibold text-[15px] tracking-tight text-text-primary">The Compass Wheel</span>
            <span class="font-mono text-[10px] text-primary tracking-wider uppercase font-medium">12 Radial Archetypes</span>
          </div>

          <div class="flex items-center gap-2">
            <div id="explorer-lang-toggle-mount"></div>
            <div id="explorer-theme-toggle-mount"></div>
          </div>
        </div>
      </header>

      <!-- Main Explorer Container -->
      <main class="relative z-10 max-w-screen-sm mx-auto px-4 pt-20 pb-20 flex flex-col gap-5">
        
        <!-- Header Title Block -->
        <section class="flex flex-col items-center text-center pt-2">
          <div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-glass-elevated border border-border-glass mb-2">
            <span class="w-1.5 h-1.5 rounded-full bg-quadrant-liberty animate-ping"></span>
            <span class="font-mono text-[10px] text-text-secondary tracking-wide uppercase">
              SELECTED: ${selectedArchetype.code} • ${selectedArchetype.name}
            </span>
          </div>
          <h1 class="font-display text-2xl sm:text-3xl font-extrabold text-text-primary tracking-tight">
            The Archetypal Wheel
          </h1>
          <p class="font-body text-xs text-text-secondary mt-1 max-w-[320px]">
            Tap any spoke or class below to illuminate its radial coordinate and discover its sub-archetypes.
          </p>
        </section>

        <!-- SVG Compass Wheel Component -->
        <section class="w-full flex justify-center">
          ${createCompassWheelSVG(selectedArchetype.vector, selectedArchetype)}
        </section>

        <!-- Selected Archetype Hero Card -->
        <section class="p-5 rounded-2xl bg-surface-glass-elevated border-2 border-primary/50 backdrop-blur-md shadow-[0_0_24px_rgba(99,102,241,0.25)] transition-all">
          <div class="flex items-start justify-between mb-3">
            <div>
              <div class="flex items-center gap-2">
                <span class="font-mono text-xs px-2 py-0.5 rounded bg-primary/20 text-primary font-bold">${selectedArchetype.code}</span>
                <span class="font-display font-bold text-xl text-text-primary">${selectedArchetype.name}</span>
              </div>
              <span class="font-mono text-[11px] text-text-secondary mt-1 block">Quadrant: ${selectedArchetype.quadrant}</span>
            </div>
            <div class="flex gap-1">
              ${selectedArchetype.traits.map(t => `<span class="px-2 py-0.5 rounded-full bg-surface-variant border border-border-glass font-mono text-[9px] text-text-muted">${t}</span>`).join('')}
            </div>
          </div>

          <!-- Sub-Archetypes Pill Grid -->
          <div class="mt-4 pt-3 border-t border-border-glass">
            <span class="font-mono text-[10px] text-text-muted block mb-2 uppercase tracking-wider">Sub-Archetypes (${selectedArchetype.subArchetypes.length}):</span>
            <div class="grid grid-cols-2 gap-2">
              ${selectedArchetype.subArchetypes.map(sub => `
                <div class="p-2.5 rounded-xl bg-surface-glass-subtle border border-border-glass flex items-center justify-between">
                  <div>
                    <span class="font-mono text-[10px] text-primary font-semibold">${sub.code}</span>
                    <span class="font-body text-xs text-text-primary font-medium block">${sub.name}</span>
                  </div>
                  <span class="material-symbols-outlined text-text-muted text-[14px]">arrow_forward</span>
                </div>
              `).join('')}
            </div>
          </div>
        </section>

        <!-- Horizontal Class Selector Pills -->
        <section class="flex flex-col gap-2">
          <span class="font-mono text-[10px] text-text-muted uppercase tracking-wider">All 12 Master Archetypes:</span>
          <div class="grid grid-cols-3 sm:grid-cols-4 gap-2">
            ${catalog.map(master => {
              const isActive = master.code === selectedArchetype.code;
              return `
                <button data-code="${master.code}" type="button" class="spoke-selector-btn p-2.5 rounded-xl border text-left transition-all ${
                  isActive 
                    ? 'bg-surface-glass-elevated border-primary text-text-primary shadow-[0_0_12px_rgba(99,102,241,0.3)]' 
                    : 'bg-surface-glass-subtle border-border-glass text-text-secondary hover:text-text-primary hover:border-border-glass-active'
                }">
                  <span class="font-mono text-[10px] text-primary block">${master.code}</span>
                  <span class="font-body text-xs font-semibold truncate block">${master.name}</span>
                </button>
              `;
            }).join('')}
          </div>
        </section>

      </main>
    `;

    // Mount Theme Switcher
    const langMount = container.querySelector('#explorer-lang-toggle-mount');
    if (langMount) {
      langMount.appendChild(createLangToggleButton());
    }
    const themeMount = container.querySelector('#explorer-theme-toggle-mount');
    if (themeMount) {
      themeMount.appendChild(createThemeToggleButton());
    }

    // Bind Back Button
    container.querySelector('#explorer-back-btn').addEventListener('click', () => {
      if (onBack) onBack();
    });

    // Bind Spoke Selector Buttons
    container.querySelectorAll('.spoke-selector-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const code = btn.getAttribute('data-code');
        const found = catalog.find(c => c.code === code);
        if (found) {
          selectedArchetype = found;
          update();
        }
      });
    });
  }

  update();
}
