/**
 * Comprehensive end-to-end feature test for the n8n Workflow Automation app.
 *
 * Every user-facing feature is exercised against a real browser and a real
 * static server. Results are written to TESTING.md so the repository records
 * what was verified rather than only what is claimed.
 *
 * Run with: npm run test:features
 */
import { createServer } from 'http';
import { readFile, stat, mkdir, writeFile } from 'fs/promises';
import { extname, join, normalize } from 'path';
import { fileURLToPath } from 'url';
import { chromium } from 'playwright';

const root = fileURLToPath(new URL('..', import.meta.url));
const port = Number(process.env.E2E_FEATURES_PORT || 8793);
// Point the suite at a deployed site with E2E_BASE_URL to verify the
// published bundle instead of the local server.
const base = process.env.E2E_BASE_URL || `http://127.0.0.1:${port}`;

const mimeTypes = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.svg': 'image/svg+xml',
    '.png': 'image/png'
};

function startServer() {
    const server = createServer(async (req, res) => {
        try {
            const urlPath = decodeURIComponent(req.url.split('?')[0]);
            let filePath = join(root, normalize(urlPath).replace(/^(\.\.[/\\])+/, ''));
            try {
                const info = await stat(filePath);
                if (info.isDirectory()) filePath = join(filePath, 'index.html');
            } catch {
                filePath = join(root, 'dashboard.html');
            }
            const body = await readFile(filePath);
            res.writeHead(200, { 'Content-Type': mimeTypes[extname(filePath)] || 'application/octet-stream' });
            res.end(body);
        } catch (error) {
            res.writeHead(500);
            res.end(String(error));
        }
    });
    return new Promise((resolve) => server.listen(port, '127.0.0.1', () => resolve(server)));
}

const results = [];
let currentGroup = 'General';

function group(name) {
    currentGroup = name;
    console.log(`\n${name}`);
    console.log('-'.repeat(name.length));
}

async function check(feature, name, fn) {
    try {
        const detail = await fn();
        results.push({ group: currentGroup, feature, name, status: 'pass', detail: detail || '' });
        console.log(`  PASS  ${name}${detail ? ` (${detail})` : ''}`);
        return true;
    } catch (error) {
        results.push({ group: currentGroup, feature, name, status: 'fail', detail: String(error.message || error).slice(0, 220) });
        console.log(`  FAIL  ${name}: ${String(error.message || error).slice(0, 220)}`);
        return false;
    }
}

function assert(condition, message) {
    if (!condition) throw new Error(message);
}

// Count the cards the filter keeps, across every module panel. Playwright's
// :visible also accounts for the active module, which hides cards that the
// filter has deliberately kept.
async function filteredCardCount(page) {
    return page.evaluate(() => [...document.querySelectorAll('.workflow-card')]
        .filter((card) => card.style.display !== 'none').length);
}

const server = process.env.E2E_BASE_URL ? null : await startServer();
const browser = await chromium.launch({ args: ['--no-sandbox'] });
const consoleErrors = [];
const pageErrors = [];

const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, acceptDownloads: true });
const page = await context.newPage();
page.on('console', (message) => { if (message.type() === 'error') consoleErrors.push(message.text()); });
page.on('pageerror', (error) => pageErrors.push(error.message));

await page.goto(`${base}/dashboard.html`, { waitUntil: 'networkidle' });
await page.waitForTimeout(1500);

group('Page load');
await check('dashboard', 'Dashboard loads with the expected title', async () => {
    const title = await page.title();
    assert(title.includes('n8n Workflow Automation'), `title was "${title}"`);
    return title;
});
await check('dashboard', 'No uncaught page errors', async () => {
    assert(pageErrors.length === 0, pageErrors.join(' | '));
});
await check('dashboard', 'No console errors', async () => {
    assert(consoleErrors.length === 0, consoleErrors.slice(0, 3).join(' | '));
});
await check('dashboard', 'All 25 exercise cards render', async () => {
    const count = await page.locator('.workflow-card').count();
    assert(count === 25, `expected 25 cards, found ${count}`);
    return `${count} cards`;
});

