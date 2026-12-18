import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
const clean = String(process.argv[2] || pkg.version || '1.0.0').trim().replace(/^v/i, '');
const parts = clean.split('.').map((part) => parseInt(part, 10) || 0);
const versionCode = (parts[0] || 0) * 10000 + (parts[1] || 0) * 100 + (parts[2] || 0);

const gradlePath = join(root, 'android', 'app', 'build.gradle');
let gradle = readFileSync(gradlePath, 'utf8');
const hasCode = /versionCode\s+\d+/.test(gradle);
const hasName = /versionName\s+"[^"]*"/.test(gradle);
if (!hasCode || !hasName) {
  console.error('versionCode oder versionName in android/app/build.gradle nicht gefunden.');
  process.exit(1);
}
gradle = gradle.replace(/versionCode\s+\d+/, `versionCode ${versionCode}`);
gradle = gradle.replace(/versionName\s+"[^"]*"/, `versionName "${clean}"`);
writeFileSync(gradlePath, gradle);
console.log(`Android-Version gesetzt: ${clean} (versionCode ${versionCode})`);
