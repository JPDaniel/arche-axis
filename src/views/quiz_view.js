/**
 * Archetypal Compass - Interactive Question Runner & Progress Engine (Sub-Module 6.3 / Module 8 i18n)
 */

import { LIKERT_VALUES } from '../quiz_engine.js';
import { createThemeToggleButton } from '../components/theme_toggle.js';
import { createLangToggleButton } from '../components/lang_toggle.js';
import { t, currentLang, getAxisTranslation, getStatementText } from '../i18n.js';

export function renderQuizView(container, {
  questions,
  currentIndex,
  answers,
  axes,
  variant,
  onAnswer,
  onBack,
  onExit
}) {
  const currentQ = questions[currentIndex];
  if (!currentQ) return;

  const total = questions.length;
  const progressPercent = Math.round(((currentIndex) / total) * 100);
  const axis = axes.find(a => a.id === currentQ.axisId) || { label: currentQ.axisId, leftPole: 'Left', rightPole: 'Right' };
  const axisT = getAxisTranslation(currentQ.axisId);
  const axisLabel = axisT.label || axis.label;
  const leftPoleName = axisT.leftPole || axis.leftPole;
  const rightPoleName = axisT.rightPole || axis.rightPole;

  const statementText = getStatementText(currentQ.id, currentQ.text);

  // Previous answer for this question (if user pressed Back)
  const existingAns = answers.find(a => a.questionId === currentQ.id);

  // Quadrant color mapping
  const quadrantInfo = getQuadrantForAxis(currentQ.axisId, currentLang);

  const LIKERT_OPTIONS = [
    { key: '1', label: t('likert')[0].label, value: LIKERT_VALUES.STRONGLY_DISAGREE, accent: 'border-red-500/60 shadow-[0_0_16px_rgba(239,68,68,0.35)]' },
    { key: '2', label: t('likert')[1].label, value: LIKERT_VALUES.DISAGREE, accent: 'border-amber-500/50 shadow-[0_0_12px_rgba(245,158,11,0.25)]' },
    { key: '3', label: t('likert')[2].label, value: LIKERT_VALUES.NEUTRAL, accent: 'border-slate-400/50 shadow-[0_0_10px_rgba(148,163,184,0.2)]' },
    { key: '4', label: t('likert')[3].label, value: LIKERT_VALUES.AGREE, accent: 'border-emerald-500/50 shadow-[0_0_12px_rgba(16,185,129,0.25)]' },
    { key: '5', label: t('likert')[4].label, value: LIKERT_VALUES.STRONGLY_AGREE, accent: 'border-emerald-400/70 shadow-[0_0_16px_rgba(16,185,129,0.4)]' }
  ];

  container.innerHTML = `
    <!-- Top Progress Line -->
    <div class="fixed top-0 left-0 w-full h-[3px] bg-surface-container-low z-50 overflow-hidden">
      <div id="progress-bar-fill" class="h-full bg-gradient-to-r from-quadrant-singularity via-quadrant-liberty to-quadrant-collectivity transition-all duration-300 ease-out shadow-[0_0_12px_rgba(99,102,241,0.8)]" style="width: ${progressPercent}%"></div>
    </div>

    <!-- Header Navigation -->
    <header class="fixed top-0 left-0 w-full z-40 bg-surface-glass-subtle backdrop-blur-md shadow-[0_8px_32px_0_rgba(0,0,0,0.37)] border-b border-border-glass">
      <div class="max-w-screen-sm mx-auto px-4 py-2.5 flex items-center justify-between">
        <!-- Back Navigation Button -->
        <button id="quiz-back-btn" type="button" aria-label="Previous Question" class="w-9 h-9 rounded-xl bg-surface-glass-elevated border border-border-glass text-text-secondary hover:text-text-primary hover:border-border-glass-active active:scale-95 flex items-center justify-center transition-all duration-200">
          <span class="material-symbols-outlined text-[20px]">arrow_back</span>
        </button>

        <!-- Counter & Title -->
        <div class="flex flex-col items-center">
          <span class="font-display font-semibold text-[15px] tracking-tight text-text-primary">${t('appTitle')}</span>
          <span class="text-[11px] font-medium text-quadrant-singularity tracking-wider">
            ${t('questionCounter')(currentIndex + 1, total)}
          </span>
        </div>

        <!-- Language & Theme Switcher -->
        <div class="flex items-center gap-2">
          <div class="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface-container-high border border-border-glass text-text-secondary text-[11px] font-medium">
            <span class="w-1.5 h-1.5 rounded-full bg-quadrant-singularity animate-pulse"></span>
            <span class="capitalize">${variant === 'quick' ? (currentLang === 'pt' ? 'Rápido' : 'Quick') : (currentLang === 'pt' ? 'Completo' : 'Complete')}</span>
          </div>
          <div id="quiz-lang-toggle-mount"></div>
          <div id="theme-toggle-mount"></div>
        </div>
      </div>
    </header>

    <!-- Main Question Viewport -->
    <main class="relative z-10 max-w-screen-sm mx-auto px-4 pt-20 pb-8 min-h-screen flex flex-col justify-center">
      
      <!-- Axis Metadata Badge -->
      <div class="flex items-center justify-between mb-3">
        <div class="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-surface-glass-elevated border border-border-glass shadow-sm">
          <span class="material-symbols-outlined text-[16px]" style="color: ${quadrantInfo.color};">explore</span>
          <span class="text-[11px] font-semibold tracking-wider text-text-primary uppercase">
            ${quadrantInfo.quadrant}   ${axisLabel}
          </span>
        </div>
        <span class="font-mono text-[11px] text-text-muted">
          ${progressPercent}% DONE
        </span>
      </div>

      <!-- Question Card Hero -->
      <section class="relative bg-surface-glass-subtle backdrop-blur-md rounded-2xl border border-border-glass/70 shadow-lg p-6 mb-4 transition-all">
        <div class="absolute -left-1 top-6 w-1.5 h-10 rounded-r-full shadow-sm" style="background-color: ${quadrantInfo.color};"></div>
        
        <div class="flex items-center gap-2 mb-3">
          <span class="font-mono text-[11px] tracking-wide text-primary uppercase">
            ${t('poleLabel')}: ${currentQ.agreePole === 'LEFT' ? leftPoleName : rightPoleName}
          </span>
        </div>

        <h1 class="font-body text-[18px] sm:text-[20px] leading-[28px] sm:leading-[30px] text-text-primary font-medium tracking-tight">
          "${statementText}"
        </h1>

        <div class="mt-4 pt-3 border-t border-border-glass/40 flex items-center justify-between text-text-muted text-xs">
          <span>${t('keyboardHint')}</span>
          <span class="font-mono text-text-muted">${t('weightLabel')}: ${currentQ.weight || 1.0}</span>
        </div>
      </section>

      <!-- 5-Point Likert Options -->
      <section aria-label="Likert Scale Options" class="flex flex-col gap-2.5" role="radiogroup">
        ${LIKERT_OPTIONS.map(opt => {
          const isSelected = existingAns && existingAns.answerValue === opt.value;
          return `
            <div data-value="${opt.value}" 
                 data-key="${opt.key}"
                 class="likert-option group flex items-center justify-between w-full h-[52px] px-4 rounded-xl cursor-pointer transition-all duration-150 select-none ${
                   isSelected 
                     ? 'bg-surface-glass-elevated border-2 ' + opt.accent + ' text-text-primary scale-[1.01]' 
                     : 'bg-surface-glass-subtle backdrop-blur-md border border-border-glass text-text-secondary hover:border-border-glass-active hover:bg-surface-glass-elevated hover:text-text-primary active:scale-[0.99]'
                 }">
              <div class="flex items-center gap-3">
                <div class="w-6 h-6 rounded-md border border-border-glass flex items-center justify-center font-mono text-xs text-text-muted group-hover:text-text-primary bg-canvas-base/50">
                  ${opt.key}
                </div>
                <span class="font-body text-sm sm:text-base font-medium">${opt.label}</span>
              </div>
              <div class="w-5 h-5 rounded-full border ${isSelected ? 'border-primary bg-primary/20' : 'border-border-glass'} flex items-center justify-center">
                <div class="w-2.5 h-2.5 rounded-full ${isSelected ? 'bg-primary' : 'bg-transparent'}"></div>
              </div>
            </div>
          `;
        }).join('')}
      </section>

    </main>
  `;

  // Mount Language and Theme Toggle Buttons
  const langMount = container.querySelector('#quiz-lang-toggle-mount');
  if (langMount) {
    langMount.appendChild(createLangToggleButton());
  }

  const themeMount = container.querySelector('#theme-toggle-mount');
  if (themeMount) {
    themeMount.appendChild(createThemeToggleButton());
  }

  // Bind Back Button
  const backBtn = container.querySelector('#quiz-back-btn');
  backBtn.addEventListener('click', () => {
    cleanupListeners();
    if (currentIndex > 0) {
      if (onBack) onBack();
    } else {
      if (onExit) onExit();
    }
  });

  // Handle Option Selection
  let isAdvancing = false;
  function handleSelect(val) {
    if (isAdvancing) return;
    isAdvancing = true;
    cleanupListeners();

    // Visual selection effect
    const options = container.querySelectorAll('.likert-option');
    options.forEach(opt => {
      const optVal = parseFloat(opt.getAttribute('data-value'));
      if (optVal === val) {
        opt.className = 'likert-option group flex items-center justify-between w-full h-[52px] px-4 rounded-xl cursor-pointer transition-all duration-150 select-none bg-surface-glass-elevated border-2 border-primary text-text-primary shadow-[0_0_16px_rgba(99,102,241,0.4)] scale-[1.01]';
        const pip = opt.querySelector('div:last-child div');
        if (pip) pip.className = 'w-2.5 h-2.5 rounded-full bg-primary';
      }
    });

    // Auto-advance after brief visual acknowledgment
    setTimeout(() => {
      if (onAnswer) onAnswer(currentQ.id, val);
    }, 180);
  }

  // Click listeners on Likert options
  container.querySelectorAll('.likert-option').forEach(el => {
    el.addEventListener('click', () => {
      const val = parseFloat(el.getAttribute('data-value'));
      handleSelect(val);
    });
  });

  // Keyboard Navigation Listener
  function onKeyDown(e) {
    if (isAdvancing) return;

    if (e.key >= '1' && e.key <= '5') {
      const mapping = {
        '1': LIKERT_VALUES.STRONGLY_DISAGREE,
        '2': LIKERT_VALUES.DISAGREE,
        '3': LIKERT_VALUES.NEUTRAL,
        '4': LIKERT_VALUES.AGREE,
        '5': LIKERT_VALUES.STRONGLY_AGREE
      };
      handleSelect(mapping[e.key]);
    } else if (e.key === 'Backspace' || e.key === 'ArrowLeft') {
      cleanupListeners();
      if (currentIndex > 0 && onBack) onBack();
      else if (onExit) onExit();
    }
  }

  window.addEventListener('keydown', onKeyDown);

  function cleanupListeners() {
    window.removeEventListener('keydown', onKeyDown);
  }
}

function getQuadrantForAxis(axisId, lang = 'en') {
  const isPt = lang === 'pt';
  switch (axisId) {
    case 'identity':
      return { quadrant: isPt ? 'Quadrante I (Norte)' : 'Quadrant I (North)', color: '#6366F1' };
    case 'order':
      return { quadrant: isPt ? 'Quadrante II (Leste)' : 'Quadrant II (East)', color: '#F59E0B' };
    case 'action':
      return { quadrant: isPt ? 'Quadrante III (Sul)' : 'Quadrant III (South)', color: '#EF4444' };
    case 'cognition':
      return { quadrant: isPt ? 'Quadrante IV (Oeste)' : 'Quadrant IV (West)', color: '#06B6D4' };
    case 'expression':
      return { quadrant: isPt ? 'Expressão Social' : 'Social Expression', color: '#EC4899' };
    case 'horizon':
      return { quadrant: isPt ? 'Orientação Temporal' : 'Temporal Horizon', color: '#10B981' };
    default:
      return { quadrant: isPt ? 'Bússola Arquetípica' : 'Archetypal Compass', color: '#6366F1' };
  }
}
