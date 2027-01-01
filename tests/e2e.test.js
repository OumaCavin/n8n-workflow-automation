/**
 * End-to-end tests for the n8n Workflow Automation dashboard.
 *
 * These run a real browser against a real static server so that the checks
 * cover the parts unit tests cannot reach: the Supabase client initialising,
 * the accessibility tree, keyboard navigation, modals and the progress flow.
 *
 * Run with: npm run e2e
 */
import { createServer } from 'http';
import { readFile, stat } from 'fs/promises';
import { extname, join, normalize } from 'path';
import { fileURLToPath } from 'url';
import { chromium } from 'playwright';

const root = fileURLToPath(new URL('..', import.meta.url));
const port = Number(process.env.E2E_PORT || 8791);
// Point the suite at a deployed site with E2E_BASE_URL to verify the
// published bundle instead of the local server.
const base = process.env.E2E_BASE_URL || `http://127.0.0.1:${port}`;

const mimeTypes = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.svg': 'image/svg+xml',
    '.png': 'image/png',
    '.ico': 'image/x-icon'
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

let passed = 0;
let failed = 0;
const failures = [];

function check(name, condition, detail = '') {
    if (condition) {
        passed++;
        console.log(`  ✓ ${name}`);
    } else {
        failed++;
        failures.push(`${name}${detail ? ` - ${detail}` : ''}`);
        console.log(`  ✗ ${name}${detail ? ` - ${detail}` : ''}`);
    }
}

