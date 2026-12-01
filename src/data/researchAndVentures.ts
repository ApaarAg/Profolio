export type WorkStatus = 'Completed' | 'In Progress' | 'Planned';

export type LiteratureGroup =
  | 'All'
  | 'XAI & Attribution'
  | 'Concepts & Faithfulness'
  | 'Uncertainty & Medical AI';

export interface ResearchSignal {
  id: 'prediction' | 'uncertainty' | 'disagreement';
  index: string;
  label: string;
  question: string;
  detail: string;
}

export interface ResearchSectionItem {
  id: string;
  title: string;
  status: WorkStatus;
  summary: string;
  details: string;
}

export interface LiteraturePaper {
  id: string;
  topicTag: string;
  filterGroup: Exclude<LiteratureGroup, 'All'>;
  title: string;
  authors: string;
  year: number;
  category: string;
  description: string;
  relevance: string;
  url: string;
  authored: false;
}

export interface SurePillar {
  id: string;
  title: string;
  phase: string;
  summary: string;
  specifications: string[];
}

export interface IncubationMilestone {
  step: number;
  title: string;
  status: WorkStatus;
  summary: string;
}

export const RESEARCH_IDENTITY = {
  kicker: 'Research & Publications',
  heading: 'Explainability, Uncertainty & Reliable AI',
  primaryQuestion: "When should an AI model's prediction be trusted?",
  philosophy:
    'An accurate prediction does not automatically imply a reliable prediction.',
  authoredNote: 'Ongoing independent pre-print study (0 published papers yet).',
  areas: [
    'Explainable AI (XAI)',
    'Trustworthy & Reliable AI',
    'Uncertainty Quantification',
    'Multi-Rater Learning',
    'Medical Image Analysis',
    'Model Evaluation',
    'Human-AI Decision Support',
  ],
} as const;

export const FEATURED_RESEARCH_PROJECT = {
  title: 'Prediction, Model Uncertainty and Rater Disagreement',
  subtitle: 'In Progress',
  overview:
    'Testing why confident AI predictions still fail when human experts disagree.',
  signals: [
    {
      id: 'prediction',
      index: '01',
      label: 'Prediction',
      question: 'What the model outputs',
      detail: 'Point class labels—blind to boundary ambiguity alone.',
    },
    {
      id: 'uncertainty',
      index: '02',
      label: 'Model Uncertainty',
      question: 'How unsure the model is',
      detail: 'Epistemic and aleatoric predictive spread.',
    },
    {
      id: 'disagreement',
      index: '03',
      label: 'Expert Disagreement',
      question: 'How clinicians split',
      detail: 'Inter-rater variance marking genuine diagnostic ambiguity.',
    },
  ] satisfies ResearchSignal[],
  sections: [
    {
      id: 'research-problem',
      title: 'Research Problem',
      status: 'Completed',
      summary: 'Standard pipelines collapse multi-rater labels into one target, hiding expert disagreement.',
      details:
        'Training on majority-voted ground truth forces deterministic labels onto ambiguous medical scans, erasing the difference between clear consensus and contested cases.',
    },
    {
      id: 'motivation',
      title: 'Motivation',
      status: 'Completed',
      summary: 'A model can stay highly confident even when domain specialists strongly disagree.',
      details:
        'Softmax scores only reflect training fit—ignoring underlying clinician disagreement risks silent, overconfident failures in human-AI workflows.',
    },
    {
      id: 'research-hypothesis',
      title: 'Research Hypothesis',
      status: 'Completed',
      summary: 'Jointly modeling prediction, uncertainty, and rater disagreement improves case triage.',
      details:
        'Preserving soft annotator distributions alongside uncertainty separates confident consensus cases from ambiguous cases needing human escalation.',
    },
    {
      id: 'proposed-methodology',
      title: 'Proposed Methodology',
      status: 'In Progress',
      summary: 'Distribution-aware multi-head training instead of majority-vote label collapse.',
      details:
        'Retains per-rater annotation profiles during training to output expected label, model dispersion, and estimated expert disagreement.',
    },
    {
      id: 'technical-approach',
      title: 'Technical Approach',
      status: 'In Progress',
      summary: 'Shared backbone pairing stochastic uncertainty heads (MC Dropout) with rater-entropy estimation.',
      details:
        'Combines predictive variance with divergence objectives and attribution sanity checks across low- and high-disagreement cohorts.',
    },
    {
      id: 'experimental-evaluation',
      title: 'Experimental Evaluation',
      status: 'In Progress',
      summary: 'Benchmarking calibration and abstention curves on multi-annotator medical datasets.',
      details:
        'Testing tri-signal gating against confidence-only baselines on public datasets; no final numbers or clinical validation claimed yet.',
    },
    {
      id: 'research-findings',
      title: 'Research Findings',
      status: 'In Progress',
      summary: 'Conceptual analysis confirms consensus collapse hides ambiguity; experiments are active.',
      details:
        'Exploratory checks show clear divergence between confidence metrics and annotator entropy; quantitative verification is underway.',
    },
    {
      id: 'current-progress',
      title: 'Current Progress',
      status: 'In Progress',
      summary: 'Framing and literature synthesis complete; prototype training and calibration runs ongoing.',
      details:
        'Completed problem definition and tri-signal framing; actively running reproducible experiments and diagnostic routines.',
    },
    {
      id: 'future-directions',
      title: 'Future Directions',
      status: 'Planned',
      summary: 'Pre-print release and modular trust-gating integration under SURE.',
      details:
        'Test out-of-distribution shifts, complete the manuscript after benchmarks conclude, and package primitives into SURE.',
    },
  ] satisfies ResearchSectionItem[],
} as const;

