/**
 * Archetypal Compass - Language Toggle Component (Module 8)
 * Renders an accessible EN / PT switcher.
 */

import { currentLang, setLang } from '../i18n.js';

export function createLangToggleButton(onSwitch) {
  const container = document.createElement('div');
  container.className = 'inline-flex items-center';

  function render() {
    container.innerHTML = `
      <button type="button" 
              id="global-lang-toggle-btn"
              aria-label="Switch Language (EN / PT)"
              class="h-9 px-2.5 rounded-xl bg-surface-glass-elevated border border-border-glass hover:border-border-glass-active text-xs font-mono font-bold flex items-center gap-1.5 transition-all duration-200 select-none shadow-sm active:scale-95">
        <span class="${currentLang === 'en' ? 'text-primary font-extrabold' : 'text-text-muted hover:text-text-secondary'}">EN</span>
        <span class="text-white/20 font-normal">|</span>
        <span class="${currentLang === 'pt' ? 'text-primary font-extrabold' : 'text-text-muted hover:text-text-secondary'}">PT</span>
      </button>
    `;

    const btn = container.querySelector('#global-lang-toggle-btn');
    btn.addEventListener('click', () => {
      const nextLang = currentLang === 'en' ? 'pt' : 'en';
      setLang(nextLang);
      render();
      if (onSwitch) {
        onSwitch(nextLang);
      } else if (typeof window !== 'undefined' && window.__archetypalApp) {
        window.__archetypalApp.switchLanguage(nextLang);
      }
    });
  }

  render();
  return container;
}
