/**
 * Archetypal Compass - Welcome & Mode Selection View (Sub-Module 6.2 / Module 8 i18n)
 */

import { createThemeToggleButton } from '../components/theme_toggle.js';
import { createLangToggleButton } from '../components/lang_toggle.js';
import { t, currentLang } from '../i18n.js';

export function renderWelcomeView(container, { onStart, onResume, onExplore }) {
  const savedProgress = localStorage.getItem('arche_quiz_progress');
  let resumeData = null;
  if (savedProgress) {
    try {
      resumeData = JSON.parse(savedProgress);
    } catch (e) {
      resumeData = null;
    }
  }

  container.innerHTML = `
    <!-- Top Global App Bar -->
    <header class="fixed top-0 left-0 w-full z-50 bg-surface-glass-subtle backdrop-blur-md border-b border-border-glass shadow-[0_8px_32px_0_rgba(0,0,0,0.37)]">
      <div class="max-w-screen-sm mx-auto px-4 py-2.5 flex items-center justify-between">
        <div class="flex items-center gap-2">
          <div class="w-7 h-7 rounded-lg bg-surface-glass-elevated border border-border-glass-active flex items-center justify-center text-quadrant-singularity shadow-[0_0_12px_rgba(99,102,241,0.3)]">
            <span class="material-symbols-outlined text-[18px]" style="font-variation-settings: 'FILL' 1;">explore</span>
          </div>
          <span class="font-display font-semibold text-text-primary text-[16px] tracking-tight">${t('appTitle')}</span>
        </div>
        <div class="flex items-center gap-2">
          <div id="welcome-lang-toggle-mount"></div>
          <div id="welcome-theme-toggle-mount"></div>
        </div>
      </div>
    </header>

    <!-- Ambient Cosmic Luminescence -->
    <div class="fixed inset-0 pointer-events-none overflow-hidden z-0">
      <div class="absolute -top-[20%] -left-[20%] w-[380px] h-[380px] rounded-full bg-quadrant-singularity-deep opacity-20 blur-[120px]"></div>
      <div class="absolute top-[15%] -right-[20%] w-[380px] h-[380px] rounded-full bg-quadrant-liberty-deep opacity-20 blur-[130px]"></div>
      <div class="absolute bottom-[20%] -left-[15%] w-[360px] h-[360px] rounded-full bg-quadrant-regularity-deep opacity-15 blur-[120px]"></div>
      <div class="absolute bottom-[5%] -right-[15%] w-[360px] h-[360px] rounded-full bg-quadrant-collectivity-deep opacity-20 blur-[120px]"></div>
    </div>

    <!-- Main Viewport Shell -->
    <main class="relative z-10 max-w-screen-sm mx-auto px-4 pt-20 pb-20 flex flex-col gap-6">
      
      <!-- Hero Header Section -->
      <section class="flex flex-col items-center text-center pt-2">
        <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-surface-glass-subtle border border-border-glass-active backdrop-blur-md mb-3 shadow-[0_0_14px_rgba(99,102,241,0.25)]">
          <span class="w-2 h-2 rounded-full bg-quadrant-singularity animate-ping"></span>
          <span class="font-mono text-[11px] text-text-primary tracking-wider">PSYCHOMETRIC ENGINE v1.0</span>
        </div>
        <h1 class="font-display font-extrabold text-3xl sm:text-4xl text-text-primary tracking-tight leading-tight">
          ${t('selectModeTitle')}
        </h1>
        <p class="font-body text-text-secondary text-sm sm:text-base mt-2 max-w-md leading-relaxed">
          ${t('selectModeSubtitle')}
        </p>
      </section>

      <!-- Celestial Compass Visualizer Preview -->
      <section class="relative flex justify-center items-center py-2">
        <div class="relative w-[280px] h-[280px] sm:w-[320px] sm:h-[320px] rounded-full bg-surface-glass-subtle/40 backdrop-blur-md border border-border-glass flex items-center justify-center p-3 shadow-[0_0_36px_rgba(0,0,0,0.6)]">
          <!-- Rotating Outer Coordinates Ring -->
          <svg class="absolute inset-0 w-full h-full animate-spin-slow pointer-events-none" viewBox="0 0 320 320">
            <circle cx="160" cy="160" r="148" fill="none" stroke="rgba(255,255,255,0.06)" stroke-dasharray="2 6" stroke-width="1"></circle>
            <circle cx="160" cy="160" r="130" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="1"></circle>
            <text x="160" y="24" text-anchor="middle" class="font-mono text-[9px] fill-[#6366F1] font-bold tracking-wider">01A   ${currentLang === 'pt' ? 'SINGULARIDADE' : 'SINGULARITY'}</text>
            <text x="296" y="164" text-anchor="middle" transform="rotate(90 296 164)" class="font-mono text-[9px] fill-[#F59E0B] font-bold tracking-wider">04A   ${currentLang === 'pt' ? 'LIBERDADE' : 'LIBERTY'}</text>
            <text x="160" y="306" text-anchor="middle" class="font-mono text-[9px] fill-[#10B981] font-bold tracking-wider">07A   ${currentLang === 'pt' ? 'COLETIVIDADE' : 'COLLECTIVITY'}</text>
            <text x="24" y="164" text-anchor="middle" transform="rotate(-90 24 164)" class="font-mono text-[9px] fill-[#06B6D4] font-bold tracking-wider">10A   ${currentLang === 'pt' ? 'REGULARIDADE' : 'REGULARITY'}</text>
          </svg>
          <!-- Cardinal Crosshairs -->
          <div class="absolute inset-x-8 top-1/2 h-[1px] bg-gradient-to-r from-quadrant-regularity/40 via-border-glass to-quadrant-liberty/40"></div>
          <div class="absolute inset-y-8 left-1/2 w-[1px] bg-gradient-to-b from-quadrant-singularity/40 via-border-glass to-quadrant-collectivity/40"></div>
          <!-- Concentric Astrolabe Rings -->
          <div class="w-[200px] h-[200px] rounded-full border border-border-glass-active/40 flex items-center justify-center">
            <div class="w-[140px] h-[140px] rounded-full border border-border-glass/30 flex items-center justify-center">
              <div class="relative w-16 h-16 rounded-full bg-surface-glass-elevated/80 backdrop-blur-md border border-border-glass-active flex items-center justify-center animate-pulse-halo shadow-[0_0_24px_rgba(99,102,241,0.5)]">
                <span class="material-symbols-outlined text-primary text-[28px]" style="font-variation-settings: 'FILL' 1;">explore</span>
                <div class="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-secondary shadow-[0_0_8px_#F59E0B]"></div>
              </div>
            </div>
          </div>
          <!-- Coordinates Floating Badge -->
          <div class="absolute bottom-2 px-3 py-1 rounded-full bg-surface-container-high/90 border border-border-glass-active backdrop-blur-md shadow-md flex items-center gap-2">
            <span class="w-1.5 h-1.5 rounded-full bg-pole-grounded animate-pulse"></span>
            <span class="font-mono text-[11px] text-text-primary tracking-wider">RADIAL SPECTRUM: 12 AXES</span>
          </div>
        </div>
      </section>

      ${resumeData ? `
        <!-- Resume Assessment Notification Banner -->
        <section class="p-4 rounded-xl bg-gradient-to-r from-quadrant-singularity/20 to-surface-glass-elevated border border-quadrant-singularity/50 backdrop-blur-md flex items-center justify-between shadow-[0_0_20px_rgba(99,102,241,0.25)]">
          <div>
            <div class="flex items-center gap-2">
              <span class="material-symbols-outlined text-quadrant-singularity text-[18px]">history</span>
              <span class="font-display font-semibold text-text-primary text-[15px]">${t('savedProgressTitle')}</span>
            </div>
            <p class="font-body text-xs text-text-secondary mt-0.5">
              ${t('savedProgressDesc')(resumeData.answers ? resumeData.answers.length : 0, resumeData.questions ? resumeData.questions.length : 48, resumeData.variant || 'complete')}
            </p>
          </div>
          <button id="resume-btn" type="button" class="px-3 py-1.5 rounded-lg bg-quadrant-singularity text-white text-xs font-semibold hover:bg-quadrant-singularity-deep active:scale-95 transition-all">
            ${t('resumeBtn')}
          </button>
        </section>
      ` : ''}

      <!-- Mode Cards Grid -->
      <section class="grid grid-cols-1 gap-4">
        
        <!-- Mode Card 1: Quick Mode -->
        <article class="group relative rounded-2xl p-5 bg-surface-glass-subtle hover:bg-surface-glass-elevated border border-border-glass hover:border-border-glass-active backdrop-blur-md transition-all duration-300 shadow-md">
          <div class="flex items-start justify-between">
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 rounded-xl bg-quadrant-singularity/15 border border-quadrant-singularity/30 flex items-center justify-center text-quadrant-singularity group-hover:scale-110 transition-transform">
                <span class="material-symbols-outlined text-[22px]">bolt</span>
              </div>
              <div>
                <h2 class="font-display font-bold text-lg text-text-primary">${t('quickModeTitle')}</h2>
                <span class="font-mono text-[11px] text-quadrant-singularity tracking-wider uppercase font-semibold">${t('quickModeBadge')}</span>
              </div>
            </div>
            <span class="px-2 py-0.5 rounded-full bg-surface-container-high border border-border-glass text-[10px] font-mono text-text-secondary font-semibold">24 Q</span>
          </div>
          
          <p class="font-body text-text-secondary text-xs mt-3 leading-relaxed">
            ${t('quickModeDesc')}
          </p>

          <button id="start-quick-btn" type="button" class="w-full mt-4 h-11 rounded-xl bg-gradient-to-r from-quadrant-singularity to-quadrant-singularity-deep text-text-primary font-body font-semibold text-xs flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(99,102,241,0.35)] hover:shadow-[0_0_28px_rgba(99,102,241,0.55)] active:scale-[0.98] transition-all">
            <span>${t('startQuickBtn')}</span>
            <span class="material-symbols-outlined text-[16px]">arrow_forward</span>
          </button>
        </article>

        <!-- Mode Card 2: Complete Mode -->
        <article class="group relative rounded-2xl p-5 bg-surface-glass-subtle hover:bg-surface-glass-elevated border border-border-glass hover:border-border-glass-active backdrop-blur-md transition-all duration-300 shadow-md">
          <div class="flex items-start justify-between">
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 rounded-xl bg-quadrant-liberty/15 border border-quadrant-liberty/30 flex items-center justify-center text-quadrant-liberty group-hover:scale-110 transition-transform">
                <span class="material-symbols-outlined text-[22px]">radar</span>
              </div>
              <div>
                <h2 class="font-display font-bold text-lg text-text-primary">${t('completeModeTitle')}</h2>
                <span class="font-mono text-[11px] text-quadrant-liberty tracking-wider uppercase font-semibold">${t('completeModeBadge')}</span>
              </div>
            </div>
            <span class="px-2 py-0.5 rounded-full bg-surface-container-high border border-border-glass text-[10px] font-mono text-text-secondary font-semibold">48 Q</span>
          </div>
          
          <p class="font-body text-text-secondary text-xs mt-3 leading-relaxed">
            ${t('completeModeDesc')}
          </p>

          <button id="start-complete-btn" type="button" class="w-full mt-4 h-11 rounded-xl bg-gradient-to-r from-quadrant-liberty to-quadrant-liberty-deep text-slate-950 font-body font-bold text-xs flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(245,158,11,0.3)] hover:shadow-[0_0_28px_rgba(245,158,11,0.5)] active:scale-[0.98] transition-all">
            <span>${t('startCompleteBtn')}</span>
            <span class="material-symbols-outlined text-[16px]">arrow_forward</span>
          </button>
        </article>

      </section>

      <!-- Explorer Alternative Section -->
      <section class="pt-2 text-center">
        <button id="explore-codex-btn" type="button" class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-surface-glass-subtle hover:bg-surface-glass-elevated border border-border-glass hover:border-border-glass-active text-text-secondary hover:text-text-primary font-body text-xs transition-all">
          <span class="material-symbols-outlined text-[18px]">hub</span>
          <span>${t('exploreCodexBtn')}</span>
        </button>
      </section>

    </main>
  `;

  // Mount Language and Theme Toggle Buttons
  const langMount = container.querySelector('#welcome-lang-toggle-mount');
  if (langMount) {
    langMount.appendChild(createLangToggleButton());
  }

  const themeMount = container.querySelector('#welcome-theme-toggle-mount');
  if (themeMount) {
    themeMount.appendChild(createThemeToggleButton());
  }

  // Bind Mode Buttons
  container.querySelector('#start-quick-btn').addEventListener('click', () => {
    if (onStart) onStart('quick');
  });

  container.querySelector('#start-complete-btn').addEventListener('click', () => {
    if (onStart) onStart('complete');
  });

  if (resumeData) {
    const resumeBtn = container.querySelector('#resume-btn');
    if (resumeBtn) {
      resumeBtn.addEventListener('click', () => {
        if (onResume) onResume(resumeData);
      });
    }
  }

  container.querySelector('#explore-codex-btn').addEventListener('click', () => {
    if (onExplore) onExplore();
  });
}
