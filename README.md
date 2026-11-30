# Apaar Agarwal — AI Systems, Research & Ventures Portfolio

Personal portfolio and research showcase for **Apaar Agarwal** (`B.Tech Computer Science, Batch of 2024-2028`), presenting AI engineering flagship builds deployed on Vercel, ongoing research on Explainable AI and multi-rater uncertainty, entrepreneurial initiatives (**PRAMANA** and **SURE**), an interactive 4-step branding process breakdown, and a filterable Curriculum Vitae.

---

## Sections & Interactive Features

- **Hero & Fluid Portrait Reveal** (`#home`): Editorial paper-and-darkroom split hero featuring an interactive, pointer-driven organic SVG fluid mask around the portrait alongside key engineering metrics.
- **About & Founder Principles** (`#about`): Personal engineering manifesto, team leadership philosophy, and daily craft ledger.
- **Research & Curated Literature** (`#research`): Explores *"How can we determine when an AI model's prediction should be trusted?"* through an interactive three-signal diagnostic (**Prediction**, **Model Uncertainty**, **Expert Disagreement**), a 9-stage expandable study accordion, and a filterable curated library of 10 foundational XAI, faithfulness, and Bayesian uncertainty papers.
- **Incubation & Entrepreneurship** (`#ventures`):
  - **PRAMANA**: Entrepreneurial initiative centered on AI reliability, uncertainty assessment, and responsible deployment.
  - **SURE** (*System for Uncertainty and Reliability Evaluation*): Interactive 8-pillar technical architecture explorer.
  - **Incubation Journey**: 7-stage visual progression distinguishing completed, active, and planned milestones.
- **Our Process** (`#process`): Interactive 4-phase branding methodology (**01. Discovery**, **02. Strategy**, **03. Design**, **04. Deployment**) with animated stage schematics, direction-aware transitions, deliverable ledgers, and effort breakdown bars.
- **Flagship Builds & Earlier Explorations** (`#projects`): Interactive exhibition showcase and fullscreen preview lightbox for live Vercel deployments (`ECOsonic-`, `RoomAI`, `AftermathVision`, `Comic`) and vetted exploratory apps (`SonicDNA-2`, `CardioInsight`, `Customer-churn`).
- **Curriculum Vitae** (`#cv`): Filterable CV sections with one-click plain-text summary copy.
- **Contact Me & Ask AI** (`#contact` + Modal / Floating `Ask AI` Trigger): Server-backed contact form (`POST /api/contact`) with validation, reference receipt, and `mailto:` fallback alongside the embedded and fullscreen (`Cmd+K`) `/api/chat` Gemini AI assistant.
- **Motion, Cursor & Scroll Craft**:
  - Custom `EditorialCursor` reticle (`Inspect`, `↗`, heading loupe, and magnetic CTA pull on fine-pointer desktops; suppressed inside the hero fluid portrait stage and on reduced motion / narrow screens).
  - Scroll-linked hero parallax depth, top `ScrollProgressRail`, scroll-velocity `ScrollKineticRibbon`, and circular `ScrollDepthOrb` back-to-top indicator.
  - Specular sheen and hairline underline hover feedback across display and section headings.

---

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite 8, Tailwind CSS v4
- **UI & Motion**: `motion` (`motion/react`), `@radix-ui/react-tabs`, `@radix-ui/react-accordion`, `@radix-ui/react-dialog`, `lucide-react`
- **Backend**: Express (`server.ts`) with `@google/genai` proxy endpoint (`/api/chat`)
- **Testing**: Node.js built-in test runner (`node:test` + `node:assert/strict`) executed via `tsx`

---

## Repository Structure

```text
├── index.html                  # Document shell, base design tokens, Hero & About markup
├── server.ts                   # Express server + Vite middleware + /api/chat route
├── .env.example                # Environment variable template
├── package.json                # Scripts and dependencies
└── src/
    ├── main.tsx                # React client entry point
    ├── App.tsx                 # Portal orchestration, global dialogs, cursor & scroll layers
    ├── index.css               # Global Tailwind v4, interactive widgets, Process & heading styles
    ├── fluidHeroController.ts  # Hero fluid portrait canvas + SVG clip-path controller
    ├── heroEnhancer.ts         # Hero entrance stagger, KPI tickers, scroll parallax & nav scroll-spy
    ├── components/
    │   ├── ResearchSection.tsx
    │   ├── VenturesSection.tsx
    │   ├── ProcessSection.tsx
    │   ├── FlagshipProjectsSection.tsx
    │   ├── CvSection.tsx
    │   ├── PortfolioDialogs.tsx
    │   └── ui/
    │       ├── MotionPrimitives.tsx
    │       ├── EditorialCursor.tsx
    │       └── ScrollEffects.tsx
    ├── data/
    │   ├── researchAndVentures.ts (+ .test.ts)
    │   ├── process.ts (+ .test.ts)
    │   └── projects.ts (+ .test.ts)
    └── utils/
        ├── cursorAndScroll.ts (+ .test.ts)
        ├── fluidReveal.ts (+ .test.ts)
        ├── portfolioChat.ts (+ .test.ts)
        └── orvanteMath.ts (+ .test.ts)
```

---

## Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env` and set your Gemini API key if using the portfolio terminal chat endpoint:

```bash
cp .env.example .env
```

| Variable | Description |
| :--- | :--- |
| `GEMINI_API_KEY` | Server-side API key used by `/api/chat` in `server.ts`. |
| `APP_URL` | Hosted application URL for self-referential links. |

### 3. Run Locally

Starts Express + Vite middleware on `http://localhost:3000`:

```bash
npm run dev
```

### 4. Build, Lint & Test

```bash
# TypeScript type-check
npm run lint

# Production Vite build
npm run build

# Run unit tests
npx tsx --test \
  src/data/process.test.ts \
  src/data/researchAndVentures.test.ts \
  src/data/projects.test.ts \
  src/utils/cursorAndScroll.test.ts \
  src/utils/fluidReveal.test.ts \
  src/utils/portfolioChat.test.ts

# Start production server after build
npm start
```
