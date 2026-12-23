# i2v Public Website Frontend

Standalone copy of the existing public-facing i2v website frontend, including the existing public Login page UI.

## Run

Requirements: Node.js 20.19+ and npm 10+.

```bash
npm ci
npm run dev
```

The development server runs at `http://localhost:5174/`.

Production build:

```bash
npm run build
npm run preview
```

## Pages included

- `/` — Homepage
- `/about` — About Us
- `/services` — Services
- `/clients` — Clients
- `/careers` — Careers
- `/careers/jobs/:vacancyId` — Public job detail
- `/careers/jobs/:vacancyId/apply` — Public application form
- `/contact` — Contact Us
- `/assessment` — Transformation Assessment
- `/login` — Existing public Login page UI (see below)
- `*` — Public Not-found page

All public pages, the original navbar with Login and WhatsApp actions, the original footer, existing content, CSS, animations, logos/images and public components are copied from the current original i2v project. No UI redesign or extra sections were added.

## Existing Login page (visual UI copied exactly)

The original Login UI from the i2v project is copied unchanged:

- `src/pages/auth/LoginPage.jsx`
- `src/components/auth/LoginMascot.jsx`
- `src/styles/login.css`
- `src/styles/loginMascot.css`
- `src/components/ui/Button.jsx`, `Input.jsx`, `PasswordInput.jsx`
- `src/content/employeeAccess.js`
- `src/assets/brand/i2v-logo.png`, `login-robot.png`, `login-robot-hand.png`

The page preserves the existing visual design, mascot, headings, form fields, buttons and text exactly. It is a frontend UI demonstration only:

- No authentication backend, HRMS API, SSO provider, session, JWT, token storage, employee credentials or database is connected.
- Traditional Login validation is browser-side only and displays the original pending message: **“Sign-in is not available yet. No session was created.”**
- **Login with SSO GroundOps** displays the original pending message: **“GroundOps SSO is not available yet. No redirect or session was started.”**
- **Forgot password?** displays the original pending message: **“Password reset is not available yet. Please contact your HR administrator.”**
- The Back link returns to `/`.

## Backend / external dependencies

- Google Fonts (`Inter`, `Manrope`) are loaded from Google Fonts in `index.html`; CSS fallback fonts are available if offline.
- Contact form prepares an email/WhatsApp message using the public company contact links; no contact submission API is connected.
- Public Careers/job pages preserve the public listing/detail/application-preview behavior; no production vacancy or application API is connected. Submitted applications stay in memory only for the current page session. Internal vacancy administration and applicant data are not included.
- The public website assistant (Phase 2) uses the existing robot launcher and calls the server-side Node.js/Express chatbot backend in `chatbot-backend/`; see **Website Assistant (chatbot)** below. When no API base URL is configured, it shows a “Chat is not configured yet” state with direct contact details.
- The chatbot backend has its own `chatbot-backend/package.json` and dependencies (`express`, `@azure/identity`, `@azure/ai-projects`). They are not merged into the frontend dependency set; install them inside `chatbot-backend/`.
- The public drone preloader animation uses the local Three.js/CSS assets.
- The existing NotFound page retains the Back to public site action; the internal HRMS workspace action and `/hrms` routes are not included because this package is public-website-only.

## Website Assistant (chatbot)

The floating website assistant is implemented as the existing native React component in `src/components/chatbot/` and is available on pages rendered by `src/layouts/CorporateLayout.jsx`. It reuses the existing `RobotAssistant` launcher, panel design, open/close behaviour, responsive layout and accessibility controls; `/login`, `/assessment`, and NotFound do not mount the assistant. No second launcher or standalone `widget.js` script is loaded by the website.

### Architecture (Phase 2)

