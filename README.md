# Career Ops

Adaptive Career Intelligence, Approval-Gated Roadmaps, and Opportunity Radar for university students—built for PromptWars.

## Runtime Modes (No Gemini API Key Required)

Career Ops supports three transparent runtime modes reported via `GET /api/health`:

1. **Local Antigravity CLI (`local-agy`)** — Explicitly enabled locally with `CAREER_OPS_ENABLE_LOCAL_AGY=1` in `.env.local`, using your locally signed-in `agy` account (zero API key needed).
   - **Fixed executable, no shell**: Launches `agy` directly via `spawn(..., { shell: false })` using an explicit/validated absolute binary path.
   - **All agent tools, file access & commands disabled**: Runs inside an isolated temporary directory in `os.tmpdir()` with both `--settings` (`permissions.deny` for `command(*)`, `read_file(*)`, `write_file(*)`, `execute_url(*)`, `download_url(*)`, `mcp(*)`) and a `PreToolUse` `.*` deny hook blocking all tool calls (`search_web`, browser tools, subagents, MCP, file/command tools).
   - **Untrusted input isolation & bounded schemas**: Student inputs are stripped of control characters, wrapped in `<untrusted_student_input>` tags, and validated with JSON Schema + Zod bounds.
2. **Public Demo Mode (`demo`)** — Default when deployed publicly without local CLI or server API key. Keeps personal CLI credentials strictly on your machine and clearly labels all generated recommendations, roadmaps, and revisions as **Demo Mode (Curated Sample)**.
3. **Optional Gemini API (`gemini-api`)** — Used only if `CAREER_OPS_ENABLE_LOCAL_AGY` is unset/disabled and `GEMINI_API_KEY` is provided.

## Core Student Journeys (Class 10 through Recent Grad · Engineering, Medicine & Commerce)

1. **Structured Onboarding (Starts at Class 10)**: Stage (`Class 10` through `Recent Grad`), explicit domain (`Exploring`, `Engineering`, `Medicine`, `Commerce`), target goal, interests, current skills/subjects, weekly hours, planning horizon, and budget—with 3 equally prominent 1st-year bachelor's demo presets (**Engineering**, **Medicine**, **Commerce**) and a **Class 10 Stream Explorer** across all three.
2. **Career Recommendations (`/api/recommendations`)**: 3 domain-explicit tracks with fit scores, tailored reasons, prerequisites, and skill gaps. Medicine guidance focuses strictly on education, study systems, and research/career preparation with **no clinical advice**.
3. **Actionable Roadmap & Browser-Local Persistence (`/api/roadmap`)**: Phased, budget-aligned milestones with deliverables and `localStorage` persistence (preserving existing saved profiles and progress).
4. **Availability Revision & Explicit Approval Gate (`/api/roadmap/revise`)**: Adjusting weekly hours drafts a revision proposal for remaining milestones only; completed milestones remain locked verbatim until the student clicks **Approve & Apply Revision**.
5. **Opportunity Radar**: Curated Official Sources across Engineering, Medicine, and Commerce (Hack Club, CS50x, Google STEP, GSoC, MLH Fellowship, Khan Academy Biology, OpenWHO, ICMR STS, NCFE, RBI Financial Education, NISM, ICAI, CFA Institute, MIT OCW Finance), clearly distinguishing **Official Eligibility** from **Preparation Guidance**.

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
npm run build
```
