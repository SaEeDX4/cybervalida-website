#!/usr/bin/env node
/**
 * Frontend quality budget gate (Doc 16 PERF-009 … PERF-013).
 *
 * Runs against the REAL production build in dist/, so it measures what is
 * actually shipped rather than what the source implies. Exits non-zero on any
 * breach, so it can gate CI and Windows QA.
 *
 *   npm run build && npm run verify:budgets
 *
 * MEASUREMENT HONESTY
 * Build output and network transfer are different things and are reported
 * separately. Legacy .woff fallbacks are emitted by the font packages but are
 * never requested by a woff2-capable browser (universal since 2016), so they
 * are counted as build output and explicitly NOT as initial transfer.
 * .woff2 and .png are already compressed; gzipping them again would
 * understate real transfer, so their own byte size is used.
 */
import { readdirSync, readFileSync, statSync, existsSync, writeFileSync, unlinkSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { join, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const FRONTEND = fileURLToPath(new URL('..', import.meta.url));

/*
 * fileURLToPath, never URL#pathname.
 *
 * `.pathname` returns the URL-encoded path component, not a filesystem path.
 * On Windows — where authoritative QA runs — it yields "/C:/Users/..." with a
 * leading slash before the drive letter, so existsSync() fails and this gate
 * would report "dist/ not found" after a successful build. On every OS it also
 * leaves spaces encoded as %20, breaking any checkout path that contains one.
 */
const DIST = fileURLToPath(new URL('../dist/', import.meta.url));
const KIB = 1024;

/** Doc 16 budgets, in KiB of the units each requirement specifies. */
const BUDGETS = {
  'PERF-009': { label: 'initial public JS (compressed)', limit: 220 },
  'PERF-010': { label: 'JS review threshold (compressed)', limit: 300 },
  'PERF-011': { label: 'Phase-1 CSS (compressed)', limit: 70 },
  'PERF-012': { label: 'initial critical web fonts', limit: 200 },
  'PERF-013': { label: 'Home first-load transfer', limit: 1.2 * 1024 },
};

/** Fixture markers that must never appear in a production build. */
const FIXTURE_MARKERS = [
  'DEV FIXTURE',
  'installDevFixtures',
  'devJobFixtures',
  'DEVELOPMENT FIXTURES ACTIVE',
  'dev-fixture',
  'cybersecurity-specialist',
];

if (!existsSync(DIST)) {
  console.error('dist/ not found. Run `npm run build` first.');
  process.exit(2);
}

const assetsDir = join(DIST, 'assets');
const assets = existsSync(assetsDir) ? readdirSync(assetsDir) : [];
const sizeOf = (f) => statSync(join(assetsDir, f)).size;
const gzipOf = (f) => gzipSync(readFileSync(join(assetsDir, f))).length;
const kib = (bytes) => bytes / KIB;
const fmt = (n) => `${n.toFixed(1)} KiB`;

const byExt = (ext) => assets.filter((f) => extname(f) === ext);

const js = byExt('.js');
const css = byExt('.css');
const woff2 = byExt('.woff2');
const woff = byExt('.woff');

const jsGzip = js.reduce((sum, f) => sum + gzipOf(f), 0);
const cssGzip = css.reduce((sum, f) => sum + gzipOf(f), 0);
// Already-compressed formats: their own size IS the transfer size.
const woff2Bytes = woff2.reduce((sum, f) => sum + sizeOf(f), 0);
const woffBytes = woff.reduce((sum, f) => sum + sizeOf(f), 0);

const html = join(DIST, 'index.html');
const htmlGzip = existsSync(html) ? gzipSync(readFileSync(html)).length : 0;
const htmlTextEarly = existsSync(html) ? readFileSync(html, 'utf8') : '';

/*
 * Phase 2 §5 reporting (Phase 4 Step 1 — PERF-09 build half). The v2
 * budgets are PER ROUTE and are stated on BOTH bases (raw + gzip): the
 * entry chunk is identified from the document's module script, every JS
 * chunk is listed, and the carve-outs are named lines rather than a
 * silent residue — CSS against the v2 20 KiB gz cap, fonts split into
 * the first-load faces and the deferred faces (PERF-04), and the icon
 * library stated with its method. The PERF-05 (GSAP) line is retired
 * (Phase 4 Step 0.5 — P2/P9 do not ship under Direction B).
 */
const entryMatch = htmlTextEarly.match(/<script[^>]+type="module"[^>]+src="\/assets\/([^"]+\.js)"/);
const entryFile = entryMatch?.[1] ?? null;
const entryCssFiles = [...htmlTextEarly.matchAll(/<link[^>]+rel="stylesheet"[^>]+href="\/assets\/([^"]+\.css)"/g)].map((m) => m[1]);

const fontFileOf = (cssFile) =>
  [...readFileSync(join(assetsDir, cssFile), 'utf8').matchAll(/url\(([^)]+\.woff2)\)/g)].map((m) =>
    m[1].split('/').pop(),
  );
