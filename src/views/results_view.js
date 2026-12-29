/**
 * Archetypal Compass - Results & Self-Knowledge Dashboard (Sub-Module 6.5 / Module 8 i18n)
 */

import { createCompassWheelSVG } from '../components/compass_wheel.js';
import { createThemeToggleButton } from '../components/theme_toggle.js';
import { createLangToggleButton } from '../components/lang_toggle.js';
import { downloadShareCard } from '../components/share_card_generator.js';
import { t, currentLang, getAxisTranslation, getArchetypeTranslation } from '../i18n.js';

export function renderResultsView(container, {
  userVector,
  axisResults,
  matchResult,
  catalog,
  onRetake,
  onExplore
}) {
  const primary = matchResult.primary;
  const secondary = matchResult.secondary;
  const shadow = matchResult.shadow;
  const dominantSub = matchResult.dominantSubArchetype;
  const tensions = matchResult.tensions || [];

  const primaryT = getArchetypeTranslation(primary.id);
  const primaryName = primaryT.name || primary.name;
  const primaryQuadrant = primaryT.quadrant || primary.quadrant;
  const primaryTraits = primaryT.traits || primary.traits;
  const primaryMotto = primaryT.motto || '';
  const primarySummary = primaryT.summary || primary.description || primary.narrative || '';
  const primaryCoreDrive = primaryT.coreDrive || '';
  const primaryShadowAspect = primaryT.shadowAspect || '';
  const primarySemanticAnchors = primaryT.semanticAnchors || [];

  const dominantSubT = dominantSub ? getArchetypeTranslation(dominantSub.id) : null;
  const dominantSubName = (dominantSub && dominantSubT && dominantSubT.name) ? dominantSubT.name : (dominantSub ? dominantSub.name : '');

  const shadowT = shadow ? getArchetypeTranslation(shadow.id) : null;
  const shadowName = (shadow && shadowT && shadowT.name) ? shadowT.name : (shadow ? shadow.name : '');
  const shadowMotto = shadowT?.motto || '';
  const shadowSummary = shadowT?.summary || shadow?.description || '';

  // Get quadrant theme color
  const quadrantColors = {
    'Singularity': { primary: '#6366F1', glow: 'rgba(99, 102, 241, 0.25)', accent: 'text-indigo-400' },
    'Liberty': { primary: '#F59E0B', glow: 'rgba(245, 158, 11, 0.25)', accent: 'text-amber-400' },
    'Collectivity': { primary: '#10B981', glow: 'rgba(16, 185, 129, 0.25)', accent: 'text-emerald-400' },
    'Regularity': { primary: '#06B6D4', glow: 'rgba(6, 182, 212, 0.25)', accent: 'text-cyan-400' }
  };
  const qTheme = quadrantColors[primary.quadrant] || { primary: '#6366F1', glow: 'rgba(99, 102, 241, 0.25)', accent: 'text-indigo-400' };

  container.innerHTML = `
    <!-- Top Navigation Header -->
    <header class="fixed top-0 left-0 w-full z-50 bg-surface-glass-subtle backdrop-blur-md border-b border-border-glass shadow-[0_8px_32px_0_rgba(0,0,0,0.37)]">
      <div class="max-w-screen-sm mx-auto px-4 py-2.5 flex items-center justify-between">
        <div class="flex items-center gap-2">
          <button id="results-back-btn" type="button" aria-label="Restart Quiz" class="w-9 h-9 rounded-xl bg-surface-glass-elevated border border-border-glass text-text-secondary hover:text-text-primary hover:border-border-glass-active active:scale-95 flex items-center justify-center transition-all duration-200">
            <span class="material-symbols-outlined text-[20px]">arrow_back</span>
          </button>
          <div class="flex flex-col ml-1">
            <span class="font-display font-semibold text-[15px] tracking-tight text-text-primary">${t('appTitle')}</span>
            <span class="font-mono text-[10px] text-tertiary flex items-center gap-1 tracking-wider uppercase font-bold">
              <span class="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping inline-block"></span>
              ${t('diagnosisComplete')}
            </span>
          </div>
        </div>

        <div class="flex items-center gap-2">
          <button id="header-download-card-btn" type="button" aria-label="Download Story Card" class="w-9 h-9 rounded-xl bg-surface-glass-elevated border border-border-glass text-text-secondary hover:text-text-primary hover:border-border-glass-active active:scale-95 flex items-center justify-center transition-all duration-200">
            <span class="material-symbols-outlined text-[18px]">image</span>
          </button>
          <button id="share-link-btn" type="button" aria-label="Share Link" class="w-9 h-9 rounded-xl bg-surface-glass-elevated border border-border-glass text-text-secondary hover:text-text-primary hover:border-border-glass-active active:scale-95 flex items-center justify-center transition-all duration-200">
            <span class="material-symbols-outlined text-[18px]">share</span>
          </button>
          <div id="results-lang-toggle-mount"></div>
          <div id="results-theme-toggle-mount"></div>
        </div>
      </div>
    </header>

    <!-- Copy Link Notification Toast (Hidden by default) -->
    <div id="share-toast" class="fixed top-16 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-xl bg-surface-glass-elevated border border-primary text-text-primary text-xs font-mono shadow-xl backdrop-blur-md opacity-0 pointer-events-none transition-all duration-300">
      ${t('shareToastCopied')}
    </div>

    <!-- Main Results Dashboard Container -->
    <main class="relative z-10 max-w-screen-sm mx-auto px-4 pt-20 pb-24 flex flex-col gap-6">

      <!-- SECTION 1: PRIMARY MASTER ARCHETYPE HERO BANNER & DEEP DOSSIER -->
      <section class="relative rounded-3xl p-6 overflow-hidden bg-gradient-to-b from-surface-glass-elevated to-surface-glass-subtle backdrop-blur-md border border-border-glass-active shadow-[0_16px_40px_0_rgba(0,0,0,0.45)] flex flex-col gap-5">
        <div class="absolute -top-16 -right-16 w-56 h-56 rounded-full blur-[80px] pointer-events-none" style="background-color: ${qTheme.primary}; opacity: 0.38;"></div>

        <!-- Header Tag Bar -->
        <div class="flex items-center justify-between">
          <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-surface-container-high/80 border border-border-glass text-[11px] font-mono tracking-wider text-text-primary uppercase">
            <span class="w-2 h-2 rounded-full shadow-[0_0_8px_currentColor]" style="background-color: ${qTheme.primary}; color: ${qTheme.primary};"></span>
            <span>${primary.code} • ${primaryQuadrant.toUpperCase()}</span>
          </div>

          <div class="flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 border border-primary/30 text-primary font-mono font-bold text-xs shadow-sm">
            <span>${primary.compatibility}% ${t('compatibilitySuffix')}</span>
          </div>
        </div>

        <!-- Archetype Title & Guiding Motto -->
        <div>
          <h1 class="font-display font-extrabold text-3xl sm:text-4xl text-text-primary tracking-tight mb-1.5">
            ${currentLang === 'pt' ? 'O ' + primaryName : 'The ' + primaryName}
          </h1>
          ${primaryMotto ? `
            <p class="font-display italic text-xs sm:text-sm text-text-secondary/90 flex items-center gap-1.5">
              <span class="text-primary text-base">“</span>
              <span>${primaryMotto}</span>
              <span class="text-primary text-base">”</span>
            </p>
          ` : ''}
        </div>

        <!-- Trait Badges -->
        <div class="flex flex-wrap gap-1.5">
          ${primaryTraits.map(trait => `
            <span class="px-2.5 py-1 rounded-lg bg-surface-container-high/80 border border-border-glass font-body text-xs text-text-primary font-medium shadow-sm">
              ${trait}
            </span>
          `).join('')}
        </div>

        <!-- Psychological Narrative Summary -->
        <p class="font-body text-xs sm:text-sm text-text-secondary leading-relaxed border-t border-border-glass/60 pt-3.5">
          ${primarySummary}
        </p>

        <!-- Deep Archetype Dossier Grid (Drive, Shadow & Semantic Traces) -->
        <div class="grid grid-cols-1 gap-3 pt-2">
          
          <!-- Core Drive Card -->
          ${primaryCoreDrive ? `
            <div class="p-3.5 rounded-2xl bg-surface-container-high/60 border border-border-glass flex items-start gap-3 shadow-inner">
              <div class="w-8 h-8 rounded-xl bg-primary/15 border border-primary/30 flex items-center justify-center text-primary shrink-0 mt-0.5">
                <span class="material-symbols-outlined text-[18px]">explore</span>
              </div>
              <div class="flex-1">
                <span class="font-mono text-[10px] text-primary tracking-wider uppercase font-bold block mb-0.5">
                  ${t('coreDriveLabel')}
                </span>
                <p class="font-body text-xs text-text-primary leading-relaxed">
                  ${primaryCoreDrive}
                </p>
              </div>
            </div>
          ` : ''}

          <!-- Shadow Warning Card -->
          ${primaryShadowAspect ? `
            <div class="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/25 flex items-start gap-3 shadow-inner">
              <div class="w-8 h-8 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-300 shrink-0 mt-0.5">
                <span class="material-symbols-outlined text-[18px]">shield_with_heart</span>
              </div>
              <div class="flex-1">
                <span class="font-mono text-[10px] text-amber-300 tracking-wider uppercase font-bold block mb-0.5">
                  ${t('shadowAspectLabel')}
                </span>
                <p class="font-body text-xs text-amber-100/90 leading-relaxed">
                  ${primaryShadowAspect}
                </p>
              </div>
            </div>
          ` : ''}

          <!-- Semantic Mental Traces (Concept-Vector-Rep Anchors) -->
          ${primarySemanticAnchors.length > 0 ? `
            <div class="p-3.5 rounded-2xl bg-surface-glass-subtle/70 border border-border-glass flex flex-col gap-2">
              <div class="flex items-center justify-between">
                <div class="flex items-center gap-1.5">
                  <span class="material-symbols-outlined text-primary text-[16px]">bubble_chart</span>
                  <span class="font-mono text-[10px] text-text-muted tracking-wider uppercase font-bold">
                    ${t('semanticAnchorsLabel')}
                  </span>
                </div>
                <span class="font-mono text-[9px] px-1.5 py-0.5 rounded bg-surface-container-high border border-border-glass text-text-muted uppercase">
                  vector-space
                </span>
              </div>
              <div class="flex flex-wrap gap-1.5 pt-0.5">
                ${primarySemanticAnchors.map(word => `
                  <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-surface-container-high/90 border border-primary/25 font-mono text-[11px] text-primary">
                    <span class="w-1 h-1 rounded-full bg-primary"></span>
                    ${word}
                  </span>
                `).join('')}
              </div>
            </div>
          ` : ''}

        </div>
      </section>

      <!-- SECTION 2: DOMINANT SUB-ARCHETYPE SPOTLIGHT CARD -->
      ${dominantSub ? `
        <section class="rounded-2xl p-4 bg-surface-glass-subtle backdrop-blur-md border border-border-glass flex items-center justify-between shadow-md">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-xl bg-surface-glass-elevated border border-border-glass flex items-center justify-center text-primary">
              <span class="material-symbols-outlined text-[22px]">psychology</span>
            </div>
            <div>
              <span class="font-mono text-[10px] text-text-muted tracking-wider uppercase block">${t('dominantAspectTitle')}</span>
              <h2 class="font-display font-bold text-base text-text-primary">
                ${currentLang === 'pt' ? 'O ' + dominantSubName : 'The ' + dominantSubName} (${dominantSub.code})
              </h2>
            </div>
          </div>
          <div class="text-right">
            <span class="font-mono text-sm font-bold text-primary block">${dominantSub.compatibility}%</span>
            <span class="font-mono text-[10px] text-text-muted uppercase">Dominant</span>
          </div>
        </section>
      ` : ''}

      <!-- SECTION 3: EMBEDDED COMPASS WHEEL -->
      <section class="rounded-3xl p-5 bg-surface-glass-subtle backdrop-blur-md border border-border-glass shadow-lg flex flex-col items-center">
        <div class="w-full flex items-center justify-between mb-2 px-1">
          <div>
            <h2 class="font-display font-bold text-base text-text-primary">${t('cardinalAstrolabeTitle')}</h2>
            <p class="font-body text-xs text-text-muted">${t('cardinalAstrolabeSubtitle')}</p>
          </div>
          <button id="view-full-wheel-btn" class="font-mono text-[10px] text-primary hover:underline flex items-center gap-1">
            <span>${t('exploreCodexLink')}</span>
            <span class="material-symbols-outlined text-[12px]">open_in_new</span>
          </button>
        </div>
        ${createCompassWheelSVG(userVector, primary)}
      </section>

      <!-- SECTION 4: DUAL-POLE AXIS PROGRESS TRACKS (6 AXES) -->
      <section class="rounded-2xl p-5 bg-surface-glass-subtle backdrop-blur-md border border-border-glass flex flex-col gap-4 shadow-[0_8px_32px_0_rgba(0,0,0,0.37)]">
        <div class="flex items-center justify-between border-b border-border-glass pb-2">
          <div>
            <h2 class="font-display font-bold text-lg text-text-primary">${t('dualPoleSectionTitle')}</h2>
            <p class="font-body text-xs text-text-muted">${t('dualPoleSectionSubtitle')}</p>
          </div>
          <span class="font-mono text-[10px] text-text-secondary px-2 py-0.5 rounded bg-surface-container-high">
            ${t('midpoint50')}
          </span>
        </div>

        <div class="flex flex-col gap-3">
          ${axisResults.map(res => {
            const isLeftDominant = res.leftPercent >= res.rightPercent;
            const deviation = Math.abs(res.leftPercent - 50.0);
            const deviationStr = (deviation > 0 ? '+' : '') + deviation.toFixed(1) + '%';

            const axisT = getAxisTranslation(res.axisId);
            const leftPole = axisT.leftPole || res.leftPole;
            const rightPole = axisT.rightPole || res.rightPole;
            const axisLabel = axisT.label || res.label;
            const dominantPole = isLeftDominant ? leftPole : rightPole;

            const intensityKey = 'intensity' + res.intensity.replace(/\s+/g, '');
            const intensityLabel = t(intensityKey) || res.intensity;
            
            const AXIS_THEMES = {
              identity: { left: '#6366F1', right: '#10B981' },
              order: { left: '#06B6D4', right: '#F59E0B' },
              action: { left: '#EF4444', right: '#3B82F6' },
              cognition: { left: '#06B6D4', right: '#8B5CF6' },
              expression: { left: '#EC4899', right: '#10B981' },
              horizon: { left: '#F59E0B', right: '#6366F1' }
            };
            const theme = AXIS_THEMES[res.axisId] || { left: '#6366F1', right: '#F59E0B' };

            return `
              <div class="space-y-1.5 p-3 rounded-xl bg-surface-glass-subtle/60 border border-border-glass">
                <div class="flex justify-between items-center text-xs">
                  <span class="font-medium flex items-center gap-1.5 ${isLeftDominant ? 'text-text-primary font-bold' : 'text-text-muted'}">
                    <span class="w-2 h-2 rounded-full" style="background-color: ${theme.left}; opacity: ${isLeftDominant ? 1 : 0.4};"></span>
                    ${leftPole} (<span class="font-mono">${res.leftPercent}%</span>)
                  </span>
                  <span class="font-mono text-[10px] text-text-muted tracking-wider uppercase font-semibold">${axisLabel}</span>
                  <span class="font-medium flex items-center gap-1.5 ${!isLeftDominant ? 'text-text-primary font-bold' : 'text-text-muted'}">
                    ${rightPole} (<span class="font-mono">${res.rightPercent}%</span>)
                    <span class="w-2 h-2 rounded-full" style="background-color: ${theme.right}; opacity: ${!isLeftDominant ? 1 : 0.4};"></span>
                  </span>
                </div>

                <!-- True Proportional Dual-Track Meter -->
                <div class="relative w-full h-3.5 bg-surface-container-high rounded-full overflow-hidden flex items-center p-0.5 border border-border-glass shadow-inner">
                  <!-- Left Pole Segment -->
                  <div class="h-full rounded-l-full transition-all duration-700 ease-out shadow-sm" 
                       style="width: ${res.leftPercent}%; background-color: ${theme.left};"></div>
                  
                  <!-- Center 50% Midpoint Line -->
                  <div class="w-0.5 h-full bg-white z-20 shrink-0 shadow-[0_0_6px_rgba(255,255,255,0.9)]"></div>
                  
                  <!-- Right Pole Segment -->
                  <div class="h-full rounded-r-full transition-all duration-700 ease-out shadow-sm" 
                       style="width: ${res.rightPercent}%; background-color: ${theme.right};"></div>
                </div>

                <div class="flex justify-between text-xs text-text-muted font-body pt-0.5">
                  <span class="flex items-center gap-1">
                    <span class="font-mono font-bold text-text-primary">${deviationStr}</span> 
                    <span>${currentLang === 'pt' ? 'Inclinando para ' + dominantPole : 'Leaning ' + dominantPole}</span>
                  </span>
                  <span class="font-mono text-[10px] px-2 py-0.5 rounded-full bg-surface-glass-elevated border border-border-glass font-semibold text-text-secondary">
                    ${intensityLabel}
                  </span>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </section>

      <!-- SECTION 5: SPECIAL INSIGHT CARDS (Bento Grid) -->
      <section class="grid grid-cols-1 gap-3">
        <!-- Card A: Inner Tension / Paradox Alert -->
        ${tensions.length > 0 ? `
          <article class="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 backdrop-blur-md">
            <div class="flex items-center gap-2 mb-2">
              <span class="material-symbols-outlined text-amber-400 text-[20px]">warning</span>
              <h3 class="font-display font-bold text-sm text-amber-200">${t('innerTensionTitle')}</h3>
              <span class="font-mono text-[9px] px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 font-semibold uppercase">${t('innerTensionBadge')}</span>
            </div>
            <ul class="space-y-1.5 text-xs text-text-secondary font-body">
              ${tensions.map(t => `
                <li class="flex items-start gap-1.5">
                  <span class="text-amber-400 font-mono">•</span>
                  <span><strong>[${t.axis1} & ${t.axis2}]</strong>: ${t.description}</span>
                </li>
              `).join('')}
            </ul>
          </article>
        ` : ''}

        <!-- Card B: Shadow Archetype (Blindspot) -->
        ${shadow ? `
          <article class="p-4 rounded-2xl bg-surface-glass-subtle border border-border-glass flex flex-col gap-2">
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-2">
                <span class="material-symbols-outlined text-text-muted text-[18px]">visibility_off</span>
                <h3 class="font-display font-semibold text-xs text-text-muted uppercase tracking-wider">${t('shadowTitle')}</h3>
              </div>
              <span class="font-mono text-xs text-text-muted font-bold">${shadow.compatibility}%</span>
            </div>
            <div>
              <h4 class="font-display font-bold text-base text-text-primary">
                ${currentLang === 'pt' ? 'O ' + shadowName : 'The ' + shadowName} (${shadow.code})
              </h4>
              ${shadowMotto ? `
                <p class="font-display italic text-xs text-text-muted/80 my-1">
                  “${shadowMotto}”
                </p>
              ` : ''}
              <p class="font-body text-xs text-text-secondary leading-relaxed mt-1">
                ${shadowSummary || t('shadowDesc')}
              </p>
            </div>
          </article>
        ` : ''}
      </section>

      <!-- SECTION 6: SPECTRUM RANKINGS -->
      <section class="rounded-2xl p-4 bg-surface-glass-subtle border border-border-glass">
        <details class="group">
          <summary class="flex items-center justify-between cursor-pointer list-none select-none">
            <div>
              <h3 class="font-display font-bold text-sm text-text-primary">${t('exploreFullCodexSectionTitle')}</h3>
              <p class="font-body text-xs text-text-muted">${t('exploreFullCodexDesc')(primaryName)}</p>
            </div>
            <span class="material-symbols-outlined text-text-muted group-open:rotate-180 transition-transform">expand_more</span>
          </summary>
          <div class="mt-4 pt-3 border-t border-border-glass flex flex-col gap-2">
            ${matchResult.rankedMasterArchetypes.map((archetype, rank) => {
              const archT = getArchetypeTranslation(archetype.id);
              const archName = archT.name || archetype.name;
              const archQuad = archT.quadrant || archetype.quadrant;

              return `
                <div class="p-3 rounded-xl bg-surface-glass-elevated border border-border-glass flex items-center justify-between">
                  <div class="flex items-center gap-3">
                    <span class="font-mono text-xs font-bold ${rank === 0 ? 'text-primary' : 'text-text-muted'} w-5">#${rank + 1}</span>
                    <div>
                      <span class="font-mono text-[10px] text-text-muted">${archetype.code}   ${archQuad}</span>
                      <span class="font-body text-xs font-semibold text-text-primary block">${archName}</span>
                    </div>
                  </div>
                  <div class="flex items-center gap-2">
                    <span class="font-mono text-xs font-bold ${rank === 0 ? 'text-primary' : 'text-text-secondary'}">${archetype.compatibility}%</span>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </details>
      </section>

      <!-- Primary Action Buttons -->
      <section class="flex flex-col gap-2 pt-2">
        <button id="download-card-btn" type="button" class="w-full h-12 rounded-xl bg-gradient-to-r from-secondary to-quadrant-liberty text-slate-950 font-body font-bold text-sm flex items-center justify-center gap-2 shadow-[0_0_24px_rgba(245,158,11,0.35)] hover:shadow-[0_0_32px_rgba(245,158,11,0.55)] active:scale-[0.98] transition-all duration-200">
          <span class="material-symbols-outlined text-[20px]">download</span>
          <span>${t('downloadCardBtn')}</span>
        </button>
        <button id="copy-result-btn" type="button" class="w-full h-12 rounded-xl bg-gradient-to-r from-quadrant-singularity to-quadrant-singularity-deep text-text-primary font-body font-semibold text-sm flex items-center justify-center gap-2 shadow-[0_0_24px_rgba(99,102,241,0.4)] hover:shadow-[0_0_32px_rgba(99,102,241,0.6)] active:scale-[0.98] transition-all duration-200">
          <span class="material-symbols-outlined text-[18px]">share</span>
          <span>${t('copyLinkBtn')}</span>
        </button>
        <button id="retake-quiz-btn" type="button" class="w-full h-11 rounded-xl bg-surface-glass-subtle hover:bg-surface-glass-elevated border border-border-glass hover:border-border-glass-active text-text-secondary hover:text-text-primary font-body text-xs flex items-center justify-center gap-1.5 transition-all duration-200">
          <span class="material-symbols-outlined text-[16px]">restart_alt</span>
          <span>${t('retakeBtn')}</span>
        </button>
      </section>

    </main>
  `;

  // Mount Language and Theme Switcher
  const langMount = container.querySelector('#results-lang-toggle-mount');
  if (langMount) {
    langMount.appendChild(createLangToggleButton());
  }

  const themeMount = container.querySelector('#results-theme-toggle-mount');
  if (themeMount) {
    themeMount.appendChild(createThemeToggleButton());
  }

  // Bind Back Button
  container.querySelector('#results-back-btn').addEventListener('click', () => {
    if (onRetake) onRetake();
  });

  // Bind Retake Button
  container.querySelector('#retake-quiz-btn').addEventListener('click', () => {
    if (onRetake) onRetake();
  });

  // Bind Explore Codex Button
  container.querySelector('#view-full-wheel-btn').addEventListener('click', () => {
    if (onExplore) onExplore();
  });

  // Bind Copy Result Share Link with Toast
  const shareBtn = container.querySelector('#share-link-btn');
  const copyBtn = container.querySelector('#copy-result-btn');
  const toast = container.querySelector('#share-toast');

  function handleShare() {
    navigator.clipboard.writeText(window.location.href).then(() => {
      toast.textContent = t('shareToastCopied');
      toast.classList.remove('opacity-0', 'pointer-events-none');
      toast.classList.add('opacity-100');
      setTimeout(() => {
        toast.classList.remove('opacity-100');
        toast.classList.add('opacity-0', 'pointer-events-none');
      }, 2500);
    });
  }

  shareBtn.addEventListener('click', handleShare);
  copyBtn.addEventListener('click', handleShare);

  // Bind Card Download
  const downloadBtn = container.querySelector('#download-card-btn');
  const headerDownloadBtn = container.querySelector('#header-download-card-btn');

  async function handleDownload() {
    toast.textContent = t('generatingCardToast');
    toast.classList.remove('opacity-0', 'pointer-events-none');
    toast.classList.add('opacity-100');

    try {
      await downloadShareCard({ userVector, axisResults, matchResult });
      toast.textContent = t('cardDownloadedToast');
    } catch (err) {
      console.error('Download error:', err);
      toast.textContent = 'Failed to generate card';
    }

    setTimeout(() => {
      toast.classList.remove('opacity-100');
      toast.classList.add('opacity-0', 'pointer-events-none');
      toast.textContent = t('shareToastCopied');
    }, 2500);
  }

  if (downloadBtn) downloadBtn.addEventListener('click', handleDownload);
  if (headerDownloadBtn) headerDownloadBtn.addEventListener('click', handleDownload);
}
