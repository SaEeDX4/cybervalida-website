// Icon — the Lucide discipline gate (§4 + §11.2), corrected 2026-12-14
// (CR-F-005). The earlier version of this file claimed the registry was
// "exactly the §4 subset" while pinning the built list against itself;
// WS-CODE's review found the registry matched §4 in neither direction.
// The registry is now reconciled, and this test pins it against
// iconSpec.js — the single spec-mirroring source (a transcription of
// PHASE2-DESIGN-SYSTEM.md §4 plus Addendum E's one addition) — so any
// drift between the spec mirror and the built registry fails here. If
// the spec changes, iconSpec.js changes and this test enforces the
// reconciliation.
import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import Icon, { ICON_NAMES, ICON_SOURCES } from './Icon.jsx';
import { PERMITTED_GLYPHS } from './iconSpec.js';

const here = dirname(fileURLToPath(import.meta.url));
const frontendRoot = join(here, '..', '..', '..', '..');

describe('Icon registry vs the spec (§4 + Addendum E)', () => {
  it('exposes exactly the permitted set — nothing missing, nothing extra', () => {
    expect(ICON_SOURCES).toEqual(PERMITTED_GLYPHS);
    expect([...ICON_NAMES].sort()).toEqual(Object.keys(PERMITTED_GLYPHS).sort());
  });

  it('the spec mirror carries one wrapper per glyph (no duplicate lucide names)', () => {
    const lucideNames = Object.values(PERMITTED_GLYPHS);
    expect(new Set(lucideNames).size).toBe(lucideNames.length);
  });
});

describe('Icon discipline (§11.2)', () => {
  it('lucide-react is imported nowhere else in the app source', () => {
    const out = execSync(
      "grep -rl \"from 'lucide-react'\" src --include='*.jsx' --include='*.js' | grep -v 'components/ui/Icon/' || true",
      { cwd: frontendRoot, encoding: 'utf8' },
    ).trim();
    expect(out).toBe('');
  });

  it('the package.json pin is exactly lucide-react 1.91.0 (§4)', () => {
    const pkg = JSON.parse(readFileSync(join(frontendRoot, 'package.json'), 'utf8'));
    expect(pkg.dependencies['lucide-react']).toBe('1.91.0');
  });
});

describe('Icon rendering', () => {
  it('is decorative by default (aria-hidden, no accessible name)', () => {
    const { container } = render(<Icon name="shield" />);
    const svg = container.querySelector('svg');
    expect(svg).not.toBeNull();
    expect(svg.getAttribute('aria-hidden')).toBe('true');
  });

  it('takes an accessible name when a title is given', () => {
    render(<Icon name="check" title="Included" />);
    expect(screen.getByRole('img', { name: 'Included' })).toBeTruthy();
  });

  it('renders nothing for an unknown name (never an unpermitted glyph)', () => {
    const { container } = render(<Icon name="not-a-glyph" />);
    expect(container.firstChild).toBeNull();
  });
});