const eagerFontFiles = new Set(entryCssFiles.flatMap((f) => fontFileOf(f)));
const eagerWoff2Bytes = woff2.filter((f) => eagerFontFiles.has(f)).reduce((s, f) => s + sizeOf(f), 0);
const deferredWoff2Bytes = woff2Bytes - eagerWoff2Bytes;

const entryGzip = entryFile ? gzipOf(entryFile) : 0;
const entryRaw = entryFile ? sizeOf(entryFile) : 0;

/* The Home route chunk: with route splitting (PERF-07 build half) the
 * Home first load is the entry chunk plus this chunk — the other routes'
 * chunks are not requested. Shared vendor code lives in the entry chunk
 * under Vite's default chunking, which the per-route listing below shows. */
const homeChunkFile = js.find((f) => f.startsWith('HomePage-')) ?? null;
const homeChunkGzip = homeChunkFile ? gzipOf(homeChunkFile) : 0;

/*
 * CSS on the same basis: a page load fetches the ENTRY stylesheet (the
 * one the document links) plus its own route's CSS chunk — never the sum
 * of every chunk in dist, which counts the admin console and thirteen
 * other routes no single visitor loads. The v2 CSS cap (PERF-02) is
 * therefore checked on the entry stylesheet, and the all-chunks total is
 * reported as a named informational line in the carve-outs.
 */
const entryCssGzip = entryCssFiles.reduce((sum, f) => sum + gzipOf(f), 0);
const homeCssFile = css.find((f) => f.startsWith('HomePage-')) ?? null;
const homeCssGzip = homeCssFile ? gzipOf(homeCssFile) : 0;
const cssFirstLoadGzip = entryCssGzip + homeCssGzip;

/**
 * Assets the Home document requests: the HTML, the CSS and JS bundles, the
 * fonts, the brand images and the favicons. Brand images are counted at
 * their SERVED variant sizes (PERF-08 basis reconciliation): the header
 * lockup at its 334w AVIF (the variant a modern browser takes for the
 * 167px slot) and the footer mark at its 90w AVIF. The mark is
 * lazy-loaded, but it rides the global chrome and is requested on any
 * full Home visit — WS-PERF's measured wire total counts it, so the
 * estimate's basis now does too (the Step 2 estimate omitted it and
 * understated Home's wire weight by the mark's full 131.6 KB master).
 * Other below-the-fold imagery stays excluded.
 */
const brandDir = join(DIST, 'brand');
const brandSize = (name) => (existsSync(join(brandDir, name)) ? statSync(join(brandDir, name)).size : 0);
const eagerBrand =
  brandSize('valida-logo-horizontal-transparent-334.avif') +
  brandSize('valida-mark-transparent-90.avif') +
  brandSize('favicon.ico') +
  brandSize('valida-app-icon-32.png') +
  brandSize('valida-app-icon-16.png');

const homeFirstLoad = htmlGzip + cssFirstLoadGzip + entryGzip + homeChunkGzip + eagerWoff2Bytes + eagerBrand;

/*
 * The Lucide subset, MEASURED (CR-F-007, closing the §11.4 carve-out).
 * The earlier text declared the icon bytes "not separately isolable in
 * bundled output" and stated them rather than measuring; §11.4 requires
 * the ≤ 15 KiB gz check to be real. Method: the glyph export names are
 * parsed from Icon.jsx's own lucide-react import (so the measurement
 * always covers exactly the shipped subset), written to a temporary
 * entry that imports them and sinks them on globalThis (otherwise the
 * bundler tree-shakes unused imports away), and built in isolation with
 * the project's own Vite. The temp entry is deleted in all paths; a
 * measurement failure in a real tree fails the gate rather than passing
 * silently.
 *
 * One honest exception: the tooling-path fixture (toolingPaths.test.js)
 * runs this script copied next to a synthetic dist/ with NO source tree
 * — there, the subset does not exist to measure, and the line reports
 * itself not-measured rather than failing a path-handling test over an
 * absent tree. In any real checkout Icon.jsx exists (the app build
 * itself fails without it), so the exception cannot mask a real breach.
 */
