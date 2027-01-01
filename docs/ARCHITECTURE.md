# n8n Workflow Automation - Architecture

The n8n Workflow Automation project is a purely static learning dashboard for n8n workflow automation, authored by Cavin Otieno. It ships as a set of immutable files: a single-page dashboard, a separate authentication page, two plain JavaScript modules, one stylesheet and 50 workflow JSON files that a learner imports into their own n8n instance. There is no application server anywhere in the system. Optional authentication is delegated to Supabase, the whole client is deployed from a GitHub Actions pipeline to Cloudflare Workers and GitHub Pages, and every piece of learner state lives either in the browser or in four Row Level Security protected Postgres tables.

The diagrams below are stored as plain Mermaid source under `docs/diagrams/`, so they can be rendered by GitHub or by any Mermaid tool without a build step.

## 1. System context

```mermaid
flowchart LR
  LEARNER(["Learner"])

  subgraph HOSTING["Trust Boundary A - Public Static Hosting"]
    direction TB
    CF["Cloudflare Workers - primary host"]
    GHP["GitHub Pages - secondary host"]
    VER["Vercel config - alternative host"]
  end

  subgraph CLIENT["Trust Boundary B - User Browser"]
    direction TB
    RUNTIME["Browser runtime - no application server"]
    DASH["dashboard.html - learning dashboard"]
    AUTH["auth.html - login signup and password reset"]
    JS["js/auth.js and js/auth-dashboard.js"]
    CSS["css/auth-styles.css"]
    WFCAT["workflows directory - 50 JSON files"]
    STORE[("localStorage - 7 progress keys")]
  end

  subgraph CLOUD["Trust Boundary C - Supabase Hosted Backend"]
    direction TB
    SUPAUTH["Supabase Auth - email and password"]
    RLS["RLS policy layer - auth.uid scoping"]
    SDB[("Supabase Postgres - 4 tables")]
  end

  subgraph INSTANCE["Trust Boundary D - Instructor Owned n8n"]
    direction TB
    N8["n8n instance - runs the imported workflows"]
  end

  LEARNER -->|"Opens the dashboard URL"| CF
  LEARNER -->|"Opens the dashboard URL"| GHP
  LEARNER -.->|"Optional alternative host"| VER
  CF -->|"Serves static files"| RUNTIME
  GHP -->|"Serves static files"| RUNTIME
  VER -.->|"Serves static files"| RUNTIME
  RUNTIME --> DASH
  RUNTIME --> AUTH
  DASH -->|"Loads"| JS
  AUTH -->|"Loads"| JS
  AUTH -->|"Loads"| CSS
  RUNTIME -->|"Downloads workflow JSON"| WFCAT
  JS -->|"Sign up and sign in with email and password"| SUPAUTH
  SUPAUTH -->|"Issues session token and user id"| JS
  JS -->|"Queries scoped by auth.uid"| RLS
  RLS -->|"Allows only rows owned by the user"| SDB
  JS -->|"Reads and writes progress"| STORE
  WFCAT -->|"JSON file downloaded by the learner"| LEARNER
  LEARNER -->|"Imports the JSON into own instance"| N8
```

[Rendered copy](rendered/system-context.png) &middot; [Mermaid source](diagrams/system-context.mmd)

Everything the learner consumes is a static file. Cloudflare Workers is the primary host and GitHub Pages is the secondary host, with a Vercel configuration kept as an alternative. The browser is the only runtime: it loads `dashboard.html` or `auth.html`, the JavaScript and CSS assets, and downloads the workflow JSON files. The browser is also the only component that talks to Supabase, and it only holds a public publishable key, so every cloud read and write depends on the Row Level Security policies in `supabase/schema.sql`. The workflow JSON files leave the static host as plain downloads and are imported by the learner into an n8n instance that the instructor owns; the site never executes a workflow itself.

## 2. Container view

