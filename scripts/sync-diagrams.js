/**
 * Keep the Mermaid blocks embedded in docs/ARCHITECTURE.md byte-identical with
 * the diagram sources in docs/diagrams/.
 *
 * The .mmd files are the source of truth: GitHub renders them directly. The
 * architecture guide embeds the same content so it reads well on its own, and
 * this script makes sure the two never drift apart.
 *
 * Run with: node scripts/sync-diagrams.js
 */
import { readFileSync, writeFileSync } from 'fs';
import { join } from 'path';
import { fileURLToPath } from 'url';

const root = fileURLToPath(new URL('..', import.meta.url));
const diagramsDir = join(root, 'docs', 'diagrams');
const architecturePath = join(root, 'docs', 'ARCHITECTURE.md');

const order = [
    'system-context',
    'container-diagram',
    'dashboard-components',
    'auth-sequence',
    'ci-cd-pipeline',
    'state-sync'
];

let architecture = readFileSync(architecturePath, 'utf8');
let changed = 0;

order.forEach((name, index) => {
    const source = readFileSync(join(diagramsDir, `${name}.mmd`), 'utf8').trimEnd();
    const pattern = new RegExp('(```mermaid\\n)([\\s\\S]*?)(\\n```)', 'g');

    let matchCount = 0;
    architecture = architecture.replace(pattern, (full, open, body, close) => {
        matchCount += 1;
        if (matchCount !== index + 1) {
            return full;
        }
        if (body === source) {
            return full;
        }
        changed += 1;
        return `${open}${source}${close}`;
    });
});

if (changed > 0) {
    writeFileSync(architecturePath, architecture);
}

console.log(`Synchronised ${changed} of ${order.length} embedded diagrams.`);