/**
 * Archetypal Compass — Dark/Light Mode Theme Toggle
 */

export function initTheme() {
  const savedTheme = localStorage.getItem('arche_theme') || 'dark';
  applyTheme(savedTheme);
  return savedTheme;
}

export function applyTheme(theme) {
  const html = document.documentElement;
  const isLight = theme === 'light';
  
  if (isLight) {
    html.classList.remove('dark');
    html.setAttribute('data-theme', 'light');
  } else {
    html.classList.add('dark');
    html.setAttribute('data-theme', 'dark');
  }

  localStorage.setItem('arche_theme', theme);
  updateToggleButtons(theme);
}

export function toggleTheme() {
  const current = localStorage.getItem('arche_theme') || 'dark';
  const next = current === 'dark' ? 'light' : 'dark';
  applyTheme(next);
  return next;
}

export function createThemeToggleButton() {
  const current = localStorage.getItem('arche_theme') || 'dark';
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'theme-toggle-btn w-9 h-9 rounded-xl bg-surface-glass-elevated border border-border-glass text-text-secondary hover:text-text-primary hover:border-border-glass-active active:scale-[0.95] flex items-center justify-center transition-all duration-200 cursor-pointer shadow-sm';
  btn.setAttribute('aria-label', 'Toggle Dark / Light Theme');
  btn.innerHTML = `<span class="material-symbols-outlined text-[18px] pointer-events-none">${current === 'dark' ? 'light_mode' : 'dark_mode'}</span>`;

  btn.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleTheme();
  });

  return btn;
}

function updateToggleButtons(theme) {
  const btns = document.querySelectorAll('.theme-toggle-btn span');
  btns.forEach(span => {
    span.textContent = theme === 'dark' ? 'light_mode' : 'dark_mode';
  });
}