```mermaid
flowchart TB
  subgraph HOSTING["Static Hosting"]
    direction LR
    CF["Cloudflare Workers"]
    GHP["GitHub Pages"]
    VER["Vercel config"]
  end

  subgraph BROWSER["Browser Runtime"]
    direction TB
    DASH["dashboard.html - SPA style single page"]
    AUTH["auth.html - login signup and reset"]
    AUTHJS["js/auth.js - auth page logic"]
    DASHJS["js/auth-dashboard.js - dashboard auth integration"]
    CSS["css/auth-styles.css - auth page styles"]
    WF["workflows - 50 importable n8n JSON files"]
    LS[("localStorage - guest progress store")]
  end

  subgraph SUPA["Supabase"]
    direction TB
    AUTH_SVC["Supabase Auth service - email and password"]
    RLS["RLS policy layer - auth.uid equals owner id"]
    PG[("Supabase Postgres<br/>user_profiles<br/>user_progress<br/>certificates<br/>leaderboard")]
  end

  subgraph N8N["n8n"]
    N8INST["n8n instance - instructor owned"]
  end

  CF -->|"Serves"| DASH
  CF -->|"Serves"| AUTH
  CF -->|"Serves"| WF
  GHP -->|"Serves"| DASH
  GHP -->|"Serves"| AUTH
  GHP -->|"Serves"| WF
  VER -.->|"Alternative host"| DASH
  DASH -->|"Loads"| DASHJS
  AUTH -->|"Loads"| AUTHJS
  AUTH -->|"Loads"| CSS
  AUTHJS -->|"Reads and writes"| LS
  DASHJS -->|"Reads and writes"| LS
  AUTHJS -->|"Sign up sign in and reset"| AUTH_SVC
  DASHJS -->|"Session check and profile load"| AUTH_SVC
  AUTH_SVC -->|"Session token and user id"| AUTHJS
  AUTH_SVC -->|"Session token and user id"| DASHJS
  AUTHJS -->|"Profile queries"| RLS
  DASHJS -->|"Progress select and upsert"| RLS
  RLS -->|"Filters rows by auth.uid"| PG
  DASH -->|"Fetches JSON on download"| WF
  WF -->|"Imported by the learner"| N8INST
```

[Rendered copy](rendered/container-diagram.png) &middot; [Mermaid source](diagrams/container-diagram.mmd)

The static host holds files only, with no runtime to compromise. Inside the browser the dashboard and the auth page are two separate documents, each with its own script, and both scripts read and write the same `localStorage` keys, which is why guest mode and signed-in mode share one progress model. Supabase is drawn as two cooperating services: Auth owns credentials and session tokens, Postgres owns the four tables, and the RLS policy layer sits between the browser queries and the tables so that a query can only ever reach rows owned by the signed-in user.

## 3. Dashboard component map

```mermaid
flowchart TB
  subgraph PAGE["dashboard.html internals"]
    direction TB
    HDR["Header bar"]
    RING["Progress ring"]
    THEME["Theme toggle"]
    AUTHB["Sign in and sign up buttons"]
    USERMENU["User menu - injected"]
    SYNC["Sync status indicator - injected"]
    HACT["Header action buttons"]
    STATS["Stats grid"]
    FILTER["Filter bar"]
    SEARCH["Search input"]
    DIFF["Difficulty filter buttons"]
    FAV["Favorites filter"]
    TABS["Module tabs - 10 modules"]
    CONTENT["Module content grids"]
    CARDS["Workflow cards"]
    subgraph MODALS["Overlay modals"]
      direction LR
      WM["Workflow detail modal"]
      QM["Quiz modal"]
      CM["Certificate modal - jsPDF export"]
      VM["Video modal"]
      SM["Share modal"]
      AM["Analytics panel"]
    end
    TOAST["Toast notifications"]
    AUTHJS["js/auth-dashboard.js"]
  end

  HDR --> RING
  HDR --> THEME
  HDR --> AUTHB
  HDR --> USERMENU
  HDR --> SYNC
  HDR --> HACT
  HDR --> STATS
  STATS --> FILTER
  FILTER --> SEARCH
  FILTER --> DIFF
  FILTER --> FAV
  FILTER --> TABS
  TABS --> CONTENT
  CONTENT --> CARDS
  CARDS -->|"Opens"| WM
  WM -->|"Shows the lesson video"| VM
  WM -->|"Opens the share dialog"| SM
  HACT -->|"Take a quiz"| QM
  HACT -->|"Generate certificate"| CM
  HACT -->|"View analytics"| AM
  AUTHJS -->|"Injects the user menu"| USERMENU
  AUTHJS -->|"Updates the sync status text"| SYNC
  AUTHJS -->|"Hides the sign in buttons"| AUTHB
  CARDS -->|"Mark complete or favorite"| TOAST
  QM -->|"Submit the answer"| TOAST
  CM -->|"Save the certificate"| TOAST
```