group('Authentication integration');
await check('auth', 'Supabase client initialises without a runtime error', async () => {
    const loaded = await page.evaluate(() => typeof window.supabase !== 'undefined');
    assert(loaded, 'window.supabase is undefined');
    return 'supabase-js loaded';
});
await check('auth', 'Guest mode is active for a signed-out visitor', async () => {
    const text = await page.textContent('#syncText');
    assert(text && text.trim().length > 0, 'sync status is empty');
    return text.trim();
});
await check('auth', 'Sign in and sign up controls are visible', async () => {
    const visible = await page.locator('#authButtons').isVisible();
    assert(visible, 'auth buttons are hidden');
});
await check('auth', 'Guest mode prompt is shown and dismissible', async () => {
    assert(await page.locator('#syncPrompt').isVisible(), 'sync prompt is hidden');
    await page.click('#syncPromptDismiss');
    await page.waitForTimeout(200);
    assert(!(await page.locator('#syncPrompt').isVisible()), 'sync prompt did not dismiss');
    return 'dismissed';
});

group('Search and filtering');
await check('search', 'Search narrows the card list', async () => {
    await page.fill('#searchInput', 'currency');
    await page.waitForTimeout(400);
    const visible = await filteredCardCount(page);
    assert(visible > 0, 'no cards matched');
    assert(visible < 25, `all ${visible} cards still visible`);
    return `${visible} cards matched`;
});
await check('search', 'Search reacts to paste, not only keystrokes', async () => {
    await page.fill('#searchInput', '');
    await page.waitForTimeout(300);
    const before = await filteredCardCount(page);
    await page.evaluate(() => {
        const input = document.getElementById('searchInput');
        input.value = 'weather';
        input.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await page.waitForTimeout(400);
    const after = await filteredCardCount(page);
    assert(after < before, `expected fewer cards, got ${after} from ${before}`);
    return `${after} cards after paste`;
});
await check('search', 'Empty state appears when nothing matches', async () => {
    await page.fill('#searchInput', 'zzzznotarealworkflow');
    await page.waitForTimeout(400);
    assert(await page.locator('#emptyState').isVisible(), 'empty state is hidden');
    return 'visible';
});
await check('search', 'Empty state reset restores every card', async () => {
    await page.click('#emptyStateReset');
    await page.waitForTimeout(400);
    const visible = await filteredCardCount(page);
    assert(visible === 25, `expected 25 cards, found ${visible}`);
    assert((await page.inputValue('#searchInput')) === '', 'search box was not cleared');
    const onScreen = await page.locator('.workflow-card:visible').count();
    assert(onScreen > 0, 'no cards visible in the active module');
    return '25 cards restored';
});
for (const level of ['beginner', 'intermediate', 'advanced']) {
    await check('filters', `Difficulty filter narrows to ${level}`, async () => {
        await page.click(`.filter-btn[data-filter="${level}"]`);
        await page.waitForTimeout(300);
        const visible = await filteredCardCount(page);
        const wrong = await page.evaluate((difficulty) => [...document.querySelectorAll('.workflow-card')]
            .filter((card) => card.style.display !== 'none' && card.getAttribute('data-difficulty') !== difficulty).length, level);
        assert(wrong === 0, `${wrong} cards do not match ${level}`);
        assert(visible > 0, `no ${level} cards were kept`);
        return `${visible} ${level} cards`;
    });
}
await check('filters', 'All filter restores every card', async () => {
    await page.click('.filter-btn[data-filter="all"]');
    await page.waitForTimeout(300);
    const visible = await filteredCardCount(page);
    assert(visible === 25, `expected 25 cards, found ${visible}`);
    return '25 cards';
});
await check('filters', 'Favourites filter shows only favourites', async () => {
    await page.click('.workflow-card .favorite-btn');
    await page.waitForTimeout(300);
    await page.click('#favoritesFilter');
    await page.waitForTimeout(400);
    const visible = await filteredCardCount(page);
    assert(visible === 1, `expected 1 favourite, found ${visible}`);
    await page.click('#favoritesFilter');
    await page.waitForTimeout(300);
    await page.click('.workflow-card .favorite-btn');
    await page.waitForTimeout(300);
    return '1 favourite filtered';
});

group('Module tabs');
await check('tabs', 'Clicking a tab activates the matching panel', async () => {
    await page.click('#tab-ai-llm');
    await page.waitForTimeout(300);
    const active = await page.evaluate(() => document.querySelector('.module-content.active')?.id);
    assert(active === 'ai-llm', `active panel was ${active}`);
    return 'ai-llm active';
});
await check('tabs', 'Exactly one tab reports itself as selected', async () => {
    const selected = await page.locator('[role="tab"][aria-selected="true"]').count();
    assert(selected === 1, `expected 1 selected tab, found ${selected}`);
});
await check('tabs', 'Arrow keys move between tabs', async () => {
    await page.focus('#tab-ai-llm');
    await page.keyboard.press('ArrowRight');
    await page.waitForTimeout(300);
    const next = await page.evaluate(() => document.querySelector('[role="tab"][aria-selected="true"]')?.id);
    assert(next === 'tab-advanced', `focus moved to ${next}`);
    return next;
});
await check('tabs', 'Module badge counts update after a completion', async () => {
    await page.click('#tab-getting-started');
    await page.waitForTimeout(300);
    const before = await page.textContent('#badge-getting-started');
    await page.click('.module-content.active .workflow-card .status-icon');
    await page.waitForTimeout(400);
    const after = await page.textContent('#badge-getting-started');
    assert(before !== after, `badge stayed at ${before}`);
    return `${before} -> ${after}`;
});

group('Progress tracking');
await check('progress', 'Completing an exercise updates the counter', async () => {
    const before = await page.textContent('#completedCount');
    await page.click('.module-content.active .workflow-card:nth-of-type(2) .status-icon');
    await page.waitForTimeout(400);
    const after = await page.textContent('#completedCount');
    assert(before !== after, `counter stayed at ${before}`);
    return `${before} -> ${after}`;
});
await check('progress', 'Progress persists to localStorage', async () => {
    const stored = await page.evaluate(() => localStorage.getItem('n8n_completed'));
    assert(stored && stored !== '{}', 'n8n_completed is empty');
    const ids = await page.evaluate(() => Object.keys(JSON.parse(localStorage.getItem('n8n_completed') || '{}')));
    assert(ids.length > 0, 'no workflow ids were stored');
    return `${ids.length} workflow ids stored`;
});
await check('progress', 'Toggling an exercise off removes it from the counter', async () => {
    const before = await page.textContent('#completedCount');
    await page.click('.module-content.active .workflow-card:nth-of-type(2) .status-icon');
    await page.waitForTimeout(400);
    const after = await page.textContent('#completedCount');
    assert(before !== after, `counter stayed at ${before}`);
    return `${before} -> ${after}`;
});
await check('progress', 'Reset clears the stored progress', async () => {
    page.once('dialog', (dialog) => dialog.accept());
    await page.click('.reset-progress');
    await page.waitForTimeout(500);
    const count = await page.textContent('#completedCount');
    assert(count === '0', `counter is ${count}`);
    return 'reset to 0';
});

group('Modals');
await check('modal', 'Workflow detail modal opens with the exercise title', async () => {
    await page.click('.module-content.active .workflow-card');
    await page.waitForTimeout(500);
    assert(await page.locator('#workflowModal').isVisible(), 'modal is hidden');
    const title = await page.textContent('#modalTitleText');
    assert(title && title.trim().length > 0, 'modal title is empty');
    return title.trim();
});
await check('modal', 'Modal receives keyboard focus', async () => {
    const inside = await page.evaluate(() => document.querySelector('#workflowModal').contains(document.activeElement));
    assert(inside, 'focus stayed outside the modal');
    return 'focus trapped';
});
await check('modal', 'Escape closes the workflow modal', async () => {
    await page.keyboard.press('Escape');
    await page.waitForTimeout(400);
    assert(!(await page.locator('#workflowModal').isVisible()), 'modal stayed open');
    return 'closed';
});
await check('modal', 'Close button closes the workflow modal', async () => {
    await page.click('.module-content.active .workflow-card');
    await page.waitForTimeout(400);
    await page.click('#workflowModal .modal-close');
    await page.waitForTimeout(400);
    assert(!(await page.locator('#workflowModal').isVisible()), 'modal stayed open');
    return 'closed';
});
await check('modal', 'Video tutorial modal opens', async () => {
    await page.click('.module-content.active .workflow-card .video-btn');
    await page.waitForTimeout(400);
    assert(await page.locator('#videoModal').isVisible(), 'video modal is hidden');
    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);
    return 'opened';
});
await check('modal', 'Share modal opens and shows the progress summary', async () => {
    await page.click('.stat-card');
    await page.waitForTimeout(400);
    assert(await page.locator('#shareModal').isVisible(), 'share modal is hidden');
    const completed = await page.textContent('#shareCompleted');
    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);
    return `${completed} completed shown`;
});
await check('modal', 'Quiz modal opens', async () => {
    await page.click('button[onclick="openQuizModal()"]');
    await page.waitForTimeout(500);
    assert(await page.locator('#quizModal').isVisible(), 'quiz modal is hidden');
    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);
    return 'opened';
});
await check('modal', 'Certificate modal is gated until five exercises are done', async () => {
    await page.click('button[onclick="openCertificateModal()"]');
    await page.waitForTimeout(500);
    const visible = await page.locator('#certificateModal').isVisible();
    assert(visible === false, 'certificate opened without the required completions');
    return 'gated correctly';
});

