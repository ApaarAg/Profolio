import {
  buildFluidCompositePath,
  computeAdaptiveSpotRadius,
  createFluidState,
  distanceToRect,
  maskStudioBackground,
  smoothstep,
  stepFluidPhysics,
  type FluidState,
  type FluidTarget,
} from './utils/fluidReveal';

const SECOND_LAYER_PORTRAIT_SRC =
  '/src/assets/images/portfolio_clean_profile_1795864274795.jpg';

function initSecondLayerPortrait(): void {
  const canvas = document.getElementById(
    'heroFluidPortraitCanvas'
  ) as HTMLCanvasElement | null;
  if (!canvas) return;

  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.referrerPolicy = 'no-referrer';

  img.onload = () => {
    const maxDim = 760;
    const scale = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight));
    const w = Math.max(1, Math.round(img.naturalWidth * scale));
    const h = Math.max(1, Math.round(img.naturalHeight * scale));

    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    ctx.drawImage(img, 0, 0, w, h);
    const frame = ctx.getImageData(0, 0, w, h);
    maskStudioBackground(frame.data, w, h, 194, 24);
    ctx.putImageData(frame, 0, 0);
    canvas.dataset.ready = 'true';
  };

  img.src = SECOND_LAYER_PORTRAIT_SRC;
}

function computeElementProximity(
  x: number,
  y: number,
  el: Element | null,
  innerPad: number,
  featherPx: number
): number {
  if (!el) return 0;
  const r = el.getBoundingClientRect();
  const padded = {
    left: r.left - innerPad,
    top: r.top - innerPad,
    right: r.right + innerPad,
    bottom: r.bottom + innerPad,
  };
  const d = distanceToRect(x, y, padded);
  return 1 - smoothstep(0, featherPx, d);
}

