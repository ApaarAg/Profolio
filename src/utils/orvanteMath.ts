export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function computeUnitPx(viewportWidth: number): number {
  if (viewportWidth <= 760) {
    return viewportWidth / 390;
  }
  return Math.min(viewportWidth / 1440, 1.333);
}

export function computeWordFillGrayscale(
  wordIndex: number,
  totalWords: number,
  progress: number
): number {
  if (totalWords <= 0) return 111;
  const head = clamp(progress, 0, 1) * (totalWords + 3);
  const t = clamp((head - wordIndex) / 3, 0, 1);
  return Math.round(111 + (244 - 111) * t);
}

export function computeEasedCount(
  target: number,
  elapsedMs: number,
  durationMs: number
): number {
  if (durationMs <= 0) return target;
  const p = clamp(elapsedMs / durationMs, 0, 1);
  const eased = 1 - Math.pow(1 - p, 3);
  return Math.round(target * eased);
}

export function computeRecorderTimeline(tSec: number): {
  statementProgress: number;
  triggerTrust: boolean;
  liftAwards: boolean;
} {
  return {
    statementProgress: clamp((tSec - 1.3) / (4.2 - 1.3), 0, 1),
    triggerTrust: tSec >= 3.5,
    liftAwards: tSec >= 5.3,
  };
}

export interface PortfolioProject {
  id: string;
  title: string;
  year: string;
  category: string;
  stack: string[];
  summary: string;
  metric: string;
}

export function stepCarouselIndex(
  currentIndex: number,
  delta: number,
  total: number
): number {
  if (total <= 0) return 0;
  return (((currentIndex + delta) % total) + total) % total;
}

export function filterPortfolioProjects(
  projects: PortfolioProject[],
  stackFilter: string,
  query: string
): PortfolioProject[] {
  const normFilter = stackFilter.trim().toLowerCase();
  const normQuery = query.trim().toLowerCase();
  return projects.filter((project) => {
    const matchesStack =
      !normFilter ||
      normFilter === 'all' ||
      project.stack.some((s) => s.toLowerCase() === normFilter);
    if (!matchesStack) return false;
    if (!normQuery) return true;
    const haystack = [
      project.title,
      project.category,
      project.summary,
      project.metric,
      ...project.stack,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(normQuery);
  });
}

export function getScrollActiveSection(
  scrollY: number,
  aboutTop: number,
  worksTop: number,
  viewportHeight: number
): 'home' | 'about' | 'works' {
  const probe = scrollY + viewportHeight * 0.35;
  if (probe >= worksTop) return 'works';
  if (probe >= aboutTop) return 'about';
  return 'home';
}