export const RESEARCH_LITERATURE: LiteraturePaper[] = [
  {
    id: 'shap',
    topicTag: 'SHAP',
    filterGroup: 'XAI & Attribution',
    title: 'A Unified Approach to Interpreting Model Predictions',
    authors: 'Scott M. Lundberg, Su-In Lee',
    year: 2017,
    category: 'Game-Theoretic XAI',
    description: 'Unifies additive feature attribution using Shapley values from cooperative game theory.',
    relevance: 'Baseline attribution method used in CardioInsight and attribution stability checks.',
    url: 'https://arxiv.org/abs/1705.07874',
    authored: false,
  },
  {
    id: 'lime',
    topicTag: 'LIME',
    filterGroup: 'XAI & Attribution',
    title: '"Why Should I Trust You?": Explaining the Predictions of Any Classifier',
    authors: 'Marco Tulio Ribeiro, Sameer Singh, Carlos Guestrin',
    year: 2016,
    category: 'Local Explanations',
    description: 'Explains any black-box classifier locally via perturbed samples and interpretable surrogates.',
    relevance: 'Motivates studying surrogate stability when input features sit near ambiguous boundaries.',
    url: 'https://arxiv.org/abs/1602.04938',
    authored: false,
  },
  {
    id: 'grad-cam',
    topicTag: 'Grad-CAM',
    filterGroup: 'XAI & Attribution',
    title: 'Grad-CAM: Visual Explanations from Deep Networks via Gradient-based Localization',
    authors: 'Ramprasaath R. Selvaraju, Michael Cogswell, Abhishek Das, et al.',
    year: 2017,
    category: 'Visual Saliency',
    description: 'Produces class-discriminative localization heatmaps from final convolutional gradients.',
    relevance: 'Tests whether visual saliency aligns with regions where clinicians actually disagree.',
    url: 'https://arxiv.org/abs/1610.02391',
    authored: false,
  },
  {
    id: 'integrated-gradients',
    topicTag: 'Integrated Gradients',
    filterGroup: 'XAI & Attribution',
    title: 'Axiomatic Attribution for Deep Networks',
    authors: 'Mukund Sundararajan, Ankur Taly, Qiqi Yan',
    year: 2017,
    category: 'Axiomatic Attribution',
    description: 'Derives path-integrated gradients satisfying sensitivity and implementation invariance axioms.',
    relevance: 'Guides baseline selection and formal attribution checks in vision pipelines.',
    url: 'https://arxiv.org/abs/1703.01365',
    authored: false,
  },
  {
    id: 'cbm',
    topicTag: 'Concept Bottleneck Models',
    filterGroup: 'Concepts & Faithfulness',
    title: 'Concept Bottleneck Models',
    authors: 'Pang Wei Koh, Thao Nguyen, Yew Siang Tang, et al.',
    year: 2020,
    category: 'Concept Architectures',
    description: 'Predicts human-defined intermediate concepts before final labels so experts can intervene.',
    relevance: 'Supports medical workflows where raters disagree on intermediate clinical findings.',
    url: 'https://arxiv.org/abs/2007.04612',
    authored: false,
  },
  {
    id: 'tcav',
    topicTag: 'TCAV',
    filterGroup: 'Concepts & Faithfulness',
    title: 'Interpretability Beyond Feature Attribution: Quantitative Testing with Concept Activation Vectors (TCAV)',
    authors: 'Been Kim, Martin Wattenberg, Justin Gilmer, et al.',
    year: 2018,
    category: 'Concept Sensitivity',
    description: 'Measures prediction sensitivity to high-level concepts via directional activation vectors.',
    relevance: 'Informs concept-level auditing in SURE without retraining upstream models.',
    url: 'https://arxiv.org/abs/1711.11279',
    authored: false,
  },
  {
    id: 'bayesian-dl-uncertainty',
    topicTag: 'Bayesian Deep Learning',
    filterGroup: 'Uncertainty & Medical AI',
    title: 'Dropout as a Bayesian Approximation: Representing Model Uncertainty in Deep Learning',
    authors: 'Yarin Gal, Zoubin Ghahramani',
    year: 2016,
    category: 'Bayesian Uncertainty',
    description: 'Uses test-time dropout (MC Dropout) as practical Bayesian inference for uncertainty estimation.',
    relevance: 'Core mechanism for estimating epistemic uncertainty alongside multi-rater annotations.',
    url: 'https://arxiv.org/abs/1506.02142',
    authored: false,
  },
  {
    id: 'sanity-checks-saliency',
    topicTag: 'Sanity Checks for Saliency Maps',
    filterGroup: 'Concepts & Faithfulness',
    title: 'Sanity Checks for Saliency Maps',
    authors: 'Julius Adebayo, Justin Gilmer, Michael Muelly, et al.',
    year: 2018,
    category: 'Explanation Auditing',
    description: 'Shows many saliency maps act like edge detectors insensitive to learned weights or labels.',
    relevance: 'Reinforces auditing explanations for real model sensitivity before trusting them.',
    url: 'https://arxiv.org/abs/1810.03292',
    authored: false,
  },
  {
    id: 'faithfulness-evaluation',
    topicTag: 'Explanation Faithfulness',
    filterGroup: 'Concepts & Faithfulness',
    title: 'Towards Faithfully Interpretable NLP Systems: How Should We Define and Evaluate Faithfulness?',
    authors: 'Alon Jacovi, Yoav Goldberg',
    year: 2020,
    category: 'Faithfulness Metrics',
    description: 'Distinguishes plausible-looking explanations from faithful reflections of model reasoning.',
    relevance: 'Anchors the rule that clean explanations do not guarantee decision reliability.',
    url: 'https://arxiv.org/abs/2004.03685',
    authored: false,
  },
  {
    id: 'xai-medical-imaging',
    topicTag: 'XAI in Medical Imaging',
    filterGroup: 'Uncertainty & Medical AI',
    title: 'Explainable Artificial Intelligence (XAI) in Deep Learning-Based Medical Imaging Classification',
    authors: 'Bas H. M. van der Velden, Hugo J. Kuijf, Kenneth G. A. Gilhuijs, Max A. Viergever',
    year: 2022,
    category: 'Medical XAI Survey',
    description: 'Surveys visual, textual, and example-based XAI in medical imaging and open verification gaps.',
    relevance: 'Maps why clinical XAI must pair interpretability with uncertainty and rater disagreement.',
    url: 'https://arxiv.org/abs/2112.01107',
    authored: false,
  },
];

