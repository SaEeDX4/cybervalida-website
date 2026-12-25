import { useLayoutEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router';
import Container from '../Container/Container.jsx';
import Button from '../../ui/Button/Button.jsx';
import EmergencyCta from '../../ui/EmergencyCta/EmergencyCta.jsx';
import BrandLogo from './BrandLogo.jsx';
import DesktopNavigation from './DesktopNavigation.jsx';
import MobileNavigation from './MobileNavigation.jsx';
import { HEADER_CTA } from './navItems.js';
import { ROUTES } from '../../../routes/paths.js';
import { pageviewRouteForPathname } from '../../../features/analytics/beacon.js';
import styles from './Header.module.css';

/**
 * Global Header — Doc 05 sections 6-19, Doc 08 section 24.
 *
 * Composition: BrandLogo, DesktopNavigation, HeaderCTA, MobileNavigation.
 *
 * The element is a <header> landmark containing a single <nav> landmark on
 * desktop; the mobile panel supplies its own <nav> when open. Only one is ever
 * mounted at a time, so assistive technology never sees two competing
 * "Primary" navigations.
 *
 * The <header> is the mobile panel's containing block. It is already
 * position: sticky, which is a positioned value, so an absolutely positioned
 * descendant resolves against the header's padding box — full header width,
 * directly below the header bar. Nothing between the header and the panel may
 * be positioned, or the panel would shrink to that element instead. Positioning
 * is owned entirely by the CSS modules; no inline style is used.
 */
export default function Header() {
  const location = useLocation();
  const headerRef = useRef(null);

  /*
   * S6-2 — the header measures itself and writes its REAL rendered
   * height to --header-block-size, in the programme's measured-geometry
   * idiom (the P7 traveller in DesktopNavigation: geometry arrives as
   * custom properties from measurement, never guessed). The sheet's
   * band overrides (Header.module.css) are the static approximation:
   * the frozen breakpoint set admits no 1099.98 companion, so the
   * desktop override runs to 1239.98 and overstates the one-row header
   * by 67px across the sub-band where the composition has already
   * unwrapped (≈1096–1240) — the surplus the Scroll Witness floated on
   * and the anchor consumers stacked twice. The measured write —
   * re-run on mount, on resize, when the webfonts land (label widths
   * move the wrap point) and on route change (the active link's weight
   * moves it too) — makes every consumer of the token (the root
   * scroll-padding, the witness's top, the Job Detail rail, the How
   * We Build scroll margins) track the rendered header at every width:
   * in the sub-band the witness sits flush and landings match the
   * out-of-band figures, and outside it the measurement restates the
   * band values exactly. The write cannot feed back into the
   * measurement: the header's own height never depends on the token
   * (its min-block-size is the exempted 72px literal in the sheet).
   * Without JS the static bands remain, carrying the surplus as a gap,
   * never as coverage — the floor this fix raises, not a state it
   * creates. The property is written on the root element, where the
   * token is defined; the header element itself carries no inline
   * style (Header.test.jsx pins that).
   */
  useLayoutEffect(() => {
    const header = headerRef.current;
    if (!header) return undefined;
    const root = document.documentElement;
    let live = true;
    let last = '';
    const measure = () => {
      if (!live) return;
      const height = header.getBoundingClientRect().height;
      if (!(height > 0)) return;
      const value = `${Math.round(height * 1000) / 1000}px`;
      if (value === last) return;
      last = value;
      root.style.setProperty('--header-block-size', value);
    };
    measure();
    window.addEventListener('resize', measure);
    if (typeof document.fonts?.ready?.then === 'function') {
      document.fonts.ready.then(measure);
    }
    return () => {
      live = false;
      window.removeEventListener('resize', measure);
      root.style.removeProperty('--header-block-size');
    };
  }, [location.pathname]);
  // The door counts its click from the page that carries it (BR-5): the
  // canonical pageview route of the current page. On a route the
  // counters do not cover (the catch-all), the raw pathname rides
  // along and the beacon's allowlist refuses the pair — the same
  // discipline as a pageview there.
  const doorFromRoute = pageviewRouteForPathname(location.pathname) ?? location.pathname;

  return (
    <header ref={headerRef} className={`${styles.header} ${styles.mastheadStandard}`}>
      {/*
        CVX-029: the masthead band sits on the shared standard
        container, aligned with the bodies and footer beneath it (the
        Phase 3 prototype masthead rode the same 1240px measure). The
        mastheadStandard class keys the FDN-1 tightened gap set to
        this container measure at desktop widths (Header.module.css):
        with the generous gap set the one-row bar overflows the
        standard content box by 0.71px and wraps.
      */}
      <Container width="standard">
        <div className={styles.inner}>
          <BrandLogo className={styles.brand} />

          <div className={styles.right}>
            <nav aria-label="Primary" className={styles.desktopOnly}>
              <DesktopNavigation />
            </nav>

            {/*
              Emergency-door utility slot (Phase 1 §3.1, Phase 2 §7.1/§7.3):
              the "Under Attack?" door (CTA-Emergency), mounted in
              Phase 4 Step 6 in the same landing item as its route —
              never before it, never as a door to nowhere. The compact
              single-line form is the header's (§7.3); the door is
              outside the desktop/mobile navigation toggles, so it is
              present and operable at every width.
            */}
            <EmergencyCta compact to={ROUTES.UNDER_ATTACK} fromRoute={doorFromRoute} className={styles.door} />

            {/* A-19: standard size (44px) — the programme floor for
                anything that acts; compact (36px) regressed the
                prototype's verified 44px header CTA. */}
            <Button
              as={Link}
              href={HEADER_CTA.to}
              variant="primary"
              className={styles.desktopCta}
            >
              {HEADER_CTA.label}
            </Button>

            <div className={styles.mobileOnly}>
              <MobileNavigation />
            </div>
          </div>
        </div>
      </Container>
    </header>
  );
}
