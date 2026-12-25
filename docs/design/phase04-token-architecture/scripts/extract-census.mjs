/**
 * Phase 04 — Step 0 token census extraction (frozen method).
 *
 * Mechanically extracts every custom-property declaration from
 * frontend/src/styles/tokens.css and assigns each token to its layer
 * per PHASE04-TOKEN-ARCHITECTURE.md section 2 (Primitive 36, Semantic
 * 110, Component 36, total 182 at main c06aacd).
 *
 * Method: block comments are stripped before extraction, so comment
 * text can never be mistaken for a declaration. The script asserts:
 *   - exactly 182 declarations, all names unique (no token declared
 *     twice — the precondition that makes Step 2 reordering inert);
 *   - the Primitive and Component membership lists below match the
 *     extracted set exactly, and the Semantic remainder is exactly 110;
 *   - named spot-memberships from architecture section 2.1 hold.
 *
 * Usage:
 *   node extract-census.mjs [path-to-tokens.css]
 * Prints the census as JSON to stdout. Team C re-runs this and diffs
 * against step0-token-census.json — the outputs must be identical.
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, resolve } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const tokensPath = process.argv[2]
  ? resolve(process.argv[2])
  : join(here, '..', '..', '..', '..', 'frontend', 'src', 'styles', 'tokens.css');

const source = readFileSync(tokensPath, 'utf8');
const withoutComments = source.replace(/\/\*[\s\S]*?\*\//g, '');

const declaration = /(--[a-z0-9-]+)\s*:\s*([^;]+);/gi;
const extracted = [];
let match;
while ((match = declaration.exec(withoutComments)) !== null) {
  extracted.push({ name: match[1], value: match[2].trim() });
}

const names = extracted.map((t) => t.name);
const unique = new Set(names);
if (extracted.length !== 182) {
  throw new Error(`census: expected 182 declarations, found ${extracted.length}`);
}
if (unique.size !== extracted.length) {
  throw new Error('census: duplicate token declaration found — Step 2 precondition broken');
}

// Layer membership per PHASE04-TOKEN-ARCHITECTURE.md section 2.
// Primitive (36) and Component (36) are listed explicitly; Semantic is
// the remainder and is asserted to be exactly 110.
const PRIMITIVE = [
  '--weight-regular', '--weight-medium', '--weight-semibold',
  '--space-1', '--space-2', '--space-3', '--space-4', '--space-5',
  '--space-6', '--space-7', '--space-8', '--space-9', '--space-10',
  '--space-11', '--space-12', '--space-13', '--space-14', '--space-15',
  '--radius-xs', '--radius-sm', '--radius-md', '--radius-lg',
  '--radius-xl', '--radius-pill',
  '--border-hairline',
  '--icon-xs', '--icon-sm', '--icon-md', '--icon-lg', '--icon-xl',
  '--z-base', '--z-raised', '--z-sticky', '--z-overlay', '--z-dialog',
  '--z-skiplink',
];
const COMPONENT_NAMED = [
  '--text-doc-title', '--text-doc-clause', '--text-doc-link',
  '--dur-veil', '--dur-check', '--dur-check-delay', '--stagger',
  '--duration-ambient-drift', '--duration-ambient-drift-slow',
  '--duration-ambient-pulse', '--delay-ambient-pulse',
  '--duration-shimmer', '--header-block-size',
];

const layerOf = (name) => {
  if (PRIMITIVE.includes(name)) return 'primitive';
  if (COMPONENT_NAMED.includes(name) || name.startsWith('--cmp-')) return 'component';
  return 'semantic';
};

const census = extracted.map((t, i) => ({ index: i + 1, ...t, layer: layerOf(t.name) }));
const counts = { primitive: 0, semantic: 0, component: 0 };
for (const t of census) counts[t.layer] += 1;
if (counts.primitive !== 36 || counts.semantic !== 110 || counts.component !== 36) {
  throw new Error(`census: layer counts ${JSON.stringify(counts)} != 36/110/36`);
}
const cmpCount = census.filter((t) => t.name.startsWith('--cmp-')).length;
if (cmpCount !== 23) throw new Error(`census: expected 23 --cmp-* tokens, found ${cmpCount}`);

// Section 2.1 spot-memberships (named exceptions and frozen families).
const spot = {
  '--hero-split': 'semantic',
  '--color-silver': 'semantic',
  '--glow-accent': 'semantic',
  '--duration-standard': 'semantic',
  '--duration-hero': 'semantic',
  '--dur-hero': 'semantic',
  '--ease-standard': 'semantic',
  '--duration-ambient-drift': 'component',
  '--duration-shimmer': 'component',
  '--header-block-size': 'component',
  '--stagger': 'component',
  '--radius-xl': 'primitive',
};
for (const [name, layer] of Object.entries(spot)) {
  const found = census.find((t) => t.name === name);
  if (!found) throw new Error(`census: spot token ${name} missing`);
  if (found.layer !== layer) {
    throw new Error(`census: ${name} assigned ${found.layer}, architecture says ${layer}`);
  }
}

process.stdout.write(
  JSON.stringify(
    {
      source: 'frontend/src/styles/tokens.css',
      base: 'main@c06aacd',
      total: census.length,
      counts,
      tokens: census,
    },
    null,
    2,
  ) + '\n',
);