export const VENTURES_SECTION_IDENTITY = {
  kicker: 'Incubation & Entrepreneurship',
  heading: 'From Research to Real-World Applications',
  subheading: 'Turning AI reliability research into practical software.',
} as const;

export const PRAMANA_INITIATIVE = {
  name: 'PRAMANA',
  roleLabel: 'Startup & Venture Initiative · Pre-Traction Exploration',
  tagline: 'Evaluating whether an AI prediction deserves trust before acting on it.',
  problem:
    'Teams deploy AI in critical workflows without reliable ways to catch silent, overconfident errors.',
  opportunity:
    'Organizations need clear uncertainty signals and risk checks before automating high-stakes decisions.',
  vision:
    'Build tools that evaluate AI reliability beyond headline accuracy metrics.',
  intendedUsers: 'Applied ML teams and clinical or high-stakes decision-support builders.',
  productDirection:
    'Runtime reliability layers that flag uncertain or ambiguous predictions before execution.',
  developmentFocus: [
    'AI reliability evaluation',
    'Uncertainty assessment',
    'Model risk evaluation',
    'Explainability & interpretability',
    'Responsible AI deployment',
    'Workflow integration',
  ],
  disclaimer:
    'Early-stage incubation focused on problem validation and technical architecture (pre-traction, pre-funding).',
} as const;