function initHeroFluidLayer(): void {
  const stageWrap = document.getElementById('heroPortraitStage');
  const fluidLayer = document.getElementById('heroFluidLayer');
  const fluidSvg = document.getElementById('heroFluidSvg') as SVGSVGElement | null;
  const fluidPath = document.getElementById('heroFluidPath') as SVGPathElement | null;
  const fluidRim = document.getElementById('heroFluidRim') as SVGPathElement | null;
  const portraitEl =
    stageWrap?.querySelector('.hero-portrait-layer-base .hero-portrait-frame') ?? null;

  if (!stageWrap || !fluidLayer || !fluidSvg || !fluidPath || !fluidRim) {
    return;
  }

  initSecondLayerPortrait();

  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let reducedMotion = reducedMotionQuery.matches;
  reducedMotionQuery.addEventListener('change', (ev) => {
    reducedMotion = ev.matches;
  });

  const initialRect = stageWrap.getBoundingClientRect();
  const isCompact = () => window.innerWidth <= 820;

  const restCenter = (rect: DOMRect) => ({
    x: rect.width * 0.5,
    y: rect.height * 0.5,
  });

  const initialRest = restCenter(initialRect);

  let state: FluidState = createFluidState(initialRest.x, initialRest.y, 0);
  let target: FluidTarget = {
    x: initialRest.x,
    y: initialRest.y,
    radius: 0,
  };

  let pointerInside = false;
  let pointerPressed = false;
  let hasInteracted = false;
  let lastClientX = initialRest.x;
  let lastClientY = initialRest.y;
  let lastTimestamp = performance.now();
  let rafId = 0;
  let touchHideTimer: number | null = null;

  const updateSvgViewBox = () => {
    const rect = stageWrap.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      fluidSvg.setAttribute('viewBox', `0 0 ${rect.width.toFixed(1)} ${rect.height.toFixed(1)}`);
    }
  };

  updateSvgViewBox();

  if (typeof ResizeObserver !== 'undefined') {
    const ro = new ResizeObserver(updateSvgViewBox);
    ro.observe(stageWrap);
  } else {
    window.addEventListener('resize', updateSvgViewBox);
  }

  const updatePointerTarget = (clientX: number, clientY: number, isTouch: boolean) => {
    lastClientX = clientX;
    lastClientY = clientY;
    const rect = stageWrap.getBoundingClientRect();
    const lx = Math.max(0, Math.min(rect.width, clientX - rect.left));
    const ly = Math.max(0, Math.min(rect.height, clientY - rect.top));

    const portraitProximity = computeElementProximity(
      clientX,
      clientY,
      portraitEl,
      -28,
      78
    );

    const nextR = computeAdaptiveSpotRadius({
      overPortrait: portraitProximity >= 0.98,
      overContent: false,
      portraitProximity,
      contentProximity: 0,
      isPressed: pointerPressed,
      isCompact: isCompact() || isTouch,
    });

    target = { x: lx, y: ly, radius: nextR };
  };

  const scheduleLoop = () => {
    if (!rafId) {
      lastTimestamp = performance.now();
      rafId = requestAnimationFrame(tick);
    }
  };

  const renderPath = () => {
    if (state.radius <= 0.75) {
      fluidLayer.style.visibility = 'hidden';
      fluidPath.setAttribute('d', 'M 0 0 Z');
      fluidRim.setAttribute('d', '');
      return;
    }

    const d = buildFluidCompositePath(state, reducedMotion);
    if (!d) {
      fluidLayer.style.visibility = 'hidden';
      fluidPath.setAttribute('d', 'M 0 0 Z');
      fluidRim.setAttribute('d', '');
      return;
    }

    fluidLayer.style.visibility = 'visible';
    fluidPath.setAttribute('d', d);
    fluidRim.setAttribute('d', d);
  };

  const tick = (now: number) => {
    const dt = (now - lastTimestamp) / 1000;
    lastTimestamp = now;

    if (!hasInteracted) {
      rafId = 0;
      return;
    }

    state = stepFluidPhysics(state, target, dt);
    renderPath();

    const posSettled =
      Math.hypot(target.x - state.x, target.y - state.y) < 0.35 &&
      Math.abs(target.radius - state.radius) < 0.35 &&
      Math.hypot(state.vx, state.vy) < 1;

    if (!pointerInside && posSettled && state.radius <= 0.75) {
      rafId = 0;
      return;
    }

    if (reducedMotion && posSettled) {
      rafId = 0;
      return;
    }

    rafId = requestAnimationFrame(tick);
  };

  stageWrap.addEventListener('pointerenter', (e) => {
    hasInteracted = true;
    pointerInside = true;
    const rect = stageWrap.getBoundingClientRect();
    const lx = Math.max(0, Math.min(rect.width, e.clientX - rect.left));
    const ly = Math.max(0, Math.min(rect.height, e.clientY - rect.top));
    if (state.radius <= 1) {
      state = createFluidState(lx, ly, 0);
    }
    updatePointerTarget(e.clientX, e.clientY, e.pointerType === 'touch');
    scheduleLoop();
  });

  stageWrap.addEventListener('pointermove', (e) => {
    hasInteracted = true;
    pointerInside = true;
    if (state.radius <= 1 && state.vx === 0 && state.vy === 0) {
      const rect = stageWrap.getBoundingClientRect();
      state = createFluidState(
        Math.max(0, Math.min(rect.width, e.clientX - rect.left)),
        Math.max(0, Math.min(rect.height, e.clientY - rect.top)),
        0
      );
    }
    updatePointerTarget(e.clientX, e.clientY, e.pointerType === 'touch');
    if (e.pointerType === 'touch') {
      if (touchHideTimer !== null) window.clearTimeout(touchHideTimer);
      touchHideTimer = window.setTimeout(() => {
        pointerInside = false;
        target = { ...target, radius: 0 };
        scheduleLoop();
      }, 2400);
    }
    scheduleLoop();
  });

  stageWrap.addEventListener('pointerdown', (e) => {
    const targetEl = e.target as HTMLElement | null;
    if (targetEl && targetEl.closest('a, button, input, textarea')) {
      return;
    }
    hasInteracted = true;
    pointerInside = true;
    pointerPressed = true;
    updatePointerTarget(e.clientX, e.clientY, e.pointerType === 'touch');
    if (e.pointerType === 'touch') {
      if (touchHideTimer !== null) window.clearTimeout(touchHideTimer);
      touchHideTimer = window.setTimeout(() => {
        pointerInside = false;
        pointerPressed = false;
        target = { ...target, radius: 0 };
        scheduleLoop();
      }, 2400);
    }
    scheduleLoop();
  });

  window.addEventListener('pointerup', () => {
    if (!pointerPressed) return;
    pointerPressed = false;
    if (pointerInside) {
      updatePointerTarget(lastClientX, lastClientY, false);
    }
    scheduleLoop();
  });

  stageWrap.addEventListener('pointerleave', () => {
    pointerInside = false;
    pointerPressed = false;
    target = { ...target, radius: 0 };
    scheduleLoop();
  });

  renderPath();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initHeroFluidLayer);
} else {
  initHeroFluidLayer();
}
