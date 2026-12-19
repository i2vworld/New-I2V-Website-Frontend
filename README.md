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
- The public chatbot shows the existing “Live chat is coming soon.” acknowledgement; no live chat service is connected.
- The public drone preloader animation uses the local Three.js/CSS assets.
- The existing NotFound page retains the Back to public site action; the internal HRMS workspace action and `/hrms` routes are not included because this package is public-website-only.

## Assets and design system

- Official logos preserved: `src/assets/brand/i2v-logo.png`, `src/assets/brand/i2v-full-logo.png`.
- Existing homepage WebP images preserved in `src/assets/homepage/`.
- Existing public/login styles and design tokens copied in `src/styles/`.
- No `node_modules/` or `dist/` is required to share the source folder; install from `package-lock.json`.

## Deployment

Build with `npm run build` and deploy `dist/` as a static SPA. Configure the host to rewrite unknown paths to `/index.html` so direct navigation/refresh works for routes such as `/login`, `/careers`, and `/assessment`.
