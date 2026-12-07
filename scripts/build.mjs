// Production build for GitHub Pages.
// The site is plain HTML/CSS/JS (no compiler needed). This script:
//   1. checks that every local file referenced by index.html, the CSS and the JS exists, and
//   2. copies only the website files into dist/ (what gets published).
// Usage:  node scripts/build.mjs          (build into dist/)
//         node scripts/build.mjs --check  (only run the checks)
import { readFileSync, existsSync, rmSync, mkdirSync, cpSync, statSync, readdirSync } from 'node:fs';
import { join, dirname, normalize, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const SITE = ['index.html', '.nojekyll', 'assets'];
const missing = [];
const checked = new Set();

function isLocal(ref) {
  return ref && !/^(https?:|mailto:|tel:|data:|blob:|#|javascript:)/i.test(ref);
}
function check(ref, fromFile) {
  const clean = ref.split('#')[0].split('?')[0];
  if (!isLocal(clean)) return;
  const base = fromFile.endsWith('.css') ? dirname(fromFile) : root; // CSS url() is relative to the CSS file; HTML/JS paths are relative to the page
  const target = normalize(join(base, clean));
  checked.add(relative(root, target));
  if (!existsSync(target)) missing.push(`${relative(root, fromFile)} -> ${clean}`);
}

const html = readFileSync(join(root, 'index.html'), 'utf8');
for (const m of html.matchAll(/\s(?:src|href)="([^"]+)"/g)) check(m[1], join(root, 'index.html'));

function walk(dir, ext) {
  return readdirSync(dir).flatMap(f => {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) return f === 'vendor' ? [] : walk(p, ext);
    return p.endsWith(ext) ? [p] : [];
  });
}
for (const f of [...walk(join(root, 'assets'), '.css'), join(root, 'assets/fonts/manrope/manrope.css')]) {
  for (const m of readFileSync(f, 'utf8').matchAll(/url\(\s*['"]?([^'")]+)['"]?\s*\)/g)) check(m[1], f);
}
for (const f of walk(join(root, 'assets/js'), '.js')) {
  for (const m of readFileSync(f, 'utf8').matchAll(/['"](assets\/[^'"\s]+)['"]/g)) check(m[1], f);
}

console.log(`Checked ${checked.size} local file references.`);
if (missing.length) {
  console.error('Missing files:\n  ' + missing.join('\n  '));
  process.exit(1);
}
console.log('All referenced files exist.');

if (!process.argv.includes('--check')) {
  const dist = join(root, 'dist');
  rmSync(dist, { recursive: true, force: true });
  mkdirSync(dist);
  for (const item of SITE) cpSync(join(root, item), join(dist, item), { recursive: true });
  console.log('Built dist/ (ready for GitHub Pages).');
}