let lucideGzip = null;
let lucideGlyphCount = 0;
let lucideState = 'absent'; // 'measured' | 'failed' | 'absent'
{
  const iconPath = join(FRONTEND, 'src/components/ui/Icon/Icon.jsx');
  if (existsSync(iconPath)) {
    const iconSource = readFileSync(iconPath, 'utf8');
    const importMatch = iconSource.match(/import\s*\{([^}]*)\}\s*from 'lucide-react'/s);
    const glyphNames = importMatch
      ? importMatch[1].split(',').map((name) => name.trim()).filter(Boolean)
      : [];
    lucideGlyphCount = glyphNames.length;
    const tempEntry = join(FRONTEND, 'scripts', '.lucide-measure-entry.mjs');
    try {
      if (glyphNames.length === 0) throw new Error('no lucide glyph imports found in Icon.jsx');
      writeFileSync(
        tempEntry,
        `import { ${glyphNames.join(', ')} } from 'lucide-react';\n` +
          `globalThis.__lucideSubset = [${glyphNames.join(', ')}];\n`,
      );
      const { build } = await import('vite');
      const result = await build({
        configFile: false,
        root: FRONTEND,
        logLevel: 'silent',
        build: { write: false, minify: true, rollupOptions: { input: tempEntry } },
      });
      const outputs = Array.isArray(result) ? result.flatMap((r) => r.output) : result.output;
      const code = outputs.filter((item) => item.type === 'chunk').map((chunk) => chunk.code).join('');
      lucideGzip = gzipSync(Buffer.from(code)).length;
      lucideState = 'measured';
    } catch (error) {
      console.error(`Lucide subset measurement failed: ${error.message}`);
      lucideState = 'failed';
    } finally {
      if (existsSync(tempEntry)) unlinkSync(tempEntry);
    }
  }
}

const results = [
  ['PERF-009', kib(jsGzip)],
  ['PERF-010', kib(jsGzip)],
  ['PERF-011', kib(cssGzip)],
  ['PERF-012', kib(eagerWoff2Bytes)],
  ['PERF-013', kib(homeFirstLoad)],
];

/*
 * The v2 (§5) checks, additional to the Doc 16 lines above: the ENTRY
 * chunk — not the all-chunks total PERF-009 sums — against the 220 KiB
 * gz entry cap, and the ENTRY stylesheet against the v2 20 KiB gz cap
 * (PERF-02's budget; the Doc 16 PERF-011 line at 70 KiB stays as the
 * outer bound on the all-chunks total).
 */
const V2_CHECKS = [
  ['P2-§5 entry JS gzip ≤ 220 KiB', kib(entryGzip), 220],
  ['P2-§5 entry CSS gzip ≤ 20 KiB (PERF-02)', kib(entryCssGzip), 20],
  // §11.4: the Lucide subset against its 15 KiB gz cap — measured above
  // by isolated build (CR-F-007). A failed measurement in a real tree
  // fails here; the check is omitted only when the source tree is
  // absent (the tooling-path fixture), where there is nothing to ship.
  ...(lucideState === 'absent'
    ? []
    : [['P2-§11.4 Lucide subset gzip ≤ 15 KiB (measured, CR-F-007)', lucideState === 'measured' ? kib(lucideGzip) : Number.POSITIVE_INFINITY, 15]]),
];

console.log('Valida frontend quality budgets — measured from dist/\n');
console.log('BUILD OUTPUT');
console.log(`  JS    ${js.length} file(s)   raw ${fmt(kib(js.reduce((s, f) => s + sizeOf(f), 0)))}  gzip ${fmt(kib(jsGzip))}`);
console.log(`  CSS   ${css.length} file(s)   raw ${fmt(kib(css.reduce((s, f) => s + sizeOf(f), 0)))}  gzip ${fmt(kib(cssGzip))}`);
console.log(`  woff2 ${woff2.length} file(s)  ${fmt(kib(woff2Bytes))}   (downloaded)`);
console.log(`  woff  ${woff.length} file(s)  ${fmt(kib(woffBytes))}   (emitted fallback, NOT downloaded by woff2-capable browsers)`);
console.log(`\nESTIMATED HOME FIRST-LOAD TRANSFER  ${fmt(kib(homeFirstLoad))}`);
console.log('  = html(gzip) + entry css(gzip) + Home route css(gzip) + entry js(gzip) + Home route chunk(gzip) + first-load woff2 + brand images at served AVIF variant sizes (header lockup + footer mark)');
console.log('  excludes other lazily-loaded below-the-fold imagery and the deferred font faces\n');

