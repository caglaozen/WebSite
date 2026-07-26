import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { useEffect } from 'react';

gsap.registerPlugin(ScrollTrigger);

const MS_PER_SECOND = 1000;

/**
 * Installs Lenis smooth scrolling for the whole page and keeps GSAP ScrollTrigger in
 * sync with it (the officially recommended integration). Cleans up on unmount.
 */
export function useLenis(): void {
  useEffect(() => {
    const lenis = new Lenis();
    const update = (): void => ScrollTrigger.update();
    const tick = (time: number): void => lenis.raf(time * MS_PER_SECOND);

    lenis.on('scroll', update);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);
}
