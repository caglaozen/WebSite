import gsap from 'gsap';
import { useEffect, useRef } from 'react';

import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';

import styles from './AmbientBackdrop.module.css';

const EMBER_COUNT = 22;
const EMBER_COLOR = '232, 97, 28';
const MIN_RADIUS_PX = 0.8;
const MAX_RADIUS_PX = 2.6;
const MIN_RISE_PX_PER_S = 14;
const MAX_RISE_PX_PER_S = 42;
const DRIFT_AMPLITUDE_PX = 26;
const DRIFT_SPEED = 0.6;
const MAX_ALPHA = 0.5;
const MIN_ALPHA_FRACTION = 0.3;
const FLICKER_BASE = 0.75;
const FLICKER_DEPTH = 0.25;
const FLICKER_SPEED = 2.4;
const ALPHA_PRECISION = 3;

interface Ember {
  x: number;
  y: number;
  radius: number;
  risePerSecond: number;
  driftPhase: number;
  alpha: number;
}

function spawnEmber(width: number, height: number, startAnywhere: boolean): Ember {
  return {
    x: Math.random() * width,
    y: startAnywhere ? Math.random() * height : height + MAX_RADIUS_PX,
    radius: MIN_RADIUS_PX + Math.random() * (MAX_RADIUS_PX - MIN_RADIUS_PX),
    risePerSecond: MIN_RISE_PX_PER_S + Math.random() * (MAX_RISE_PX_PER_S - MIN_RISE_PX_PER_S),
    driftPhase: Math.random() * Math.PI * 2,
    alpha: MAX_ALPHA * (MIN_ALPHA_FRACTION + Math.random() * (1 - MIN_ALPHA_FRACTION)),
  };
}

/**
 * Cinematic ambience: slowly rising ember sparks on one fixed canvas plus a static film
 * grain overlay. Purely decorative (pointer-events: none, aria-hidden); renders nothing
 * when the user prefers reduced motion.
 */
export function AmbientBackdrop(): JSX.Element | null {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const prefersReducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;

    if (prefersReducedMotion || canvas === null) {
      return;
    }
    const context = canvas.getContext('2d');

    if (context === null) {
      return;
    }
    const resize = (): void => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    const embers = Array.from({ length: EMBER_COUNT }, () => spawnEmber(window.innerWidth, window.innerHeight, true));
    let lastTime = 0;

    const tick = (time: number): void => {
      const deltaSeconds = lastTime === 0 ? 0 : time - lastTime;
      lastTime = time;

      context.clearRect(0, 0, canvas.width, canvas.height);

      for (let index = 0; index < embers.length; index += 1) {
        const ember = embers[index];

        if (ember === undefined) {
          continue;
        }
        ember.y -= ember.risePerSecond * deltaSeconds;

        if (ember.y < -MAX_RADIUS_PX) {
          embers[index] = spawnEmber(canvas.width, canvas.height, false);
          continue;
        }
        const drift = Math.sin(time * DRIFT_SPEED + ember.driftPhase) * DRIFT_AMPLITUDE_PX;
        const flicker = FLICKER_BASE + FLICKER_DEPTH * Math.sin(time * FLICKER_SPEED + ember.driftPhase);

        context.beginPath();
        context.arc(ember.x + drift, ember.y, ember.radius, 0, Math.PI * 2);
        context.fillStyle = `rgba(${EMBER_COLOR}, ${(ember.alpha * flicker).toFixed(ALPHA_PRECISION)})`;
        context.fill();
      }
    };

    resize();
    window.addEventListener('resize', resize);
    gsap.ticker.add(tick);

    return () => {
      window.removeEventListener('resize', resize);
      gsap.ticker.remove(tick);
    };
  }, [prefersReducedMotion]);

  if (prefersReducedMotion) {
    return null;
  }

  return (
    <div className={styles.backdrop} aria-hidden="true">
      <canvas ref={canvasRef} className={styles.canvas} />
      <div className={styles.grain} />
    </div>
  );
}
