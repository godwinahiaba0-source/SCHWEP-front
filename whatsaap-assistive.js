(function () {
  const WHATSAPP_COMMUNITY_URL = 'https://chat.whatsapp.com/Fd8GBXNoqoD4tfMWdeuePy?s=cl&p=i&mlu=4&ilr=4&iam=2';

  if (document.getElementById('wa-assistive-root')) return;

  const style = document.createElement('style');
  style.id = 'wa-assistive-style';
  style.textContent = `
    #wa-assistive-root {
      position: fixed;
      right: 16px;
      bottom: 96px;
      width: 60px;
      height: 60px;
      border-radius: 20px;
      background: rgba(15, 23, 42, 0.78);
      backdrop-filter: blur(10px);
      -webkit-backdrop-filter: blur(10px);
      padding: 6px;
      box-shadow: 0 10px 24px rgba(15, 23, 42, 0.35), inset 0 0 0 1px rgba(255, 255, 255, 0.14);
      z-index: 2000;
      cursor: grab;
      user-select: none;
      touch-action: none;
      transition: transform 0.18s ease, box-shadow 0.2s ease, left 0.25s ease, right 0.25s ease, top 0.25s ease, bottom 0.25s ease;
    }

    #wa-assistive-root.dragging {
      cursor: grabbing;
      transition: none;
      transform: scale(1.06);
      box-shadow: 0 14px 30px rgba(15, 23, 42, 0.45), inset 0 0 0 1.5px rgba(37, 211, 102, 0.55);
    }

    #wa-assistive-btn {
      position: relative;
      width: 100%;
      height: 100%;
      border-radius: 15px;
      border: none;
      background: radial-gradient(circle at 30% 30%, #34d399 0%, #25d366 55%, #16a34a 100%);
      color: #ffffff;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      box-shadow: inset 0 0 0 2px rgba(255, 255, 255, 0.45), 0 4px 12px rgba(37, 211, 102, 0.45);
      pointer-events: auto;
    }

    #wa-assistive-btn svg {
      width: 28px;
      height: 28px;
      fill: currentColor;
      pointer-events: none;
    }

    #wa-assistive-root:hover {
      transform: scale(1.04);
    }

    #wa-assistive-root:active {
      transform: scale(0.96);
    }

    @keyframes waAssistivePulse {
      0%, 100% { box-shadow: 0 0 0 0 rgba(37, 211, 102, 0.45); }
      50% { box-shadow: 0 0 0 8px rgba(37, 211, 102, 0); }
    }

    #wa-assistive-btn::after {
      content: '';
      position: absolute;
      inset: 0;
      border-radius: 15px;
      animation: waAssistivePulse 2.6s infinite;
      pointer-events: none;
    }
  `;

  const container = document.createElement('div');
  container.id = 'wa-assistive-root';
  container.setAttribute('title', 'Join WhatsApp Community');
  container.setAttribute('aria-label', 'Join WhatsApp Community');

  const btn = document.createElement('button');
  btn.id = 'wa-assistive-btn';
  btn.type = 'button';
  btn.innerHTML = `
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <path d="M16 3C8.82 3 3 8.82 3 16c0 2.3.6 4.54 1.74 6.52L3 29l6.67-1.72A12.93 12.93 0 0 0 16 29c7.18 0 13-5.82 13-13S23.18 3 16 3zm7.58 18.42c-.32.9-1.86 1.72-2.56 1.82-.66.1-1.5.14-2.42-.15-.56-.18-1.28-.42-2.2-.82-3.87-1.67-6.4-5.56-6.6-5.82-.2-.26-1.57-2.09-1.57-3.99 0-1.9 1-2.83 1.35-3.22.35-.39.77-.49 1.03-.49.26 0 .52.01.75.01.24 0 .56-.09.88.67.32.78 1.1 2.68 1.2 2.88.1.2.16.43.03.69-.13.26-.2.43-.39.66-.2.23-.41.52-.59.7-.2.2-.4.41-.17.81.23.39 1.02 1.68 2.19 2.72 1.5 1.34 2.77 1.76 3.16 1.95.39.2.62.16.85-.1.23-.26.98-1.14 1.24-1.53.26-.39.52-.32.88-.19.36.13 2.29 1.08 2.68 1.28.39.2.65.29.75.46.1.16.1.94-.22 1.84z"/>
    </svg>
  `;

  container.appendChild(btn);
  document.head.appendChild(style);
  document.body.appendChild(container);

  let isPointerDown = false;
  let hasMoved = false;
  let startX = 0;
  let startY = 0;
  let originLeft = 0;
  let originTop = 0;

  function onPointerDown(e) {
    isPointerDown = true;
    hasMoved = false;
    container.classList.add('dragging');

    const point = e.touches ? e.touches[0] : e;
    const rect = container.getBoundingClientRect();

    startX = point.clientX;
    startY = point.clientY;
    originLeft = rect.left;
    originTop = rect.top;

    container.style.left = `${originLeft}px`;
    container.style.top = `${originTop}px`;
    container.style.right = 'auto';
    container.style.bottom = 'auto';
  }

  function onPointerMove(e) {
    if (!isPointerDown) return;

    const point = e.touches ? e.touches[0] : e;
    const dx = point.clientX - startX;
    const dy = point.clientY - startY;

    if (Math.abs(dx) > 6 || Math.abs(dy) > 6) {
      hasMoved = true;
    }

    if (!hasMoved) return;
    if (e.cancelable) e.preventDefault();

    const size = container.offsetWidth || 60;
    const margin = 12;
    const maxLeft = window.innerWidth - size - margin;
    const maxTop = window.innerHeight - size - margin;

    const nextLeft = Math.max(margin, Math.min(maxLeft, originLeft + dx));
    const nextTop = Math.max(margin, Math.min(maxTop, originTop + dy));

    container.style.left = `${nextLeft}px`;
    container.style.top = `${nextTop}px`;
  }

  function onPointerUp() {
    if (!isPointerDown) return;
    isPointerDown = false;
    container.classList.remove('dragging');

    if (!hasMoved) {
      window.open(WHATSAPP_COMMUNITY_URL, '_blank', 'noopener,noreferrer');
      return;
    }

    const size = container.offsetWidth || 60;
    const margin = 12;
    const rect = container.getBoundingClientRect();
    const centerX = rect.left + size / 2;
    const snapLeft = centerX < window.innerWidth / 2 ? margin : window.innerWidth - size - margin;
    const clampedTop = Math.max(margin, Math.min(window.innerHeight - size - margin, rect.top));

    container.style.left = `${snapLeft}px`;
    container.style.top = `${clampedTop}px`;
  }

  container.addEventListener('mousedown', onPointerDown);
  container.addEventListener('touchstart', onPointerDown, { passive: true });

  window.addEventListener('mousemove', onPointerMove, { passive: false });
  window.addEventListener('touchmove', onPointerMove, { passive: false });

  window.addEventListener('mouseup', onPointerUp);
  window.addEventListener('touchend', onPointerUp);
})();