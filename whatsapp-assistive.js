(function () {
  const WHATSAPP_COMMUNITY_URL = 'https://chat.whatsapp.com/Fd8GBXNoqoD4tfMWdeuePy?s=cl&p=i&mlu=4&ilr=4&iam=2';

  if (document.getElementById('wa-assistive-root')) return;

  const style = document.createElement('style');
  style.id = 'wa-assistive-style';
  style.textContent = `
    #wa-assistive-root {
      position: fixed;
      right: 16px;
      bottom: 94px;
      width: 56px;
      height: 56px;
      border-radius: 50%;
      z-index: 2000;
      cursor: grab;
      user-select: none;
      touch-action: none;
      transition:
        transform 0.2s cubic-bezier(0.22, 1, 0.36, 1),
        left 0.28s cubic-bezier(0.22, 1, 0.36, 1),
        top 0.28s cubic-bezier(0.22, 1, 0.36, 1);
    }

    #wa-assistive-root:hover {
      transform: translateY(-2px) scale(1.03);
    }

    #wa-assistive-root.dragging {
      cursor: grabbing;
      transition: none;
      transform: scale(1.07);
    }

    #wa-assistive-btn {
      width: 100%;
      height: 100%;
      border-radius: 50%;
      border: none;
      padding: 0;
      background: #16b826;
      color: #ffffff;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      box-shadow: 0 8px 18px rgba(15, 23, 42, 0.24);
      pointer-events: auto;
    }

    #wa-assistive-root.dragging #wa-assistive-btn {
      box-shadow: 0 12px 24px rgba(15, 23, 42, 0.3);
    }

    #wa-assistive-btn svg {
      width: 34px;
      height: 34px;
      display: block;
      pointer-events: none;
    }

    #wa-assistive-root:active #wa-assistive-btn {
      transform: scale(0.95);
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
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <path
        d="M32 10C19.85 10 10 19.72 10 31.7c0 4.18 1.2 8.23 3.46 11.72L10.5 53.5l10.37-2.9A22.2 22.2 0 0 0 32 53.4c12.15 0 22-9.72 22-21.7S44.15 10 32 10z"
        fill="none"
        stroke="#ffffff"
        stroke-width="3.6"
        stroke-linejoin="round"
      />
      <path
        fill="#ffffff"
        d="M42.8 36.9c-.55-.28-3.25-1.6-3.75-1.78-.5-.18-.87-.28-1.24.28-.37.55-1.43 1.78-1.75 2.15-.32.37-.65.41-1.2.14-.55-.28-2.32-.85-4.42-2.72-1.63-1.45-2.74-3.25-3.06-3.8-.32-.55-.03-.85.24-1.12.25-.25.55-.65.83-.97.28-.32.37-.55.55-.92.18-.37.09-.69-.05-.97-.14-.28-1.24-2.98-1.7-4.08-.45-1.07-.9-.92-1.24-.94h-1.06c-.37 0-.97.14-1.47.69-.5.55-1.93 1.88-1.93 4.58s1.98 5.32 2.25 5.69c.28.37 3.89 5.94 9.43 8.33 1.32.57 2.35.91 3.15 1.16 1.32.42 2.53.36 3.48.22 1.06-.16 3.25-1.33 3.71-2.61.46-1.29.46-2.39.32-2.61-.14-.23-.5-.37-1.06-.65z"
      />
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

    const size = container.offsetWidth || 56;
    const margin = 14;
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

    const size = container.offsetWidth || 56;
    const margin = 14;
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