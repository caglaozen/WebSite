import styles from './LoadingScreen.module.css';

export interface LoadingScreenProps {
  /** Real preload progress of the opening scene (0..1). */
  progress: number;
  /** True once the experience is ready and the screen should fade away. */
  isDone: boolean;
}

const PERCENT_MAX = 100;

/**
 * Branded preloader shown while the opening scene's frames download. Driven by real
 * progress — never fakes it. Fades out with opacity/visibility only (compositor-safe).
 */
export function LoadingScreen({ progress, isDone }: LoadingScreenProps): JSX.Element {
  const percent = Math.min(PERCENT_MAX, Math.round(progress * PERCENT_MAX));

  return (
    <div className={`${styles.screen} ${isDone ? styles.done : ''}`} aria-hidden={isDone}>
      <p className={styles.wordmark}>EMBER</p>
      <p className={styles.status} role="status">
        Searing… {percent}%
      </p>
      <div className={styles.track} aria-hidden="true">
        <div className={styles.fill} style={{ transform: `scaleX(${progress})` }} />
      </div>
    </div>
  );
}
