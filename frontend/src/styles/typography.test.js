import { readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

/**
 * The v2 typography gate (Phase 2 §2.2/§11, Phase 4 Step 1): the closed
 * eleven-style scale exists as role classes in the shared sheet — the
 * defect G-1 found in Phase 3 was `.t-title1` missing here, which let two
 * prototype sheets invent heading treatments. The scale is closed: the
 * role classes below are the whole set, and the label role carries no
 * text-transform (sentence case — what is typed is what renders).
 *
 * The sweep below (CR-F-022) extends the gate from the role classes'
 * definitions to every stylesheet in the tree: CR-F-012 was closed by
 * consumption (each named site now reads a --text-* token), and this
 * sweep is the enforcement half of that closure — a component that
 * declares a font-size literal fails here, so the drift class cannot
 * return silently. The --text-* family is the whole permitted source:
 * the fluid role tokens and the fixed-scale document tokens
 * (--text-doc-*) alike are consumed as var(--text-…) references, so
 * the sweep needs no literal exception list.
 */

const here = dirname(fileURLToPath(import.meta.url));
const SRC = join(here, '..');
const typography = readFileSync(join(here, 'typography.css'), 'utf8');

function walk(dir, predicate, found = []) {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) walk(full, predicate, found);
    else if (predicate(full)) found.push(full);
  }
  return found;
}

const ROLE_CLASSES = [
  '.t-display',
  '.t-title1',
  '.t-title2',
  '.t-title3',
  '.t-headline',
  '.t-body-lg',
  '.t-body',
  '.t-body-sm',
  '.t-caption',
  '.t-label',
  '.t-mono',
];

describe('the v2 type scale', () => {
  it.each(ROLE_CLASSES)('defines the role class %s', (roleClass) => {
    expect(typography).toContain(`${roleClass} {`);
  });

  it('binds title-1 to the h1 size with its own leading and tracking', () => {
    const block = typography.match(/\.t-title1 \{([^}]*)\}/)?.[1] ?? '';
    expect(block).toContain('font-size: var(--text-h1)');
    expect(block).toContain('line-height: var(--leading-title-1)');
    expect(block).toContain('letter-spacing: var(--tracking-title-1)');
  });

  it('keeps the label role sentence-case (no text-transform)', () => {
    const block = typography.match(/\.t-label \{([^}]*)\}/)?.[1] ?? '';
    expect(block).not.toContain('text-transform');
    expect(block).toContain('font-weight: var(--weight-semibold)');
  });
});

describe('the font-size sweep — every declaration consumes a --text-* token (CR-F-022)', () => {
  const cssFiles = walk(SRC, (file) => file.endsWith('.css'));
  const withoutComments = (css) => css.replace(/\/\*[\s\S]*?\*\//g, '');

  it('finds stylesheets to sweep', () => {
    expect(cssFiles.length).toBeGreaterThan(0);
  });

  it('no stylesheet declares a font-size outside the token family', () => {
    const offences = [];
    for (const file of cssFiles) {
      const css = withoutComments(readFileSync(file, 'utf8'));
      for (const match of css.matchAll(/font-size\s*:\s*([^;}]+)/g)) {
        const value = match[1].trim();
        if (!/^var\(--text-[a-z0-9-]+\)$/.test(value)) {
          offences.push(`${relative(SRC, file)} — font-size: ${value}`);
        }
      }
    }
    expect(offences).toEqual([]);
  });
});
