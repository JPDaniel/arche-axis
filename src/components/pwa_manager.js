/**
 * Archetypal Compass - Progressive Web App Registration & Update Manager
 */

export function initPWA() {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
    return;
  }

  // Defer registration until window is loaded for optimal initial render performance
  window.addEventListener('load', () => {
    registerServiceWorker();
  });
}

let deferredInstallPrompt = null;

// Listen for native install prompt event
if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    // Prevent the default mini-infobar or banner from appearing immediately
    e.preventDefault();
    deferredInstallPrompt = e;
    console.log('[PWA] Native install prompt intercepted and ready.');
    // Dispatch custom event in case UI views want to display an "Install App" button
    window.dispatchEvent(new CustomEvent('pwa-installable'));
  });

  window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
    console.log('[PWA] Archetypal Compass installed successfully on device.');
  });
}

/**
 * Prompt the user to install the PWA
 */
export async function promptPWAInstall() {
  if (!deferredInstallPrompt) {
    return false;
  }
  deferredInstallPrompt.prompt();
  const { outcome } = await deferredInstallPrompt.userChoice;
  deferredInstallPrompt = null;
  return outcome === 'accepted';
}

function registerServiceWorker() {
  navigator.serviceWorker
    .register('./sw.js')
    .then((registration) => {
      console.log('[PWA] Service Worker registered with scope:', registration.scope);

      // Periodically check for updates (every 60 minutes)
      setInterval(() => {
        registration.update();
      }, 60 * 60 * 1000);

      // Check for updates whenever user switches back to the tab or unlocks phone
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') {
          registration.update();
        }
      });

      // Handle updates found
      registration.addEventListener('updatefound', () => {
        const newWorker = registration.installing;
        if (!newWorker) return;

        newWorker.addEventListener('statechange', () => {
          if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
            // New version installed in background while old version is active
            showUpdateToast(() => {
              newWorker.postMessage({ type: 'SKIP_WAITING' });
            });
          }
        });
      });
    })
    .catch((err) => {
      console.warn('[PWA] Service Worker registration failed:', err);
    });

  // Reload page when the new Service Worker assumes control
  let refreshing = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!refreshing) {
      refreshing = true;
      console.log('[PWA] Controller changed, reloading for latest content...');
      window.location.reload();
    }
  });
}

/**
 * Displays a subtle glassmorphic update notification
 */
function showUpdateToast(onRefresh) {
  if (document.getElementById('pwa-update-toast')) return;

  const toast = document.createElement('div');
  toast.id = 'pwa-update-toast';
  toast.className = [
    'fixed bottom-6 right-6 z-50 flex items-center gap-3',
    'px-4 py-3 rounded-2xl bg-surface-glass-elevated border border-quadrant-liberty/40',
    'shadow-2xl shadow-cyan-500/10 backdrop-blur-xl animate-fade-in text-sm text-text-primary'
  ].join(' ');

  toast.innerHTML = `
    <span class="material-symbols-outlined text-quadrant-liberty text-lg animate-spin-slow">sync</span>
    <span class="font-medium">New version available</span>
    <button id="pwa-refresh-btn" class="ml-2 px-3 py-1 rounded-lg bg-quadrant-liberty text-canvas-base font-semibold text-xs tracking-wider uppercase hover:opacity-90 transition-opacity">
      Update
    </button>
    <button id="pwa-dismiss-btn" class="ml-1 text-text-muted hover:text-text-primary transition-colors">
      <span class="material-symbols-outlined text-base">close</span>
    </button>
  `;

  document.body.appendChild(toast);

  document.getElementById('pwa-refresh-btn')?.addEventListener('click', () => {
    if (onRefresh) onRefresh();
    else window.location.reload();
  });

  document.getElementById('pwa-dismiss-btn')?.addEventListener('click', () => {
    toast.remove();
  });
}
