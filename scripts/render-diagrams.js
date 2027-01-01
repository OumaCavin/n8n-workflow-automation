/**
 * Render every Mermaid diagram to SVG and PNG.
 *
 * The .mmd files in docs/diagrams/ are the source of truth and GitHub renders
 * them directly. This script additionally produces a rendered copy of each
 * diagram so the repository also carries a viewable image for environments
 * that do not render Mermaid, and so the diagrams can be inspected in a
 * pull request.
 *
 * Run with: npm run diagrams
 */
import { readFileSync, writeFileSync, mkdirSync, readdirSync } from 'fs';
import { join } from 'path';
import { fileURLToPath } from 'url';
import { chromium } from 'playwright';

const root = fileURLToPath(new URL('..', import.meta.url));
const diagramsDir = join(root, 'docs', 'diagrams');
const outputDir = join(diagramsDir, 'rendered');

const MERMAID_URL = 'https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.min.js';

// Professional slate palette for the rendered copies. The .mmd sources stay
// pure Mermaid, so the theme lives here rather than in a diagram directive.
const THEME = {
    theme: 'base',
    themeVariables: {
        fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        primaryColor: '#f1f5f9',
        primaryTextColor: '#0f172a',
        primaryBorderColor: '#94a3b8',
        secondaryColor: '#e2e8f0',
        secondaryTextColor: '#0f172a',
        secondaryBorderColor: '#94a3b8',
        tertiaryColor: '#f8fafc',
        tertiaryTextColor: '#0f172a',
        tertiaryBorderColor: '#cbd5e1',
        lineColor: '#64748b',
        textColor: '#0f172a',
        mainBkg: '#f1f5f9',
        nodeBorder: '#94a3b8',
        clusterBkg: '#f8fafc',
        clusterBorder: '#cbd5e1',
        edgeLabelBackground: '#ffffff',
        titleColor: '#0f172a',
        actorBkg: '#f1f5f9',
        actorBorder: '#94a3b8',
        actorTextColor: '#0f172a',
        actorLineColor: '#64748b',
        signalColor: '#334155',
        signalTextColor: '#0f172a',
        labelBoxBkgColor: '#e2e8f0',
        labelBoxBorderColor: '#94a3b8',
        labelTextColor: '#0f172a',
        noteBkgColor: '#f1f5f9',
        noteBorderColor: '#94a3b8',
        noteTextColor: '#0f172a',
        activationBkgColor: '#e2e8f0',
        activationBorderColor: '#94a3b8',
        sequenceNumberColor: '#ffffff'
    }
};

mkdirSync(outputDir, { recursive: true });

const files = readdirSync(diagramsDir)
    .filter((file) => file.endsWith('.mmd'))
    .sort();

if (files.length === 0) {
    console.error('No .mmd files found.');
    process.exit(1);
}

const browser = await chromium.launch({ args: ['--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 1600, height: 1200 } });

const pageErrors = [];
page.on('pageerror', (error) => pageErrors.push(error.message));

await page.setContent('<!DOCTYPE html><html><body style="margin:0;background:#ffffff"></body></html>');
await page.addScriptTag({ url: MERMAID_URL });

let failures = 0;

for (const file of files) {
    const source = readFileSync(join(diagramsDir, file), 'utf8');
    const name = file.replace(/\.mmd$/, '');

    const result = await page.evaluate(async ({ diagramSource, themeConfig }) => {
        try {
            window.mermaid.initialize({ startOnLoad: false, ...themeConfig });
            const { svg } = await window.mermaid.render('diagram_' + Math.random().toString(36).slice(2), diagramSource);
            document.body.innerHTML = svg;
            const svgElement = document.querySelector('svg');
            const box = svgElement.getBoundingClientRect();
            return {
                ok: true,
                svg,
                width: Math.ceil(box.width) + 48,
                height: Math.ceil(box.height) + 48
            };
        } catch (error) {
            return { ok: false, error: String(error && error.message || error) };
        }
    }, { diagramSource: source, themeConfig: THEME });

    if (!result.ok) {
        failures += 1;
        console.error(`  FAILED  ${file}: ${result.error}`);
        continue;
    }

    const svgPath = join(outputDir, `${name}.svg`);
    writeFileSync(svgPath, result.svg, 'utf8');

    await page.setViewportSize({
        width: Math.min(Math.max(result.width, 800), 4000),
        height: Math.min(Math.max(result.height, 600), 4000)
    });
    await page.waitForTimeout(150);

    const svgElement = await page.$('svg');
    await svgElement.screenshot({ path: join(outputDir, `${name}.png`) });

    console.log(`  rendered ${name}.svg and ${name}.png`);
}

await browser.close();

if (pageErrors.length > 0) {
    console.error('Page errors:', pageErrors.slice(0, 5));
}

console.log(`\n${files.length - failures} of ${files.length} diagrams rendered into docs/diagrams/rendered/`);
process.exit(failures > 0 ? 1 : 0);