import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  Bug,
  Building2,
  Check,
  CheckCircle2,
  ChevronDown,
  ClipboardCheck,
  Cloud,
  ExternalLink,
  Eye,
  FileSearch,
  FileText,
  Globe,
  Info,
  KeyRound,
  ListChecks,
  Lock,
  Mail,
  Menu,
  MessageSquare,
  Network,
  Phone,
  Radar,
  Rocket,
  ScanLine,
  Search,
  Server,
  Settings2,
  Shield,
  ShieldCheck,
  Upload,
  Users,
  Wrench,
  X,
} from 'lucide-react';
import styles from './Icon.module.css';

/**
 * The icon system (Phase 2 §4, Phase 4 Step 1; reconciled at the
 * Step 1 gate fix, 2026-12-14 — CR-F-005) — Lucide, pinned
 * (lucide-react 1.91.0 in package.json; bump only with a re-run of the
 * subset gate in Icon.test.jsx). This module is the ONLY place Lucide
 * is imported: components consume the wrapper, so the family, the
 * stroke (1.75) and the subset have one door. Per-icon imports keep
 * every glyph the site does not use out of the bundle.
 *
 * The registry is the spec's permitted set, exactly: §4's 35 glyphs
 * (transcribed in iconSpec.js, the mirror the gate pins against) plus
 * the one glyph the dated §4 Addendum E permits (upload — the Apply
 * résumé field). A glyph outside that set is a design decision (a spec
 * amendment), never an import. Wrapper names keep the camelCase
 * vocabulary existing consumers already use; ICON_SOURCES states the
 * Lucide published name each wrapper maps to, so the gate can compare
 * the registry against the spec mirror mechanically.
 *
 * Icons inherit currentColor and are decorative by default
 * (aria-hidden); a `title` turns the icon into a labelled image
 * (Doc 08 section 61). An unknown name renders nothing, as before.
 *
 * Sizing is a stylesheet class (Icon.module.css), never an inline
 * style: under the site's style-src 'self' CSP an inline style in
 * server-rendered markup is blocked at parse and hydration does not
 * re-apply it, so the glyph rendered at its native 24px instead of
 * its size step (PERF-07 prerender fix round, 2026-12-15).
 */
const GLYPHS = {
  shield: Shield,
  shieldCheck: ShieldCheck,
  lock: Lock,
  key: KeyRound,
  eye: Eye,
  radar: Radar,
  bug: Bug,
  server: Server,
  cloud: Cloud,
  network: Network,
  fileSearch: FileSearch,
  scanLine: ScanLine,
  search: Search,
  clipboardCheck: ClipboardCheck,
  settings: Settings2,
  wrench: Wrench,
  rocket: Rocket,
  checkCircle: CheckCircle2,
  listChecks: ListChecks,
  mail: Mail,
  messageSquare: MessageSquare,
  fileText: FileText,
  externalLink: ExternalLink,
  arrowRight: ArrowRight,
  arrowUpRight: ArrowUpRight,
  chevronDown: ChevronDown,
  menu: Menu,
  close: X,
  info: Info,
  alert: AlertTriangle,
  check: Check,
  users: Users,
  building: Building2,
  globe: Globe,
  phone: Phone,
  upload: Upload,
};

/** Wrapper name → Lucide published name (the gate's comparison surface). */
export const ICON_SOURCES = Object.freeze({
  shield: 'shield',
  shieldCheck: 'shield-check',
  lock: 'lock',
  key: 'key-round',
  eye: 'eye',
  radar: 'radar',
  bug: 'bug',
  server: 'server',
  cloud: 'cloud',
  network: 'network',
  fileSearch: 'file-search',
  scanLine: 'scan-line',
  search: 'search',
  clipboardCheck: 'clipboard-check',
  settings: 'settings-2',
  wrench: 'wrench',
  rocket: 'rocket',
  checkCircle: 'check-circle-2',
  listChecks: 'list-checks',
  mail: 'mail',
  messageSquare: 'message-square',
  fileText: 'file-text',
  externalLink: 'external-link',
  arrowRight: 'arrow-right',
  arrowUpRight: 'arrow-up-right',
  chevronDown: 'chevron-down',
  menu: 'menu',
  close: 'x',
  info: 'info',
  alert: 'alert-triangle',
  check: 'check',
  users: 'users',
  building: 'building-2',
  globe: 'globe',
  phone: 'phone',
  upload: 'upload',
});

export const ICON_NAMES = Object.keys(GLYPHS);

export default function Icon({ name, size = 'md', title, className = '', ...rest }) {
  const Glyph = GLYPHS[name];
  if (!Glyph) return null;

  const decorative = !title;

  return (
    <Glyph
      className={[styles.icon, styles[size] ?? styles.md, className].filter(Boolean).join(' ')}
      strokeWidth={1.75}
      role={decorative ? undefined : 'img'}
      aria-hidden={decorative ? true : undefined}
      aria-label={title}
      focusable="false"
      {...rest}
    />
  );
}
