/**
 * The icon subset, mirrored from the spec — the single source the gate
 * pins the registry against (Phase 2 §4 + Addendum E).
 *
 * This file is a TRANSCRIPTION, not a second spec: SPEC_GLYPHS copies
 * PHASE2-DESIGN-SYSTEM.md §4's permitted 35 glyphs (Lucide published
 * names, grouped by the spec's own vocabulary slots, with the wrapper
 * name the codebase consumes and the alias resolutions §4's install rule
 * requires against the pinned lucide-react 1.91.0). ADDENDUM_GLYPHS
 * copies the dated §4 addendum (Addendum E) — glyphs a designed surface
 * genuinely requires that §4's list missed. If this file and the spec
 * ever disagree, the spec is right and this file is the defect.
 *
 * The gate (Icon.test.jsx) asserts the built registry in Icon.jsx is
 * EXACTLY spec ∪ addendum — nothing missing, nothing extra.
 */

/** §4's permitted 35: [wrapper name, Lucide published name, spec slot]. */
export const SPEC_GLYPHS = Object.freeze([
  // capability
  ['shield', 'shield', 'capability'],
  ['shieldCheck', 'shield-check', 'capability'],
  ['lock', 'lock', 'capability'],
  ['key', 'key-round', 'capability'],
  ['eye', 'eye', 'capability'],
  ['radar', 'radar', 'capability'],
  ['bug', 'bug', 'capability'],
  ['server', 'server', 'capability'],
  ['cloud', 'cloud', 'capability'],
  ['network', 'network', 'capability'],
  ['fileSearch', 'file-search', 'capability'],
  ['scanLine', 'scan-line', 'capability'],
  // process
  ['search', 'search', 'process'],
  ['clipboardCheck', 'clipboard-check', 'process'],
  ['settings', 'settings-2', 'process'],
  ['wrench', 'wrench', 'process'],
  ['rocket', 'rocket', 'process'],
  ['checkCircle', 'check-circle-2', 'process'],
  ['listChecks', 'list-checks', 'process'],
  // trust / disclosure
  ['mail', 'mail', 'trust'],
  ['messageSquare', 'message-square', 'trust'],
  ['fileText', 'file-text', 'trust'],
  ['externalLink', 'external-link', 'trust'],
  ['arrowRight', 'arrow-right', 'trust'],
  ['arrowUpRight', 'arrow-up-right', 'trust'],
  ['chevronDown', 'chevron-down', 'trust'],
  ['menu', 'menu', 'trust'],
  ['close', 'x', 'trust'],
  // status
  ['info', 'info', 'status'],
  ['alert', 'alert-triangle', 'status'],
  ['check', 'check', 'status'],
  // company
  ['users', 'users', 'company'],
  ['building', 'building-2', 'company'],
  ['globe', 'globe', 'company'],
  ['phone', 'phone', 'company'],
]);

/**
 * Addendum E glyphs (PHASE2-DESIGN-SYSTEM.md, Phase 4 addenda,
 * 2026-12-14): [wrapper name, Lucide published name, slot/usage].
 */
export const ADDENDUM_GLYPHS = Object.freeze([
  ['upload', 'upload', 'Apply — résumé upload field (ResumeField)'],
]);

/** The full permitted registry: wrapper name → Lucide published name. */
export const PERMITTED_GLYPHS = Object.freeze(
  Object.fromEntries(
    [...SPEC_GLYPHS, ...ADDENDUM_GLYPHS].map(([wrapper, lucide]) => [wrapper, lucide]),
  ),
);
