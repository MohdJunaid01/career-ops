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

## Core Student Journey (2nd-Year Student)

1. **Structured Onboarding**: Stage, target goal, interests, current skills, weekly hours, planning horizon, and budget (includes a 1-click **2nd-Year Demo Preset**).
2. **Career Recommendations (`/api/recommendations`)**: 3 tracks with fit scores, tailored reasons, prerequisites, and skill gaps.
3. **Actionable Roadmap & Browser-Local Persistence (`/api/roadmap`)**: Phased, budget-aligned milestones with deliverables and `localStorage` persistence.
4. **Availability Revision & Explicit Approval Gate (`/api/roadmap/revise`)**: Adjusting weekly hours drafts a revision proposal for remaining milestones only; completed milestones remain locked verbatim until the student clicks **Approve & Apply Revision**.
5. **Opportunity Radar**: Curated Official Sources directory (GSoC, MLH Fellowship, Google STEP, LFX Mentorship, Outreachy, GitHub Campus Experts) with deterministic eligibility and live readiness scoring.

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
