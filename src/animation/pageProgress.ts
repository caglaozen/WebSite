import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * Reports whole-page scroll progress (0 at the top, 1 at the bottom) through a single
 * ScrollTrigger. Lives here so components never construct ScrollTriggers themselves.
 *
 * :param onProgress: Called with progress (0..1) on every scroll update.
 * :return: The ScrollTrigger; kill() releases it.
 */
export function createPageProgressTracker(onProgress: (progress: number) => void): ScrollTrigger {
  return ScrollTrigger.create({
    start: 0,
    end: 'max',
    onUpdate: (trigger) => onProgress(trigger.progress),
  });
}
