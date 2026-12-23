# Public Website Route Inventory

Audited using rendered navigation/internal links, the client-side route table, public search results, and browser-rendered pages. `robots.txt` and sitemap URLs returned the site's app shell rather than a usable sitemap.

## Public informational content indexed for the assistant

- `/` — Home and service overview.
- `/about` — company overview, service pillars, approach, mission, vision, and values.
- `/about/ourstory` — I2V's transformation story, experience themes, and Pull/Push/Process approach.
- `/about/mission` — mission, transformation philosophy, and values.
- `/about/team` — public leadership/team information.
- `/services` — service-line overview and delivery process.
- `/services/consultancy` — consulting pillars, diagnostics, expansion, capability building, and performance accelerators.
- `/services/consultancy/go-to-market` — Go-To-Market consulting.
- `/services/consultancy/digital-transformation` — digital transformation.
- `/services/execution` — execution-team capabilities and values.
- `/services/execution/staffing` — field-force staffing.
- `/services/execution/training` — training and capability building.
- `/services/execution/atl-btl` — ATL/BTL execution.
- `/services/execution/drones` — drone-services page; current status is in development/coming soon.
- `/clients` — public Bayer CropScience partnership description.
- `/careers` and `/careers/vacancy` — careers overview and role descriptions observed at audit time.
- `/careers/referral` — employee referral program; benefits are mentioned but no reward amounts or detailed eligibility are published.
- `/careers/leave-policy` — leave rules and 2026 holidays; the page's 21-days-per-year line is outdated, and I2V confirms the current entitlement is 2 days/month (24 days/year).
- `/assessment` — interactive People/Process/Product maturity assessment and public scoring logic.
- `/contact` — current Contact page; use the approved contact values in `contact.md`.
- `/policy` — privacy, cookies, website terms, disclaimer, liability, and governing-law summary.
- `/careers/onlineinterview` — currently says the module is under construction.
- `/careers/ops` — field-operations app guide for authorized staff; do not reproduce sensitive access steps in the public chatbot.
- `/careers/kyc` — employee joining form; do not collect or expose personal/financial/identity data in chat.

## Aliases, legacy pages, and account workflows reviewed but not used as general company knowledge

- `/ourstory` and `/team` are legacy paths with no distinct content; use `/about/ourstory` and `/about/team`.
- `/index1` is a legacy-style homepage with overlapping content and repeated SEO keywords. Its legacy `/index1/services/...` links resolve to breadcrumb/footer shells. Use current pages for facts and ignore keyword-stuffing text as service claims.
- `/login`, `/login/client`, `/login/employee`, `/login/vendor`, `/register`, `/forgot-password`, and `/reset-password` are account-access flows. The assistant may direct existing users to the appropriate page but must not ask for passwords, reset tokens, or account data.
- `/user/dashboard`, `/employee`, `/employee/dashboard`, `/customer/dashboard`, and `/vendor/dashboard` are role-specific dashboard routes; their authenticated contents are not public chatbot knowledge.
- `/account/forms` and `/account/forms/builder/:id?` are form-management routes. `/careers/forms/fill`, `/careers/forms/fill/:id`, and `/careers/forms/fill/:id/:submissionId` are dynamic application forms. Their user-specific or identifier-specific contents are not indexed.
- `/careers/referral` loads data dynamically from a separate service. Its public description is indexed; dynamic candidate records/forms are not.
