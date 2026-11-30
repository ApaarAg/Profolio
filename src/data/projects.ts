export interface FlagshipPipelineStage {
  title: string;
  desc: string;
}

export interface FlagshipProject {
  id: string;
  title: string;
  shortDomain: string;
  domain: string;
  desc: string;
  why: string;
  solved: string;
  stack: string;
  img: string;
  alt: string;
  liveUrl: string;
  hostLabel: string;
  repoUrl: string;
  pipeline: FlagshipPipelineStage[];
}

export interface ArchiveBuild {
  id: string;
  title: string;
  subtitle: string;
  meta: string;
  desc: string;
  proof: string;
  img: string;
  alt: string;
  liveUrl: string;
  hostLabel: string;
  repoUrl: string;
}

export interface LightboxItem {
  title: string;
  hostLabel: string;
  liveUrl: string;
  img: string;
  alt: string;
}

export type CvFilterKey = 'all' | 'education' | 'skills' | 'projects' | 'mindset';

export const FLAGSHIP_PROJECTS: FlagshipProject[] = [
  {
    id: 'ecosonic',
    title: 'ECOsonic-',
    shortDomain: 'Bioacoustic ML',
    domain: 'Acoustic Ecology, Audio ML',
    desc: 'Production bioacoustic intelligence platform pairing BirdNET+ V3.0 acoustic neural networks with an asynchronous FastAPI worker and a React 19 observatory for real-time bird detection and habitat disturbance analysis.',
    why: 'I wanted to take acoustic ML beyond clean lab notebooks and build a live observatory that parses messy real-world field audio end to end.',
    solved:
      'Built a single-process async FastAPI pipeline handling spectrogram chunking, BirdNET+ V3.0 scoring, GPS context, and persisted review queues without heavy broker setup.',
    stack: 'TypeScript, React 19, FastAPI, BirdNET+ V3.0',
    img: '/assets/projects/ecosonic.png',
    alt: 'Live capture of ECOsonic bioacoustic platform on Vercel',
    liveUrl: 'https://ecosonic-frontend.vercel.app',
    hostLabel: 'ecosonic-frontend.vercel.app',
    repoUrl: 'https://github.com/ApaarAg/ECOsonic-',
    pipeline: [
      {
        title: 'Audio Ingestion',
        desc: 'WAV, MP3, FLAC, and live mic streams normalized via FFmpeg worker.',
      },
      {
        title: 'BirdNET+ V3.0 Inference',
        desc: 'Species detection and confidence scoring with geolocation and date context.',
      },
      {
        title: 'FastAPI Job Manager',
        desc: 'Single-process async queue tracking persisted bioacoustic analyses.',
      },
      {
        title: 'React 19 Observatory',
        desc: 'Interactive acoustic memory, habitat monitoring, and review views.',
      },
    ],
  },
  {
    id: 'roomai',
    title: 'RoomAI',
    shortDomain: '3D Spatial AI',
    domain: '3D Spatial AI, Scene Reconstruction',
    desc: 'Single-view indoor spatial perception system combining YOLO11s detection, pinhole camera-ray unprojection, and Depth Anything V2 to turn indoor room photos into interactive 3D scenes and point clouds.',
    why: 'Turning one ordinary room photo into navigable 3D geometry felt magical, so I challenged myself to connect detection, rays, and metric depth into one pipeline.',
    solved:
      'Decoupled static Next.js exhibition UI from FastAPI reconstruction services while anchoring 2D detections onto Depth Anything V2 metric rays.',
    stack: 'Python, Next.js, FastAPI, YOLO11s, Depth Anything V2',
    img: '/assets/projects/roomai.png',
    alt: 'Live capture of RoomAI 3D spatial reconstruction interface on Vercel',
    liveUrl: 'https://room-ai-ruddy-delta.vercel.app',
    hostLabel: 'room-ai-ruddy-delta.vercel.app',
    repoUrl: 'https://github.com/ApaarAg/RoomAI',
    pipeline: [
      {
        title: 'YOLO11s Perception',
        desc: '800px indoor scene object detection with calibrated class confidences.',
      },
      {
        title: 'Camera-Ray Unprojection',
        desc: 'Pinhole perspective projection mapping 2D detections onto nominal depth.',
      },
      {
        title: 'Metric Depth Estimation',
        desc: 'Depth Anything V2 dense reconstruction exporting PLY and glTF 2.0 assets.',
      },
      {
        title: 'Interactive 3D Exhibition',
        desc: 'Decoupled Next.js interface showcasing pipeline behavior and evaluation.',
      },
    ],
  },
  {
    id: 'aftermathvision',
    title: 'AftermathVision',
    shortDomain: 'Satellite Vision',
    domain: 'Satellite Computer Vision, Disaster Intelligence',
    desc: 'Audited Siamese deep learning benchmark and inference system evaluating paired pre- and post-disaster satellite imagery on the xBD dataset to classify structural building damage into four severity levels.',
    why: 'Satellite disaster triage needs reliable benchmarks—I built this to measure damage severity cleanly across 52,138 paired crops rather than cherry-picking examples.',
    solved:
      'Frozen 52,138-crop test manifest with strict 35% context-crop isolation so Siamese evaluation cannot overfit or leak regional imagery.',
    stack: 'Python, PyTorch, Siamese CNN, FastAPI, OpenCV',
    img: '/assets/projects/aftermathvision.png',
    alt: 'Live capture of AftermathVision satellite damage assessment app on Vercel',
    liveUrl: 'https://aftermath-vision.vercel.app',
    hostLabel: 'aftermath-vision.vercel.app',
    repoUrl: 'https://github.com/ApaarAg/AftermathVision',
    pipeline: [
      {
        title: 'Pre & Post Image Pairing',
        desc: 'Aligned satellite building crops with 35% surrounding spatial context.',
      },
      {
        title: 'Siamese PyTorch Encoder',
        desc: 'Shared weights extract pre- and post-disaster structural representations.',
      },
      {
        title: '4-Class Damage Classifier',
        desc: 'Distinguishes no damage, minor, major, and destroyed structures.',
      },
      {
        title: 'Audited Inference API',
        desc: 'Typed src/inference package and FastAPI endpoint validated on xBD.',
      },
    ],
  },
  {
    id: 'comic',
    title: 'Comic (Laila Starr)',
    shortDomain: 'Graphic Novel Web',
    domain: 'Interactive Graphic Novel, Web Choreography',
    desc: "Storyverse 4.0 adapts Chapter 1 of Ram V & Filipe Andrade's The Many Deaths of Laila Starr into a scroll-directed cinematic web comic with a 2.5D parallax stage and synchronized audio.",
    why: 'I love graphic novels and wanted to prove web engineering can carry pacing, camera direction, and sound with the same emotional weight as print.',
    solved:
      'Authored an immutable storyboard timeline orchestrating pinned 100vh camera pans, layered 2.5D depth planes, and Web Audio ambience.',
    stack: 'HTML, Scroll Timeline Engine, 2.5D Parallax Camera, Web Audio',
    img: '/assets/projects/comic.png',
    alt: 'Live capture of Storyverse 4.0 Laila Starr interactive graphic novel on Vercel',
    liveUrl: 'https://comic-sepia.vercel.app',
    hostLabel: 'comic-sepia.vercel.app',
    repoUrl: 'https://github.com/ApaarAg/Comic',
    pipeline: [
      {
        title: '100vh Virtual Camera Stage',
        desc: 'Pinned viewport directs 2.5D parallax depth and continuous camera scaling.',
      },
      {
        title: 'StoryDirectorTimeline',
        desc: 'Immutable timeline drives speech bubbles, panel reveals, and pacing.',
      },
      {
        title: 'Synchronized Web Audio',
        desc: 'Chapter-aware ambient soundscape, narration voiceover, and mixer controls.',
      },
      {
        title: 'Editorial Scene Explorer',
        desc: 'Interactive skyline markers, plate inspection, and scene progress scrubber.',
      },
    ],
  },
];

