import { forwardRef } from 'react';

import { OverlaySpec } from '../../model/SceneConfig';

import styles from './SpecOverlay.module.css';

export interface SpecOverlayProps {
  spec: OverlaySpec;
  /** When true the overlay is statically visible (reduced-motion fallback). */
  isStatic: boolean;
}

const ALIGN_CLASS: Record<OverlaySpec['align'], string> = {
  left: styles.alignLeft ?? '',
  right: styles.alignRight ?? '',
  center: styles.alignCenter ?? '',
};

/**
 * A large spec statement ("120g — fresh ground daily") overlaid on the scene.
 * Hidden by default; the scene timeline animates it in and out.
 */
export const SpecOverlay = forwardRef<HTMLDivElement, SpecOverlayProps>(function SpecOverlay({ spec, isStatic }, ref) {
  const visibilityClass = isStatic ? styles.static : styles.animated;

  return (
    <div ref={ref} className={`${styles.overlay} ${ALIGN_CLASS[spec.align]} ${visibilityClass}`}>
      <span className={styles.value} data-overlay-value>
        {spec.value}
      </span>
      <span className={styles.label}>{spec.label}</span>
    </div>
  );
});
