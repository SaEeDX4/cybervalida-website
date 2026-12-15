import { Link } from 'react-router';
import Icon from '../Icon/Icon.jsx';
import styles from './EmergencyCta.module.css';

/**
 * CTA-Emergency — the "Under Attack?" door (Phase 2 §7.3).
 *
 * A door, not an alarm: shield icon + a two-line lockup ("Under attack?"
 * in the silver label style over "Get help now" in caption), on
 * surface-raised with a medium border and the card radius. Calm by rule —
 * no red, no pulse, no attention animation; error and warning colours
 * are forbidden on this component. Motion is a --dur-micro border
 * transition and nothing else.
 *
 * Mounted in Phase 4 Step 6 (GA-1 gate approval 2026-12-14): in the
 * header's reserved slot (compact), at the foot of Home (band form),
 * and as the Services index band's marked action link. `to` and
 * `fromRoute` are required props precisely so no destination or
 * measurement origin is invented at a mounting. Clicks count as
 * `emergency_door_click` from the page that carries the door
 * (Phase 4 Step 0 allowlist), via the beacon's data-measure recognition.
 */
export default function EmergencyCta({ to, fromRoute, compact = false, className = '' }) {
  return (
    <Link
      to={to}
      data-measure-event="emergency_door_click"
      data-measure-route={fromRoute}
      className={[styles.door, compact ? styles.compact : '', className].filter(Boolean).join(' ')}
    >
      <Icon name="shield" size="md" className={styles.icon} />
      {compact ? (
        <span className={`t-label ${styles.label}`}>Under attack?</span>
      ) : (
        <span className={styles.lockup}>
          <span className={`t-label ${styles.label}`}>Under attack?</span>
          <span className={`t-caption ${styles.sub}`}>Get help now</span>
        </span>
      )}
    </Link>
  );
}
