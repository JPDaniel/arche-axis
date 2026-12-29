import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import * as esbuild from 'esbuild';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');

const NETLIFY_HEADERS = `/*
  X-Frame-Options: DENY
  X-Content-Type-Options: nosniff
  X-XSS-Protection: 1; mode=block
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=()

/sw.js
  Cache-Control: no-cache, no-store, must-revalidate
  Pragma: no-cache
  Expires: 0
  Content-Type: application/javascript; charset=utf-8

/manifest.json
  Cache-Control: no-cache, must-revalidate
  Content-Type: application/manifest+json; charset=utf-8

/data/*
  Cache-Control: no-cache, must-revalidate
  Content-Type: application/json; charset=utf-8

/icons/*
  Cache-Control: public, max-age=604800, immutable
`;

const NETLIFY_REDIRECTS = `/*    /index.html   200\n`;

console.log('--- ARCHETYPAL COMPASS: PRODUCTION MINIFICATION & PACKAGING ---');

// 1. Clean dist directory
if (fs.existsSync(DIST)) {
  fs.rmSync(DIST, { recursive: true, force: true });
}
fs.mkdirSync(DIST, { recursive: true });
fs.mkdirSync(path.join(DIST, 'src'), { recursive: true });
fs.mkdirSync(path.join(DIST, 'src', 'components'), { recursive: true });
fs.mkdirSync(path.join(DIST, 'src', 'views'), { recursive: true });
fs.mkdirSync(path.join(DIST, 'data'), { recursive: true });
fs.mkdirSync(path.join(DIST, 'icons'), { recursive: true });

// Helper to strip UTF-8 BOM if present
function readClean(filepath) {
  return fs.readFileSync(filepath, 'utf8').replace(/^\uFEFF/, '');
}

// 2. Minify JSON files
const jsonFiles = ['axes.json', 'questions_pool.json', 'archetype_profiles.json', 'item_semantics.json']
  .filter(f => fs.existsSync(path.join(ROOT, 'data', f)));
for (const file of jsonFiles) {
  const raw = readClean(path.join(ROOT, 'data', file));
  const minified = JSON.stringify(JSON.parse(raw));
  fs.writeFileSync(path.join(DIST, 'data', file), minified, 'utf8');
  const saved = ((1 - minified.length / raw.length) * 100).toFixed(1);
  console.log(`✓ Minified data/${file} (${raw.length}b -> ${minified.length}b, saved ${saved}%)`);
}

// 3. Minify manifest.json
const rawManifest = readClean(path.join(ROOT, 'manifest.json'));
const minManifest = JSON.stringify(JSON.parse(rawManifest));
fs.writeFileSync(path.join(DIST, 'manifest.json'), minManifest, 'utf8');
console.log(`✓ Minified manifest.json`);

// 4. Minify CSS
const rawCss = readClean(path.join(ROOT, 'src', 'tokens.css'));
const minCss = rawCss
  .replace(/\/\*[\s\S]*?\*\//g, '')
  .replace(/\s+/g, ' ')
  .replace(/\s*([\{\}:;,])\s*/g, '$1')
  .trim();
fs.writeFileSync(path.join(DIST, 'src', 'tokens.css'), minCss, 'utf8');
console.log(`✓ Minified src/tokens.css (${rawCss.length}b -> ${minCss.length}b, saved ${((1 - minCss.length / rawCss.length) * 100).toFixed(1)}%)`);

// 5. Minify JavaScript Files with esbuild
async function minifyJs() {
  // Minify sw.js
  await esbuild.build({
    entryPoints: [path.join(ROOT, 'sw.js')],
    outfile: path.join(DIST, 'sw.js'),
    minify: true,
    format: 'esm',
    target: 'es2022'
  });
  console.log(`✓ Minified sw.js`);

  // Minify all JS files in src/
  const jsFiles = [
    'src/app.js',
    'src/quiz_engine.js',
    'src/profile_matcher.js',
    'src/i18n.js',
    'src/components/theme_toggle.js',
    'src/components/lang_toggle.js',
    'src/components/compass_wheel.js',
    'src/components/share_card_generator.js',
    'src/components/pwa_manager.js',
    'src/views/welcome_view.js',
    'src/views/quiz_view.js',
    'src/views/wheel_explorer_view.js',
    'src/views/results_view.js'
  ];

  for (const rel of jsFiles) {
    const srcPath = path.join(ROOT, rel);
    const destPath = path.join(DIST, rel);
    fs.mkdirSync(path.dirname(destPath), { recursive: true });
    await esbuild.build({
      entryPoints: [srcPath],
      outfile: destPath,
      minify: true,
      format: 'esm',
      target: 'es2022'
    });
    console.log(`✓ Minified ${rel}`);
  }
}

await minifyJs();

// 6. Copy Icons
const iconFiles = fs.readdirSync(path.join(ROOT, 'icons'))
  .filter(f => fs.statSync(path.join(ROOT, 'icons', f)).isFile());
for (const f of iconFiles) {
  fs.copyFileSync(path.join(ROOT, 'icons', f), path.join(DIST, 'icons', f));
}
console.log(`✓ Copied ${iconFiles.length} icon assets`);

// 7. Copy index.html and emit Netlify _headers & _redirects for dist/ deploys
fs.copyFileSync(path.join(ROOT, 'index.html'), path.join(DIST, 'index.html'));
fs.writeFileSync(path.join(DIST, '_headers'), NETLIFY_HEADERS, 'utf8');
fs.writeFileSync(path.join(DIST, '_redirects'), NETLIFY_REDIRECTS, 'utf8');
console.log(`✓ Copied index.html and emitted dist/_headers & dist/_redirects`);

console.log('======================================================================');
console.log(' >>> PRODUCTION BUILD COMPLETE: dist/ is 100% ready for Netlify! <<<');
console.log('======================================================================');
