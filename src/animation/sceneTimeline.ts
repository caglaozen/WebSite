import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

import { OverlaySpec } from '../model/SceneConfig';

gsap.registerPlugin(ScrollTrigger);

/**
 * The single place where GSAP timelines and ScrollTriggers are constructed.
 * Components describe WHAT should happen (frames, overlays); this module owns HOW.
 */

export interface OverlayTimelineEntry {
  spec: OverlaySpec;
  element: HTMLElement;
}

export interface SceneTimelineOptions {
  /** Element that spans the full scroll length and triggers the scene. */
  triggerElement: HTMLElement;
  /** Element pinned to the viewport while the scene plays. */
  pinnedElement: HTMLElement;
  /** Total frames to scrub through. */
  frameCount: number;
  /** Called with the frame to draw whenever scroll progress changes. */
  onFrameChange: (frameIndex: number) => void;
  /** Overlay elements to fade/slide in and out on the same timeline. */
  overlays: readonly OverlayTimelineEntry[];
}

/** Seconds of catch-up smoothing between scroll position and animation. */
const SCRUB_SMOOTHING_SECONDS = 1;
/** Normalized duration of the whole scene timeline. */
const SCENE_DURATION = 1;
/** Fraction of an overlay's window spent fading in (and out). */
const OVERLAY_FADE_FRACTION = 0.3;
/** Vertical slide distance for overlay entrances, in px. */
const OVERLAY_SLIDE_PX = 48;

/**
 * Builds the scroll-scrubbed timeline for one scene: pins the viewport element, maps
 * scroll progress to frame indices, and schedules overlay entrances/exits.
 *
 * :param options: Scene wiring (elements, frame callback, overlays).
 * :return: The timeline; killing it (or its ScrollTrigger) releases everything.
 */
export function createSceneTimeline(options: SceneTimelineOptions): gsap.core.Timeline {
  const { triggerElement, pinnedElement, frameCount, onFrameChange, overlays } = options;
  const playhead = { frame: 0 };
  const lastFrameIndex = Math.max(0, frameCount - 1);

  const timeline = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      trigger: triggerElement,
      start: 'top top',
      end: 'bottom bottom',
      pin: pinnedElement,
      pinSpacing: false,
      scrub: SCRUB_SMOOTHING_SECONDS,
    },
  });

  timeline.to(
    playhead,
    {
      frame: lastFrameIndex,
      duration: SCENE_DURATION,
      onUpdate: () => onFrameChange(Math.round(playhead.frame)),
    },
    0,
  );

  for (const { spec, element } of overlays) {
    const window = spec.end - spec.start;
    const fadeDuration = window * OVERLAY_FADE_FRACTION;
    const holdDuration = window - 2 * fadeDuration;

    timeline.fromTo(
      element,
      { autoAlpha: 0, y: OVERLAY_SLIDE_PX },
      { autoAlpha: 1, y: 0, duration: fadeDuration },
      spec.start,
    );
    timeline.to(element, { autoAlpha: 0, duration: fadeDuration }, spec.start + fadeDuration + holdDuration);

    const counter = spec.counter;
    const valueElement = element.querySelector('[data-overlay-value]');

    if (counter !== undefined && valueElement !== null) {
      const counterPlayhead = { value: 0 };

      timeline.to(
        counterPlayhead,
        {
          value: counter.to,
          duration: fadeDuration + holdDuration,
          onUpdate: () => {
            valueElement.textContent = `${Math.round(counterPlayhead.value)}${counter.suffix}`;
          },
        },
        spec.start,
      );
    }
  }

  return timeline;
}