[Rendered copy](rendered/dashboard-components.png) &middot; [Mermaid source](diagrams/dashboard-components.mmd)

`dashboard.html` is one page organised as a header, a stats grid, a filter bar, ten module tabs and one content grid per module. The filter bar narrows the rendered cards by free-text search, by difficulty and by the favorites flag, and each card opens the workflow detail modal, which in turn opens the video and share modals. The quiz and certificate modals and the analytics panel are reached from the header, and the certificate is produced as a PDF in the browser with jsPDF. `js/auth-dashboard.js` is the only part of the page that knows about authentication: it injects the user menu and the sync status text into the header and hides the sign-in buttons once a session exists, so the rest of the dashboard stays authentication agnostic.

## 4. Authentication sequence

```mermaid
sequenceDiagram
  autonumber
  actor LE as Learner
  participant PAGE as Browser auth.html
  participant AJ as js/auth.js
  participant SA as Supabase Auth
  participant SP as Supabase Postgres
  participant LS as localStorage

  LE->>PAGE: Open auth.html and choose the Sign up tab
  PAGE->>AJ: Submit the signup form with email and password
  AJ->>SA: signUp with email and password
  SA-->>AJ: Session token and user id issued
  SA->>SP: Trigger creates the user_profiles row on signup
  SP-->>SA: Profile row stored
  AJ-->>PAGE: Show success and redirect to dashboard.html
  PAGE->>AJ: Dashboard loads and calls initAuth
  AJ->>SA: getSession to check for an existing session
  SA-->>AJ: Session token or null
  AJ->>SP: Select user_profiles where id equals the user id
  SP-->>AJ: Profile row returned under the RLS policies
  AJ->>LS: Read the local progress keys
  LS-->>AJ: Completion favorites theme time streak and quiz data
  AJ->>SP: Select user_progress for this user
  SP-->>AJ: Cloud progress row returned
  AJ->>LS: Merge the cloud state into localStorage
  Note over AJ,LS: On sign in the newest completedAt timestamp wins for completions and the cloud value wins for the remaining keys
  AJ->>SP: Upsert user_progress on every local change
  SP-->>AJ: Row accepted under the RLS policies
  LE->>PAGE: Choose Sign out from the user menu
  PAGE->>AJ: handleLogout
  AJ->>SA: signOut
  SA-->>AJ: Session revoked
  AJ->>LS: Keep the local keys for the next guest session
```

[Rendered copy](rendered/auth-sequence.png) &middot; [Mermaid source](diagrams/auth-sequence.mmd)

Sign-up is the only path that creates cloud state. `js/auth.js` calls `signUp` with the email and password, Supabase Auth issues the session token, and the `on_auth_user_created` trigger inserts the matching `user_profiles` row. When the dashboard loads, `initAuth` checks for an existing session, reads the profile under the RLS policies, and then merges the cloud progress row into `localStorage`. The merge keeps the newest `completedAt` timestamp for each completed workflow and lets the cloud value win for the remaining keys. From that point on every local change is pushed back to `user_progress` as a debounced upsert, and sign-out revokes the session while leaving the local keys in place for the next guest session.

## 5. CI/CD pipeline

