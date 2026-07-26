import styles from './OutroSection.module.css';

export interface OutroSectionProps {
  /** Opens the full-screen menu overlay. */
  onShowMenu: () => void;
}

/**
 * Static closing statement after the deconstruction: the ethos, one action, the address.
 */
export function OutroSection({ onShowMenu }: OutroSectionProps): JSX.Element {
  return (
    <section className={styles.section}>
      <p className={styles.statement}>
        Double smash.
        <br />
        <span className={styles.accent}>Zero compromise.</span>
      </p>
      <button type="button" className={styles.cta} onClick={onShowMenu}>
        See the menu
      </button>
      <footer className={styles.footer}>
        <span>EMBER Smash Burger</span>
        <span>Daily 11:00 — 23:00</span>
      </footer>
    </section>
  );
}
