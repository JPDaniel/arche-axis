/**
 * Archetypal Compass - Application State & Router
 */

import { selectQuizQuestions, scoreQuiz, getIntensity } from './quiz_engine.js';
import { matchProfile } from './profile_matcher.js';
import { renderWelcomeView } from './views/welcome_view.js';
import { renderQuizView } from './views/quiz_view.js';
import { renderWheelExplorerView } from './views/wheel_explorer_view.js';
import { renderResultsView } from './views/results_view.js';
import { initTheme } from './components/theme_toggle.js';
import { initPWA } from './components/pwa_manager.js';

export class ArchetypalApp {
  constructor() {
    this.appEl = typeof document !== 'undefined' ? document.getElementById('app') : null;
    this.axes = [];
    this.pool = [];
    this.catalog = [];
    this.itemSemantics = null; // optional conrep dyad table (data/item_semantics.json)

    this.state = {
      view: 'welcome',
      variant: 'quick',
      activeQuestions: [],
      currentIndex: 0,
      answers: [],
      userVector: null,
      axisResults: [],
      matchResult: null
    };
  }

  async init() {
    if (typeof window === 'undefined') return;
    initTheme();
    initPWA();

    try {
      const [axesRes, poolRes, catalogRes] = await Promise.all([
        fetch('./data/axes.json'),
        fetch('./data/questions_pool.json'),
        fetch('./data/archetype_profiles.json')
      ]);

      this.axes = await axesRes.json();
      this.pool = await poolRes.json();
      this.catalog = await catalogRes.json();

      // Optional semantic layer: failure here must never block the quiz (falls back to random selection)
      fetch('./data/item_semantics.json')
        .then(res => (res.ok ? res.json() : null))
        .then(data => { this.itemSemantics = data; })
        .catch(() => { this.itemSemantics = null; });

      const urlParams = new URLSearchParams(window.location.search);
      const sharedVectorStr = urlParams.get('v');

      if (sharedVectorStr) {
        this.loadSharedResult(sharedVectorStr);
      } else {
        this.renderView('welcome');
      }
    } catch (err) {
      console.error('Initialization error:', err);
      if (this.appEl) {
        this.appEl.innerHTML = `
          <div class="flex items-center justify-center min-h-screen text-center p-4">
            <div class="p-6 rounded-xl bg-surface-glass-subtle border border-red-500/40 max-w-md">
              <h2 class="text-xl font-display font-bold text-red-400 mb-2">Failed to Load Archetypal Data</h2>
              <p class="text-sm text-text-secondary">${err.message}</p>
            </div>
          </div>
        `;
      }
    }
  }

  loadSharedResult(vectorString) {
    const values = vectorString.split(',').map(v => parseFloat(v.trim()));
    if (values.length === this.axes.length && values.every(v => !isNaN(v))) {
      const userVector = {};
      const axisResults = [];

      this.axes.forEach((axis, idx) => {
        // In the archetypal coordinate space: 0.0 = 100% Left Pole, 100.0 = 100% Right Pole
        const rightPercent = Math.round(Math.max(0.0, Math.min(100.0, values[idx])) * 10) / 10;
        const leftPercent = Math.round((100.0 - rightPercent) * 10) / 10;
        const dominantPole = leftPercent >= rightPercent ? axis.leftPole : axis.rightPole;
        const intensity = getIntensity(leftPercent);

        userVector[axis.id] = rightPercent;
        axisResults.push({
          axisId: axis.id,
          label: axis.label,
          leftPole: axis.leftPole,
          rightPole: axis.rightPole,
          leftPercent,
          rightPercent,
          dominantPole,
          intensity
        });
      });

      this.state.userVector = userVector;
      this.state.axisResults = axisResults;
      this.state.matchResult = matchProfile(userVector, this.catalog, this.axes);
      this.renderView('results');
    } else {
      this.renderView('welcome');
    }
  }

  switchLanguage(newLang) {
    this.renderView(this.state.view);
  }

