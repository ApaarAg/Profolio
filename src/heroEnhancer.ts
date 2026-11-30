import { animate, inView, scroll, stagger } from 'motion';

export function initHeroAndScrollEnhancements(): () => void {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cleanups: Array<() => void> = [];

  if (!reducedMotion) {
    const heroTargets = document.querySelectorAll(
      '.hero-kicker, .hero-title, .hero-lead, .hero-actions'
    );
    if (heroTargets.length > 0) {
      animate(
        heroTargets,
        { opacity: [0, 1], y: [12, 0] },
        {
          duration: 0.42,
          delay: stagger(0.055),
          ease: [0.16, 1, 0.3, 1],
        }
      );
    }

    const proofCells = document.querySelectorAll('.proof-cell');
    if (proofCells.length > 0) {
      animate(
        proofCells,
        { opacity: [0, 1], y: [8, 0] },
        {
          duration: 0.34,
          delay: stagger(0.045, { startDelay: 0.12 }),
          ease: [0.16, 1, 0.3, 1],
        }
      );
    }

    // Subtle numeric ticker on hero KPI numerals
    const countRepos = document.querySelector('[data-count-repos]');
    if (countRepos) {
      animate(0, 18, {
        duration: 0.65,
        ease: [0.16, 1, 0.3, 1],
        onUpdate: (latest) => {
          countRepos.textContent = String(Math.round(latest));
        },
      });
    }

    const countLive = document.querySelector('[data-count-live]');
    if (countLive) {
      animate(0, 9, {
        duration: 0.6,
        ease: [0.16, 1, 0.3, 1],
        onUpdate: (latest) => {
          countLive.textContent = `${Math.round(latest)} Live`;
        },
      });
    }

    // Scroll-linked subtle parallax depth between hero copy and monochrome portrait
    const heroBand = document.getElementById('home');
    const heroCopy = document.querySelector<HTMLElement>('.hero-copy-col');
    const heroStage = document.getElementById('heroPortraitStage');
    if (heroBand && heroCopy && heroStage) {
      const stopHeroScroll = scroll(
        (progress: number) => {
          const p = Math.max(0, Math.min(1, progress));
          heroCopy.style.transform = `translate3d(0, ${(-28 * p).toFixed(2)}px, 0)`;
          heroCopy.style.opacity = String(Number((1 - p * 0.24).toFixed(3)));
          heroStage.style.transform = `translate3d(0, ${(26 * p).toFixed(2)}px, 0) scale(${(
            1 -
            p * 0.035
          ).toFixed(4)})`;
        },
        {
          target: heroBand,
          offset: ['start start', 'end start'],
        }
      );
      cleanups.push(() => {
        stopHeroScroll();
        heroCopy.style.transform = '';
        heroCopy.style.opacity = '';
        heroStage.style.transform = '';
      });
    }

    const aboutCols = document.querySelectorAll('.mindset-col, .personal-ledger-row, .editorial-quote');
    aboutCols.forEach((node) => {
      const stop = inView(
        node,
        () => {
          animate(
            node,
            { opacity: [0, 1], y: [10, 0] },
            { duration: 0.32, ease: [0.16, 1, 0.3, 1] }
          );
        },
        { amount: 0.12 }
      );
      cleanups.push(stop);
    });
  }

  // Smooth scroll-spy highlighting on top navigation links
  const navLinks = Array.from(
    document.querySelectorAll<HTMLAnchorElement>('.header-nav .header-link')
  );
  const sectionIds = navLinks
    .map((a) => a.getAttribute('href')?.replace(/^#/, '') ?? '')
    .filter(Boolean);
  const sections = sectionIds
    .map((id) => document.getElementById(id))
    .filter((el): el is HTMLElement => el !== null);

  if (sections.length > 0 && typeof IntersectionObserver !== 'undefined') {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length === 0) return;
        const activeId = visible[0].target.id;
        navLinks.forEach((link) => {
          const href = link.getAttribute('href');
          link.classList.toggle('is-active', href === `#${activeId}`);
        });
      },
      { rootMargin: '-28% 0px -55% 0px', threshold: [0.05, 0.25, 0.5] }
    );
    sections.forEach((sec) => observer.observe(sec));
    cleanups.push(() => observer.disconnect());
  }

  return () => {
    cleanups.forEach((fn) => fn());
  };
}
