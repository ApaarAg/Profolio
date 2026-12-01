export type ProcessStepId = 'discovery' | 'strategy' | 'design' | 'deployment';

export interface ProcessFocusAllocation {
  label: string;
  percentage: number;
}

export interface ProcessStep {
  id: ProcessStepId;
  stepNumber: string;
  title: string;
  subtitle: string;
  cadence: string;
  summary: string;
  guidingQuestion: string;
  deliverables: string[];
  outcome: string;
  allocations: [ProcessFocusAllocation, ProcessFocusAllocation];
}

export const PROCESS_IDENTITY = {
  kicker: 'Methodology',
  heading: 'Our Process',
  subheading: 'Four-stage system from market insight to production launch.',
} as const;

export const PROCESS_STEPS: ProcessStep[] = [
  {
    id: 'discovery',
    stepNumber: '01',
    title: 'Discovery',
    subtitle: 'Signal Extraction & Audit',
    cadence: 'Phase 01 · Weeks 01–02',
    summary:
      'Audit customer perceptions, founder conviction, and category whitespace before setting direction.',
    guidingQuestion: 'What undeniable truth separates this company from everyone else?',
    deliverables: [
      'Founder interviews & conviction brief',
      'Category audit & cliché mapping',
      'Audience friction & value hypothesis',
    ],
    outcome: 'A shared Evidence Brief grounding strategy in customer reality.',
    allocations: [
      { label: 'Research & Interviews', percentage: 72 },
      { label: 'Competitive Mapping', percentage: 28 },
    ],
  },
  {
    id: 'strategy',
    stepNumber: '02',
    title: 'Strategy',
    subtitle: 'Positioning & Verbal Thesis',
    cadence: 'Phase 02 · Weeks 03–04',
    summary:
      'Define brand stance, messaging hierarchy, and voice rules so every surface speaks clearly.',
    guidingQuestion: 'What single sentence should a buyer remember six months later?',
    deliverables: [
      'Positioning thesis & differentiation matrix',
      'Decision-maker messaging hierarchy',
      'Editorial voice & naming rules',
    ],
    outcome: 'A decisive Brand Playbook governing tone and claims.',
    allocations: [
      { label: 'Positioning & Architecture', percentage: 64 },
      { label: 'Verbal Systems', percentage: 36 },
    ],
  },
  {
    id: 'design',
    stepNumber: '03',
    title: 'Design',
    subtitle: 'Typography, UI & Motion Craft',
    cadence: 'Phase 03 · Weeks 05–07',
    summary:
      'Translate strategy into typography, surface contrast, grid systems, and restrained motion.',
    guidingQuestion: 'How should the brand feel within three seconds before reading?',
    deliverables: [
      'Typography, color tokens & grids',
      'Interactive UI & motion grammar',
      'Desktop & mobile flagship prototypes',
    ],
    outcome: 'A documented UI system built for legibility and contrast.',
    allocations: [
      { label: 'Visual Identity & UI', percentage: 68 },
      { label: 'Motion & Prototyping', percentage: 32 },
    ],
  },
  {
    id: 'deployment',
    stepNumber: '04',
    title: 'Deployment',
    subtitle: 'Engineering & Live Launch',
    cadence: 'Phase 04 · Weeks 08–10',
    summary:
      'Turn approved tokens into accessible, fast production code ready for team handoff.',
    guidingQuestion: 'Does the live release preserve every detail under real traffic?',
    deliverables: [
      'Production components, A11y & SEO',
      'Cross-viewport QA & asset tuning',
      'Launch kit & governance handoff',
    ],
    outcome: 'A verified live build backed by clean, reusable architecture.',
    allocations: [
      { label: 'Engineering & QA', percentage: 75 },
      { label: 'Documentation & Handoff', percentage: 25 },
    ],
  },
];

export function getProcessStepIndex(id: ProcessStepId): number {
  const idx = PROCESS_STEPS.findIndex((step) => step.id === id);
  return idx >= 0 ? idx : 0;
}

export function getProcessStepById(id: ProcessStepId): ProcessStep {
  return PROCESS_STEPS[getProcessStepIndex(id)];
}

export function getAdjacentProcessStepId(
  currentId: ProcessStepId,
  direction: 'prev' | 'next'
): ProcessStepId {
  const index = getProcessStepIndex(currentId);
  const delta = direction === 'next' ? 1 : -1;
  const nextIndex = (index + delta + PROCESS_STEPS.length) % PROCESS_STEPS.length;
  return PROCESS_STEPS[nextIndex].id;
}

export function getProcessProgressRatio(id: ProcessStepId): number {
  const index = getProcessStepIndex(id);
  return (index + 1) / PROCESS_STEPS.length;
}
