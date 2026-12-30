#!/usr/bin/env node
/**
 * Build the static site into dist/ for deployment.
 *
 * The dashboard is a multi-page static site: index.html is the main dashboard,
 * auth.html is the sign-in page, and css/, js/, workflows/ and supabase/ are
 * required at runtime. Every one of them has to be present in the published
 * bundle, otherwise the deployed site renders without styling or without the
 * authentication integration.
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = path.join(root, 'dist');

const files = ['dashboard.html', 'auth.html'];
const dirs = ['css', 'js', 'workflows', 'supabase'];

function copyFile(relativePath) {
    const source = path.join(root, relativePath);
    const target = path.join(outDir, relativePath);
    if (!fs.existsSync(source)) {
        console.warn(`  skip  ${relativePath} (not found)`);
        return 0;
    }
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.copyFileSync(source, target);
    return 1;
}

function copyDir(relativeDir) {
    const source = path.join(root, relativeDir);
    if (!fs.existsSync(source)) {
        console.warn(`  skip  ${relativeDir}/ (not found)`);
        return 0;
    }
    let count = 0;
    for (const entry of fs.readdirSync(source, { withFileTypes: true })) {
        const relative = path.join(relativeDir, entry.name);
        if (entry.isDirectory()) {
            count += copyDir(relative);
        } else {
            count += copyFile(relative);
        }
    }
    return count;
}

console.log('Building static site...');
fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });

// The dashboard is served at the root of the deployment.
copyFile('dashboard.html');
fs.renameSync(path.join(outDir, 'dashboard.html'), path.join(outDir, 'index.html'));

let copied = 1;
for (const file of files.slice(1)) {
    copied += copyFile(file);
}
for (const dir of dirs) {
    copied += copyDir(dir);
}

// Keep the dashboard reachable as /dashboard.html as well.
fs.copyFileSync(path.join(root, 'dashboard.html'), path.join(outDir, 'dashboard.html'));

// Tell GitHub Pages to serve files verbatim instead of running Jekyll.
fs.writeFileSync(path.join(outDir, '.nojekyll'), '');

// A simple 404 page for unknown paths.
const notFound = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Page Not Found - n8n Workflow Automation</title>
    <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
               background: #f7f9fc; color: #1a1a1a; display: flex; align-items: center;
               justify-content: center; min-height: 100vh; margin: 0; text-align: center; padding: 2rem; }
        .card { background: #fff; border-radius: 16px; padding: 3rem; max-width: 30rem;
                box-shadow: 0 10px 15px -3px rgba(0,0,0,0.1); }
        h1 { font-size: 3rem; margin: 0 0 0.5rem; color: #ea4b71; }
        p { color: #6b7280; margin: 0 0 1.5rem; }
        a { display: inline-block; background: #ea4b71; color: #fff; text-decoration: none;
            padding: 0.75rem 1.5rem; border-radius: 8px; font-weight: 600; }
        a:hover { background: #d43f63; }
    </style>
</head>
<body>
    <div class="card">
        <h1>404</h1>
        <p>The page you requested does not exist.</p>
        <a href="/">Back to the dashboard</a>
    </div>
</body>
</html>
`;
fs.writeFileSync(path.join(outDir, '404.html'), notFound);

const total = fs.readdirSync(outDir, { recursive: true })
    .filter((entry) => fs.statSync(path.join(outDir, entry)).isFile()).length;

console.log(`Build complete: ${total} files in dist/`);