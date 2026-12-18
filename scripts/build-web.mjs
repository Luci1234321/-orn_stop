import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = join(root, 'dist');

const FILES = [
  'index.html',
  'styles.css',
  'app.js',
  'sw.js',
  'manifest.webmanifest',
  'favicon.svg',
  'plan.md',
  '.nojekyll',
];
const DIRS = ['fonts', 'icons', 'vendor'];

const pkg = JSON.parse(await readFile(join(root, 'package.json'), 'utf8'));
const version = String(process.env.AUSWEG_VERSION || pkg.version || '1.0.0').trim().replace(/^v/i, '');
const rawRepo = String(process.env.AUSWEG_UPDATE_REPO || '').trim();
const repo = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(rawRepo) ? rawRepo : '';

await rm(outDir, { recursive: true, force: true });
await mkdir(outDir, { recursive: true });

for (const file of FILES) {
  await cp(join(root, file), join(outDir, file));
}
for (const dir of DIRS) {
  await cp(join(root, dir), join(outDir, dir), { recursive: true });
}

let app = await readFile(join(outDir, 'app.js'), 'utf8');
app = app.replace(/const APP_VERSION = '[^']*';/, `const APP_VERSION = '${version}';`);
app = app.replace(/const UPDATE_REPO = '[^']*';/, `const UPDATE_REPO = '${repo}';`);
await writeFile(join(outDir, 'app.js'), app);

let sw = await readFile(join(outDir, 'sw.js'), 'utf8');
sw = sw.replace(/const CACHE_NAME = '[^']*';/, `const CACHE_NAME = 'ausweg-static-${version}';`);
await writeFile(join(outDir, 'sw.js'), sw);

console.log(`dist/ gebaut: AUSWEG ${version}${repo ? ` · Update-Repo ${repo}` : ' · ohne GitHub-Update-Repo'}`);