- Browser widget → same-origin/approved HTTPS backend URL from `VITE_CHATBOT_API_URL` → `chatbot-backend/server.js` → Microsoft Foundry project `website-assistant` agent `i2v-website-assistant` (version `21`, model `gpt-4.1-mini`, File Search vector store with the reviewed `chatbot-backend/knowledge/*.md` files).
- The browser never calls Foundry directly and contains no Azure keys or tokens. The backend uses `DefaultAzureCredential`/managed identity and server-side environment variables only.
- The React hook stores only the opaque conversation ID in per-tab `sessionStorage` (`i2v-website-assistant-session`). Opening the panel after a refresh restores the prior user/assistant messages from `GET /api/session?sessionId=...`; the greeting is shown only for a new/empty conversation.
- Stale/invalid conversations return HTTP `410`; the widget discards the stored ID, creates a new conversation and retries the pending message once without duplicating the visitor's message bubble. HTTP `401` remains an error-with-Retry flow for Phase 1 compatibility.
- API contract:
  - `POST /api/session` — creates a Foundry conversation and returns `{ "sessionId": "conv_..." }`.
  - `GET /api/session?sessionId=...` — restores that conversation's messages as `{ "sessionId": "...", "messages": [{ "role": "user"|"assistant", "content": "..." }] }`.
  - `POST /api/chat` — sends `{ "sessionId": "...", "message": "..." }` and consumes a streamed `text/event-stream` response (`{"delta":"..."}` frames followed by `{"done":true}`; errors use `{"error":"..."}`).
  - `GET /healthz` — backend health check.
- The backend validates request bodies (4 KB limit, 2,000-character messages, conversation-ID format), applies an exact-origin CORS allowlist, per-IP rate limiting (`RATE_LIMIT_PER_MINUTE`, default 20/minute), a best-effort per-conversation turn cap (`MAX_TURNS_PER_SESSION`, default 30), retries Foundry 429s up to twice, and returns JSON error responses without leaking credentials.
- `chatbot-backend/public/widget.js` and `public/demo.html` are retained only as Phase 2 handoff evaluation assets behind `GET /widget.js` / `GET /demo`; they are not embedded in the React website.

### Frontend configuration

Copy `.env.example` to `.env.local` for local development and set only the deployed backend base URL. Leave this value blank in `.env.example`; no production API host is configured yet.

```text
VITE_CHATBOT_API_URL=
```

- Use the approved HTTPS origin of the deployed chatbot backend, **not** the Microsoft Foundry project endpoint.
- The value is public build-time configuration. Never place Azure API keys, Entra tokens, or other credentials in `VITE_*` variables.
- Vite bakes `VITE_*` variables in at build time, so set it before `npm run build` and rebuild/redeploy when it changes.
- When the value is blank or invalid, the chat opens with the professional **“Chat is not configured yet”** state and makes no API request.

### Local testing (Phase 2 backend)

Requirements: Node.js 22+, Azure CLI signed in with an identity that has Foundry access to the `I2V Website Assistant` project (`website-assistant`).

From `chatbot-backend/`:

```powershell
npm ci
az login
$env:PORT = "8080"
$env:ALLOWED_ORIGINS = "http://localhost:5174,http://localhost:8080"
$env:FOUNDRY_PROJECT_ENDPOINT = "https://i2vwebchat.services.ai.azure.com/api/projects/website-assistant"
$env:FOUNDRY_AGENT_NAME = "i2v-website-assistant"
$env:FOUNDRY_AGENT_VERSION = "21"
npm start
```

Or from the repository root run `npm run chatbot:check` / `npm run chatbot:start` (after installing `chatbot-backend` dependencies).

Then create an untracked `.env.local` in the frontend root:

```text
VITE_CHATBOT_API_URL=http://localhost:8080
```

Run `npm run dev` and open `http://localhost:5174/`. The local backend uses `DefaultAzureCredential`; the signed-in identity needs access to the Foundry project and agent. The local API is for development only. `chatbot-backend/.env.example` lists all backend settings, including `MAX_TURNS_PER_SESSION`.

### Knowledge base review

