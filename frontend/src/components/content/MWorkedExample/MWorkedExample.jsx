import Reveal from '../../motion/Reveal.jsx';
import styles from './MWorkedExample.module.css';

/**
 * M-Worked-example — the staged story module (Phase 2 §7.6.3).
 *
 * A vertical staged timeline: each stage carries its label, what was
 * done, and the verifiable artefact as a mono chip — the module's point
 * is that every stage names the evidence a reader can check (the DMARC
 * rollout's published DNS values are the first story told with it).
 * Stages arrive as props; the module owns the anatomy only. It ships
 * without P9 (the scroll story is a separate decision, Phase 2 §10).
 *
 * `revealStages` (P4 Evidence Rise, §7.6.3 "P4 per stage"): each stage
 * rises once on first witness, staggered by stage order. Off by
 * default — a page opts in per surface.
 */
export default function MWorkedExample({ stages = [], revealStages = false, className = '' }) {
  if (stages.length === 0) return null;
  return (
    <ol className={[styles.timeline, className].filter(Boolean).join(' ')}>
      {stages.map((stage, index) => {
        const content = (
          <>
            <p className={`t-label ${styles.stageLabel}`}>{stage.label}</p>
            <p className={`t-body ${styles.stageText}`}>{stage.text}</p>
            {stage.artefact ? (
              <p className={styles.artefactRow}>
                <span className={`t-mono-v2 ${styles.artefact}`}>{stage.artefact}</span>
              </p>
            ) : null}
          </>
        );
        return revealStages ? (
          <Reveal as="li" key={stage.label} index={index} className={styles.stage}>
            {content}
          </Reveal>
        ) : (
          <li key={stage.label} className={styles.stage}>
            {content}
          </li>
        );
      })}
    </ol>
  );
}
