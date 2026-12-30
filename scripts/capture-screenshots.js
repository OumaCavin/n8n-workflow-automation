/**
 * Capture screenshots of the running dashboard for the repository README.
 *
 * The script serves the built site from dist/ and captures each key view at
 * a desktop and a mobile viewport. Output goes to docs/screenshots/ and is
 * committed to the repository so the README always shows the real interface.
 *
 * Run with: npm run screenshots
 */
import { createServer } from 'http';
import { readFile, stat, mkdir } from 'fs/promises';
import { extname, join, normalize } from 'path';
import { fileURLToPath } from 'url';
import { chromium } from 'playwright';

const root = fileURLToPath(new URL('..', import.meta.url));
const distDir = join(root, 'dist');
const outputDir = join(root, 'docs', 'screenshots');
const port = Number(process.env.SCREENSHOT_PORT || 8792);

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
            let filePath = join(distDir, normalize(urlPath).replace(/^(\.\.[/\\])+/, ''));
            try {
                const info = await stat(filePath);
                if (info.isDirectory()) filePath = join(filePath, 'index.html');
            } catch {
                filePath = join(distDir, 'index.html');
            }
            const body = await readFile(filePath);
            res.writeHead(200, { 'Content-Type': mimeTypes[extname(filePath)] || 'application/octet-stream' });
            res.end(body);
        } catch (error) {
            res.writeHead(404);
            res.end('Not found');
        }
    });
    return new Promise((resolve) => server.listen(port, '127.0.0.1', () => resolve(server)));
}

await mkdir(outputDir, { recursive: true });

const server = await startServer();
const browser = await chromium.launch({ args: ['--no-sandbox'] });
const base = `http://127.0.0.1:${port}`;
const captured = [];

async function shoot(page, name, options = {}) {
    const file = join(outputDir, `${name}.png`);
    await page.screenshot({ path: file, ...options });
    captured.push(name);
    console.log(`  captured ${name}.png`);
}

// ---- Desktop views ----
const desktop = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await desktop.goto(`${base}/dashboard.html`, { waitUntil: 'networkidle' });
await desktop.waitForTimeout(1500);

await shoot(desktop, 'dashboard-overview');
await shoot(desktop, 'dashboard-full-page', { fullPage: true });

// Module with the most content
await desktop.click('#tab-data-processing');
await desktop.waitForTimeout(400);
await shoot(desktop, 'dashboard-module-data');

// Analytics panel
await desktop.click('#themeToggle');
await desktop.waitForTimeout(200);
await desktop.click('button[onclick="toggleAnalytics()"]');
await desktop.waitForTimeout(600);
await shoot(desktop, 'dashboard-analytics-dark');
await desktop.click('button[onclick="toggleAnalytics()"]');
await desktop.waitForTimeout(300);

// Workflow detail modal
await desktop.click('#themeToggle');
await desktop.waitForTimeout(200);
await desktop.click('#tab-getting-started');
await desktop.waitForTimeout(300);
await desktop.click('.workflow-card');
await desktop.waitForTimeout(700);
await shoot(desktop, 'dashboard-workflow-modal');
await desktop.keyboard.press('Escape');
await desktop.waitForTimeout(400);

// Search with an empty result set
await desktop.fill('#searchInput', 'kubernetes');
await desktop.waitForTimeout(500);
await shoot(desktop, 'dashboard-empty-state');
await desktop.fill('#searchInput', '');
await desktop.waitForTimeout(400);

// ---- Authentication page ----
const authPage = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await authPage.goto(`${base}/auth.html`, { waitUntil: 'networkidle' });
await authPage.waitForTimeout(2500);
await shoot(authPage, 'auth-signin');

await authPage.click('#tab-signup');
await authPage.waitForTimeout(500);
await shoot(authPage, 'auth-signup');
await authPage.close();

// ---- Mobile views ----
const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
await mobile.goto(`${base}/dashboard.html`, { waitUntil: 'networkidle' });
await mobile.waitForTimeout(1500);
await shoot(mobile, 'mobile-dashboard');
await mobile.close();

await browser.close();
server.close();

console.log(`\n${captured.length} screenshots written to docs/screenshots/`);