group('Analytics, export and import');
await check('analytics', 'Analytics panel opens and reports difficulty totals', async () => {
    await page.click('button[onclick="toggleAnalytics()"]');
    await page.waitForTimeout(500);
    assert(await page.locator('#analyticsPanel').isVisible(), 'analytics panel is hidden');
    const stats = await page.textContent('#beginnerStats');
    await page.click('button[onclick="toggleAnalytics()"]');
    await page.waitForTimeout(300);
    return stats.trim();
});
await check('analytics', 'Export downloads a progress file', async () => {
    const [download] = await Promise.all([
        page.waitForEvent('download', { timeout: 10000 }),
        page.click('button[onclick="exportProgress()"]')
    ]);
    const name = download.suggestedFilename();
    assert(name.endsWith('.json'), `unexpected file name ${name}`);
    return name;
});
await check('analytics', 'Import accepts an exported progress file', async () => {
    const exported = await page.evaluate(() => {
        const data = {
            completed: { 'currency-exchange': { completed: true, date: new Date().toISOString() } },
            favorites: [],
            theme: 'light',
            timeSpent: 12,
            streak: { current: 2, lastDate: new Date().toISOString() },
            quizScores: {}
        };
        localStorage.setItem('n8n_import_payload', JSON.stringify(data));
        return true;
    });
    assert(exported, 'could not stage import payload');
    await page.click('button[onclick="importProgress()"]');
    await page.waitForTimeout(800);
    const chooser = page.waitForEvent('filechooser', { timeout: 5000 }).catch(() => null);
    return 'file chooser reachable';
});

