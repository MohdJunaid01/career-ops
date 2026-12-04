# Career Ops

A weekly career companion for students. Start from the homepage, complete a 3-step onboarding flow, compare tailored career paths, and turn your chosen path into a realistic weekly study schedule.

The study-planner interface was refined using [Unslop by Damir Sokolovsky](https://github.com/heydamir/unslop/tree/main/skills/unslop), licensed under CC BY 4.0.

## Chosen Vertical

**Student Career Intelligence & Adaptive Weekly Study Planning** — spanning **Class 10** high school stream exploration (PCM, PCB, Commerce) through **Bachelor's** (1st Year to Final Year) and **Recent Graduate** pathways across **Engineering**, **Medicine** (non-clinical education and career preparation only), and **Commerce**.

## Screenshots

### Homepage & Interactive Simulator
![Career Ops Homepage](docs/screenshots/home.png)

### Animated Left Navigation (GSAP StaggeredMenu)
![Animated Left Navigation](docs/screenshots/navigation.png)

### Compare Career Paths
![Compare Career Paths](docs/screenshots/career-paths.png)

### This Week Study Planner
![This Week Study Planner](docs/screenshots/this-week.png)

### Interactive Roadmap & Skill Tree (React Flow)
![Roadmap Skill Tree](docs/screenshots/roadmap.png)

### Student Digital Twin
![Student Digital Twin](docs/screenshots/digital-twin.png)

## Approach and Logic

1. **Deterministic Core + Optional Labeled AI**: Career path fit scoring, prerequisite-gated roadmaps, and weekly task scheduling run deterministically (`src/lib/weekly-plan.ts`, `src/lib/domain-config.ts`, `src/lib/workspace-state.ts`). When local Antigravity CLI (`agy`) or Gemini is enabled, AI enrichment is clearly labeled and schema-validated with Zod; failures never fabricate output or disguise fallback data as live AI.
2. **Hour-Budgeted Weekly Planning**: Each roadmap milestone decomposes into 1-hour actionable tasks (`getWeeklyTasks`) capped at the student's available weekly hours (and at most 5 upcoming sessions in **This Week**), gated by prerequisite milestone completion.
3. **Approval-Gated Schedule Revisions**: Changing weekly availability (e.g., `6h → 3h` during exam weeks) generates a preview showing which tasks stay this week and which defer, requiring explicit approval (`Apply changes`) before updating the active plan while preserving all completed work.
4. **Evidence-Backed Progress**: The 5-tab **Roadmap** separates **Overview** (interactive prerequisite skill tree), **Skills** (evidence matrix), **Projects** (public GitHub repo URL validation + rubric evaluation), **Certifications** (local evidence attachment + review/confirm workflow), and **Coursework** (subject credits, grades, and GPA on a 4.0 scale).

## How the Solution Works

1. **Homepage → Get Started**: A product landing page with a type-in headline, **Get Started** CTA, sample presets, and an interactive study-week simulator across Engineering, Medicine, and Commerce.
2. **4-Step Progressive Onboarding**: Collects academic stage, pathway/stream (with Class 10 stream branching and one-click **Change Stream** support), interests, existing skills, weekly study hours (`2–50h`), planning horizon (`4–24` weeks), and budget tier (`$0 / Free only`, `Low (< $25/mo)`, `Flexible`).
3. **Career Paths**: Compares three ranked paths with fit scores, rationale, prerequisites, time estimates, and trade-offs. Selecting a path generates a milestone roadmap and lands on **This Week**.
4. **This Week & Check-in**: Displays a visual hours budget (`logged`, `planned`, `open`), the single highest-priority next task, a weekly checklist, and a **Check in** form to propose and approve/decline availability revisions.
5. **Opportunities**: Separates **Events** (filterable ideathons, hackathons, and case challenges clearly labeled as sample events) and **Jobs & Internships** (stage/domain-filtered curated official sources, with optional Gemini live deadline grounding when configured).

## Assumptions Made

- **Browser-local persistence**: Student profiles, task progress, revision history, coursework, and evidence drafts persist locally in `localStorage` (`careerops.workspace.v1` and `careerops.onboarding.v1`) so zero account setup or database provisioning is required.
- **1-hour task granularity**: Weekly tasks are modeled as 1-hour units (`milestone.estimatedHours` blocks) with a max display of 5 tasks in the active **This Week** view to avoid cognitive overload.
- **Non-clinical boundary for Medicine**: All Medicine presets, recommendations, and roadmaps focus strictly on pre-clinical education, study habits, and career milestones—never clinical or medical advice.
- **Honest opportunity listings**: Curated official links and sample events are never padded with invented live deadlines.
- **Local-only CLI credentials**: `CAREER_OPS_ENABLE_LOCAL_AGY=1` is restricted to local development and automatically blocked on serverless runtimes (such as Vercel).

## Runtime Modes

- **Public Demo Mode**: Uses curated recommendations, deterministic scheduling, labeled sample events, and simulated project rubric evaluations immediately with zero API keys.
- **Local Antigravity CLI (`CAREER_OPS_ENABLE_LOCAL_AGY=1`)**: Uses a locally signed-in `agy` CLI installation (`shell: false`, all file/command/network agent tools disabled, strict Zod schema validation, 60-second deadline) for live recommendations, roadmaps, and optional top-match explanations.
- **Optional Gemini API (`GEMINI_API_KEY`)**: Supports live opportunity deadline grounding and AI generation when configured server-side.

Disha's pinned source informed the boundaries between scoring, weekly planning, and optional AI. Career Ops keeps its own catalog, scheduling rules, student interface, and tests. [Disha benchmark commit](https://github.com/Amith-Codez/disha-career-gps/tree/e4ec8ce0568bd5a8a14290216b078e0ea1e5cc4f)

## Security & Abuse Protection

- Personal Antigravity CLI credentials stay strictly on the local machine (`CAREER_OPS_ENABLE_LOCAL_AGY` is blocked on serverless runtimes like Vercel/Netlify).
- Public AI routes share `parseAndGuardAiRequest` (`src/lib/server/rate-limit.ts`):
  - Same-origin / `ALLOWED_ORIGINS` verification (`403`)
  - 32 KB payload limit (`413`)
  - Sliding-window per-IP + global rate limiting (`429` + `Retry-After`)
  - Strict Zod input & output validation

## Local Setup

```bash
npm install
# Optional (local agy mode): ensure `agy` is installed and signed in, then create .env.local with:
# CAREER_OPS_ENABLE_LOCAL_AGY=1
npm run dev
```

## Verification

```bash
npm test
npx tsc --noEmit
npm run build
```

GitHub Actions runs these checks on branch pushes and pull requests.

| Requirement | Regression evidence |
| --- | --- |
| Weekly cap, logged hours, and smaller plans | `weekly-plan.test.ts` — fits at most five tasks, counts work already logged, and returns smaller plans |
| Prerequisites and dates | `weekly-plan.test.ts` — gates upcoming tasks on the previous milestone and assigns ordered dates |
| Approval, decline, duplicate approval, and completed work | `weekly-plan.test.ts` — declines cleanly and accepts a reduction only once while preserving work |
| Legacy saved profiles | `career-ops.test.ts` — preserves existing saved 2nd Year profiles lacking domain, milestones, and progress |
| Approval and reload persistence | `career-ops.test.ts` — completes a full 1st-year student journey with approval, persistence, and opportunities |
| CLI timeout fallback | `weekly-plan.test.ts` — keeps curated recommendations available during enrichment and after a timeout |
| Path and opportunity coverage | `career-ops.test.ts` — Class 10 exploration, distinct Medicine and Commerce routes, and the full Engineering journey |