`chatbot-backend/knowledge/` contains the ten reviewed Phase 2 public sources: `company.md`, `services.md`, `clients-and-careers.md`, `contact.md`, `account-access.md`, `assessment.md`, `careers-leave-policy.md`, `holiday-list-2026.md`, `website-policy.md` and `site-route-inventory.md`. Contact details match `src/content/company.js` (`digital@i2vworld.com`, `+91 74165 53380`, existing office address); the Bayer CropScience description matches the public Clients page (`nearly 10 years` / multiple seasons and projects).

Sensitive-topic review: leave-policy/holiday files contain only public employee-policy information (2 paid days per month / 24 days per year and the 12 public 2026 holidays) and no individual employee records; `account-access.md` only points to official public sign-in/help routes and explicitly forbids collecting passwords, reset tokens, KYC/bank/identity data, or app credentials. `chatbot-backend/agent/instructions.md` reinforces these refusals, scopes answers to I2V/agri-business, blocks crop-specific pesticide/medical/legal/financial advice, and requires approved contact details and source links. The live public `/careers/leave-policy` page still contains an outdated 21-days line that the website/content owner should correct (the knowledge base uses the owner-confirmed 24 days/year).

### Production backend requirements

- Deploy `chatbot-backend/` on an approved Node.js 22+ host (or port the same routes/contract to the existing backend infrastructure); do not merge its Express/Azure dependencies into the frontend package. Do not embed `widget.js`; the website already ships the React widget.
- Grant the backend host's managed identity the **Foundry User** role on the `I2V Website Assistant` Foundry project (`website-assistant`). Use `DefaultAzureCredential`/managed identity; never use or expose API keys or browser credentials.
- Configure the backend environment:

```text
FOUNDRY_PROJECT_ENDPOINT=https://i2vwebchat.services.ai.azure.com/api/projects/website-assistant
FOUNDRY_AGENT_NAME=i2v-website-assistant
FOUNDRY_AGENT_VERSION=21
FOUNDRY_MODEL=gpt-4.1-mini
FOUNDRY_MAX_RESULTS=4
ALLOWED_ORIGINS=https://i2vworld.com,https://www.i2vworld.com
RATE_LIMIT_PER_MINUTE=20
MAX_TURNS_PER_SESSION=30
PORT=8080
```

- Set `ALLOWED_ORIGINS` to the exact production website origin(s) and any approved preview origins; CORS is an allowlist, not authentication.
- Preserve `text/event-stream`, `Cache-Control: no-cache, no-transform`, and `X-Accel-Buffering: no`; disable proxy buffering and compression for `/api/chat`, and keep read timeouts above the backend's 45-second Foundry timeout.
- Add appropriate edge rate limiting/WAF and monitoring. The local rate-limit and turn-cap maps are per-process in memory, so multiple backend instances require shared throttling/storage or sticky sessions. Foundry deployment quota is currently 100 requests/minute / 100,000 tokens/minute (`gpt-4.1-mini`, capacity 100); bursts return `429` and the backend retries up to twice before showing a temporary-capacity message.
- Conversations are stored in Foundry and restored by opaque conversation ID. Microsoft documents Responses API data as retained for 30 days by default; confirm project retention and update the website privacy notice before launch. The chatbot does not submit leads.
- Verify backend managed identity access to agent version `21`, non-buffered streaming, rate limiting, conversation restoration and turn-limit behavior during UAT. Changing knowledge/instructions requires publishing a new agent version (`npm run foundry:setup` in `chatbot-backend/`) and updating `FOUNDRY_AGENT_VERSION`.

## Assets and design system

- Official logos preserved: `src/assets/brand/i2v-logo.png`, `src/assets/brand/i2v-full-logo.png`.
- Existing homepage WebP images preserved in `src/assets/homepage/`.
- Existing public/login styles and design tokens copied in `src/styles/`.
- No `node_modules/` or `dist/` is required to share the source folder; install from `package-lock.json`.

## Deployment

Build with `npm run build` and deploy `dist/` as a static SPA. Configure the host to rewrite unknown paths to `/index.html` so direct navigation/refresh works for routes such as `/login`, `/careers`, and `/assessment`.