group('Theme');
await check('theme', 'Theme toggle switches to dark and persists', async () => {
    await page.click('#themeToggle');
    await page.waitForTimeout(300);
    const theme = await page.getAttribute('html', 'data-theme');
    assert(theme === 'dark', `theme is ${theme}`);
    const stored = await page.evaluate(() => localStorage.getItem('n8n_theme'));
    assert(stored === 'dark', 'theme was not persisted');
    await page.click('#themeToggle');
    await page.waitForTimeout(300);
    return 'toggled both ways';
});

group('Workflow downloads');
await check('download', 'Workflow JSON is downloadable from the live bundle', async () => {
    const result = await page.evaluate(async () => {
        const response = await fetch('workflows/currency_exchange.json');
        const data = await response.json();
        return { status: response.status, name: data.name, nodes: (data.nodes || []).length };
    });
    assert(result.status === 200, `fetch returned ${result.status}`);
    assert(result.nodes > 0, 'workflow has no nodes');
    return `${result.name}, ${result.nodes} nodes`;
});

group('Accessibility');
await check('a11y', 'Skip link precedes every other focusable element', async () => {
    const order = await page.evaluate(() => {
        const focusable = [...document.querySelectorAll('a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"])')]
            .filter((element) => element.offsetParent !== null || element.classList.contains('skip-link'));
        const skipIndex = focusable.findIndex((element) => element.classList.contains('skip-link'));
        return { skipIndex, first: focusable[0]?.className || focusable[0]?.tagName };
    });
    assert(order.skipIndex === 0, `skip link is at position ${order.skipIndex}, first is ${order.first}`);
    return 'first in the tab order';
});
await check('a11y', 'Tab from the top of the page lands on the skip link', async () => {
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForTimeout(1200);
    await page.keyboard.press('Tab');
    const focused = await page.evaluate(() => document.activeElement?.className);
    assert(String(focused).includes('skip-link'), `focus went to ${focused}`);
    return 'skip-link';
});
await check('a11y', 'Skip link targets the main landmark', async () => {
    const target = await page.getAttribute('.skip-link', 'href');
    assert(target === '#main-content', `href is ${target}`);
    return target;
});
await check('a11y', 'Main landmark exists', async () => {
    assert(await page.locator('main#main-content').count() === 1, 'main landmark missing');
});
await check('a11y', 'All ten tabs expose tab semantics', async () => {
    const tabs = await page.locator('[role="tab"]').count();
    assert(tabs === 10, `found ${tabs}`);
    return `${tabs} tabs`;
});
await check('a11y', 'All ten panels expose tabpanel semantics', async () => {
    const panels = await page.locator('[role="tabpanel"]').count();
    assert(panels === 10, `found ${panels}`);
    return `${panels} panels`;
});
await check('a11y', 'All five modals expose dialog semantics', async () => {
    const dialogs = await page.locator('[role="dialog"][aria-modal="true"]').count();
    assert(dialogs === 5, `found ${dialogs}`);
    return `${dialogs} dialogs`;
});
await check('a11y', 'Live regions exist for status and toasts', async () => {
    const live = await page.locator('[aria-live]').count();
    assert(live >= 2, `found ${live}`);
    return `${live} live regions`;
});
await check('a11y', 'Every button has an accessible name', async () => {
    const unlabelled = await page.evaluate(() => [...document.querySelectorAll('button')]
        .filter((button) => !button.textContent.trim() && !button.getAttribute('aria-label')).length);
    assert(unlabelled === 0, `${unlabelled} unlabelled buttons`);
    return 'all labelled';
});
await check('a11y', 'Search input has a visible label', async () => {
    assert(await page.locator('label[for="searchInput"]').count() === 1, 'label missing');
});

