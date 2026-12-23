# I2V Public Website Chatbot Backend (Phase 2)

Server-side Node.js/Express API for the i2v public website assistant. The browser
never calls Microsoft Foundry directly and never receives Azure credentials. The
existing React widget in `src/components/chatbot/` talks to this API.

## Requirements

- Node.js 22+
- A Microsoft Foundry project and the configured prompt agent
- A Microsoft Entra identity with permission to invoke the agent (Azure CLI login
  for local development; managed identity in Azure)

## Local run

```powershell
cd chatbot-backend
npm ci
az login
$env:PORT = "8080"
$env:ALLOWED_ORIGINS = "http://localhost:5174,http://localhost:8080"
$env:FOUNDRY_PROJECT_ENDPOINT = "https://i2vwebchat.services.ai.azure.com/api/projects/website-assistant"
$env:FOUNDRY_AGENT_NAME = "i2v-website-assistant"
$env:FOUNDRY_AGENT_VERSION = "21"
npm start
```

Then run the frontend (`npm run dev` in the repository root) with an untracked
`.env.local` containing:

```text
VITE_CHATBOT_API_URL=http://localhost:8080
```

The website serves the React chat widget at the existing robot launcher; the
`public/widget.js` and `public/demo.html` files are kept only as the handoff/demo
reference and are not loaded by the website, so there is no duplicate launcher.

## API contract

- `GET /healthz` — health check.
- `GET /widget.js` — handoff standalone widget asset (not loaded by the site).
- `GET /demo` — handoff review page (local evaluation only).
- `POST /api/session` — creates a Foundry conversation and returns
  `{"sessionId":"conv_..."}`.
- `GET /api/session?sessionId=conv_...` — restores the prior user/assistant
  messages for that conversation.
- `POST /api/chat` — accepts `{"sessionId":"conv_...","message":"..."}` and
  streams `text/event-stream` JSON frames `{"delta":"..."}` followed by
  `{"done":true}`; errors use `{"error":"..."}`.
- Invalid/stale conversation IDs return HTTP 410; clients discard the stored ID
  and create a fresh conversation (the React widget retries the pending message
  once automatically). HTTP 401 is also treated as an expired session for
  compatibility with Phase 1 tests.

## Configuration

Copy `.env.example` as a reference; values are read from process environment
variables (no `.env` auto-loader or committed secrets).

Required for chat: `FOUNDRY_PROJECT_ENDPOINT`, `FOUNDRY_AGENT_NAME`,
`FOUNDRY_AGENT_VERSION` (currently `21`), `ALLOWED_ORIGINS`.
Optional: `PORT` (default `8080`), `RATE_LIMIT_PER_MINUTE` (default `20`),
`MAX_TURNS_PER_SESSION` (default `30`).

## Azure identity and production

- Use the backend host's system-assigned managed identity in production and
  grant it the **Foundry User** role on the `I2V Website Assistant` /
  `website-assistant` project. Never put API keys, Entra tokens, or secrets in
  the browser or repository.
- Production origins must be listed exactly in `ALLOWED_ORIGINS`
  (`https://i2vworld.com,https://www.i2vworld.com`). CORS is not authentication;
  configure an edge rate limit/WAF and non-buffered streaming for `/api/chat`
  (preserve `text/event-stream`, `Cache-Control: no-cache, no-transform`, and
  `X-Accel-Buffering: no`; keep proxy read timeouts above 45 seconds).
- Conversations are stored in Foundry and restored by opaque conversation ID.
  The browser stores only that ID in per-tab `sessionStorage`; closing the tab
  clears it. Microsoft documents Responses API data as retained for 30 days by
  default — confirm project retention and update the public privacy notice
  before launch. The chatbot does not submit leads.
- `MAX_TURNS_PER_SESSION` is an in-process, best-effort cap; running multiple
  backend instances requires shared rate-limit/turn-cap storage or sticky
  sessions.

## Knowledge and agent

- `agent/instructions.md` defines the public, company-focused assistant
  behaviour and refuses credentials, KYC/bank data, medical/legal/financial
  advice, and crop-specific pesticide advice.
- `knowledge/*.md` holds the reviewed public knowledge sources. All files were
  reviewed before integration: leave policy/holiday files contain only public
  policy information (not individual employee records), and account-access
  material only routes visitors to official sign-in pages while explicitly
  forbidding collection of credentials or KYC data.
- To publish a new agent version after editing instructions/knowledge, set
  `FOUNDRY_PROJECT_ENDPOINT` and run `npm run foundry:setup` with an identity
  allowed to edit the project; then update `FOUNDRY_AGENT_VERSION` and re-run
  `npm run foundry:smoke -- 1 14`.

## Checks

```powershell
npm run check
npm run foundry:smoke -- 1 14
npm run foundry:sessions
```
