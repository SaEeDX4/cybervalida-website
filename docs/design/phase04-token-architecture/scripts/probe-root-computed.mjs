/**
 * Phase 04 — :root computed-value probe (architecture section 4.2,
 * final bullet: the corpus resolves every one of the 182 tokens on
 * :root and compares the full name -> computed-value map).
 *
 * Loads the token sheet's text into a real Chromium page (headless,
 * playwright-core, chromium-1255 — the baseline sweep's own tooling),
 * reads getComputedStyle(document.documentElement) for every token in
 * the Step 0 census, and prints the map as canonical JSON (keys
 * sorted, values trimmed) so before/after runs diff byte-for-byte.
 *
 * Usage:
 *   node probe-root-computed.mjs [path-to-tokens.css] [path-to-census.json]
 * Env:
 *   PW_CORE_DIR  directory containing the playwright-core package
 *                (default: the Phase 3 screening install).
 *   CHROMIUM_EXE path to the Chromium executable (default: the
 *                cached chromium-1255 build).
 */
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { dirname, join, resolve } from 'node:path';
import { homedir } from 'node:os';

const here = dirname(fileURLToPath(import.meta.url));
const tokensPath = process.argv[2]
  ? resolve(process.argv[2])
  : join(here, '..', '..', '..', '..', 'frontend', 'src', 'styles', 'tokens.css');
const censusPath = process.argv[3]
  ? resolve(process.argv[3])
  : join(here, '..', 'step0-token-census.json');

const pwCoreDir =
  process.env.PW_CORE_DIR ??
  join(homedir(), 'workspace', 'valida-project', 'ui-upgrade', 'phase3-home', 'node_modules');
const chromiumExe =
  process.env.CHROMIUM_EXE ??
  join(homedir(), '.cache', 'ms-playwright', 'chromium-1255', 'chrome-linux64', 'chrome');

const require = createRequire(join(pwCoreDir, 'noop.js'));
const { chromium } = require('playwright-core');

const css = readFileSync(tokensPath, 'utf8');
const census = JSON.parse(readFileSync(censusPath, 'utf8'));
const names = census.tokens.map((t) => t.name);

const browser = await chromium.launch({ executablePath: chromiumExe });
try {
  const page = await browser.newPage();
  await page.setContent(
    '<!doctype html><html><head><meta charset="utf-8"></head><body><p>probe</p></body></html>',
  );
  await page.addStyleTag({ content: css });
  const map = await page.evaluate((tokenNames) => {
    const cs = getComputedStyle(document.documentElement);
    const out = {};
    for (const name of tokenNames) out[name] = cs.getPropertyValue(name).trim();
    return out;
  }, names);
  const sorted = {};
  for (const name of Object.keys(map).sort()) sorted[name] = map[name];
  const missing = names.filter((n) => !(n in sorted) || sorted[n] === '');
  if (missing.length > 0) {
    throw new Error(`probe: no computed value for: ${missing.join(', ')}`);
  }
  process.stdout.write(JSON.stringify(sorted, null, 2) + '\n');
} finally {
  await browser.close();
}