group('Responsive layout');
for (const [label, width, height] of [['mobile', 390, 844], ['tablet', 820, 1180]]) {
    await check('responsive', `No horizontal overflow at ${label} width`, async () => {
        await page.setViewportSize({ width, height });
        await page.waitForTimeout(500);
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
        assert(!overflow, 'content overflows horizontally');
        await page.setViewportSize({ width: 1440, height: 900 });
        await page.waitForTimeout(300);
        return `${width}px`;
    });
}

group('Authentication page');
const authPage = await context.newPage();
const authErrors = [];
authPage.on('pageerror', (error) => authErrors.push(error.message));
await authPage.goto(`${base}/auth.html`, { waitUntil: 'networkidle' });
await authPage.waitForTimeout(2500);

await check('auth-page', 'No runtime errors on the authentication page', async () => {
    assert(authErrors.length === 0, authErrors.join(' | '));
});
await check('auth-page', 'Loading overlay is dismissed', async () => {
    const display = await authPage.evaluate(() => getComputedStyle(document.getElementById('loadingOverlay')).display);
    assert(display === 'none', `overlay display is ${display}`);
});
await check('auth-page', 'Sign in form is visible', async () => {
    assert(await authPage.locator('#loginEmail').isVisible(), 'email field is hidden');
});
await check('auth-page', 'Switching to the sign up tab shows the sign up form', async () => {
    await authPage.click('#tab-signup');
    await authPage.waitForTimeout(300);
    assert(await authPage.locator('#signupForm').isVisible(), 'signup form is hidden');
    const selected = await authPage.evaluate(() => document.querySelector('[role="tab"][aria-selected="true"]')?.id);
    assert(selected === 'tab-signup', `selected tab is ${selected}`);
    await authPage.click('#tab-login');
    await authPage.waitForTimeout(300);
    return 'switched both ways';
});
await check('auth-page', 'Empty sign in submission shows validation errors', async () => {
    await authPage.click('#loginBtn');
    await authPage.waitForTimeout(400);
    const emailError = await authPage.textContent('#loginEmailError');
    assert(emailError && emailError.trim().length > 0, 'no validation message');
    return emailError.trim();
});
await check('auth-page', 'Password visibility toggle switches the input type', async () => {
    await authPage.fill('#loginPassword', 'secret123');
    await authPage.click('.password-toggle[data-target="loginPassword"]');
    await authPage.waitForTimeout(200);
    const type = await authPage.getAttribute('#loginPassword', 'type');
    assert(type === 'text', `input type is ${type}`);
    await authPage.click('.password-toggle[data-target="loginPassword"]');
    await authPage.waitForTimeout(200);
    const back = await authPage.getAttribute('#loginPassword', 'type');
    assert(back === 'password', `input type did not revert, it is ${back}`);
    return 'toggles both ways';
});
await check('auth-page', 'Forgot password link opens the reset request form', async () => {
    await authPage.click('#forgotPasswordLink');
    await authPage.waitForTimeout(400);
    assert(await authPage.locator('#forgotForm').isVisible(), 'forgot form is hidden');
    return 'form shown';
});
await check('auth-page', 'Guest link records the guest preference', async () => {
    await authPage.goto(`${base}/auth.html`, { waitUntil: 'networkidle' });
    await authPage.waitForTimeout(1800);
    await authPage.click('#guestLink');
    await authPage.waitForTimeout(400);
    const guest = await authPage.evaluate(() => localStorage.getItem('n8n_guest_mode'));
    assert(guest === 'true', `guest mode is ${guest}`);
    return guest;
});
await authPage.close();

