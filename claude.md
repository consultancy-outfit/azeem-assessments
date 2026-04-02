# NexusAI Claude Workspace Instructions

This workspace contains the `NexusAI` project.

## Workspace Structure

- Frontend: `F:\Azeem-Assessment\nexus-frontend`
- Backend: `F:\Azeem-Assessment\nexus-backend`
- Agent briefs: `F:\Azeem-Assessment\.claude`

## Agent Files

- `front-agent.md`
  - Use for frontend UI, UX, routing, styling, fallback states, and client-side integration work.
- `backend-agent.md`
  - Use for API routes, services, auth, sessions, seed data, and backend reliability work.
- `tester-agent.md`
  - Use for build verification, flow testing, and regression detection.

## Project Goals

- Keep the product name as `NexusAI`.
- Maintain a stable, production-style demo experience.
- Ensure guest and auth flows remain usable.
- Keep frontend and backend connected where possible.
- If APIs are unavailable, frontend should degrade gracefully with dummy data.

## Working Rules

- Do not break existing working flows.
- Prefer small, safe changes over broad refactors unless explicitly requested.
- Preserve light-theme branding and consistent UI language.
- Verify builds after meaningful changes:
  - Frontend: `npm run build`
  - Backend: `npm run build`
- When relevant, also verify backend seed data with:
  - `npm run seed`

## Frontend Guidance

- Keep visible branding as `NexusAI`.
- Avoid empty states caused by failed API calls.
- Maintain reusable shared components where practical.
- Preserve route stability for:
  - `/`
  - `/hub`
  - `/marketplace`
  - `/discover`
  - `/agents`
  - `/login`
  - `/register`
  - `/settings`

## Backend Guidance

- Keep responses consistent and JSON-safe.
- Maintain validation and clean error formatting.
- Keep CORS and app config aligned with frontend usage.
- Avoid introducing raw or unstable response formats.

## Testing Guidance

- Always distinguish:
  - verified locally
  - not verified
  - blocked by environment or credentials
- If deployment cannot be tested, say so clearly instead of guessing.

## Priority Order

1. Prevent broken states
2. Preserve build health
3. Keep branding and UX consistent
4. Improve completeness without destabilizing the app
