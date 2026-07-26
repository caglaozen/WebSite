import { useGSAP } from '@gsap/react';
import { useRef } from 'react';

import { createPageProgressTracker } from '../../animation/pageProgress';

import styles from './TemperatureGauge.module.css';

/** The sear temperature the gauge reaches at the bottom of the page. */
export const MAX_TEMPERATURE_C = 230;

/**
 * Formats the gauge label for a page scroll progress value.
 *
 * :param progress: Page scroll progress (0..1).
 * :return: Label such as "115°C".
 */
export function temperatureLabel(progress: number): string {
  return `${Math.round(progress * MAX_TEMPERATURE_C)}°C`;
}

/**
 * Decorative sear-temperature gauge fixed to the right edge: fills from 0°C to 230°C as
 * the page scrolls. Updates the DOM through refs — no React re-render per scroll tick.
 */
export function TemperatureGauge(): JSX.Element {
  const rootRef = useRef<HTMLDivElement>(null);
  const fillRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      createPageProgressTracker((progress) => {
        if (fillRef.current !== null) {
          fillRef.current.style.transform = `scaleY(${progress})`;
        }
        if (labelRef.current !== null) {
          labelRef.current.textContent = temperatureLabel(progress);
        }
      });
    },
    { scope: rootRef },
  );

  return (
    <div ref={rootRef} className={styles.gauge} aria-hidden="true">
      <span ref={labelRef} className={styles.label}>
        {temperatureLabel(0)}
      </span>
      <div className={styles.track}>
        <div ref={fillRef} className={styles.fill} />
      </div>
    </div>
  );
}
