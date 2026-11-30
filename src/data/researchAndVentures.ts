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
  primaryQuestion: "How can we determine when an AI model's prediction should be trusted?",
  philosophy:
    'An accurate prediction does not automatically imply a reliable prediction. My research focuses on understanding the uncertainty behind AI decisions and developing better ways to evaluate when those decisions deserve trust.',
  authoredNote:
    'Ongoing independent research toward pre-print manuscript preparation. The curated library below distinguishes foundational papers studied from original work authored by me.',
  areas: [
    'Explainable Artificial Intelligence (XAI)',
    'Trustworthy and Reliable AI',
    'Uncertainty Quantification',
    'Multi-Rater Learning',
    'Medical Image Analysis',
    'Model Interpretability and Evaluation',
    'Human-AI Decision Support',
  ],
} as const;

export const FEATURED_RESEARCH_PROJECT = {
  title: 'Prediction, Model Uncertainty and Rater Disagreement',
  subtitle: 'Ongoing Research Study',
  overview:
    'Investigating how three distinct information signals interact in medical AI systems—and why high model confidence can coexist with high disagreement among human clinicians.',
  signals: [
    {
      id: 'prediction',
      index: '01',
      label: 'Prediction',
      question: 'What does the AI model predict?',
      detail:
        'Point class probabilities or diagnostic labels learned from training annotations—informative for average patterns, yet blind to boundary ambiguity when presented alone.',
    },
    {
      id: 'uncertainty',
      index: '02',
      label: 'Model Uncertainty',
      question: 'How uncertain is the model about its prediction?',
      detail:
        'Epistemic and aleatoric uncertainty estimates (e.g., stochastic forward passes or calibrated predictive distributions) reflecting internal model dispersion.',
    },
    {
      id: 'disagreement',
      index: '03',
      label: 'Expert Disagreement',
      question: 'To what extent do human experts disagree on the same case?',
      detail:
        'Inter-rater label variance captured across multiple domain annotators—representing irreducible clinical ambiguity or genuine diagnostic boundaries.',
    },
  ] satisfies ResearchSignal[],
  sections: [
    {
      id: 'research-problem',
      title: 'Research Problem',
      status: 'Completed',
      summary:
        'Standard supervised pipelines collapse multi-annotator labels into a single consensus target, discarding expert disagreement and masking ambiguous cases.',
      details:
        'In medical imaging and high-stakes classification, multiple domain experts frequently assign different labels to the same sample. Training on majority-voted or single-rater ground truth forces a deterministic target onto inherently ambiguous cases, preventing downstream users from distinguishing clear consensus cases from contested clinical boundaries.',
    },
    {
      id: 'motivation',
      title: 'Motivation',
      status: 'Completed',
      summary:
        'Model confidence and expert agreement represent fundamentally different signals—an AI system can appear highly confident even when specialists disagree.',
      details:
        'Softmax confidence and even single-model variance only reflect patterns encoded in a chosen training objective. When clinicians disagree on a difficult scan or borderline region, trusting a confident point prediction without surfacing underlying rater disagreement risks silent failure in human-AI decision support.',
    },
    {
      id: 'research-hypothesis',
      title: 'Research Hypothesis',
      status: 'Completed',
      summary:
        'Jointly modeling prediction, epistemic/aleatoric uncertainty, and multi-rater disagreement improves case triage compared to confidence thresholding alone.',
      details:
        'We hypothesize that explicitly preserving individual annotator distributions and modeling their joint relationship with predictive uncertainty makes it possible to separate confident consensus cases, data-scarce epistemic uncertainty cases, and genuine multi-expert ambiguity cases requiring human escalation.',
    },
    {
      id: 'proposed-methodology',
      title: 'Proposed Methodology',
      status: 'In Progress',
      summary:
        'Multi-head / distribution-aware training on multi-rater benchmarks rather than majority-vote label collapse.',
      details:
        'Instead of flattening multi-rater annotations prior to training, the proposed workflow retains per-rater annotation profiles or soft label distributions alongside predictive uncertainty estimation, producing three structured outputs per input: expected prediction, model dispersion, and estimated expert disagreement.',
    },
    {
      id: 'technical-approach',
      title: 'Technical Approach',
      status: 'In Progress',
      summary:
        'Combining representation learning with stochastic uncertainty estimation (MC Dropout / Bayesian heads) and soft-label divergence objectives.',
      details:
        'The architecture under investigation pairs a shared feature backbone with uncertainty-aware prediction heads and auxiliary rater-entropy estimation. Calibration checks and attribution sanity checks are being designed to assess whether explanations remain faithful across low- and high-disagreement cohorts.',
    },
    {
      id: 'experimental-evaluation',
      title: 'Experimental Evaluation',
      status: 'In Progress',
      summary:
        'Designing controlled benchmarks on public multi-annotator medical imaging datasets comparing confidence-only vs. tri-signal trust gating.',
      details:
        'Evaluation protocols are being structured around calibration quality, selective abstention / referral curves (identifying cases that merit specialist review), and correlation between predicted disagreement and empirical annotator entropy. No final benchmark numbers or clinical validations are claimed at this stage.',
    },
    {
      id: 'research-findings',
      title: 'Research Findings',
      status: 'In Progress',
      summary:
        'Qualitative conceptual analysis confirms that consensus training erases critical boundary ambiguity; quantitative experiments are actively underway.',
      details:
        'Initial conceptual and exploratory analyses highlight clear structural gaps between confidence metrics and human annotator entropy. Empirical findings across target multi-rater splits are still in experimentation and are intentionally withheld until full verification.',
    },
    {
      id: 'current-progress',
      title: 'Current Progress',
      status: 'In Progress',
      summary:
        'Completed: problem definition, multi-signal framing, and literature synthesis. Ongoing: pipeline prototyping and controlled experiment runs.',
      details:
        'Completed phases include literature grounding across XAI faithfulness, Bayesian uncertainty, and multi-rater learning, alongside formalizing the three-signal research framework. Active work centers on reproducible training scripts, calibration diagnostics, and integrating evaluation routines.',
    },
    {
      id: 'future-directions',
      title: 'Future Directions',
      status: 'Planned',
      summary:
        'Extending multi-signal trust evaluation into human-AI abstention workflows and software tooling under the SURE framework.',
      details:
        'Next phases aim to connect explanation faithfulness checks with multi-rater uncertainty profiles, test cross-dataset distribution shifts, prepare an academic pre-print once controlled experiments conclude, and translate verified evaluation primitives into modular reliability tooling.',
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
    category: 'Feature Attribution & Game-Theoretic XAI',
    description:
      'Introduces SHAP (SHapley Additive exPlanations), unifying additive feature attribution methods under cooperative game theory to assign each input feature an importance value for a given prediction.',
    relevance:
      'Foundational baseline for feature-level attribution in my clinical and tabular prototypes (such as CardioInsight) and for studying how attribution stability degrades on ambiguous inputs.',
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
    category: 'Model-Agnostic Local Explanations',
    description:
      'Proposes LIME to approximate any complex classifier locally around an individual prediction using perturbed samples and an interpretable surrogate model.',
    relevance:
      'Establishes the direct link between interpretability and user trust while motivating my interest in local surrogate stability under input perturbations.',
    url: 'https://arxiv.org/abs/1602.04938',
    authored: false,
  },
  {
    id: 'grad-cam',
    topicTag: 'Grad-CAM',
    filterGroup: 'XAI & Attribution',
    title: 'Grad-CAM: Visual Explanations from Deep Networks via Gradient-based Localization',
    authors: 'Ramprasaath R. Selvaraju, Michael Cogswell, Abhishek Das, Ramakrishna Vedantam, Devi Parikh, Dhruv Batra',
    year: 2017,
    category: 'Visual Saliency & Spatial Localization',
    description:
      'Uses gradients flowing into the final convolutional layer to produce coarse localization heatmaps highlighting image regions that strongly support a target class prediction.',
    relevance:
      'Widely adopted in medical imaging pipelines, directly informing my study of when spatial heatmaps align or fail to align with regions clinicians disagree upon.',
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
    category: 'Axiomatic Path Attribution',
    description:
      'Identifies sensitivity and implementation invariance axioms for attribution and derives Integrated Gradients by accumulating gradients along a straight-line path from baseline to input.',
    relevance:
      'Clarifies formal mathematical requirements for attribution methods, shaping how I think about baseline choices and attribution reliability in vision models.',
    url: 'https://arxiv.org/abs/1703.01365',
    authored: false,
  },
  {
    id: 'cbm',
    topicTag: 'Concept Bottleneck Models',
    filterGroup: 'Concepts & Faithfulness',
    title: 'Concept Bottleneck Models',
    authors: 'Pang Wei Koh, Thao Nguyen, Yew Siang Tang, Stephen Mussmann, Emma Pierson, Been Kim, Percy Liang',
    year: 2020,
    category: 'Concept-Based & Intervenable Architectures',
    description:
      'Constrains neural networks to predict human-defined intermediate concepts before predicting the final task label, allowing domain experts to inspect and intervene on concept activations.',
    relevance:
      'Highly relevant to medical AI decision support where clinicians reason in clinical concepts and may disagree on intermediate findings rather than only final diagnoses.',
    url: 'https://arxiv.org/abs/2007.04612',
    authored: false,
  },
  {
    id: 'tcav',
    topicTag: 'TCAV',
    filterGroup: 'Concepts & Faithfulness',
    title: 'Interpretability Beyond Feature Attribution: Quantitative Testing with Concept Activation Vectors (TCAV)',
    authors: 'Been Kim, Martin Wattenberg, Justin Gilmer, Carrie Cai, James Wexler, Fernanda Viégas, Rory Sayres',
    year: 2018,
    category: 'Directional Concept Sensitivity',
    description:
      'Quantifies how sensitive a trained model’s predictions are to user-defined high-level concepts represented as directional vectors in internal activation space.',
    relevance:
      'Demonstrates how model behavior can be audited using domain-meaningful concepts without retraining, guiding concept-level reliability checks in SURE.',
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
    category: 'Bayesian Uncertainty Quantification',
    description:
      'Shows that applying dropout at test time (Monte Carlo Dropout) provides a practical variational approximation to Bayesian inference for estimating predictive uncertainty in deep networks.',
    relevance:
      'Provides a foundational, computationally practical mechanism for quantifying epistemic uncertainty in my tri-signal research alongside multi-rater annotations.',
    url: 'https://arxiv.org/abs/1506.02142',
    authored: false,
  },
  {
    id: 'sanity-checks-saliency',
    topicTag: 'Sanity Checks for Saliency Maps',
    filterGroup: 'Concepts & Faithfulness',
    title: 'Sanity Checks for Saliency Maps',
    authors: 'Julius Adebayo, Justin Gilmer, Michael Muelly, Ian Goodfellow, Moritz Hardt, Been Kim',
    year: 2018,
    category: 'Explanation Auditing & Validity',
    description:
      'Demonstrates via model-parameter and data randomization tests that several popular saliency methods can act like edge detectors independent of learned weights or training labels.',
    relevance:
      'A turning point in my research philosophy: visually plausible explanations cannot be trusted unless audited for genuine model and label sensitivity.',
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
    category: 'Evaluation of Explanation Faithfulness',
    description:
      'Separates plausibility (how convincing an explanation looks to humans) from faithfulness (how accurately it reflects a model’s true reasoning) and establishes criteria for rigorous evaluation.',
    relevance:
      'Directly reinforces my core thesis that convincing accuracy or clean visual explanations do not guarantee reliability without explicit faithfulness tests.',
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
    category: 'Medical Imaging XAI Survey',
    description:
      'Comprehensive survey categorizing visual, textual, and example-based XAI techniques applied to medical image classification, evaluating clinical utility and open verification challenges.',
    relevance:
      'Maps the landscape of medical XAI and clarifies why combining clinical interpretability with uncertainty and rater disagreement remains an open necessity.',
    url: 'https://arxiv.org/abs/2112.01107',
    authored: false,
  },
];

export const VENTURES_SECTION_IDENTITY = {
  kicker: 'Incubation & Entrepreneurship',
  heading: 'From Research to Real-World Applications',
  subheading:
    'Exploring how research-driven ideas can become practical, reliable, and scalable technology.',
} as const;

export const PRAMANA_INITIATIVE = {
  name: 'PRAMANA',
  roleLabel: 'Startup & Venture Initiative · Pre-Traction Exploration',
  tagline: 'Evaluating whether an AI prediction should be trusted before an organization acts on it.',
  problem:
    'AI systems are increasingly used in important decision-making processes, but organizations often lack adequate mechanisms to assess the reliability and risks associated with their predictions.',
  opportunity:
    'Organizations need better ways to understand uncertainty, evaluate AI reliability, and make informed decisions about deploying AI systems.',
  vision:
    'Build technology that helps organizations evaluate AI systems beyond conventional accuracy metrics.',
  intendedUsers:
    'Applied ML teams, clinical/risk decision-support builders, and technical leaders operating models where silent high-confidence errors carry operational or human cost.',
  productDirection:
    'Translating research into pre-deployment and runtime reliability assessment layers that flag uncertain or ambiguous predictions before automated decisions execute.',
  developmentFocus: [
    'AI reliability evaluation',
    'Uncertainty assessment',
    'Model risk evaluation',
    'Explainability and interpretability',
    'Responsible AI deployment',
    'Practical integration into existing AI workflows',
  ],
  disclaimer:
    'Evolving entrepreneurial initiative in early research-to-product incubation—currently focused on problem validation and technical architecture rather than commercial deployment or external funding.',
} as const;

export const SURE_INITIATIVE = {
  shortName: 'SURE',
  fullName: 'System for Uncertainty and Reliability Evaluation',
  roleLabel: 'Independent Software & Technical Framework · Software IP Exploration',
  distinctionNote:
    'SURE is a distinct software and technical initiative exploring structured reliability evaluation primitives—separate from Pramana as a broader venture. Related software architecture and intellectual property concepts are under active technical development (no granted patent or approved IP is claimed).',
  pillars: [
    {
      id: 'architecture',
      title: 'Software Architecture',
      phase: 'Modular Core',
      summary:
        'Decoupled evaluation engine separating model adapters, uncertainty estimators, rater-variance analyzers, and policy rules into composable interfaces.',
      specifications: [
        'Framework-agnostic adapter layer accepting logits, embeddings, or ensemble outputs without modifying upstream training weights.',
        'Isolated evaluation core enabling repeatable offline audits and lightweight runtime verification hooks.',
      ],
    },
    {
      id: 'technical-design',
      title: 'Technical Design',
      phase: 'Schema & Contracts',
      summary:
        'Typed evaluation contracts returning structured prediction, dispersion, ambiguity, and attribution-consistency vectors for every evaluated input.',
      specifications: [
        'Strict separation between point predictions, epistemic/aleatoric uncertainty bounds, and multi-rater entropy indicators.',
        'Deterministic report schemas engineered for machine consumption and human audit logs.',
      ],
    },
    {
      id: 'evaluation-pipeline',
      title: 'Evaluation Pipeline',
      phase: 'Tri-Signal Flow',
      summary:
        'Sequential diagnostic pipeline scoring calibration quality, OOD sensitivity, explanation faithfulness, and selective abstention thresholds.',
      specifications: [
        'Stage 1: Ingest model outputs, auxiliary passes, and annotation priors -> Stage 2: Compute uncertainty & disagreement diagnostics.',
        'Stage 3: Aggregate reliability posture -> Stage 4: Emit accept, flag, or escalate-to-human decision signals.',
      ],
    },
    {
      id: 'model-integration',
      title: 'Model Integration',
      phase: 'Adapter Interface',
      summary:
        'Lightweight integration wrappers designed for PyTorch inference graphs, FastAPI services, and REST prediction pipelines.',
      specifications: [
        'Zero invasive lock-in: connects alongside existing model endpoints via JSON/tensor payloads or sidecar hooks.',
        'Supports tabular risk models, computer vision classifiers, and multi-rater medical imaging pipelines.',
      ],
    },
    {
      id: 'reliability-assessment',
      title: 'Reliability Assessment',
      phase: 'Beyond Accuracy',
      summary:
        'Evaluates whether model predictions hold under boundary ambiguity, class imbalance, and dataset shift rather than relying on aggregate accuracy.',
      specifications: [
        'Tracks selective accuracy vs. coverage curves to quantify abstention trade-offs.',
        'Identifies overconfident failure pockets masked by headline validation metrics.',
      ],
    },
    {
      id: 'uncertainty-analysis',
      title: 'Uncertainty Analysis',
      phase: 'Dispersion Engine',
      summary:
        'Separates model ignorance (epistemic uncertainty) from inherent label noise or expert disagreement (aleatoric / multi-rater ambiguity).',
      specifications: [
        'Supports Monte Carlo sampling, deep-ensemble variance, and calibrated probability diagnostics.',
        'Maps high-confidence + high-disagreement regions for targeted human escalation.',
      ],
    },
    {
      id: 'testing-verification',
      title: 'Testing & Verification',
      phase: 'Deterministic Checks',
      summary:
        'Automated test harnesses validating numerical invariants, calibration bounds, and regression stability across evaluation releases.',
      specifications: [
        'Unit verification of entropy, calibration, and sanity-check primitives under synthetic edge inputs.',
        'Reproducible seed-locked benchmark runs separating verified behavior from experimental hypotheses.',
      ],
    },
    {
      id: 'security-scalability',
      title: 'Security & Scalability',
      phase: 'Deployment Posture',
      summary:
        'Stateless worker design prioritizing data minimization, input schema validation, and bounded-latency batch evaluation.',
      specifications: [
        'Strict payload validation and separation of sensitive evaluation inputs from diagnostic summaries.',
        'Horizontally scalable stateless evaluation stages suited for asynchronous or batched workloads.',
      ],
    },
  ] satisfies SurePillar[],
} as const;

export const INCUBATION_JOURNEY: IncubationMilestone[] = [
  {
    step: 1,
    title: 'Identification of a Real-World Problem',
    status: 'Completed',
    summary:
      'Observed across medical and high-stakes ML workflows that high test accuracy fails to prevent overconfident errors on ambiguous inputs.',
  },
  {
    step: 2,
    title: 'Research & Technical Exploration',
    status: 'Completed',
    summary:
      'Synthesized foundational literature across XAI faithfulness, Bayesian uncertainty, and multi-rater disagreement to frame core gaps.',
  },
  {
    step: 3,
    title: 'Concept Development',
    status: 'Completed',
    summary:
      'Defined the three-signal reliability model (Prediction, Uncertainty, Expert Disagreement) and articulated Pramana and SURE.',
  },
  {
    step: 4,
    title: 'Product Architecture & System Design',
    status: 'In Progress',
    summary:
      'Designing SURE’s decoupled adapter, diagnostic evaluation pipeline, and structured output schemas.',
  },
  {
    step: 5,
    title: 'Prototype Development',
    status: 'In Progress',
    summary:
      'Building modular Python/FastAPI verification primitives and reproducible benchmark scripts for controlled multi-rater evaluation.',
  },
  {
    step: 6,
    title: 'Incubation & Entrepreneurial Development',
    status: 'In Progress',
    summary:
      'Refining Pramana’s problem positioning, software intellectual property scope, and developer workflow fit without premature commercial claims.',
  },
  {
    step: 7,
    title: 'Future Commercialization Roadmap',
    status: 'Planned',
    summary:
      'Dependent on completing empirical validation, stabilizing prototype benchmarks, and conducting technical pilot evaluations.',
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