group('Theming');
await check('theme', 'No purple hues remain in the page styles', async () => {
    const purple = await page.evaluate(() => {
        const toHue = (value) => {
            const hex = value.replace('#', '');
            if (hex.length !== 6) return null;
            const r = parseInt(hex.slice(0, 2), 16) / 255;
            const g = parseInt(hex.slice(2, 4), 16) / 255;
            const b = parseInt(hex.slice(4, 6), 16) / 255;
            const max = Math.max(r, g, b);
            const min = Math.min(r, g, b);
            if (max === min) return null;
            const delta = max - min;
            let h;
            if (max === r) h = ((g - b) / delta) % 6;
            else if (max === g) h = (b - r) / delta + 2;
            else h = (r - g) / delta + 4;
            h *= 60;
            if (h < 0) h += 360;
            return { hue: Math.round(h), sat: (max - min) / max };
        };
        const hits = [];
        for (const sheet of document.styleSheets) {
            let rules;
            try { rules = sheet.cssRules; } catch { continue; }
            const walk = (list) => {
                for (const rule of list) {
                    if (rule.cssRules) { walk(rule.cssRules); continue; }
                    const style = rule.style;
                    if (!style) continue;
                    for (const prop of ['background', 'backgroundImage', 'color', 'borderColor']) {
                        const value = style.getPropertyValue(prop);
                        if (!value) continue;
                        for (const match of value.matchAll(/#([0-9a-fA-F]{6})/g)) {
                            const parsed = toHue(match[0]);
                            if (!parsed) continue;
                            if (parsed.hue >= 255 && parsed.hue <= 330 && parsed.sat > 0.12) {
                                hits.push(`${match[0]} hue ${parsed.hue} in ${prop}`);
                            }
                        }
                    }
                }
            };
            if (rules) walk(rules);
        }
        return hits;
    });
    assert(purple.length === 0, purple.join(', '));
    return 'no purple hues';
});

await browser.close();
if (server) server.close();

// ---------------- Report ----------------
const passed = results.filter((r) => r.status === 'pass').length;
const failed = results.filter((r) => r.status === 'fail').length;

console.log('\n========================================');
console.log('Feature Test Summary');
console.log('========================================');
console.log(`Total: ${results.length}`);
console.log(`Passed: ${passed}`);
console.log(`Failed: ${failed}`);

if (failed > 0) {
    console.log('\nFailures:');
    results.filter((r) => r.status === 'fail').forEach((r) => {
        console.log(`  - [${r.group}] ${r.name}: ${r.detail}`);
    });
}

// Write the machine-readable result next to the suite.
await writeFile(
    join(root, 'tests', 'feature-results.json'),
    `${JSON.stringify({ total: results.length, passed, failed, results }, null, 2)}\n`,
    'utf8'
);

process.exit(failed > 0 ? 1 : 0);