export const ARCHIVE_BUILDS: ArchiveBuild[] = [
  {
    id: 'sonicdna-2',
    title: 'SonicDNA-2',
    subtitle: 'SonicDNA-2 (Sonic DNA)',
    meta: 'Sonic DNA · Python & Audio ML',
    desc: 'Full-stack music identity & taste recommender translating listening preferences into latent audio genomes and track discovery.',
    proof:
      'Track-graph embedding ranker, adaptive calibration flow & Spotify OAuth pipeline (Python, Track Graph, HTML/JS).',
    img: '/assets/projects/sonicdna-2.png',
    alt: 'Live capture of Sonic DNA on Vercel',
    liveUrl: 'https://sonic-dna-2.vercel.app',
    hostLabel: 'sonic-dna-2.vercel.app',
    repoUrl: 'https://github.com/ApaarAg/SonicDNA-2',
  },
  {
    id: 'cardioinsight',
    title: 'CardioInsight',
    subtitle: 'CardioInsight (CardioAI)',
    meta: 'CardioAI · Clinical ML & SHAP',
    desc: 'Clinical decision support platform scoring cardiovascular risk across 13 patient biomarkers with local biomarker explanations.',
    proof:
      'Replaced black-box predictions with SHAP feature attribution & AHA risk stratification (Python, Ensemble ML, Web).',
    img: '/assets/projects/cardioinsight.png',
    alt: 'Live capture of CardioAI clinical decision support on Vercel',
    liveUrl: 'https://cardio-insight-six.vercel.app',
    hostLabel: 'cardio-insight-six.vercel.app',
    repoUrl: 'https://github.com/ApaarAg/CardioInsight',
  },
  {
    id: 'customer-churn',
    title: 'Customer-churn',
    subtitle: 'Customer-churn (Celestial AI)',
    meta: 'Celestial AI · ROC-AUC 0.942',
    desc: 'Interactive telecom churn intelligence app simulating contract, tenure, and billing profiles to flag attrition risk in real time.',
    proof:
      'Telco data cleaning pipeline, serialized Scikit-learn inference API & driver simulator (Python, FastAPI/Flask, Web).',
    img: '/assets/projects/customer-churn.png',
    alt: 'Live capture of Celestial AI Churn Intelligence on Vercel',
    liveUrl: 'https://customer-churn-kappa.vercel.app',
    hostLabel: 'customer-churn-kappa.vercel.app',
    repoUrl: 'https://github.com/ApaarAg/Customer-churn',
  },
];

