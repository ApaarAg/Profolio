export interface FluidPoint {
  x: number;
  y: number;
  r: number;
}

export interface FluidState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  vr: number;
  time: number;
  trail: FluidPoint[];
}

export interface FluidTarget {
  x: number;
  y: number;
  radius: number;
}

export interface AdaptiveRadiusInput {
  overPortrait: boolean;
  overContent: boolean;
  isPressed: boolean;
  isCompact: boolean;
  portraitProximity?: number;
  contentProximity?: number;
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  if (edge0 === edge1) return x >= edge1 ? 1 : 0;
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

export function distanceToRect(
  x: number,
  y: number,
  rect: { left: number; top: number; right: number; bottom: number }
): number {
  const dx = x < rect.left ? rect.left - x : x > rect.right ? x - rect.right : 0;
  const dy = y < rect.top ? rect.top - y : y > rect.bottom ? y - rect.bottom : 0;
  return Math.hypot(dx, dy);
}

export function computeAdaptiveSpotRadius(input: AdaptiveRadiusInput): number {
  const emptyR = input.isCompact ? 32 : 42;
  const contentR = input.isCompact ? 116 : 145;
  const portraitR = input.isCompact ? 132 : 176;
  const pressedR = input.isCompact ? 155 : 220;

  if (input.isPressed) {
    return pressedR;
  }

  const portraitProx =
    input.portraitProximity !== undefined
      ? clamp01(input.portraitProximity)
      : input.overPortrait
        ? 1
        : 0;
  const contentProx =
    input.contentProximity !== undefined
      ? clamp01(input.contentProximity)
      : input.overContent
        ? 1
        : 0;

  const fromContent = emptyR + (contentR - emptyR) * contentProx;
  const fromPortrait = emptyR + (portraitR - emptyR) * portraitProx;
  return Math.max(fromContent, fromPortrait);
}

export function createFluidState(x: number, y: number, radius = 0): FluidState {
  return {
    x,
    y,
    vx: 0,
    vy: 0,
    radius,
    vr: 0,
    time: 0,
    trail: [
      { x, y, r: 0 },
      { x, y, r: 0 },
      { x, y, r: 0 },
    ],
  };
}

export function stepFluidPhysics(
  state: FluidState,
  target: FluidTarget,
  dtSeconds: number
): FluidState {
  const dt = Math.min(Math.max(dtSeconds, 0.001), 0.05);
  const posFollow = 1 - Math.exp(-13.5 * dt);
  // Critically damped radius spring (zeta ~ 1.0): buttery transition with zero bounce
  const radStiffness = 110;
  const radDamping = 21;

  const prevX = state.x;
  const prevY = state.y;

  const nextX = prevX + (target.x - prevX) * posFollow;
  const nextY = prevY + (target.y - prevY) * posFollow;
  const instantVx = (nextX - prevX) / dt;
  const instantVy = (nextY - prevY) / dt;
  const velBlend = 1 - Math.exp(-11 * dt);
  const nextVx = state.vx + (instantVx - state.vx) * velBlend;
  const nextVy = state.vy + (instantVy - state.vy) * velBlend;

  const radForce = (target.radius - state.radius) * radStiffness;
  const nextVr = (state.vr + radForce * dt) * Math.exp(-radDamping * dt);
  const nextRadius = Math.max(0, state.radius + nextVr * dt);

  const speed = Math.hypot(nextVx, nextVy);
  const wakeScale = smoothstep(140, 620, speed);

  const trail: FluidPoint[] = [];
  let leaderX = nextX;
  let leaderY = nextY;
  const ratios = [0.34, 0.22, 0.14];
  const rates = [9.5, 6.2, 4.0];
  const radEase = 1 - Math.exp(-10 * dt);

  for (let i = 0; i < state.trail.length; i++) {
    const prevNode = state.trail[i];
    const followRate = 1 - Math.exp(-(rates[i] ?? 4.5) * dt);
    const nx = prevNode.x + (leaderX - prevNode.x) * followRate;
    const ny = prevNode.y + (leaderY - prevNode.y) * followRate;
    const dist = Math.hypot(nx - nextX, ny - nextY);

    const emergence = smoothstep(nextRadius * 0.72, nextRadius * 1.18, dist);
    const baseRatio = ratios[i] ?? 0.14;
    const targetNodeR = nextRadius * baseRatio * (0.28 + 0.72 * wakeScale) * emergence;
    const nr = prevNode.r + (targetNodeR - prevNode.r) * radEase;

    trail.push({ x: nx, y: ny, r: nr });
    leaderX = nx;
    leaderY = ny;
  }

  return {
    x: nextX,
    y: nextY,
    vx: nextVx,
    vy: nextVy,
    radius: nextRadius,
    vr: nextVr,
    time: state.time + dt,
    trail,
  };
}

function catmullRomLoopToPath(pts: Array<{ x: number; y: number }>): string {
  const n = pts.length;
  if (n < 3) return '';

  const p = (idx: number) => pts[((idx % n) + n) % n];
  const segments: string[] = [`M ${p(0).x.toFixed(2)} ${p(0).y.toFixed(2)}`];

  for (let i = 0; i < n; i++) {
    const p0 = p(i - 1);
    const p1 = p(i);
    const p2 = p(i + 1);
    const p3 = p(i + 2);

    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;

    segments.push(
      `C ${cp1x.toFixed(2)} ${cp1y.toFixed(2)}, ${cp2x.toFixed(2)} ${cp2y.toFixed(2)}, ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`
    );
  }
  segments.push('Z');
  return segments.join(' ');
}

export function buildFluidBlobPath(
  cx: number,
  cy: number,
  radius: number,
  vx = 0,
  vy = 0,
  time = 0,
  pointsCount = 16,
  reducedMotion = false,
  radialPulse = 0
): string {
  if (radius <= 0.5) return '';

  if (reducedMotion) {
    const r = radius.toFixed(2);
    return `M ${(cx - radius).toFixed(2)} ${cy.toFixed(2)} A ${r} ${r} 0 1 0 ${(cx + radius).toFixed(2)} ${cy.toFixed(2)} A ${r} ${r} 0 1 0 ${(cx - radius).toFixed(2)} ${cy.toFixed(2)} Z`;
  }

  const speed = Math.hypot(vx, vy);
  const moveAngle = speed > 1 ? Math.atan2(vy, vx) : 0;
  const stretch = Math.min(0.36, speed / 1600);
  const breath = Math.min(0.055, Math.abs(radialPulse) / 1400);
  const pts: Array<{ x: number; y: number }> = [];

  for (let i = 0; i < pointsCount; i++) {
    const theta = (i / pointsCount) * Math.PI * 2;
    const wobble =
      Math.sin(theta * 3 + time * 2.4) * (0.068 + breath) +
      Math.cos(theta * 5 - time * 1.9) * 0.038 +
      Math.sin(theta * 2 - time * 3.1) * 0.032;

    const alignedCos = Math.cos(theta - moveAngle);
    const velocityFactor = 1 + stretch * (2 * alignedCos * alignedCos - 1);
    const localR = radius * (1 + wobble) * velocityFactor;

    pts.push({
      x: cx + Math.cos(theta) * localR,
      y: cy + Math.sin(theta) * localR,
    });
  }

  return catmullRomLoopToPath(pts);
}

export function buildFluidCompositePath(
  state: FluidState,
  reducedMotion = false
): string {
  if (state.radius <= 0.5) return '';

  const mainPath = buildFluidBlobPath(
    state.x,
    state.y,
    state.radius,
    state.vx,
    state.vy,
    state.time,
    14,
    reducedMotion,
    state.vr
  );

  if (reducedMotion) return mainPath;

  const parts = [mainPath];
  for (let i = 0; i < state.trail.length; i++) {
    const node = state.trail[i];
    const dist = Math.hypot(node.x - state.x, node.y - state.y);
    if (node.r > 1.5 && dist > state.radius * 0.78) {
      const subPath = buildFluidBlobPath(
        node.x,
        node.y,
        node.r,
        state.vx * 0.45,
        state.vy * 0.45,
        state.time + (i + 1) * 1.6,
        10,
        false,
        0
      );
      if (subPath) parts.push(subPath);
    }
  }

  return parts.join(' ');
}

export function maskStudioBackground(
  rgba: Uint8ClampedArray,
  width: number,
  height: number,
  bgLumThreshold = 196,
  maxChroma = 24
): Uint8ClampedArray {
  const total = width * height;
  if (rgba.length !== total * 4 || total === 0) {
    return rgba;
  }

  const isBgCandidate = (idx: number): boolean => {
    const o = idx * 4;
    const r = rgba[o];
    const g = rgba[o + 1];
    const b = rgba[o + 2];
    const lum = 0.299 * r + 0.587 * g + 0.114 * b;
    const chroma = Math.max(r, g, b) - Math.min(r, g, b);
    return lum >= bgLumThreshold && chroma <= maxChroma;
  };

  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const enqueue = (idx: number) => {
    if (visited[idx]) return;
    if (!isBgCandidate(idx)) return;
    visited[idx] = 1;
    queue[tail++] = idx;
  };

  for (let x = 0; x < width; x++) {
    enqueue(x);
    enqueue((height - 1) * width + x);
  }
  for (let y = 1; y < height - 1; y++) {
    enqueue(y * width);
    enqueue(y * width + (width - 1));
  }

  while (head < tail) {
    const cur = queue[head++];
    const x = cur % width;
    const y = (cur - x) / width;

    if (x > 0) enqueue(cur - 1);
    if (x < width - 1) enqueue(cur + 1);
    if (y > 0) enqueue(cur - width);
    if (y < height - 1) enqueue(cur + width);
  }

  for (let i = 0; i < total; i++) {
    if (visited[i]) {
      rgba[i * 4 + 3] = 0;
    }
  }

  // Soft 1px perimeter feathering for clean anti-aliased silhouette on dark surfaces
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const idx = y * width + x;
      if (visited[idx]) continue;
      let bgNeighbors = 0;
      if (visited[idx - 1]) bgNeighbors++;
      if (visited[idx + 1]) bgNeighbors++;
      if (visited[idx - width]) bgNeighbors++;
      if (visited[idx + width]) bgNeighbors++;
      if (bgNeighbors > 0) {
        const o = idx * 4;
        const lum = 0.299 * rgba[o] + 0.587 * rgba[o + 1] + 0.114 * rgba[o + 2];
        const edgeFade = lum >= bgLumThreshold - 22 ? 0.32 : 0.68;
        rgba[o + 3] = Math.round(rgba[o + 3] * edgeFade);
      }
    }
  }

  return rgba;
}