```mermaid
flowchart TB
  TRIG["GitHub Actions trigger - push to main or pull_request"]

  subgraph CHECKS["Validation Jobs"]
    direction LR
    TEST["Unit test job - npm test"]
    WFJOB["Workflow JSON validation job - parses 50 files and checks the required fields"]
    DASHJOB["Dashboard validation job - checks the required functions and module ids"]
  end

  BUILD["Build the static site into dist<br/>Copy dashboard.html to index.html"]
  E2E["Playwright end to end job - drives the dashboard"]
  SHOTS["Upload the screenshots artifact"]
  CFDEP["Deploy to Cloudflare Workers<br/>cloudflare/wrangler-action@v4<br/>Static assets published on push to main"]
  GHDEP["Deploy to GitHub Pages<br/>actions/deploy-pages@v4"]
  SUM["Build summary job - writes the GitHub step summary"]

  TRIG --> TEST
  TRIG --> WFJOB
  TRIG --> DASHJOB
  TEST --> BUILD
  WFJOB --> BUILD
  DASHJOB --> BUILD
  BUILD --> E2E
  E2E --> SHOTS
  BUILD --> CFDEP
  BUILD --> GHDEP
  TEST --> SUM
  WFJOB --> SUM
  DASHJOB --> SUM
  SUM -.->|"Reported in the job summary"| CFDEP
```

[Rendered copy](rendered/ci-cd-pipeline.png) &middot; [Mermaid source](diagrams/ci-cd-pipeline.mmd)

Every push to `main` and every pull request runs three independent validation jobs: the unit test suite, the workflow JSON parser that confirms the 50 files parse and carry the required fields, and the dashboard structure check that confirms the required functions and module ids are present. The build step then assembles the static site into `dist/`, where `dashboard.html` is copied to `index.html` so that the host root resolves. The build feeds two independent deployment targets: Cloudflare Workers through `cloudflare/wrangler-action@v4`, which publishes the bundle as a Workers Static Assets project on a push to `main` and serves it from the edge network without invoking a Worker script per request, and GitHub Pages through `actions/deploy-pages@v4`. A Playwright end-to-end job drives the dashboard and uploads its screenshots as an artifact, and a final summary job collects the results of the three validation jobs into the GitHub step summary.

## 6. Progress state sync

```mermaid
flowchart LR
  subgraph LOCAL["Browser localStorage"]
    direction TB
    L1["n8n_completed"]
    L2["n8n_favorites"]
    L3["n8n_theme"]
    L4["n8n_time_spent"]
    L5["n8n_streak"]
    L6["n8n_quiz_scores"]
    L7["n8n_guest_mode"]
    GUEST["Guest mode - no session so no cloud write is attempted"]
  end

  subgraph CLOUD["Supabase Postgres - user_progress row"]
    direction TB
    C1["completed_workflows - jsonb"]
    C2["favorites - text array"]
    C3["theme - text"]
    C4["time_spent - integer"]
    C5["streak - jsonb"]
    C6["quiz_scores - jsonb"]
  end

  subgraph SUPPORT["Supporting cloud tables"]
    direction TB
    P1["user_profiles - display name and avatar"]
    P2["certificates - issued certificate records"]
    P3["leaderboard - points and completion counts"]
  end

  UI["Dashboard user menu and analytics panel"]
  RLS["Row Level Security - every read and write is restricted to the auth.uid of the signed in user"]

  C1 -->|"Sign in merge - newest completedAt wins"| L1
  L1 -->|"Session write back - debounced upsert"| C1
  C2 -->|"Sign in merge - cloud value wins"| L2
  L2 -->|"Session write back - debounced upsert"| C2
  C3 -->|"Sign in merge - cloud value wins"| L3
  L3 -->|"Session write back - debounced upsert"| C3
  C4 -->|"Sign in merge - cloud value wins"| L4
  L4 -->|"Session write back - debounced upsert"| C4
  C5 -->|"Sign in merge - cloud value wins"| L5
  L5 -->|"Session write back - debounced upsert"| C5
  C6 -->|"Sign in merge - cloud value wins"| L6
  L6 -->|"Session write back - debounced upsert"| C6
  L7 -.->|"Local only - never synced to the cloud"| GUEST
  GUEST -.->|"Blocks every cloud write"| L1
  P1 -->|"Sign in pull - profile drives the user menu"| UI
  P2 -.->|"Schema table - the PDF is generated locally with jsPDF"| UI
  P3 -.->|"Schema table - readable by any signed in user"| UI
  RLS -->|"Applies to every row"| C1
  RLS --> P1
  RLS --> P2
  RLS --> P3
```

