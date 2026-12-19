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

This is a frontend-only public website copy; no backend, database or credentials are included.

- Google Fonts (`Inter`, `Manrope`) are loaded from Google Fonts in `index.html`; CSS fallback fonts are available if offline.
- Contact form prepares an email/WhatsApp message using the public company contact links; no contact submission API is connected.
- Public Careers/job pages preserve the public listing/detail/application-preview behavior; no production vacancy or application API is connected. Submitted applications stay in memory only for the current page session. Internal vacancy administration and applicant data are not included.
- The website assistant uses the existing robot launcher and calls the configured server-side chatbot API; see **Website Assistant (chatbot)** below. When no API base URL is configured, it shows a “Chat is not configured yet” state with direct contact details.
- The public drone preloader animation uses the local Three.js/CSS assets.
- The existing NotFound page retains the Back to public site action; the internal HRMS workspace action and `/hrms` routes are not included because this package is public-website-only.

## Website Assistant (chatbot)

The floating website assistant is implemented as a native React component in `src/components/chatbot/` and is available on pages rendered by `src/layouts/CorporateLayout.jsx`. It reuses the existing `RobotAssistant` launcher; `/login`, `/assessment`, and NotFound do not mount the assistant.

The chatbot backend is **not** part of this frontend repository, and its dependencies are not merged into the frontend `package.json`. The frontend only calls the server-side API contract:

- `POST /api/session` — creates a chat session and returns `{ "sessionId": "..." }`.
- `POST /api/chat` — sends `{ "sessionId": "...", "message": "..." }` and consumes a streamed `text/event-stream` response (`{"delta":"..."}` frames followed by `{"done":true}`; errors use `{"error":"..."}`).
- `GET /healthz` — backend health check.

### Frontend configuration

Copy `.env.example` to `.env.local` for local development and set only the deployed backend base URL. Leave this value blank in `.env.example`; no production API host is configured yet.

```text
VITE_CHATBOT_API_URL=
```

- Use the approved HTTPS origin of the deployed chatbot backend, **not** the Microsoft Foundry project endpoint.
- The value is public build-time configuration. Never place Azure API keys, Entra tokens, or other credentials in `VITE_*` variables.
- Vite bakes `VITE_*` variables in at build time, so set it before `npm run build` and rebuild/redeploy when it changes.
- When the value is blank or invalid, the chat opens with the professional **“Chat is not configured yet”** state and makes no API request.

### Local testing

The supplied backend package runs separately on Node.js 22+. From that backend project folder:

```powershell
npm install
az login
$env:PORT = "8080"
$env:FOUNDRY_PROJECT_ENDPOINT = "https://i2vwebchat.services.ai.azure.com/api/projects/website-assistant"
$env:FOUNDRY_AGENT_NAME = "i2v-website-assistant"
$env:FOUNDRY_AGENT_VERSION = "10"
$env:ALLOWED_ORIGINS = "http://localhost:5174,http://localhost:8080"
npm start
```

Then create an untracked `.env.local` in this frontend folder:

```text
VITE_CHATBOT_API_URL=http://localhost:8080
```

Run `npm run dev` and open `http://localhost:5174/`. The local backend uses `DefaultAzureCredential`; the signed-in identity needs access to the Foundry project and agent. The local API is for development only.

### Production backend requirements

- Host the supplied `server.js` API on an approved Node.js 22+ backend (or port the same routes and contract to the existing backend infrastructure). Do not merge its Express/Azure dependencies into this frontend.
- Grant the backend's managed identity the **Foundry User** role on the `I2V Website Assistant` Foundry project (`website-assistant`). Use `DefaultAzureCredential`/managed identity; do not use API keys or browser credentials.
- Configure the backend environment:

```text
FOUNDRY_PROJECT_ENDPOINT=https://i2vwebchat.services.ai.azure.com/api/projects/website-assistant
FOUNDRY_AGENT_NAME=i2v-website-assistant
FOUNDRY_AGENT_VERSION=10
ALLOWED_ORIGINS=https://i2vworld.com,https://www.i2vworld.com
```

- Set `ALLOWED_ORIGINS` to the exact production website origin(s) and any approved preview origins; CORS is an allowlist, not authentication.
- Preserve `text/event-stream`, `Cache-Control: no-cache, no-transform`, and `X-Accel-Buffering: no`; disable proxy buffering and compression for `/api/chat`, and keep read timeouts above the backend's 45-second Foundry timeout.
- Add appropriate edge rate limiting/WAF and monitoring. The supplied backend keeps sessions in process memory for up to one hour, so multiple backend instances require shared session storage or sticky sessions. Its local rate limit and Foundry quota (about 10 requests/minute and 10,000 tokens/minute) can return `429` under bursts.

## Assets and design system

- Official logos preserved: `src/assets/brand/i2v-logo.png`, `src/assets/brand/i2v-full-logo.png`.
- Existing homepage WebP images preserved in `src/assets/homepage/`.
- Existing public/login styles and design tokens copied in `src/styles/`.
- No `node_modules/` or `dist/` is required to share the source folder; install from `package-lock.json`.

## Deployment

Build with `npm run build` and deploy `dist/` as a static SPA. Configure the host to rewrite unknown paths to `/index.html` so direct navigation/refresh works for routes such as `/login`, `/careers`, and `/assessment`.