console.log('ROUTES — BOTH BASES (Phase 2 §5)');
for (const f of [...js].sort()) {
  const tag = f === entryFile ? '  [entry]' : f === homeChunkFile ? '  [home route]' : '';
  console.log(`  ${f.padEnd(38)} raw ${fmt(kib(sizeOf(f)))}  gzip ${fmt(kib(gzipOf(f)))}${tag}`);
}
console.log('CARVE-OUTS (named lines, Phase 2 §5)');
console.log(`  CSS entry            gzip ${fmt(kib(entryCssGzip))}  (v2 cap 20 KiB gz — PERF-02)`);
console.log(`  CSS all chunks       gzip ${fmt(kib(cssGzip))}  (informational: admin + every route; no single load fetches it)`);
console.log(`  Fonts first load     ${fmt(kib(eagerWoff2Bytes))}  (Inter 400/500/600 + Space Grotesk 600; LCP faces preloaded: Inter 400 + SG 600 — PERF-07)`);
console.log(`  Fonts deferred       ${fmt(kib(deferredWoff2Bytes))}  (Space Grotesk 400/500, loaded after first render — PERF-04)`);
console.log(`  Icons (Lucide)       ${lucideState === 'measured' ? `gzip ${fmt(kib(lucideGzip))}  — the closed ${lucideGlyphCount}-glyph subset (§4 + Addendum E),` : lucideState === 'failed' ? 'MEASUREMENT FAILED — the §11.4 check below fails with it' : 'not measured — no source tree beside this script (tooling fixture)'}`);
if (lucideState === 'measured') {
  console.log('                       measured by isolated build of exactly the shipped glyphs (CR-F-007); §11.4 cap enforced below');
}
console.log('  Motion (GSAP)        no line — PERF-05 retired at Phase 4 Step 0.5 (P2/P9 do not ship)');
console.log('');

console.log('BUDGETS');
let failed = 0;
for (const [id, actual] of results) {
  const { label, limit } = BUDGETS[id];
  const ok = actual <= limit;
  if (!ok) failed += 1;
  console.log(`  ${ok ? 'PASS' : 'FAIL'}  ${id}  ${label}: ${fmt(actual)} / ${fmt(limit)}`);
}
for (const [label, actual, limit] of V2_CHECKS) {
  const ok = actual <= limit;
  if (!ok) failed += 1;
  console.log(`  ${ok ? 'PASS' : 'FAIL'}  ${label}: ${fmt(actual)} / ${fmt(limit)}`);
}

console.log('\nPRODUCTION FIXTURE ISOLATION');
const textAssets = [...js, ...css].map((f) => readFileSync(join(assetsDir, f), 'utf8')).join('\n') +
  (existsSync(html) ? readFileSync(html, 'utf8') : '');
let leaked = 0;
for (const marker of FIXTURE_MARKERS) {
  const hits = textAssets.split(marker).length - 1;
  if (hits > 0) leaked += 1;
  console.log(`  ${hits === 0 ? 'PASS' : 'FAIL'}  "${marker}": ${hits}`);
}

console.log('\nTHIRD-PARTY RUNTIME');
/*
 * What matters is whether the page LOADS anything from another origin, not
 * whether an absolute URL appears somewhere in a bundled string. Library error
 * messages legitimately embed documentation links (React Router points at
 * reactrouter.com); those are never requested.
 *
 * So the document is checked for external resource references, and the bundles
 * for network calls to an absolute external URL.
 */
const htmlText = existsSync(html) ? readFileSync(html, 'utf8') : '';
const externalResources = [...htmlText.matchAll(/(?:src|href)=["'](https?:\/\/[^"']+)["']/gi)].map((m) => m[1]);
const externalCalls = [...textAssets.matchAll(/(?:fetch|import)\(\s*["'`](https?:\/\/[^"'`]+)/gi)].map((m) => m[1]);
const thirdParty = [...new Set([...externalResources, ...externalCalls])];
console.log(`  ${thirdParty.length === 0 ? 'PASS' : 'FAIL'}  external resources loaded / called: ${thirdParty.length}`);
thirdParty.forEach((u) => console.log(`    ${u}`));

// Informational only: documentation URLs inside bundled strings are not loads.
const mentioned = [...new Set([...textAssets.matchAll(/https?:\/\/[a-z0-9.-]+/gi)].map((m) => m[0]))]
  .filter((u) => !thirdParty.some((t) => t.startsWith(u)));
console.log(`  INFO  absolute URLs present as inert strings (not requested): ${mentioned.length}`);
mentioned.forEach((u) => console.log(`    ${u}`));

const problems = failed + leaked + thirdParty.length;
console.log(`\n${problems === 0 ? 'ALL QUALITY BUDGET CHECKS PASSED' : `${problems} CHECK(S) FAILED`}`);
process.exit(problems === 0 ? 0 : 1);
