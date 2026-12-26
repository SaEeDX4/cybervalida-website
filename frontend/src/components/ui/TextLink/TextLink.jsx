import styles from './TextLink.module.css';

/**
 * TextLink — the canonical navigation control (Doc 08 section 35).
 *
 * Renders a real anchor. `as` accepts a router Link component so that A3 can
 * pass React Router's Link without restyling anything.
 *
 * External links get rel="noopener noreferrer" automatically and an
 * accessible suffix, so the new-tab behaviour is announced rather than
 * silently applied.
 *
 * Variants, by role:
 * - `default` — prose-inline links: accent colour, underlined at rest.
 * - `quiet` — navigation and metadata chrome (footer, apply layout):
 *   secondary colour, no underline at rest, underline on hover.
 * - `arrow` — the standalone arrow link (CVX-014 rule, 2026-12-25): a
 *   navigation link that stands alone outside prose, carrying a
 *   trailing arrow. The arrow and the accent colour are the affordance,
 *   so there is no underline at rest; the underline arrives on hover at
 *   the default hover's 2px thickness. The role's two hand-rolled
 *   equivalents — MStandard's band link and StandardDocument's read
 *   link — follow this same rule in their own sheets.
 */
export default function TextLink({
  as: Element = 'a',
  variant = 'default',
  external = false,
  className = '',
  children,
  ...rest
}) {
  const classes = [
    styles.link,
    variant === 'quiet' ? styles.quiet : '',
    variant === 'arrow' ? styles.arrow : '',
    external ? styles.external : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const externalProps = external ? { target: '_blank', rel: 'noopener noreferrer' } : {};

  return (
    <Element className={classes} {...externalProps} {...rest}>
      {children}
      {external ? <span className="visually-hidden"> (opens in a new tab)</span> : null}
    </Element>
  );
}
