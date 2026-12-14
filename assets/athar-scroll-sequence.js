/* Athar — finish each cinematic scroll scene before releasing the next section. */
(() => {
  'use strict';

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const selectors = [
    { selector: '.halde-reveal', name: 'architecture-to-piece' },
    { selector: '[data-motif-track]', name: 'ornament-journey' }
  ];

  const gates = selectors
    .map(item => ({ ...item, element: document.querySelector(item.selector) }))
    .filter(item => item.element);

  if (!gates.length) return;

  let lastTouchY = null;

  function isBlockedTarget(target) {
    if (!(target instanceof Element)) return false;
    return !!target.closest(
      'input, textarea, select, [contenteditable="true"], [data-native-scroll], .drawer, .mobile-nav'
    );
  }

  function canControl(event) {
    if (reducedMotion.matches) return false;
    if (document.body.classList.contains('overlay-open')) return false;
    if (document.documentElement.classList.contains('athar-intro-active')) return false;
    if (event && isBlockedTarget(event.target)) return false;
    return true;
  }

  function getRange(gate) {
    const rect = gate.element.getBoundingClientRect();
    const start = rect.top + window.scrollY;
    const end = start + Math.max(0, rect.height - window.innerHeight);
    return { start, end };
  }

  function findGate(current, target, direction) {
    const candidates = gates.map(gate => ({ gate, ...getRange(gate) }));
    if (direction > 0) {
      // When a single wheel event crosses several scenes, handle the nearest one first.
      return candidates
        .filter(item => current < item.end - 1 && target > item.start + 1)
        .sort((a, b) => a.start - b.start)[0] || null;
    }
    if (direction < 0) {
      // On reverse scroll, resume the most recently entered scene first.
      return candidates
        .filter(item => current > item.start + 1 && target < item.end - 1)
        .sort((a, b) => b.end - a.end)[0] || null;
    }
    return null;
  }

  function scrollImmediately(top) {
    const root = document.documentElement;
    const previous = root.style.scrollBehavior;
    root.style.scrollBehavior = 'auto';
    window.scrollTo(0, Math.max(0, top));
    root.style.scrollBehavior = previous;
  }

  function consume(delta, source) {
    if (!delta || !Number.isFinite(delta)) return false;

    const current = window.scrollY;
    const target = current + delta;
    const gate = findGate(current, target, Math.sign(delta));
    if (!gate) return false;

    const vh = Math.max(1, window.innerHeight);
    const limits = {
      wheel: Math.max(120, Math.min(170, vh * 0.2)),
      touch: Math.max(100, Math.min(155, vh * 0.18)),
      keyboard: Math.max(130, Math.min(210, vh * 0.26))
    };
    const limit = limits[source] || limits.wheel;
    const movement = Math.sign(delta) * Math.min(Math.abs(delta), limit);

    // A large wheel fling is deliberately metered so it cannot skip the scene.
    // The last small movement may cross the boundary and release the next section.
    scrollImmediately(current + movement);
    return true;
  }

  function onWheel(event) {
    if (!canControl(event) || event.ctrlKey || event.metaKey || event.altKey) return;

    let delta = event.deltaY;
    if (event.deltaMode === 1) delta *= 16;
    else if (event.deltaMode === 2) delta *= Math.max(1, window.innerHeight);

    if (consume(delta, 'wheel')) event.preventDefault();
  }

  function onTouchStart(event) {
    lastTouchY = event.touches.length === 1 ? event.touches[0].clientY : null;
  }

  function onTouchMove(event) {
    if (!canControl(event) || event.touches.length !== 1) {
      lastTouchY = null;
      return;
    }

    const nextY = event.touches[0].clientY;
    if (lastTouchY === null) {
      lastTouchY = nextY;
      return;
    }

    const delta = lastTouchY - nextY;
    lastTouchY = nextY;

    if (consume(delta, 'touch')) event.preventDefault();
  }

  function onKeyDown(event) {
    if (!canControl(event) || event.altKey || event.ctrlKey || event.metaKey) return;

    let delta = 0;
    const pageStep = Math.max(130, window.innerHeight * 0.42);

    if (event.key === 'ArrowDown') delta = 120;
    else if (event.key === 'ArrowUp') delta = -120;
    else if (event.key === 'PageDown') delta = pageStep;
    else if (event.key === 'PageUp') delta = -pageStep;
    else if (event.key === ' ' && !event.shiftKey) delta = pageStep;
    else if (event.key === ' ' && event.shiftKey) delta = -pageStep;

    if (!delta) return;
    if (event.key === ' ' && event.target instanceof Element &&
        event.target.closest('button, a, [role="button"]')) return;

    if (consume(delta, 'keyboard')) event.preventDefault();
  }

  window.addEventListener('wheel', onWheel, { passive: false, capture: true });
  window.addEventListener('touchstart', onTouchStart, { passive: true, capture: true });
  window.addEventListener('touchmove', onTouchMove, { passive: false, capture: true });
  window.addEventListener('touchend', () => { lastTouchY = null; }, { passive: true });
  window.addEventListener('touchcancel', () => { lastTouchY = null; }, { passive: true });
  window.addEventListener('keydown', onKeyDown, true);
  window.addEventListener('blur', () => { lastTouchY = null; });

  reducedMotion.addEventListener?.('change', () => { lastTouchY = null; });
})();
