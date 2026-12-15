import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

/**
 * The frozen breakpoint gate (Phase 2 §3.2, Phase 4 Step 1): every media
 * or container query in the frontend's CSS uses the frozen WIDTH set
 * {600, 900, 1240} or a max-width companion {599.98, 899.98, 1239.98} —
 * the sprawl this replaces ran to nine values across thirteen files. The
 * single named exception is the hero container query, which must consume
 * the --hero-split token (1120px) rather than state a literal.
 *
 * Named exception — HEIGHT bands (CR-F-004 / CR-1.2, resolved 2026-12-14):
 * Addendum A (D-3) mandates max-height hero bands at 740 / 700 / 640 px.
 * Those are heights, not breakpoints; policing them against the width
 * set would reject the spec's own law the moment Step 2 builds the
 * bands. Values are therefore classified by the media feature they
 * belong to: (min|max)-width values answer to the frozen width set
 * above; (min|max)-height values answer to HEIGHT_BANDS below, which
 * names exactly Addendum A's three D-3 bands and nothing else. A number
 * in a prelude that is attached to no recognised feature is treated as
 * a width (the conservative reading).
 */

const srcRoot = join(dirname(fileURLToPath(import.meta.url)), '..');

function cssFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return entry.name === 'test' ? [] : cssFiles(path);
    return entry.name.endsWith('.css') ? [path] : [];
  });
}

const ALLOWED = new Set([600, 900, 1240, 599.98, 899.98, 1239.98]);

// Addendum A D-3's hero height bands — the only permitted height values.
const HEIGHT_BANDS = new Set([640, 700, 740]);

function queryValues(css) {
  const values = [];
  for (const match of css.matchAll(/@(media|container)[^{]*\{/g)) {
    const prelude = match[0];
    for (const feature of prelude.matchAll(/\((min|max)-(width|height)\s*:\s*(\d+(?:\.\d+)?)(px|rem)\)/g)) {
      values.push({
        value: feature[4] === 'rem' ? Number(feature[3]) * 16 : Number(feature[3]),
        axis: feature[2],
        prelude,
        kind: match[1],
      });
    }
    // Any remaining number in the prelude is treated as a width.
    const rest = prelude.replace(/\((min|max)-(width|height)\s*:[^)]*\)/g, '');
    for (const bare of rest.matchAll(/(\d+(?:\.\d+)?)(px|rem)/g)) {
      values.push({
        value: bare[2] === 'rem' ? Number(bare[1]) * 16 : Number(bare[1]),
        axis: 'width',
        prelude,
        kind: match[1],
      });
    }
  }
  return values;
}

describe('the frozen breakpoint set', () => {
  const files = cssFiles(srcRoot).map((path) => [path.replace(`${srcRoot}/`, ''), readFileSync(path, 'utf8')]);

  it('finds the stylesheets to police', () => {
    expect(files.length).toBeGreaterThan(20);
  });

  it.each(files.map(([name]) => name))('%s uses only frozen widths and the named height bands', (name) => {
    const css = files.find(([fileName]) => fileName === name)[1];
    for (const { value, axis, prelude, kind } of queryValues(css)) {
      if (axis === 'height') {
        expect(HEIGHT_BANDS.has(value), `${name}: "${prelude.trim()}" uses height ${value} — only Addendum A's D-3 bands (640, 700, 740) are permitted`).toBe(true);
        continue;
      }
      // The one named exception: the hero container query may state the
      // --hero-split value (1120) — CSS container queries cannot read a
      // var(), so the token in tokens.css is the named source and this
      // literal is its only permitted appearance, in a @container
      // prelude only, never in @media.
      if (kind === 'container' && value === 1120) continue;
      expect(ALLOWED.has(value), `${name}: "${prelude.trim()}" uses ${value}`).toBe(true);
    }
  });

  it('keeps the hero split as the named token, stated once', () => {
    const tokens = files.find(([name]) => name === 'styles/tokens.css')[1];
    expect(tokens).toContain('--hero-split: 1120px');
    for (const [name, css] of files) {
      for (const { value, axis, kind } of queryValues(css)) {
        if (value === 1120 && axis === 'width') {
          expect(kind, `${name}: 1120 may appear only in a @container prelude`).toBe('container');
        }
      }
    }
  });
});
