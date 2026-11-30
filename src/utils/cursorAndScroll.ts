export type CursorMode =
  | 'hidden'
  | 'default'
  | 'pointer'
  | 'inspect'
  | 'external'
  | 'text'
  | 'heading';

export interface CursorTargetDescriptor {
  tagName: string;
  role?: string | null;
  cursorAttr?: string | null;
  isHeroStage?: boolean;
  isInspectSurface?: boolean;
  isExternalLink?: boolean;
  isInputLike?: boolean;
  isInteractive?: boolean;
}

export interface MagneticOffset {
  x: number;
  y: number;
}

export function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

export function classifyCursorIntent(desc: CursorTargetDescriptor): CursorMode {
  if (desc.isHeroStage) {
    return 'hidden';
  }

  if (desc.cursorAttr === 'inspect' || desc.isInspectSurface) {
    return 'inspect';
  }

  if (desc.isInputLike) {
    return 'text';
  }

  const tag = desc.tagName.toLowerCase();
  if (tag === 'input' || tag === 'textarea' || tag === 'select') {
    return 'text';
  }

  if (desc.isExternalLink) {
    return 'external';
  }

  if (
    desc.isInteractive ||
    tag === 'a' ||
    tag === 'button' ||
    desc.role === 'tab' ||
    desc.role === 'button'
  ) {
    return 'pointer';
  }

  if (tag === 'h1' || tag === 'h2' || tag === 'h3' || tag === 'h4') {
    return 'heading';
  }

  return 'default';
}

export function computeMagneticPull(
  offsetX: number,
  offsetY: number,
  halfWidth: number,
  halfHeight: number,
  maxDisplacement = 7
): MagneticOffset {
  if (
    !Number.isFinite(offsetX) ||
    !Number.isFinite(offsetY) ||
    halfWidth <= 0 ||
    halfHeight <= 0 ||
    maxDisplacement <= 0
  ) {
    return { x: 0, y: 0 };
  }

  const normX = Math.max(-1, Math.min(1, offsetX / halfWidth));
  const normY = Math.max(-1, Math.min(1, offsetY / halfHeight));

  return {
    x: Number((normX * maxDisplacement).toFixed(2)),
    y: Number((normY * maxDisplacement).toFixed(2)),
  };
}

export function computeScrollPercentage(
  scrollY: number,
  scrollHeight: number,
  innerHeight: number
): number {
  if (!Number.isFinite(scrollY) || !Number.isFinite(scrollHeight) || !Number.isFinite(innerHeight)) {
    return 0;
  }
  const maxScroll = scrollHeight - innerHeight;
  if (maxScroll <= 0) return 0;
  const ratio = clamp01(scrollY / maxScroll);
  return Math.round(ratio * 100);
}

export function computeParallaxOffset(progress: number, amplitude: number): number {
  if (!Number.isFinite(progress) || !Number.isFinite(amplitude)) {
    return 0;
  }
  const normalized = clamp01(progress);
  return Number(((0.5 - normalized) * amplitude).toFixed(2));
}
