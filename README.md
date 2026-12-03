# Career Ops

Adaptive Career Intelligence, Approval-Gated Roadmaps, and Opportunity Radar for university students—built for PromptWars.

## Core Student Journey (2nd-Year Student)

1. **Structured Onboarding**: Captures academic stage, target goal, interests, current skills, weekly hours, planning horizon, and resource budget (includes a 1-click **2nd-Year Demo Preset**).
2. **Real Gemini Career Recommendations (`/api/recommendations`)**: Server-only `@google/genai` call returning Zod-validated career tracks with fit scores, tailored reasons, prerequisites, and skill gaps. Returns honest error states if Gemini is unavailable—never disguises fallback data as AI.
3. **Actionable Roadmap & Local Persistence (`/api/roadmap`)**: Generates phased, budget-compliant milestones with concrete deliverables and persists profile, roadmap, and milestone progress in `localStorage`.
4. **Availability Revision & Explicit Approval Gate (`/api/roadmap/revise`)**: Changing weekly availability drafts a proposed revision for remaining milestones only. Completed milestones remain locked verbatim, and nothing mutates until the student explicitly clicks **Approve & Apply Revision**.
5. **Opportunity Radar**: Evaluates official internships and open-source fellowships (GSoC, MLH Fellowship, Google STEP, LFX Mentorship, Outreachy, GitHub Campus Experts) using **Curated Official Sources** with deterministic eligibility & live readiness scoring, plus optional **Gemini Google Search Grounding** (`/api/opportunities/ground`).

## Security & Abuse Protection

- `GEMINI_API_KEY` is strictly server-only (`src/lib/server/env.ts`) and never exposed in browser bundles, logs, or Git.
- Public AI routes share `parseAndGuardAiRequest` (`src/lib/server/rate-limit.ts`):
  - Same-origin / `ALLOWED_ORIGINS` verification (`403` on cross-origin abuse)
  - 32 KB payload size limit (`413`)
  - Sliding-window per-IP + global circuit-breaker rate limiting (`429` + `Retry-After`)
  - Strict Zod input & output schema validation + 28s upstream timeout

## Local Setup

```bash
npm install
cp .env.example .env.local
# Set GEMINI_API_KEY in .env.local
npm run dev
```

## Verification

```bash
npm test
npm run build
```
