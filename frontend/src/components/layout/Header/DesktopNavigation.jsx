import { useLayoutEffect, useRef } from 'react';
import { NavLink, useLocation } from 'react-router';
import { PRIMARY_NAV } from './navItems.js';
import styles from './Header.module.css';

/**
 * Desktop primary navigation.
 *
 * Doc 05 section 13: the active state uses typography and a subtle accent
 * indicator, never colour alone. aria-current="page" carries the same
 * meaning to assistive technology, so the state is never purely visual.
 *
 * Careers stays active across /careers/* so a visitor on a Job Detail or
 * Apply route still sees where they are (Doc 05 section 13).
 *
 * P7 Thread Nav (Phase 2 §8.3): a measured indicator travels between the
 * links (transform + inline-size at --dur-state / --ease-inout). It
 * activates only when a real measurement exists and motion is allowed;
 * the per-link ::after remains the end-state — under reduced motion the
 * traveller never activates, and under forced colours it is hidden and
 * the ::after is restated in Highlight (Header.module.css). While the
 * traveller is live the list carries data-traveller="on", which retires
 * the ::after so the indicator is never drawn twice.
 */
export default function DesktopNavigation() {
  const location = useLocation();
  const listRef = useRef(null);
  const travellerRef = useRef(null);
  const primedRef = useRef(false);

  useLayoutEffect(() => {
    const list = listRef.current;
    const traveller = travellerRef.current;
    if (!list || !traveller) return undefined;

    const measure = () => {
      const reduced =
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const active = list.querySelector('[aria-current="page"]');
      if (reduced || !active) {
        traveller.style.opacity = '0';
        list.dataset.traveller = 'off';
        return;
      }
      const listBox = list.getBoundingClientRect();
      const box = active.getBoundingClientRect();
      if (box.width === 0) {
        traveller.style.opacity = '0';
        list.dataset.traveller = 'off';
        return;
      }
      traveller.style.setProperty('--traveller-x', `${box.left - listBox.left}px`);
      traveller.style.setProperty('--traveller-w', `${box.width}px`);
      traveller.style.setProperty('--traveller-top', `${box.bottom - listBox.top - 2}px`);
      traveller.style.opacity = '1';
      list.dataset.traveller = 'on';
      // The first measurement lands without travel (there is nowhere to
      // travel FROM); later measurements animate.
      if (!primedRef.current) {
        primedRef.current = true;
        traveller.dataset.primed = 'true';
      }
    };

    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [location.pathname]);

  return (
    <ul className={styles.navList} ref={listRef}>
      {PRIMARY_NAV.map((item) => (
        <li key={item.to}>
          <NavLink
            to={item.to}
            end={item.end}
            data-measure-event={item.measure?.event}
            data-measure-route={item.measure?.route}
            className={({ isActive }) =>
              [styles.navLink, 't-nav', isActive ? styles.navLinkActive : ''].filter(Boolean).join(' ')
            }
          >
            {item.label}
          </NavLink>
        </li>
      ))}
      <li ref={travellerRef} className={styles.traveller} aria-hidden="true" />
    </ul>
  );
}