[Rendered copy](rendered/state-sync.png) &middot; [Mermaid source](diagrams/state-sync.mmd)

The `localStorage` keys and the `user_progress` columns map one to one: `n8n_completed` to `completed_workflows`, `n8n_favorites` to `favorites`, `n8n_theme` to `theme`, `n8n_time_spent` to `time_spent`, `n8n_streak` to `streak`, and `n8n_quiz_scores` to `quiz_scores`. `n8n_guest_mode` is local only, never leaves the browser, and is what stops the sync code from attempting a cloud write when there is no session. On sign-in the flow runs from the cloud into `localStorage`; during a session it runs back from `localStorage` to the cloud as a debounced upsert on every change. `user_profiles` is a separate pull that feeds the user menu, while `certificates` and `leaderboard` exist in the schema but are not yet written by the client. Every row in every table is protected by Row Level Security, so a query can only ever touch rows whose owner id equals the `auth.uid` of the signed-in user.

## Component inventory

| Component | Technology | Responsibility |
| --- | --- | --- |
| `dashboard.html` | HTML5, CSS, vanilla JavaScript | Main learning dashboard: module tabs, workflow cards, search and difficulty filters, favorites, quizzes, certificates, analytics and progress import and export |
| `auth.html` | HTML5, CSS, vanilla JavaScript | Login, signup, forgot password and reset password screens with tab based form switching |
| `css/auth-styles.css` | CSS | Styling and responsive layout for the authentication pages |
| `js/auth.js` | JavaScript, Supabase JavaScript client | Builds the Supabase client from the project URL and the publishable key, then handles signup, sign in, password reset and the redirect to the dashboard |
| `js/auth-dashboard.js` | JavaScript, Supabase JavaScript client | Boots the dashboard session, injects the user menu and the sync status, loads and updates the profile, and merges and syncs progress |
| `workflows/*.json` | n8n workflow JSON, 50 files | Importable automation workflows grouped by module and tagged with a difficulty level |
| Browser `localStorage` | Web Storage API | Guest mode progress, favorites, theme, time spent, streak, quiz scores and the guest mode flag |
| Supabase Auth | Hosted authentication service | Email and password accounts, session token issuance and the signup trigger |
| Supabase Postgres | PostgreSQL with Row Level Security | `user_profiles`, `user_progress`, `certificates` and `leaderboard`, each restricted to the signed-in user |
| `supabase/schema.sql` | SQL | Table definitions, RLS policies, the profile creation trigger and the leaderboard helper function |
| GitHub Actions | CI/CD | Unit tests, workflow JSON validation, dashboard validation, static build and deployment |
| jsPDF | Browser PDF library | Generates the course certificate PDF entirely on the client |

## Deployment targets

| Target | Pipeline | Trigger | URL role |
| --- | --- | --- | --- |
| Cloudflare Workers | GitHub Actions job using `cloudflare/wrangler-action@v4` and `wrangler.toml` | Push to `main` publishes the static assets to the account `workers.dev` subdomain | Primary production URL |
| GitHub Pages | GitHub Actions job using `actions/deploy-pages@v4` | Push to `main` | Secondary production URL and the repository site |
| Vercel | `vercel.json` static build configuration | Deployment started from Vercel or from a connected repository | Alternative host for the same static assets |

All three targets serve the same build output, so the site root must contain `index.html`, which is produced by copying `dashboard.html` during the build step.