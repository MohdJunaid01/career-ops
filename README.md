# Career Ops

A weekly career companion for students. Load the first-year Engineering preset to try the six-hour journey, or explore Class 10, Medicine, and Commerce.

The study-planner interface was refined using [Unslop by Damir Sokolovsky](https://github.com/heydamir/unslop/tree/main/skills/unslop), licensed under CC BY 4.0.

## Weekly loop

1. **Discover** compares three curated paths using interests, current skills, time, and budget. The score is a guidance heuristic. Class 10 includes PCM, PCB, and Commerce subject combinations with official CBSE guidance.
2. **Choose** creates a dated roadmap with sequenced prerequisites, fixed effort estimates, and milestone deliverables.
3. **Act** starts on the dashboard with up to five one-hour sessions, explicit completion criteria, and a preparation resource. Roadmap contains the skill tree, skills evidence, projects, certifications, and coursework. Opportunities has Events and Jobs & Internships.
4. **Check in** records task completion and previews updated dates for the hours and exam load you enter. Keep the accepted plan or approve the revision. Approval history and task progress stay in the version-one browser workspace alongside existing evidence.

## Runtime modes

- **Public Demo Mode** uses curated recommendations and deterministic scheduling immediately. Events and simulated evaluations are labeled.
- **Local Antigravity CLI** can add a short, separately labeled explanation to the top recommendation. Set `CAREER_OPS_ENABLE_LOCAL_AGY=1` locally and use a signed-in `agy` installation. Request the explanation from Career Paths. The separate request has schema validation and a 60-second process deadline. Curated paths and roadmap selection are available throughout.
- **Optional Gemini key** supports the existing opportunity grounding capability. Career ranking and schedules use the same deterministic rules.

Disha's pinned source informed the boundaries between scoring, weekly planning, and optional AI. Career Ops keeps its own catalog, scheduling rules, student interface, and tests. [Disha benchmark commit](https://github.com/Amith-Codez/disha-career-gps/tree/e4ec8ce0568bd5a8a14290216b078e0ea1e5cc4f)

## Security & Abuse Protection

- Personal Antigravity CLI credentials stay strictly on the local machine (`CAREER_OPS_ENABLE_LOCAL_AGY` is blocked on serverless runtimes like Vercel/Netlify).
- Public AI routes share `parseAndGuardAiRequest` (`src/lib/server/rate-limit.ts`):
  - Same-origin / `ALLOWED_ORIGINS` verification (`403`)
  - 32 KB payload limit (`413`)
  - Sliding-window per-IP + global rate limiting (`429` + `Retry-After`)
  - Strict Zod input & output validation

## Local Setup (with `agy` CLI)

```bash
npm install
# Ensure `agy` is installed and signed in (`agy usage`)
# Create .env.local with:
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
| Weekly cap, logged hours, and smaller plans | `weekly-plan.test.ts` ? fits at most five tasks, counts work already logged, and returns smaller plans |
| Prerequisites and dates | `weekly-plan.test.ts` ? gates upcoming tasks on the previous milestone and assigns ordered dates |
| Approval, decline, duplicate approval, and completed work | `weekly-plan.test.ts` ? declines cleanly and accepts a reduction only once while preserving work |
| Legacy saved profiles | `career-ops.test.ts` ? preserves existing saved 2nd Year profiles lacking domain, milestones, and progress |
| Approval and reload persistence | `career-ops.test.ts` ? completes a full 1st-year student journey with approval, persistence, and opportunities |
| CLI timeout fallback | `weekly-plan.test.ts` keeps curated recommendations available during enrichment and after a timeout |
| Path and opportunity coverage | `career-ops.test.ts` ? Class 10 exploration, distinct Medicine and Commerce routes, and the full Engineering journey |
