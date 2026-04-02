# NexusAI Skills Map

## Purpose
This file lists the practical skills and working responsibilities needed to maintain and extend NexusAI.

## Core Skills

### Frontend Skill
- Build and refine landing, hub, marketplace, agents, auth, and settings pages.
- Keep forms, CTAs, search bars, and action buttons fully interactive.
- Maintain light-theme UI consistency.
- Ensure mobile and desktop responsiveness.
- Prevent broken loading, empty, and error states.

### Backend Skill
- Build and maintain NestJS modules, controllers, services, DTOs, and guards.
- Keep Swagger documentation aligned with live endpoints.
- Ensure auth, guest session, chat, prompt, model, and token APIs return stable data.
- Maintain proper validation and error handling.

### Integration Skill
- Connect frontend actions to backend APIs.
- Keep fallback behavior only as a resilience layer.
- Maintain guest session initialization and restore behavior.
- Ensure login and registration flow cleanly into saved sessions.
- Verify frontend API base URL matches backend runtime port and prefix.

### Session Skill
- Preserve guest session data across reloads.
- Merge guest session work into authenticated accounts when needed.
- Keep active model and chat history aligned with backend session state.

### Prompt Skill
- Support prompt generation, recommendations, prompt history, and chat handoff.
- Keep generated prompt output non-empty and user-usable.

### Chat Skill
- Support message send, history load, model switching, and clear history.
- Ensure chat composer actions always lead to a valid state.

### Token Skill
- Track auth, prompts, chat, and agent usage.
- Keep token totals and cost summaries updated from backend responses.

### QA Skill
- Test guest flow first.
- Test login/register flow second.
- Test landing input, prompt flow, model switching, and marketplace actions.
- Confirm build success before final handoff.

## Agent Mapping
- `front-agent.md`: frontend design, routes, components, and UX behavior
- `backend-agent.md`: backend architecture, endpoints, auth, and sessions
- `tester-agent.md`: user-flow validation, regression checks, and final verification

## Working Rules
- Prefer real APIs over mocks.
- Use fallback data only when the API is unavailable.
- Do not leave non-functional buttons in the UI.
- Keep Swagger available at `/api/docs`.
- Keep backend root info available at `/api`.
- Always verify both frontend and backend builds after substantial changes.

## Success Standard
NexusAI should feel production-ready: interactive, connected, resilient, and understandable for both guests and signed-in users.