export const CV_FILTERS: Array<{ id: CvFilterKey; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'education', label: 'Education' },
  { id: 'skills', label: 'Technical Stack' },
  { id: 'projects', label: 'Flagship Builds' },
  { id: 'mindset', label: 'Mindset & Vision' },
];

export function buildCvSummaryText(): string {
  return [
    'APAAR AGARWAL — B.Tech Computer Science (Batch of 2024-2028) | AI & Machine Learning',
    'GitHub: https://github.com/ApaarAg | Vercel: https://vercel.com/apaarags-projects | Email: apaaragarwal117@gmail.com',
    '',
    'ABOUT & MINDSET:',
    '- Daily Improvement: Thousands may be better today, so I work on myself daily to keep closing the gap.',
    '- Company Vision: Aiming to build my own company by finding top specialists in their fields and getting them to work together in sync without conflict.',
    '',
    'RESEARCH & ENTREPRENEURIAL INITIATIVES:',
    '- Research Direction: Explainable AI (XAI), Uncertainty Quantification & Multi-Rater Learning ("Prediction, Model Uncertainty and Rater Disagreement").',
    '- Pramana: Evolving startup initiative exploring practical AI reliability & risk evaluation beyond raw accuracy.',
    '- SURE (System for Uncertainty and Reliability Evaluation): Distinct software framework initiative investigating uncertainty & audit pipelines.',
    '',
    'FLAGSHIP GITHUB + VERCEL DEPLOYMENTS:',
    '- ECOsonic- (TypeScript, React 19, FastAPI, BirdNET+ V3.0): https://ecosonic-frontend.vercel.app',
    '- RoomAI (Python, Next.js, YOLO11s, Depth Anything V2): https://room-ai-ruddy-delta.vercel.app',
    '- AftermathVision (Python, PyTorch Siamese CNN, xBD Satellite): https://aftermath-vision.vercel.app',
    '- Comic / Storyverse 4.0 (2.5D Parallax Graphic Novel Web): https://comic-sepia.vercel.app',
    '',
    'SELECTED ARCHIVE DEPLOYMENTS: SonicDNA-2, CardioInsight, Customer-churn',
    '',
    'SKILLS:',
    '- AI/ML: PyTorch, TensorFlow, Scikit-learn, OpenCV, Siamese Networks, Spatial/Acoustic ML, PyTorch Geometric',
    '- Languages: Python, TypeScript, JavaScript, C++, SQL, NumPy, Pandas',
    '- Engineering & Deployments: FastAPI, Next.js, React, Node.js, Express, REST APIs, Git, Vercel',
  ].join('\n');
}

export function findLightboxItem(id: string): LightboxItem | null {
  const flagship = FLAGSHIP_PROJECTS.find((item) => item.id === id);
  if (flagship) {
    return {
      title: flagship.title,
      hostLabel: flagship.hostLabel,
      liveUrl: flagship.liveUrl,
      img: flagship.img,
      alt: flagship.alt,
    };
  }
  const archive = ARCHIVE_BUILDS.find((item) => item.id === id);
  if (archive) {
    return {
      title: archive.subtitle,
      hostLabel: archive.hostLabel,
      liveUrl: archive.liveUrl,
      img: archive.img,
      alt: archive.alt,
    };
  }
  return null;
}

export function isCvRowVisible(rowKey: Exclude<CvFilterKey, 'all'>, filter: CvFilterKey): boolean {
  return filter === 'all' || rowKey === filter;
}