export const SURE_INITIATIVE = {
  shortName: 'SURE',
  fullName: 'System for Uncertainty and Reliability Evaluation',
  roleLabel: 'Independent Software & Technical Framework · IP Exploration',
  distinctionNote:
    'Distinct software framework exploring modular reliability evaluation primitives, separate from Pramana (software IP under development; no granted patent claimed).',
  pillars: [
    {
      id: 'architecture',
      title: 'Software Architecture',
      phase: 'Modular Core',
      summary: 'Decoupled engine separating adapters, uncertainty estimators, and policy rules.',
      specifications: [
        'Framework-agnostic adapters for logits, embeddings, or ensemble outputs.',
        'Supports repeatable offline audits and lightweight runtime hooks.',
      ],
    },
    {
      id: 'technical-design',
      title: 'Technical Design',
      phase: 'Schema & Contracts',
      summary: 'Typed evaluation contracts returning prediction, dispersion, and ambiguity vectors.',
      specifications: [
        'Separates point predictions, epistemic/aleatoric bounds, and rater entropy.',
        'Deterministic report schemas built for machine routing and audit logs.',
      ],
    },
    {
      id: 'evaluation-pipeline',
      title: 'Evaluation Pipeline',
      phase: 'Tri-Signal Flow',
      summary: 'Scores calibration, OOD sensitivity, explanation faithfulness, and abstention thresholds.',
      specifications: [
        'Ingests model outputs & priors to compute uncertainty/disagreement signals.',
        'Emits clear accept, flag, or escalate-to-human decision postures.',
      ],
    },
    {
      id: 'model-integration',
      title: 'Model Integration',
      phase: 'Adapter Interface',
      summary: 'Drop-in wrappers for PyTorch graphs, FastAPI services, and REST pipelines.',
      specifications: [
        'Connects via JSON/tensor sidecar hooks without modifying training code.',
        'Supports tabular risk models, vision classifiers, and medical pipelines.',
      ],
    },
    {
      id: 'reliability-assessment',
      title: 'Reliability Assessment',
      phase: 'Beyond Accuracy',
      summary: 'Audits prediction stability under boundary ambiguity, imbalance, and shift.',
      specifications: [
        'Tracks selective accuracy vs. coverage curves for abstention trade-offs.',
        'Surfaces overconfident failure pockets masked by test accuracy.',
      ],
    },
    {
      id: 'uncertainty-analysis',
      title: 'Uncertainty Analysis',
      phase: 'Dispersion Engine',
      summary: 'Separates model ignorance (epistemic) from expert disagreement (aleatoric).',
      specifications: [
        'Supports MC Dropout, ensemble variance, and calibrated probability checks.',
        'Flags high-confidence + high-disagreement regions for specialist review.',
      ],
    },
    {
      id: 'testing-verification',
      title: 'Testing & Verification',
      phase: 'Deterministic Checks',
      summary: 'Automated harnesses validating numerical invariants, calibration bounds, and regressions.',
      specifications: [
        'Unit verification of entropy, calibration, and sanity checks on edge inputs.',
        'Seed-locked benchmark runs separating verified behavior from hypotheses.',
      ],
    },
    {
      id: 'security-scalability',
      title: 'Security & Scalability',
      phase: 'Deployment Posture',
      summary: 'Stateless worker design prioritizing schema validation and bounded latency.',
      specifications: [
        'Isolates sensitive inputs from compact diagnostic summary payloads.',
        'Horizontally scalable stages suited for async or batch workloads.',
      ],
    },
  ] satisfies SurePillar[],
} as const;

