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
  subheading:
    'A structured four-stage branding system translating raw market insight into coherent identity, visual craft, and production launch.',
} as const;

export const PROCESS_STEPS: ProcessStep[] = [
  {
    id: 'discovery',
    stepNumber: '01',
    title: 'Discovery',
    subtitle: 'Signal Extraction & Competitive Audit',
    cadence: 'Phase 01 · Weeks 01–02',
    summary:
      'Every durable brand starts by stripping away assumptions. We audit existing customer perceptions, founder conviction, and category whitespace before framing a single visual direction.',
    guidingQuestion:
      'What undeniable truth separates this company from everyone else competing for attention?',
    deliverables: [
      'Stakeholder interviews & founder conviction synthesis',
      'Category audit mapping visual clichés & messaging gaps',
      'Audience friction diagnostic & core value hypothesis',
    ],
    outcome:
      'A shared Evidence Brief aligning leadership around real customer tension rather than internal opinion.',
    allocations: [
      { label: 'Research & Interviews', percentage: 72 },
      { label: 'Competitive Mapping', percentage: 28 },
    ],
  },
  {
    id: 'strategy',
    stepNumber: '02',
    title: 'Strategy',
    subtitle: 'Positioning Architecture & Verbal Thesis',
    cadence: 'Phase 02 · Weeks 03–04',
    summary:
      'With research distilled, we define the brand stance, narrative hierarchy, and voice principles so every product surface, pitch, and campaign speaks with one unmistakable point of view.',
    guidingQuestion:
      'If a buyer remembers one sentence about the brand six months later, what should it be?',
    deliverables: [
      'Brand positioning thesis & category differentiation matrix',
      'Messaging hierarchy tailored to primary decision-makers',
      'Editorial voice rules, lexicon boundaries & naming calibration',
    ],
    outcome:
      'A decisive Brand Playbook governing tone, claims, and hierarchy across product and marketing teams.',
    allocations: [
      { label: 'Positioning & Architecture', percentage: 64 },
      { label: 'Verbal Systems', percentage: 36 },
    ],
  },
  {
    id: 'design',
    stepNumber: '03',
    title: 'Design',
    subtitle: 'Visual Grammar, Typography & Motion Craft',
    cadence: 'Phase 03 · Weeks 05–07',
    summary:
      'Strategy becomes tactile here. We compose typographic pairing, surface contrast, grid proportions, art direction, and restrained motion choreography into a cohesive design system.',
    guidingQuestion:
      'How should the brand feel within three seconds—before a visitor reads a single paragraph?',
    deliverables: [
      'Visual identity system: typography, monochrome/color tokens & grids',
      'Interactive component grammar, iconography & state transitions',
      'Key flagship page prototypes validated across desktop & mobile',
    ],
    outcome:
      'A documented UI & Identity System engineered for immediate legibility, contrast, and visual distinction.',
    allocations: [
      { label: 'Visual Identity & UI', percentage: 68 },
      { label: 'Motion & Prototyping', percentage: 32 },
    ],
  },
  {
    id: 'deployment',
    stepNumber: '04',
    title: 'Deployment',
    subtitle: 'Production Engineering & Launch Stewardship',
    cadence: 'Phase 04 · Weeks 08–10',
    summary:
      'A brand only earns equity when shipped live. We translate approved design tokens into clean production code, verify accessibility and performance, and equip your team to scale cleanly.',
    guidingQuestion:
      'Does the shipped live experience preserve every detail of the strategy under real traffic?',
    deliverables: [
      'Production component implementation with semantic accessibility & SEO',
      'Cross-viewport QA, interaction verification & asset optimization',
      'Launch kit, token documentation & editorial governance handoff',
    ],
    outcome:
      'A fast, verified production release backed by reusable architecture that internal teams can extend cleanly.',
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
