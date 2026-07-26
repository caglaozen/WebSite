import { useGSAP } from '@gsap/react';
import { useRef } from 'react';

import { createIntroTimeline } from '../../animation/introTimeline';
import { SCENES } from '../../config/scenes';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import { ScrollScene } from '../ScrollScene/ScrollScene';

import styles from './HeroSection.module.css';

export interface HeroSectionProps {
  /** Starts the title entrance; flip to true once the loading screen clears. */
  playIntro: boolean;
  /** Observer for the hero scene's frame preload progress (0..1). */
  onLoadProgress?: (progress: number) => void;
}

const TITLE = 'EMBER';

/**
 * Opening scene: the assembled burger under the spotlight with the brand statement.
 * The title letters drop into place once loading finishes; the footage scrubs subtly
 * while the user begins to scroll.
 */
export function HeroSection({ playIntro, onLoadProgress }: HeroSectionProps): JSX.Element {
  const contentRef = useRef<HTMLElement>(null);
  const prefersReducedMotion = usePrefersReducedMotion();

  useGSAP(
    () => {
      const content = contentRef.current;
      const shouldPlay = playIntro && !prefersReducedMotion;

      if (!shouldPlay || content === null) {
        return;
      }
      createIntroTimeline({
        letterElements: Array.from(content.querySelectorAll('[data-intro-letter]')),
        supportingElements: Array.from(content.querySelectorAll('[data-intro-support]')),
      });
    },
    { scope: contentRef, dependencies: [playIntro, prefersReducedMotion] },
  );

  return (
    <ScrollScene config={SCENES.hero} onLoadProgress={onLoadProgress}>
      <header ref={contentRef} className={styles.content}>
        <p className={styles.eyebrow} data-intro-support>
          Smash burger — est. 230°C
        </p>
        <h1 className={styles.title} aria-label={TITLE}>
          {TITLE.split('').map((letter, index) => (
            <span key={`${letter}-${index}`} className={styles.letter} data-intro-letter aria-hidden="true">
              {letter}
            </span>
          ))}
        </h1>
        <p className={styles.tagline} data-intro-support>
          Double smash. Zero compromise.
        </p>
      </header>
      <p className={styles.scrollHint} aria-hidden="true">
        Scroll
      </p>
    </ScrollScene>
  );
}