  renderView(viewName) {
    if (!this.appEl) return;
    this.state.view = viewName;
    window.scrollTo({ top: 0, behavior: 'smooth' });

    // Clean URL query when navigating away from results so page reloads do not get stuck
    if (viewName !== 'results' && typeof window !== 'undefined' && window.location.search) {
      window.history.pushState({}, '', window.location.pathname);
    }

    switch (viewName) {
      case 'welcome':
        renderWelcomeView(this.appEl, {
          onStart: (variant) => this.startQuiz(variant),
          onResume: (savedProgress) => this.resumeQuiz(savedProgress),
          onExplore: () => this.renderView('wheel_explorer')
        });
        break;

      case 'quiz':
        renderQuizView(this.appEl, {
          questions: this.state.activeQuestions,
          currentIndex: this.state.currentIndex,
          answers: this.state.answers,
          axes: this.axes,
          variant: this.state.variant,
          onAnswer: (qId, val) => this.handleAnswer(qId, val),
          onBack: () => this.handleBack(),
          onExit: () => this.renderView('welcome')
        });
        break;

      case 'wheel_explorer':
        renderWheelExplorerView(this.appEl, {
          catalog: this.catalog,
          onBack: () => this.renderView('welcome')
        });
        break;

      case 'results':
        renderResultsView(this.appEl, {
          userVector: this.state.userVector,
          axisResults: this.state.axisResults,
          matchResult: this.state.matchResult,
          catalog: this.catalog,
          onRetake: () => this.renderView('welcome'),
          onExplore: () => this.renderView('wheel_explorer')
        });
        break;
    }
  }

  startQuiz(variant) {
    this.state.variant = variant;
    if (typeof window !== 'undefined' && window.location.search) {
      window.history.pushState({}, '', window.location.pathname);
    }
    this.state.activeQuestions = selectQuizQuestions(this.pool, variant, this.itemSemantics);
    this.state.currentIndex = 0;
    this.state.answers = [];
    this.saveProgress();
    this.renderView('quiz');
  }

  resumeQuiz(savedProgress) {
    this.state.variant = savedProgress.variant || 'quick';
    this.state.activeQuestions = savedProgress.questions || selectQuizQuestions(this.pool, this.state.variant, this.itemSemantics);
    this.state.answers = savedProgress.answers || [];
    this.state.currentIndex = Math.min(this.state.answers.length, this.state.activeQuestions.length - 1);
    this.renderView('quiz');
  }

  handleAnswer(questionId, val) {
    this.state.answers = this.state.answers.filter(a => a.questionId !== questionId);
    this.state.answers.push({ questionId, answerValue: val });
    this.saveProgress();

    if (this.state.currentIndex < this.state.activeQuestions.length - 1) {
      this.state.currentIndex++;
      this.renderView('quiz');
    } else {
      this.completeAssessment();
    }
  }

  handleBack() {
    if (this.state.currentIndex > 0) {
      this.state.currentIndex--;
      this.renderView('quiz');
    }
  }

  saveProgress() {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem('arche_quiz_progress', JSON.stringify({
      variant: this.state.variant,
      questions: this.state.activeQuestions,
      answers: this.state.answers,
      timestamp: Date.now()
    }));
  }

  completeAssessment() {
    const scored = scoreQuiz(this.state.answers, this.state.activeQuestions, this.axes);
    this.state.userVector = scored.userVector;
    this.state.axisResults = scored.axisResults;
    this.state.matchResult = matchProfile(scored.userVector, this.catalog, this.axes);

    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem('arche_quiz_progress');
    }

    if (typeof window !== 'undefined') {
      const vectorParam = this.axes.map(a => scored.userVector[a.id]).join(',');
      const newUrl = `${window.location.pathname}?v=${vectorParam}`;
      window.history.pushState({ path: newUrl }, '', newUrl);
    }

    this.renderView('results');
  }
}

if (typeof window !== 'undefined') {
  const app = new ArchetypalApp();
  app.init();
  window.__archetypalApp = app;
}
