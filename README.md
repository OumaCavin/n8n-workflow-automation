# n8n Workflow Automation Guide

[![n8n](https://img.shields.io/badge/n8n-Workflow%20Automation-EA4B71?style=for-the-badge&logo=n8n&logoColor=white)](https://n8n.io/)
[![Node.js](https://img.shields.io/badge/Node.js-18.x-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org/)
[![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![Supabase](https://img.shields.io/badge/Supabase-Authentication-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)](https://supabase.com/)
[![Cloudflare Workers](https://img.shields.io/badge/Cloudflare-Workers-F38020?style=for-the-badge&logo=cloudflare&logoColor=white)](https://developers.cloudflare.com/workers/)
[![GitHub Pages](https://img.shields.io/badge/GitHub%20Pages-159957?style=for-the-badge&logo=github&logoColor=white)](https://pages.github.com/)
[![Vercel](https://img.shields.io/badge/Vercel-Deployment-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://vercel.com/)
[![Playwright](https://img.shields.io/badge/Playwright-E2E%20Tests-2EAD33?style=for-the-badge&logo=playwright&logoColor=white)](https://playwright.dev/)
[![jsPDF](https://img.shields.io/badge/jsPDF-Certificates-F40F37?style=for-the-badge&logo=javascript&logoColor=white)](https://github.com/parallax/jsPDF)
[![MIT License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)](LICENSE)

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Dashboard-4ECDC4?style=for-the-badge)](https://n8n-workflow-automation.cavin-otieno012.workers.dev)
[![Cloudflare Workers](https://img.shields.io/badge/Deployment-Cloudflare%20Workers-F38020?style=for-the-badge)](https://n8n-workflow-automation.cavin-otieno012.workers.dev)
[![GitHub Pages](https://img.shields.io/badge/Deployment-GitHub%20Pages-159957?style=for-the-badge)](https://oumacavin.github.io/n8n-workflow-automation)

---

A hands-on guide to n8n workflow automation with 25 interactive exercises and 50 importable workflow files, covering triggers, APIs, data processing, AI agents, DevOps, marketing, and HR automation.

## Live Demo

| Deployment | URL | Pipeline |
|------------|-----|----------|
| **Cloudflare Workers** | [n8n-workflow-automation.cavin-otieno012.workers.dev](https://n8n-workflow-automation.cavin-otieno012.workers.dev) | `.github/workflows/deploy-workers.yml` |
| **GitHub Pages** | [oumacavin.github.io/n8n-workflow-automation](https://oumacavin.github.io/n8n-workflow-automation) | `.github/workflows/ci.yml` |

Both deployments publish the same bundle: the dashboard, the sign-in page, the stylesheet, both authentication scripts, and all 50 workflow JSON files. The end-to-end suites run against each published site as well as against the local build, so a deployment that renders incorrectly fails the pipeline.

Every deployment serves the same bundle: the dashboard, the sign-in page, the stylesheet, both authentication scripts, and all 50 workflow JSON files.

## Screenshots

The live deployment at [n8n-workflow-automation.cavin-otieno012.workers.dev](https://n8n-workflow-automation.cavin-otieno012.workers.dev):

![Live deployment](docs/screenshots/live-deployment.png)

| Dashboard overview | Workflow detail |
|-------------------|-----------------|
| ![Dashboard overview](docs/screenshots/dashboard-overview.png) | ![Workflow detail modal](docs/screenshots/dashboard-workflow-modal.png) |

| Progress analytics (dark mode) | Search empty state |
|--------------------------------|--------------------|
| ![Analytics panel](docs/screenshots/dashboard-analytics-dark.png) | ![Empty state](docs/screenshots/dashboard-empty-state.png) |

| Sign-in page | Sign-up page |
|--------------|--------------|
| ![Sign in](docs/screenshots/auth-signin.png) | ![Sign up](docs/screenshots/auth-signup.png) |

| Mobile view |
|-------------|
| ![Mobile dashboard](docs/screenshots/mobile-dashboard.png) |

## Feature Overview

- Browse 25 exercises across 10 modules: Getting Started, Triggers, Data Processing, Logic & Conditions, AI/LLM, Advanced, DevOps, Marketing, HR, and Real-World
- Filter by difficulty (beginner, intermediate, advanced), by keyword, or by favourites
- Track progress in the browser, and optionally sync it across devices with a free Supabase account
- Dark and light themes, keyboard navigation, and screen-reader friendly markup
- Module quizzes, completion certificates generated as PDF, and shareable progress summaries
- Export and import progress as a JSON file

## Architecture

The platform is a static site. There is no application server: the browser loads HTML, CSS, JavaScript, and workflow JSON from a CDN, and Supabase provides optional authentication and a row-level-secured progress database.

Every diagram below is also committed as a pure Mermaid source file in [`docs/diagrams/`](docs/diagrams/), which GitHub renders directly, together with a rendered SVG and PNG copy in [`docs/diagrams/rendered/`](docs/diagrams/rendered/).

### System context

```mermaid
flowchart LR
    LEARNER(["Learner"])
    LEARNER -->|"Browses exercises"| PAGES["Cloudflare Workers / GitHub Pages"]
    LEARNER -->|"Imports workflow JSON"| N8N["n8n instance"]

    subgraph EDGE["Static Hosting"]
        PAGES
    end

    subgraph BROWSER["Browser"]
        DASH["dashboard.html"]
        AUTH["auth.html"]
        STATE["localStorage progress"]
    end

    PAGES --> DASH
    PAGES --> AUTH
    DASH --> STATE
    AUTH --> STATE

    DASH -->|"Supabase Auth API"| SUPAUTH["Supabase Auth"]
    DASH -->|"REST with JWT"| SUPDB["Supabase Postgres"]
    SUPAUTH -.->|"session token"| DASH
    SUPDB -->|"RLS scoped rows"| DASH
    SUPAUTH --> SUPDB
```

[Rendered copy of the system context diagram](docs/diagrams/rendered/system-context.png) &middot; [Mermaid source](docs/diagrams/system-context.mmd)

### Container view

```mermaid
flowchart TB
    subgraph HOSTING["Static Hosting"]
        CDN["Cloudflare Workers / GitHub Pages"]
    end

    subgraph BROWSER["Browser Runtime"]
        DASH["dashboard.html<br/>single page dashboard"]
        AUTH["auth.html<br/>login, signup, reset"]
        AUTHJS["js/auth.js<br/>auth page logic"]
        DASHJS["js/auth-dashboard.js<br/>session and sync"]
        CSS["css/auth-styles.css"]
        WF["workflows/*.json<br/>50 n8n workflows"]
        LS["localStorage<br/>n8n_completed, n8n_favorites, n8n_theme"]
    end

    subgraph SUPABASE["Supabase"]
        SA["Auth service"]
        SP["Postgres<br/>user_profiles, user_progress,<br/>certificates, leaderboard"]
        RLS["Row Level Security policies"]
    end

    N8N["n8n instance"]

    CDN --> DASH
    CDN --> AUTH
    CDN --> CSS
    CDN --> DASHJS
    CDN --> WF
    DASH --> DASHJS
    DASH --> LS
    AUTH --> AUTHJS
    AUTHJS --> SA
    DASHJS --> SA
    DASHJS --> SP
    RLS --> SP
    SA --> SP
    WF --> N8N
```

[Rendered copy of the container view diagram](docs/diagrams/rendered/container-diagram.png) &middot; [Mermaid source](docs/diagrams/container-diagram.mmd)

### Authentication and progress sync

```mermaid
sequenceDiagram
    autonumber
    actor LE as Learner
    participant BR as Browser
    participant AJ as js/auth.js
    participant SA as Supabase Auth
    participant SP as Supabase Postgres
    participant LS as localStorage

    LE->>BR: Open auth.html
    BR->>AJ: DOMContentLoaded
    AJ->>SA: getSession()
    SA-->>AJ: no session
    AJ->>LE: Show sign-in form
    LE->>AJ: Submit email and password
    AJ->>SA: signUp or signInWithPassword
    SA-->>AJ: session token
    AJ->>SP: Trigger creates user_profiles row
    AJ->>BR: Redirect to dashboard.html
    BR->>LS: Read local progress
    LS-->>BR: completed, favorites, theme
    BR->>SP: Merge local progress into user_progress
    SP-->>BR: Rows scoped by auth.uid()
    BR-->>LE: Dashboard with synced progress
```

[Rendered copy of the authentication and progress sync diagram](docs/diagrams/rendered/auth-sequence.png) &middot; [Mermaid source](docs/diagrams/auth-sequence.mmd)

### CI/CD pipeline

```mermaid
flowchart TB
    TRIG["Push to main or pull request"]
    TEST["test job<br/>unit, auth, workflow validation"]
    BUILD["build job<br/>npm run build into dist/"]
    E2E["e2e job<br/>Playwright browser tests"]
    SHOTS["screenshot job<br/>capture UI images"]
    CF["Cloudflare Pages<br/>wrangler-action v4"]
    GP["GitHub Pages<br/>deploy-pages v4"]
    SUM["Build summary<br/>step summary"]

    TRIG --> TEST
    TEST --> BUILD
    BUILD --> E2E
    BUILD --> SHOTS
    E2E --> CF
    E2E --> GP
    SHOTS --> SUM
    CF --> SUM
    GP --> SUM
```

[Rendered copy of the CI/CD pipeline diagram](docs/diagrams/rendered/ci-cd-pipeline.png) &middot; [Mermaid source](docs/diagrams/ci-cd-pipeline.mmd)

The Mermaid sources live in [`docs/diagrams/`](docs/diagrams/) as pure `.mmd` files, which GitHub renders directly. The full walkthrough is in [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).

## Quick Start

### Run the hosted dashboard

Open [n8n-workflow-automation.cavin-otieno012.workers.dev](https://n8n-workflow-automation.cavin-otieno012.workers.dev). No installation and no account are required; progress is stored in your browser.

### Run it locally

```bash
git clone https://github.com/OumaCavin/n8n-workflow-automation.git
cd n8n-workflow-automation

python3 -m venv venv
source venv/bin/activate          # Windows: venv\Scripts\activate
pip install -r requirements.txt

npm install                       # optional, needed for the test suite
```

Then serve the directory and open the dashboard:

```bash
python3 -m http.server 8000       # then visit http://localhost:8000/dashboard.html
npx serve .                       # or: npx serve -l 3000
```

The dashboard is a static site, so any file server works. Serving over `file://` will break the workflow JSON downloads, because the browser blocks `fetch()` on local files.

### Build for deployment

```bash
npm run build      # writes the complete site into dist/
npm test           # unit, authentication, and workflow validation suites
npm run e2e        # browser tests against a local server
```

## Deployment

### Cloudflare Workers (primary)

The repository ships `.github/workflows/deploy-workers.yml`, which builds the site and publishes it with `cloudflare/wrangler-action@v4` as a Workers Static Assets project. The Worker serves the bundle directly from the edge network, so no Worker script runs on each request. Pushes to `main` deploy to production on the account `workers.dev` subdomain.

Add two repository secrets under **Settings → Secrets and variables → Actions**:

| Secret | Description |
|--------|-------------|
| `CLOUDFLARE_API_TOKEN` | API token with the Workers Scripts Edit permission |
| `CLOUDFLARE_ACCOUNT_ID` | Your Cloudflare account ID |

### GitHub Pages (secondary)

`.github/workflows/ci.yml` also builds and publishes to GitHub Pages. The Pages source is already set to **GitHub Actions**, so the workflow publishes `dist/` as a Pages artifact on every push to `main`, including `index.html`, `auth.html`, `css/`, `js/`, `workflows/`, and a `404.html` fallback.

### One-click alternatives

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/OumaCavin/n8n-workflow-automation)
[![Deploy with Netlify](https://www.netlify.com/img/deploy/button.svg)](https://app.netlify.com/start/deploy?repository=https://github.com/OumaCavin/n8n-workflow-automation)

See [DEPLOY.md](DEPLOY.md) for the full deployment guide.

## Authentication Setup

Sign-in is optional. Without an account the dashboard keeps working and stores progress in the browser. Sign in to sync progress across devices and keep certificates.

### Prerequisites

- A [Supabase](https://supabase.com) account (the free tier is enough)
- The `supabase/schema.sql` schema applied to your project

### Steps

1. **Create a project** at [supabase.com](https://supabase.com) and note the project URL and publishable key from **Settings → API**.
2. **Apply the schema.** Open the SQL Editor, paste the contents of [`supabase/schema.sql`](supabase/schema.sql), and run it. It creates the `user_profiles`, `user_progress`, `certificates`, and `leaderboard` tables, enables row level security on each, and adds the trigger that creates a profile row on signup.
3. **Configure the client.** Set the two constants at the top of [`js/auth.js`](js/auth.js) and [`js/auth-dashboard.js`](js/auth-dashboard.js):
   ```javascript
   const SUPABASE_URL = 'YOUR_SUPABASE_URL';
   const SUPABASE_ANON_KEY = 'YOUR_PUBLISHABLE_KEY';
   ```
   The publishable key is designed to be shipped to the browser; access is controlled by the row level security policies in the schema.
4. **Allow the deployment origins.** In **Authentication → URL Configuration**, set **Site URL** to your production URL and add each deployment origin to **Redirect URLs**, for example `https://n8n-workflow-automation.cavin-otieno012.workers.dev/*` and `http://localhost:8000/*`.
5. **Enable the email provider** under **Authentication → Providers**, then redeploy.

## Project Structure

```mermaid
flowchart LR
    ROOT["n8n-workflow-automation"]

    ROOT --> WEB["dashboard.html<br/>main dashboard"]
    ROOT --> AUTH["auth.html<br/>authentication page"]
    ROOT --> JS["js/<br/>auth.js, auth-dashboard.js"]
    ROOT --> CSS["css/<br/>auth-styles.css"]
    ROOT --> WF["workflows/<br/>50 n8n workflow files"]
    ROOT --> DB["supabase/<br/>schema.sql with RLS"]
    ROOT --> TESTS["tests/<br/>unit, auth, e2e suites"]
    ROOT --> SCRIPTS["scripts/<br/>build.js, capture-screenshots.js"]
    ROOT --> DOCS["docs/<br/>ARCHITECTURE.md, diagrams/, screenshots/"]
    ROOT --> CI[".github/workflows/<br/>ci.yml, deploy-cloudflare.yml"]
    ROOT --> DIST["dist/<br/>generated build output"]
```

[Rendered copy of the project structure diagram](docs/diagrams/rendered/project-structure.png) &middot; [Mermaid source](docs/diagrams/project-structure.mmd)

## Workflow Examples

The 50 files in `workflows/` cover the full learning path. Import any of them into n8n with **Create Workflow → Import from File**.

### Getting started

| Workflow | File | What it teaches |
|----------|------|-----------------|
| Currency Exchange Converter | `currency_exchange.json` | Form Trigger, HTTP Request, and field transformation against a live exchange-rate API |
| Currency Rates | `currency_rates.json` | Fetching and formatting a third-party JSON API |
| Event Signup | `event_signup.json` | Building a structured signup record from form input |
| Contact Record | `contact_record_solution.json` | Creating a normalised record with Edit Fields |
| Filtered Contact | `contact_filtered.json` | Selecting only the fields another system needs |

### Triggers and logic

| Workflow | File | What it teaches |
|----------|------|-----------------|
| Webhook Validation | `1.1.2_starter_webhook-validation.json` | Validating incoming webhook payloads before processing |
| Nested Payload Transform | `1.1.3_starter_nested-payload-transform.json` | Flattening nested JSON with dot-notation expressions |
| Consumer Workflow | `1.2.1_starter_consumer-workflow.json` | Chaining workflows over HTTP |
| Producer Workflow | `1.2.2_starter_producer-workflow.json` | Publishing data to external systems |
| Scheduled Workflow | `1.3.2_starter_scheduled-workflow.json` | Time-based branching with IF nodes |
| Multi-Source Merge | `3.3.1_starter_multi-source-merge.json` | Combining several branches with Merge |
| Wait and Delay | `3.2.1_starter_wait-delay.json` | Introducing deliberate delays |

### Data processing and reliability

| Workflow | File | What it teaches |
|----------|------|-----------------|
| Retry Queue | `4.1.1_solution_retry-queue.json` | Retrying failed operations |
| JSON Transform | `4.2.1_starter_json-transform.json` | Reshaping JSON payloads |
| JavaScript Code Flatten | `2.2.1_starter_js-code-flatten.json` | Custom JavaScript in a Code node |
| Python Code Validate | `2.2.2_starter_python-code-validate.json` | Python in a Code node |
| Error Handling | `error_handling_start.json` | Catching failures with Error Trigger |
| Database Backup | `5.4.1_starter_database-backup.json` | Scheduled backups |

### Integrations

| Workflow | File | What it teaches |
|----------|------|-----------------|
| Email Notification | `5.1.1_starter_email-notification.json` | Sending email from a workflow |
| CRM Contact Sync | `5.2.1_starter_crm-contact-sync.json` | Writing to a CRM |
| Slack Notification | `5.3.1_starter_slack-notification.json` | Posting to Slack |
| Webhook Integration | `webhook_integration_start.json` | Exposing a webhook endpoint |
| API Authentication | `api_authentication_start.json` | OAuth token flows and credential management |

### AI and LLM

| Workflow | File | What it teaches |
|----------|------|-----------------|
| Customer Feedback Classifier | `feedback_classify_route.json` | Sentiment analysis with an AI agent and Switch routing |
| Feedback Summary | `feedback_summary.json` | Summarising feedback with an LLM |
| Onboarding Tier Classifier | `onboarding_classifier.json` | Classifying accounts into service tiers |
| Project Health Advisor | `project_health_form_start.json` | AI-generated recommendations |
| Weather Summary | `weather_summary_start.json` | AI agents with validated external input |

### DevOps, marketing, and HR

| Workflow | File | What it teaches |
|----------|------|-----------------|
| Deploy Notification | `6.1.1_starter_deploy-notify.json` | Notifying teams after a deployment |
| Monitor and Alert | `6.2.1_starter_monitor-alert.json` | Threshold-based alerting |
| CI/CD Trigger | `6.3.1_starter_ci-cd-trigger.json` | Triggering pipelines from n8n |
| Social Auto | `7.1.1_starter_social-auto.json` | Automating social posts |
| Email Campaign | `7.2.1_starter_email-campaign.json` | Running a campaign workflow |
| Lead Scoring | `7.3.1_starter_lead-score.json` | Scoring and routing inbound leads |
| Onboarding Workflow | `8.1.1_starter_onboarding-wf.json` | Automating new-hire onboarding |
| Leave Request | `8.2.1_starter_leave-request.json` | Approving time off |
| Survey Collection | `8.3.1_starter_survey-collect.json` | Collecting and routing survey responses |

## n8n Expressions

```javascript
{{ $json.fieldName }}        // Access field
{{ $now }}                   // Current timestamp
{{ $json.price * 1.1 }}      // Calculate
{{ $binary.file.data }}      // Binary data
```

## Testing

```bash
npm test           # unit tests, authentication tests, workflow JSON validation
npm run e2e        # Playwright browser tests
npm run screenshots # regenerate the README screenshots
```

The end-to-end suite drives a real browser against a local server and covers the accessibility tree, keyboard navigation, search and filtering, modal focus management, progress persistence, the theme toggle, the sign-in page, and the mobile layout.

## Testing

Every user-facing feature is exercised against a real browser and a real static server.

| Suite | Command | Result |
|-------|---------|--------|
| Dashboard unit tests | `npm run test:unit` | 121 of 121 passed |
| Authentication unit tests | `npm run test:auth` | 65 of 65 passed |
| Workflow JSON validation | `npm run validate-workflows` | 50 of 50 passed |
| End-to-end core suite | `npm run e2e` | 50 of 50 passed |
| End-to-end feature suite | `npm run test:features` | 59 of 59 passed |

```bash
npm ci
npx playwright install --with-deps chromium
npm test
npm run e2e
npm run test:features
```

The full breakdown, including the defects the suite found and how they were fixed, is in [TESTING.md](TESTING.md).

## Browser Compatibility

| Browser | Minimum Version | Recommended |
|---------|-----------------|-------------|
| Chrome | 88+ | Latest |
| Firefox | 85+ | Latest |
| Safari | 14+ | Latest |
| Edge | 88+ | Latest |

The dashboard uses ES6+ JavaScript, CSS custom properties for theming, and `localStorage` for progress tracking. It respects the `prefers-reduced-motion` setting.

## Contributing

Contributions are welcome. Please open an issue or a pull request on [GitHub](https://github.com/OumaCavin/n8n-workflow-automation).

## Author

**Cavin Otieno** — Software Developer and Automation Expert

- GitHub: [@OumaCavin](https://github.com/OumaCavin)
- Email: cavin.otieno012@gmail.com

## Resources

- [n8n Official Documentation](https://docs.n8n.io/)
- [n8n Community Forum](https://community.n8n.io/)
- [n8n GitHub Repository](https://github.com/n8n-io/n8n)
- [Supabase Documentation](https://supabase.com/docs)
- [Cloudflare Pages Documentation](https://developers.cloudflare.com/pages/)

## License

[MIT](LICENSE) — Copyright (c) 2026 Cavin Otieno