const server = process.env.E2E_BASE_URL ? null : await startServer();
const browser = await chromium.launch({ args: ['--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

const consoleErrors = [];
const pageErrors = [];
page.on('console', (message) => {
    if (message.type() === 'error') consoleErrors.push(message.text());
});
page.on('pageerror', (error) => pageErrors.push(error.message));

try {
    console.log('\nTest 1: Dashboard loads without runtime errors');
    console.log('----------------------------------------');
    await page.goto(`${base}/dashboard.html`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(1200);

    check('Page title is set', (await page.title()).includes('n8n Workflow Automation'));
    check('No uncaught page errors', pageErrors.length === 0, pageErrors.join('; '));
    check('No console errors', consoleErrors.length === 0, consoleErrors.slice(0, 2).join('; '));
    // Cloudflare Workers serves the canonical extensionless path, other
    // hosts keep the file name, so accept either form.
    const dashboardUrl = new URL(page.url()).pathname;
    check('Dashboard stays on the dashboard URL',
        dashboardUrl.endsWith('/dashboard') || dashboardUrl.endsWith('/dashboard.html'),
        dashboardUrl);

    console.log('\nTest 2: Authentication integration initialises');
    console.log('----------------------------------------');
    const authState = await page.evaluate(() => ({
        hasSupabaseClient: typeof window.supabase !== 'undefined',
        syncText: document.querySelector('#syncText')?.textContent,
        signInVisible: !!document.querySelector('#authButtons')?.offsetParent,
        promptVisible: !document.querySelector('#syncPrompt')?.hidden
    }));
    check('Supabase library loaded', authState.hasSupabaseClient);
    check('Sync status shown', typeof authState.syncText === 'string' && authState.syncText.length > 0);
    check('Sign in button visible for guests', authState.signInVisible);
    check('Guest sync prompt visible', authState.promptVisible);

    console.log('\nTest 3: Accessibility structure');
    console.log('----------------------------------------');
    const a11y = await page.evaluate(() => ({
        skipLink: !!document.querySelector('.skip-link'),
        main: !!document.querySelector('main#main-content'),
        tablist: document.querySelectorAll('[role="tablist"]').length,
        tabs: document.querySelectorAll('[role="tab"]').length,
        selectedTabs: document.querySelectorAll('[role="tab"][aria-selected="true"]').length,
        tabpanels: document.querySelectorAll('[role="tabpanel"]').length,
        dialogs: document.querySelectorAll('[role="dialog"][aria-modal="true"]').length,
        liveRegions: document.querySelectorAll('[aria-live]').length,
        labelledSearch: !!document.querySelector('label[for="searchInput"]'),
        unlabelledButtons: [...document.querySelectorAll('button')].filter(
            (button) => !button.textContent.trim() && !button.getAttribute('aria-label')).length
    }));
    check('Skip link present', a11y.skipLink);
    check('Main landmark present', a11y.main);
    check('Tab list present', a11y.tablist === 1);
    check('All tabs exposed', a11y.tabs === 10, `found ${a11y.tabs}`);
    check('Exactly one tab selected', a11y.selectedTabs === 1, `found ${a11y.selectedTabs}`);
    check('Tab panels match tabs', a11y.tabpanels === 10, `found ${a11y.tabpanels}`);
    check('Modals exposed as dialogs', a11y.dialogs === 5, `found ${a11y.dialogs}`);
    check('Live regions present', a11y.liveRegions >= 2, `found ${a11y.liveRegions}`);
    check('Search input labelled', a11y.labelledSearch);
    check('Every button has an accessible name', a11y.unlabelledButtons === 0, `${a11y.unlabelledButtons} unlabelled`);

    console.log('\nTest 4: Header layout integrity');
    console.log('----------------------------------------');
    const header = await page.evaluate(() => {
        const ring = document.querySelector('.progress-ring');
        const buttons = document.querySelector('#authButtons');
        const ringRect = ring?.getBoundingClientRect();
        const buttonRect = buttons?.getBoundingClientRect();
        return {
            nested: ring ? ring.contains(buttons) : null,
            ringWidth: ringRect ? Math.round(ringRect.width) : 0,
            buttonWidth: buttonRect ? Math.round(buttonRect.width) : 0
        };
    });
    check('Auth buttons are not nested in the progress ring', header.nested === false);
    check('Progress ring keeps its own size', header.ringWidth === 60, `width ${header.ringWidth}`);
    check('Auth buttons render at full width', header.buttonWidth > 80, `width ${header.buttonWidth}`);

    console.log('\nTest 5: Search and filtering');
    console.log('----------------------------------------');
    await page.fill('#searchInput', 'currency');
    await page.waitForTimeout(400);
    const searchState = await page.evaluate(() => ({
        visible: [...document.querySelectorAll('.workflow-card')].filter(
            (card) => getComputedStyle(card).display !== 'none').length,
        emptyHidden: document.querySelector('#emptyState')?.hidden
    }));
    check('Search narrows the results', searchState.visible > 0 && searchState.visible < 25, `${searchState.visible} visible`);

    await page.fill('#searchInput', 'zzzzz-not-a-real-workflow');
    await page.waitForTimeout(400);
    const emptyState = await page.evaluate(() => ({
        hidden: document.querySelector('#emptyState')?.hidden,
        visible: [...document.querySelectorAll('.workflow-card')].filter(
            (card) => getComputedStyle(card).display !== 'none').length
    }));
    check('Empty state shown when nothing matches', emptyState.hidden === false);
    check('All cards hidden when nothing matches', emptyState.visible === 0);

    await page.click('#emptyStateReset');
    await page.waitForTimeout(400);
    const afterReset = await page.evaluate(() => ({
        visible: [...document.querySelectorAll('.workflow-card')].filter(
            (card) => getComputedStyle(card).display !== 'none').length,
        emptyHidden: document.querySelector('#emptyState')?.hidden,
        searchValue: document.querySelector('#searchInput')?.value
    }));
    check('Reset restores every card', afterReset.visible === 25, `${afterReset.visible} visible`);
    check('Reset clears the search box', afterReset.searchValue === '');
    check('Empty state hidden after reset', afterReset.emptyHidden === true);

    console.log('\nTest 6: Module tabs');
    console.log('----------------------------------------');
    await page.click('#tab-triggers');
    await page.waitForTimeout(300);
    const tabState = await page.evaluate(() => ({
        selected: document.querySelector('[role="tab"][aria-selected="true"]')?.id,
        activePanel: document.querySelector('.module-content.active')?.id,
        visiblePanels: [...document.querySelectorAll('.module-content')].filter(
            (panel) => getComputedStyle(panel).display !== 'none').length
    }));
    check('Selected tab updates', tabState.selected === 'tab-triggers', tabState.selected);
    check('Matching panel becomes active', tabState.activePanel === 'triggers', tabState.activePanel);
    check('Only one panel visible', tabState.visiblePanels === 1, `${tabState.visiblePanels} visible`);

    await page.focus('#tab-triggers');
    await page.keyboard.press('ArrowRight');
    await page.waitForTimeout(300);
    const arrowState = await page.evaluate(() => document.querySelector('[role="tab"][aria-selected="true"]')?.id);
    check('Arrow key moves to the next tab', arrowState === 'tab-data-processing', arrowState);

    console.log('\nTest 7: Workflow modal');
    console.log('----------------------------------------');
    await page.click('#tab-getting-started');
    await page.waitForTimeout(200);
    await page.click('.workflow-card');
    await page.waitForTimeout(500);
    const modalOpen = await page.evaluate(() => {
        const modal = document.querySelector('#workflowModal');
        return {
            active: modal?.classList.contains('active'),
            focusInside: modal?.contains(document.activeElement),
            title: document.querySelector('#modalTitleText')?.textContent
        };
    });
    check('Modal opens', modalOpen.active === true);
    check('Focus moves into the modal', modalOpen.focusInside === true);
    check('Modal shows the workflow title', (modalOpen.title || '').length > 0, modalOpen.title);

    await page.keyboard.press('Escape');
    await page.waitForTimeout(400);
    const modalClosed = await page.evaluate(() => document.querySelector('#workflowModal')?.classList.contains('active'));
    check('Escape closes the modal', modalClosed === false);

    console.log('\nTest 8: Progress tracking');
    console.log('----------------------------------------');
    const beforeComplete = await page.evaluate(() => document.querySelector('#completedCount')?.textContent);
    await page.click('.workflow-card .status-icon');
    await page.waitForTimeout(400);
    const afterComplete = await page.evaluate(() => ({
        count: document.querySelector('#completedCount')?.textContent,
        stored: localStorage.getItem('n8n_completed')
    }));
    check('Completion count updates', afterComplete.count !== beforeComplete, `${beforeComplete} -> ${afterComplete.count}`);
    check('Progress persisted to localStorage', !!afterComplete.stored);

    console.log('\nTest 9: Theme toggle');
    console.log('----------------------------------------');
    await page.click('#themeToggle');
    await page.waitForTimeout(300);
    const darkState = await page.evaluate(() => ({
        theme: document.documentElement.getAttribute('data-theme'),
        stored: localStorage.getItem('n8n_theme')
    }));
    check('Theme switches to dark', darkState.theme === 'dark', darkState.theme);
    check('Theme persisted', darkState.stored === 'dark', darkState.stored);

    console.log('\nTest 10: Authentication page');
    console.log('----------------------------------------');
    const authPage = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    const authErrors = [];
    authPage.on('pageerror', (error) => authErrors.push(error.message));
    await authPage.goto(`${base}/auth.html`, { waitUntil: 'networkidle' });
    await authPage.waitForTimeout(2500);

    const authPageState = await authPage.evaluate(() => ({
        overlay: getComputedStyle(document.querySelector('#loadingOverlay')).display,
        tabs: document.querySelectorAll('[role="tab"]').length,
        panels: document.querySelectorAll('[role="tabpanel"]').length,
        main: !!document.querySelector('main'),
        emailVisible: !!document.querySelector('#loginEmail')?.offsetParent,
        alertRole: document.querySelector('#alertBox')?.getAttribute('role')
    }));
    check('No errors on the auth page', authErrors.length === 0, authErrors.join('; '));
    check('Loading overlay dismissed', authPageState.overlay === 'none', authPageState.overlay);
    check('Login form visible', authPageState.emailVisible === true);
    check('Auth tabs exposed', authPageState.tabs === 2, `${authPageState.tabs}`);
    check('Auth panels exposed', authPageState.panels === 2, `${authPageState.panels}`);
    check('Main landmark present', authPageState.main === true);
    check('Alert region exposed', authPageState.alertRole === 'alert');

    await authPage.click('#tab-signup');
    await authPage.waitForTimeout(300);
    const signupVisible = await authPage.evaluate(() => ({
        signup: !!document.querySelector('#signupForm')?.offsetParent,
        selected: document.querySelector('[role="tab"][aria-selected="true"]')?.id
    }));
    check('Sign up tab switches form', signupVisible.signup === true);
    check('Sign up tab marked selected', signupVisible.selected === 'tab-signup', signupVisible.selected);

    await authPage.close();

    console.log('\nTest 11: Responsive layout');
    console.log('----------------------------------------');
    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForTimeout(500);
    const mobile = await page.evaluate(() => ({
        overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
        searchVisible: !!document.querySelector('#searchInput')?.offsetParent
    }));
    check('No horizontal overflow on mobile', mobile.overflow === false);
    check('Search stays reachable on mobile', mobile.searchVisible === true);

    console.log('\n========================================');
    console.log('Test Summary');
    console.log('========================================');
    console.log(`Total: ${passed + failed}`);
    console.log(`Passed: ${passed}`);
    console.log(`Failed: ${failed}`);

    if (failed > 0) {
        console.log('\nFailed tests:');
        failures.forEach((failure) => console.log(`  - ${failure}`));
    }
} finally {
    await browser.close();
    if (server) server.close();
}

process.exit(failed > 0 ? 1 : 0);