export const INCUBATION_JOURNEY: IncubationMilestone[] = [
  {
    step: 1,
    title: 'Identification of a Real-World Problem',
    status: 'Completed',
    summary: 'Identified how high accuracy hides overconfident errors in ambiguous cases.',
  },
  {
    step: 2,
    title: 'Research & Technical Exploration',
    status: 'Completed',
    summary: 'Synthesized XAI faithfulness, Bayesian uncertainty, and multi-rater literature.',
  },
  {
    step: 3,
    title: 'Concept Development',
    status: 'Completed',
    summary: 'Defined the tri-signal trust model alongside Pramana and SURE.',
  },
  {
    step: 4,
    title: 'Product Architecture & System Design',
    status: 'In Progress',
    summary: 'Designing SURE’s adapter contracts, diagnostic pipeline, and output schemas.',
  },
  {
    step: 5,
    title: 'Prototype Development',
    status: 'In Progress',
    summary: 'Building modular Python/FastAPI verification primitives and benchmark scripts.',
  },
  {
    step: 6,
    title: 'Incubation & Entrepreneurial Development',
    status: 'In Progress',
    summary: 'Refining Pramana’s workflow fit, IP scope, and problem validation.',
  },
  {
    step: 7,
    title: 'Future Commercialization Roadmap',
    status: 'Planned',
    summary: 'Pending empirical validation, benchmark stability, and technical pilots.',
  },
];

export const LITERATURE_CATEGORIES: LiteratureGroup[] = [
  'All',
  'XAI & Attribution',
  'Concepts & Faithfulness',
  'Uncertainty & Medical AI',
];

export function filterLiteratureByCategory(
  papers: readonly LiteraturePaper[],
  category: LiteratureGroup
): LiteraturePaper[] {
  if (category === 'All') {
    return [...papers];
  }
  return papers.filter((paper) => paper.filterGroup === category);
}

export function getLiteratureCategoryCounts(
  papers: readonly LiteraturePaper[]
): Record<LiteratureGroup, number> {
  const counts: Record<LiteratureGroup, number> = {
    All: papers.length,
    'XAI & Attribution': 0,
    'Concepts & Faithfulness': 0,
    'Uncertainty & Medical AI': 0,
  };

  for (const paper of papers) {
    counts[paper.filterGroup] += 1;
  }
  return counts;
}

export function summarizeProgressCounts(
  items: readonly { status: WorkStatus }[]
): Record<WorkStatus, number> {
  const summary: Record<WorkStatus, number> = {
    Completed: 0,
    'In Progress': 0,
    Planned: 0,
  };
  for (const item of items) {
    summary[item.status] += 1;
  }
  return summary;
}
