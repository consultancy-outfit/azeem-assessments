# NexusAI Analysis Guide

## Purpose
This file defines how NexusAI should be analyzed before making frontend, backend, or integration changes.

## Project Areas
- `nexus-frontend`: Next.js frontend for landing page, chat hub, marketplace, agents, auth, and settings.
- `nexus-backend`: NestJS backend for auth, sessions, chat, prompts, models, tokens, and Swagger docs.
- `.claude`: Agent-specific working notes for frontend, backend, and testing flows.

## Analysis Order
1. Confirm the user-facing flow that is failing.
2. Identify whether the issue belongs to frontend, backend, or integration.
3. Read the relevant component, controller, service, and API helper files.
4. Check whether fallback data is masking a backend failure.
5. Verify persistence behavior for guest and authenticated sessions.
6. Confirm that token tracking and model switching still behave correctly.
7. Run builds before closing the task.

## Frontend Analysis Checklist
- Check route entry files in `app/`.
- Inspect main UI components in `components/`.
- Inspect shared app state in `components/app-provider.tsx`.
- Inspect backend bindings in `lib/promptforge-api.ts`.
- Verify query params, navigation, and page hydration behavior.
- Ensure no input, button, or CTA is left in read-only/mock-only state.

## Backend Analysis Checklist
- Check controller route shape first.
- Confirm matching service logic exists.
- Validate DTO expectations against frontend payloads.
- Confirm sessions are created before chat or prompt operations.
- Ensure endpoints return non-empty and predictable responses.
- Verify Swagger docs reflect the actual route behavior.

## Integration Rules
- Frontend should call backend first whenever the endpoint exists.
- Dummy or fallback data should only be used when the API fails.
- Guest flows must work without login.
- Login and register should preserve or merge session work.
- Chat history must survive model switching.
- Token usage should update after prompt generation, auth actions, and chat actions.

## Build Verification
- Frontend: `cd nexus-frontend && npm run build`
- Backend: `cd nexus-backend && npm run build`

## Debug Priorities
- Broken user flow
- API mismatch
- Session loss
- Build/type error
- UI polish

## Expected Outcome
Every NexusAI feature should remain usable even when some APIs fail, but primary behavior must always prefer the real backend.
