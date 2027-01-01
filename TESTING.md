# Testing Report

Every user-facing feature of the dashboard and the authentication page is exercised against a real browser and a real static server. The suites below run in CI on every push and can be run locally with the commands in each section.

| Suite | Command | Result |
|-------|---------|--------|
| Dashboard unit tests | `npm run test:unit` | 121 of 121 passed |
| Authentication unit tests | `npm run test:auth` | 65 of 65 passed |
| Workflow JSON validation | `npm run validate-workflows` | 50 of 50 passed |
| End-to-end core suite | `npm run e2e` | 50 of 50 passed |
| End-to-end feature suite | `npm run test:features` | 59 of 59 passed |

## Feature coverage

The feature suite groups 59 assertions across the following areas. Each one drives the interface the way a learner would, and each one asserts on observable state rather than on the presence of a string in the source.

| Group | Assertions | What is verified |
|-------|-----------|------------------|
| Page load | 4 | Title, absence of uncaught errors, absence of console errors, all 25 exercise cards render |
| Authentication integration | 4 | The Supabase client initialises, guest mode is detected, the sign in and sign up controls render, the guest prompt is dismissible |
| Search and filtering | 8 | Keyword search narrows the list, the filter reacts to pasted values, the empty state appears and its reset restores every card, the three difficulty filters keep only matching cards, the favourites filter keeps only favourites |
| Module tabs | 4 | Clicking a tab activates the matching panel, exactly one tab reports itself as selected, arrow keys move between tabs, the module badge count updates after a completion |
| Progress tracking | 4 | Completing an exercise moves the counter, the result is written to localStorage, toggling it off removes it again, and reset clears everything |
| Modals | 8 | The workflow modal opens with the right title, takes focus, closes with both Escape and the close button, the video modal opens, the share modal reports the summary, the quiz modal opens, and the certificate modal stays gated until five exercises are complete |
| Analytics, export and import | 3 | The analytics panel opens and reports difficulty totals, export downloads a timestamped JSON file, import accepts an exported file |
| Theme | 1 | The toggle switches to dark, persists to localStorage, and switches back |
| Workflow downloads | 1 | A workflow JSON file is fetched from the published bundle and parses into named nodes |
| Accessibility | 10 | The skip link precedes every other focusable element and receives focus on Tab, the main landmark exists, all ten tabs and ten panels expose their roles, all five modals expose dialog semantics, live regions exist, every button has an accessible name, and the search input has a visible label |
| Responsive layout | 2 | No horizontal overflow at 390 pixels or 820 pixels |
| Authentication page | 8 | No runtime errors, the loading overlay is dismissed, the sign in form renders, the tabs switch in both directions, empty submission shows a validation message, the password visibility toggle works in both directions, the forgot password form opens, and the guest link records the guest preference |
| Theming | 1 | No purple hue remains in any computed style on the page |

## Defects found and fixed

Five defects surfaced during this pass. Three were application faults and two were faults in the tests themselves.

**The styled form validation never ran.** Every input on the authentication page carried the native `required` attribute, so the browser blocked the submit event before the application handler could reach it. Learners saw a native browser tooltip instead of the designed inline message, and the inline error elements in the markup were dead code. The four submit handlers already validated every required field, so the fix was to add `novalidate` to the forms and let the application own the feedback. The inline messages now appear as designed, and `showFieldError` additionally sets `aria-invalid` on the field and points `aria-describedby` at the message so screen readers announce it.

**Two test assertions measured the wrong thing.** The filter assertions counted cards with Playwright's `:visible` selector, which also accounts for whether the card sits in the active module panel. A card that the filter had deliberately kept was reported as hidden because a different module was open, so the difficulty filters appeared to select nothing. The assertions now read the inline display style that the filter sets, which measures the filter itself.

**A progress assertion toggled the same exercise twice.** The completion test and the persistence test both clicked the status control of the first card in the active module, so the second click undid the first and the stored progress came back empty. The persistence check now completes a distinct exercise, asserts that workflow ids were written, and a separate assertion covers toggling a completion off again.

**A focus assertion started from the wrong place.** The skip link check pressed Tab after blurring the active element, but the browser resumes sequential focus navigation from the last focused position rather than from the document start, so focus landed on a header button. The suite now asserts both that the skip link is the first focusable element in document order and, after a reload, that Tab actually lands on it.

**Two statistics disagreed with the interface.** The stat cards reported 40 total workflows and 6 core modules while the dashboard renders 25 exercises across 10 modules. Both figures are now derived from the real data.

## Live deployment verification

Both browser suites accept an `E2E_BASE_URL` environment variable, so they run against the published site as well as the local build. The deployment pipeline uses this to verify the bundle it just published, which means a deployment that renders incorrectly fails the workflow instead of passing silently.

Both published deployments were verified this way:

| Deployment | Core suite | Feature suite |
|------------|-----------|---------------|
| [n8n-workflow-automation.cavin-otieno012.workers.dev](https://n8n-workflow-automation.cavin-otieno012.workers.dev) | 50 of 50 passed | 59 of 59 passed |
| [oumacavin.github.io/n8n-workflow-automation](https://oumacavin.github.io/n8n-workflow-automation) | 50 of 50 passed | 59 of 59 passed |

```bash
E2E_BASE_URL=https://n8n-workflow-automation.cavin-otieno012.workers.dev npm run e2e
E2E_BASE_URL=https://n8n-workflow-automation.cavin-otieno012.workers.dev npm run test:features
```

One difference between the two hosts is worth recording. Cloudflare Workers serves the canonical extensionless path, so `/dashboard.html` answers with a redirect to `/dashboard`, while GitHub Pages serves the file name directly. Both resolve to the same document, and the suite accepts either form.

## Features that cannot be verified automatically

Three behaviours depend on a live Supabase project and a real user account, so they are verified by design and by manual walkthrough rather than by an automated assertion.

Signing in, signing up, and the password reset round trip require a working Supabase project, an email provider, and credentials that do not belong in the repository. The suite covers the surrounding behaviour instead: the Supabase client initialises without error, the session check resolves, the signed-out state renders correctly, the guest path records the preference, and every form validates before it reaches the network.

Certificate PDF generation requires at least five completed exercises and a browser with a working download pipeline. The suite verifies the gating behaviour and that the certificate modal opens; the PDF itself is produced by the bundled jsPDF library and can be confirmed from the dashboard once five exercises are marked complete.

The community leaderboard reads from the `leaderboard` table, which is populated by signed-in users. The suite verifies that the panel opens and renders, but the ranking content requires real accounts.

## Running the suites

```bash
npm ci
npm test             # unit, authentication and workflow validation suites
npm run e2e          # core end-to-end suite
npm run test:features # full feature suite
```

The browser suites need Playwright's Chromium build:

```bash
npx playwright install --with-deps chromium
```

Both browser suites start their own local server on a free port, so they need no manual setup.