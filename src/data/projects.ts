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
    desc: 'Bioacoustic platform pairing BirdNET+ V3.0 with FastAPI and React 19 for live bird detection and habitat analysis.',
    why: 'Move acoustic ML out of notebooks into a live tool for noisy field audio.',
    solved: 'Built an async FastAPI worker for chunking, BirdNET+ scoring, GPS tagging, and review queues.',
    stack: 'TypeScript, React 19, FastAPI, BirdNET+ V3.0',
    img: '/assets/projects/ecosonic.png',
    alt: 'Live capture of ECOsonic bioacoustic platform on Vercel',
    liveUrl: 'https://ecosonic-frontend.vercel.app',
    hostLabel: 'ecosonic-frontend.vercel.app',
    repoUrl: 'https://github.com/ApaarAg/ECOsonic-',
    pipeline: [
      {
        title: 'Audio Ingestion',
        desc: 'WAV, MP3, FLAC, and live mic streams normalized via FFmpeg.',
      },
      {
        title: 'BirdNET+ V3.0 Inference',
        desc: 'Species scoring with geolocation and date context.',
      },
      {
        title: 'FastAPI Job Manager',
        desc: 'Async queue tracking persisted bioacoustic analyses.',
      },
      {
        title: 'React 19 Observatory',
        desc: 'Acoustic memory, habitat tracking, and review dashboard.',
      },
    ],
  },
  {
    id: 'roomai',
    title: 'RoomAI',
    shortDomain: '3D Spatial AI',
    domain: '3D Spatial AI, Scene Reconstruction',
    desc: 'Single-view indoor perception pipeline turning room photos into 3D scenes via YOLO11s, camera rays, and Depth Anything V2.',
    why: 'Challenge myself to reconstruct navigable 3D room geometry from one ordinary photo.',
    solved: 'Decoupled Next.js UI from FastAPI reconstruction while anchoring detections onto metric rays.',
    stack: 'Python, Next.js, FastAPI, YOLO11s, Depth Anything V2',
    img: '/assets/projects/roomai.png',
    alt: 'Live capture of RoomAI 3D spatial reconstruction interface on Vercel',
    liveUrl: 'https://room-ai-ruddy-delta.vercel.app',
    hostLabel: 'room-ai-ruddy-delta.vercel.app',
    repoUrl: 'https://github.com/ApaarAg/RoomAI',
    pipeline: [
      {
        title: 'YOLO11s Perception',
        desc: '800px indoor object detection with calibrated scores.',
      },
      {
        title: 'Camera-Ray Unprojection',
        desc: 'Pinhole projection mapping 2D boxes onto depth rays.',
      },
      {
        title: 'Metric Depth Estimation',
        desc: 'Depth Anything V2 exporting PLY and glTF 2.0 assets.',
      },
      {
        title: 'Interactive 3D Exhibition',
        desc: 'Next.js UI showcasing reconstruction stages and metrics.',
      },
    ],
  },
  {
    id: 'aftermathvision',
    title: 'AftermathVision',
    shortDomain: 'Satellite Vision',
    domain: 'Satellite Computer Vision, Disaster Intelligence',
    desc: 'Audited Siamese CNN benchmark classifying four structural damage levels across paired xBD pre/post-disaster satellite crops.',
    why: 'Evaluate disaster damage reliably across 52,138 crops instead of cherry-picking examples.',
    solved: 'Froze a 52,138-crop test manifest with 35% context-crop isolation to prevent leakage.',
    stack: 'Python, PyTorch, Siamese CNN, FastAPI, OpenCV',
    img: '/assets/projects/aftermathvision.png',
    alt: 'Live capture of AftermathVision satellite damage assessment app on Vercel',
    liveUrl: 'https://aftermath-vision.vercel.app',
    hostLabel: 'aftermath-vision.vercel.app',
    repoUrl: 'https://github.com/ApaarAg/AftermathVision',
    pipeline: [
      {
        title: 'Pre & Post Pairing',
        desc: 'Aligned satellite crops with 35% spatial context.',
      },
      {
        title: 'Siamese PyTorch Encoder',
        desc: 'Shared weights comparing pre- and post-disaster features.',
      },
      {
        title: '4-Class Classifier',
        desc: 'Separates intact, minor, major, and destroyed structures.',
      },
      {
        title: 'Audited Inference API',
        desc: 'Typed Python package and FastAPI endpoint validated on xBD.',
      },
    ],
  },
  {
    id: 'comic',
    title: 'Comic (Laila Starr)',
    shortDomain: 'Graphic Novel Web',
    domain: 'Interactive Graphic Novel, Web Choreography',
    desc: "Scroll-directed adaptation of The Many Deaths of Laila Starr Ch. 1 using a 2.5D parallax camera and synced Web Audio.",
    why: 'Prove web engineering can match print pacing, camera work, and atmosphere.',
    solved: 'Built an immutable timeline driving 100vh camera pans, 2.5D depth planes, and audio.',
    stack: 'HTML, Scroll Timeline Engine, 2.5D Parallax Camera, Web Audio',
    img: '/assets/projects/comic.png',
    alt: 'Live capture of Storyverse 4.0 Laila Starr interactive graphic novel on Vercel',
    liveUrl: 'https://comic-sepia.vercel.app',
    hostLabel: 'comic-sepia.vercel.app',
    repoUrl: 'https://github.com/ApaarAg/Comic',
    pipeline: [
      {
        title: '100vh Camera Stage',
        desc: 'Pinned viewport directing 2.5D parallax and camera scale.',
      },
      {
        title: 'StoryDirectorTimeline',
        desc: 'Immutable timeline driving bubbles, reveals, and pacing.',
      },
      {
        title: 'Synced Web Audio',
        desc: 'Chapter-aware ambience, voiceover, and mixer controls.',
      },
      {
        title: 'Scene Explorer',
        desc: 'Skyline markers, plate inspection, and progress scrubber.',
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
    desc: 'Music taste profiler mapping listening habits to latent audio embeddings.',
    proof: 'Track-graph ranker, calibration flow & Spotify OAuth (Python, Graph ML).',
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
    desc: 'Cardiovascular risk scorer across 13 biomarkers with SHAP explanations.',
    proof: 'SHAP feature attribution & AHA risk tiers (Python, Ensemble ML).',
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
    desc: 'Telecom churn predictor simulating contract and billing risk in real time.',
    proof: 'Data pipeline, Scikit-learn API & driver simulator (Python, Flask/FastAPI).',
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
    'APAAR AGARWAL — B.Tech Computer Science (Batch of 2024-2028) | AI & ML',
    'GitHub: https://github.com/ApaarAg | Vercel: https://vercel.com/apaarags-projects | Email: apaaragarwal117@gmail.com',
    '',
    'MINDSET:',
    '- Daily edge: Thousands are ahead today; daily focused work closes the gap.',
    '- Founder goal: Build a company uniting top specialists in sync without conflict.',
    '',
    'RESEARCH & VENTURES:',
    '- Research: Explainable AI (XAI), Uncertainty Quantification & Multi-Rater Disagreement.',
    '- Pramana: Early venture exploring AI reliability beyond raw accuracy.',
    '- SURE: Modular uncertainty & reliability evaluation software framework.',
    '',
    'FLAGSHIP BUILDS:',
    '- ECOsonic- (TypeScript, React 19, FastAPI, BirdNET+ V3.0): https://ecosonic-frontend.vercel.app',
    '- RoomAI (Python, Next.js, YOLO11s, Depth Anything V2): https://room-ai-ruddy-delta.vercel.app',
    '- AftermathVision (Python, PyTorch Siamese CNN, xBD): https://aftermath-vision.vercel.app',
    '- Comic / Storyverse 4.0 (2.5D Parallax Graphic Novel): https://comic-sepia.vercel.app',
    '',
    'ARCHIVE: SonicDNA-2, CardioInsight, Customer-churn',
    'STACK: PyTorch, TensorFlow, Scikit-learn, Python, TypeScript, FastAPI, Next.js, React, Vercel',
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
