(function () {
  if (window.__schwepAppInstallInitialized) return;
  window.__schwepAppInstallInitialized = true;

  // 1. Register Service Worker for PWA support
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch((err) => {
        console.warn('Service worker registration failed:', err);
      });
    });
  }

  let deferredPrompt = null;

  const isIos = /iphone|ipad|ipod/i.test(window.navigator.userAgent);
  const isStandalone =
    window.matchMedia('(display-mode: standalone)').matches ||
    window.navigator.standalone === true;

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
  });

  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    closeModal();
  });

  // 2. Inject Modal Styles
  if (!document.getElementById('schwep-pwa-install-style')) {
    const style = document.createElement('style');
    style.id = 'schwep-pwa-install-style';
    style.textContent = `
      #schwepPwaModal {
        position: fixed;
        inset: 0;
        background: rgba(15, 23, 42, 0.68);
        backdrop-filter: blur(4px);
        -webkit-backdrop-filter: blur(4px);
        display: none;
        align-items: center;
        justify-content: center;
        padding: 16px;
        z-index: 3500;
      }

      #schwepPwaModal.open {
        display: flex;
      }

      #schwepPwaModal .pwa-card {
        width: 100%;
        max-width: 390px;
        background: #ffffff;
        color: #0f172a;
        border-radius: 18px;
        padding: 20px;
        box-shadow: 0 20px 44px rgba(15, 23, 42, 0.3);
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
      }

      #schwepPwaModal .pwa-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 10px;
      }

      #schwepPwaModal .pwa-brand {
        display: flex;
        align-items: center;
        gap: 10px;
      }

      #schwepPwaModal .pwa-brand img {
        width: 36px;
        height: 36px;
        border-radius: 10px;
        object-fit: cover;
        box-shadow: 0 2px 8px rgba(15, 23, 42, 0.16);
      }

      #schwepPwaModal .pwa-title {
        font-size: 16px;
        font-weight: 800;
        color: #0f172a;
      }

      #schwepPwaModal .pwa-close {
        background: none;
        border: none;
        font-size: 24px;
        line-height: 1;
        color: #64748b;
        cursor: pointer;
        padding: 0 4px;
      }

      #schwepPwaModal .pwa-desc {
        font-size: 13.5px;
        color: #475569;
        line-height: 1.5;
        margin-bottom: 12px;
      }

      #schwepPwaModal .pwa-steps {
        font-size: 13.5px;
        color: #1e293b;
        line-height: 1.55;
        padding-left: 18px;
        margin: 0 0 16px 0;
      }

      #schwepPwaModal .pwa-steps li {
        margin-bottom: 8px;
      }

      #schwepPwaModal .pwa-btn {
        width: 100%;
        border: none;
        border-radius: 12px;
        padding: 12px 14px;
        font-size: 14px;
        font-weight: 700;
        background: linear-gradient(135deg, #facc15 0%, #eab308 100%);
        color: #0f172a;
        cursor: pointer;
      }
    `;
    document.head.appendChild(style);
  }

  // 3. Build Modal DOM Once Ready
  function ensureModal() {
    let modal = document.getElementById('schwepPwaModal');
    if (modal) return modal;

    modal = document.createElement('div');
    modal.id = 'schwepPwaModal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-labelledby', 'schwepPwaTitle');

    modal.innerHTML = `
      <div class="pwa-card">
        <div class="pwa-head">
          <div class="pwa-brand">
            <img src="sch12.jpg" alt="SCHWEP">
            <span id="schwepPwaTitle" class="pwa-title">Install SCHWEP App</span>
          </div>
          <button type="button" class="pwa-close" id="schwepPwaClose" aria-label="Close">×</button>
        </div>
        <p id="schwepPwaDesc" class="pwa-desc">
          Install SCHWEP on your device for quick full-screen access from your home screen.
        </p>
        <ol id="schwepPwaSteps" class="pwa-steps"></ol>
        <button type="button" class="pwa-btn" id="schwepPwaDone">Got It</button>
      </div>
    `;

    document.body.appendChild(modal);

    document.getElementById('schwepPwaClose').addEventListener('click', closeModal);
    document.getElementById('schwepPwaDone').addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });

    return modal;
  }

  function openModal() {
    const modal = ensureModal();
    const stepsEl = document.getElementById('schwepPwaSteps');
    const descEl = document.getElementById('schwepPwaDesc');

    if (isStandalone) {
      descEl.textContent = 'You are already using the installed SCHWEP app.';
      stepsEl.innerHTML = '<li>SCHWEP is running in standalone app mode on this device.</li>';
    } else if (isIos) {
      descEl.textContent = 'Follow these steps in Safari to add SCHWEP to your iPhone Home Screen:';
      stepsEl.innerHTML = `
        <li>Tap the <strong>Share</strong> button (square with an arrow pointing up) in Safari.</li>
        <li>Scroll down and tap <strong>Add to Home Screen</strong>.</li>
        <li>Tap <strong>Add</strong> in the top-right corner to place the <strong>SCHWEP</strong> app icon on your home screen.</li>
      `;
    } else {
      descEl.textContent = 'Add SCHWEP to your Home Screen for an app-like experience:';
      stepsEl.innerHTML = `
        <li>On <strong>Android / Chrome</strong>: Tap the <strong>three-dot menu (⋮)</strong> and choose <strong>Install app</strong> or <strong>Add to Home screen</strong>.</li>
        <li>On <strong>iPhone / Safari</strong>: Tap <strong>Share</strong> and choose <strong>Add to Home Screen</strong>.</li>
      `;
    }

    modal.classList.add('open');
  }

  function closeModal() {
    const modal = document.getElementById('schwepPwaModal');
    if (modal) modal.classList.remove('open');
  }

  async function triggerInstall() {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      await deferredPrompt.userChoice.catch(() => {});
      deferredPrompt = null;
      return;
    }
    openModal();
  }

  // Expose helper in case any inline button calls window.installSchwepApp()
  window.installSchwepApp = triggerInstall;

  // 4. Bind to "Have an account download APP" and any install triggers
  function isInstallTrigger(el) {
    if (!el || !el.closest) return false;
    const target = el.closest(
      'button, a, [role="button"], #downloadAppBtn, #download-app-btn, .download-app-btn, [data-install-app]'
    );
    if (!target) return false;

    if (
      target.id === 'downloadAppBtn' ||
      target.id === 'download-app-btn' ||
      target.classList.contains('download-app-btn') ||
      target.hasAttribute('data-install-app')
    ) {
      return target;
    }

    const text = (target.textContent || '').replace(/\s+/g, ' ').trim().toLowerCase();
    if (text.includes('download app') || text.includes('install app') || text.includes('download the app')) {
      return target;
    }

    return null;
  }

  document.addEventListener('click', (e) => {
    const trigger = isInstallTrigger(e.target);
    if (!trigger) return;

    const href = trigger.getAttribute('href');
    if (!href || href === '#' || href.startsWith('javascript:')) {
      e.preventDefault();
    }
    triggerInstall();
  });
})();