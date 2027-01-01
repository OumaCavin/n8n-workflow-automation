# Deployment Guide

The project is a static site, so any static host works. Two GitHub Actions pipelines publish it automatically, and two hosted platforms can deploy it with a single click.

## Live URLs

| Deployment | URL | Pipeline |
|------------|-----|----------|
| Cloudflare Workers | [n8n-workflow-automation.cavin-otieno012.workers.dev](https://n8n-workflow-automation.cavin-otieno012.workers.dev) | `.github/workflows/deploy-workers.yml` |
| GitHub Pages | [oumacavin.github.io/n8n-workflow-automation](https://oumacavin.github.io/n8n-workflow-automation) | `.github/workflows/ci.yml` |

## Build output

`npm run build` produces the complete `dist/` bundle. Every deployment publishes this directory, and it contains everything the browser needs at runtime.

```
dist/
├── index.html          dashboard, served at the site root
├── dashboard.html      dashboard, also reachable directly
├── auth.html           sign-in, sign-up, and password reset
├── css/auth-styles.css stylesheet for the authentication page
├── js/auth.js          authentication page logic
├── js/auth-dashboard.js session handling and progress sync
├── workflows/*.json    50 importable n8n workflow files
├── supabase/schema.sql database schema with row level security
├── 404.html            fallback page for unknown paths
└── .nojekyll           tells GitHub Pages to serve files verbatim
```

Publishing only `dashboard.html` and `workflows/` is not enough: the dashboard loads `css/auth-styles.css` and `js/auth-dashboard.js`, and the sign-in button links to `auth.html`.

## Cloudflare Workers

The primary target. The pipeline builds in CI and publishes with Wrangler as a Workers Static Assets project. Cloudflare serves the uploaded asset manifest directly from the edge network, so no Worker script is invoked for each request.

### Repository secrets

Add these under **Settings → Secrets and variables → Actions**:

| Secret | Where to find it |
|--------|------------------|
| `CLOUDFLARE_API_TOKEN` | Cloudflare dashboard → My Profile → API Tokens → Create Token, with the Account → Workers Scripts → Edit permission |
| `CLOUDFLARE_ACCOUNT_ID` | Cloudflare dashboard → Workers & Pages → your account overview |

### How it behaves

- A push to `main` builds the site and deploys it to the account `workers.dev` subdomain.
- The Worker name in `wrangler.toml` determines the hostname, giving `n8n-workflow-automation.cavin-otieno012.workers.dev`.
- The build artifact is also uploaded as a workflow artifact, so the exact published bundle can be downloaded from any run.

Change the `name` field in `wrangler.toml` to publish under a different Worker hostname.

## GitHub Pages

The secondary target. `.github/workflows/ci.yml` runs the test suite, validates every workflow JSON file, checks the dashboard structure, builds the bundle, and publishes it.

The Pages source is already set to **GitHub Actions**, so the workflow publishes without further configuration. GitHub Pages is only available for private repositories on GitHub Pro, GitHub Team, or GitHub Enterprise Cloud, so the repository must be public on a free plan.

## One-click platforms

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/OumaCavin/n8n-workflow-automation)
[![Deploy with Netlify](https://www.netlify.com/img/deploy/button.svg)](https://app.netlify.com/start/deploy?repository=https://github.com/OumaCavin/n8n-workflow-automation)

For Vercel, set the framework preset to **Other** and keep `vercel.json`, which routes `/` to `dashboard.html` and sends the correct CORS headers for the workflow JSON files. For Netlify, set the publish directory to `dist` and the build command to `npm run build`.

## Local verification

Run the same checks the pipeline runs before publishing:

```bash
npm ci
npm run build     # produce dist/
npm test          # unit, authentication, and workflow validation suites
npm run e2e       # Playwright browser tests against a local server
npm run screenshots  # regenerate the README images
```

## Troubleshooting

**The page loads unstyled.** The stylesheet was not published. Confirm `dist/css/auth-styles.css` exists and that the deployment published the whole `dist/` directory.

**The sign-in button leads to a 404.** `auth.html` was not published. It is included in the build output.

**Workflow downloads fail.** The `workflows/` directory was not published, or the site is being opened over `file://` instead of HTTP, which blocks `fetch()`.

**Cloudflare deployment fails with an authentication error.** The `CLOUDFLARE_API_TOKEN` secret is missing, expired, or lacks the Workers Scripts Edit permission for the account named by `CLOUDFLARE_ACCOUNT_ID`.

**GitHub Pages deployment fails on the first run.** Confirm **Settings → Pages → Source** is set to **GitHub Actions**.

**Authentication redirects fail in production.** The deployment origin is not on the Supabase **Redirect URLs** allow list, and **Site URL** still points at localhost. See the authentication setup section in the README.

---

Built by Cavin Otieno | [View on GitHub](https://github.com/OumaCavin/n8n-workflow-automation)