import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = path.join(ROOT, 'site');

const pkg = JSON.parse(readFileSync(path.join(ROOT, 'package.json'), 'utf8'));

function dirSize(dir) {
  let total = 0;
  for (const entry of readdirSync(dir)) {
    const full = path.join(dir, entry);
    const st = statSync(full);
    if (st.isDirectory()) total += dirSize(full);
    else total += st.size;
  }
  return total;
}

if (!existsSync(SITE)) {
  console.error('site/ directory missing after vite build');
  process.exit(1);
}

writeFileSync(path.join(SITE, '.nojekyll'), '', 'utf8');

const bytes = dirSize(SITE);
const versionMeta = {
  appVersion: pkg.version,
  builtAt: new Date().toISOString(),
  bytes,
  sizeKB: Number((bytes / 1024).toFixed(1)),
};
writeFileSync(path.join(SITE, 'version.json'), JSON.stringify(versionMeta, null, 2) + '\n', 'utf8');
console.log(`postbuild: site/ v${pkg.version} (${versionMeta.sizeKB} KB)`);
