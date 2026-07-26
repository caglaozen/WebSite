import gsap from 'gsap';

export interface IntroTimelineOptions {
  /** Title letters, animated in order with a stagger. */
  letterElements: readonly HTMLElement[];
  /** Elements faded in after the title (eyebrow, tagline, scroll hint). */
  supportingElements: readonly HTMLElement[];
}

const LETTER_DROP_PERCENT = -130;
const LETTER_DURATION_S = 0.7;
const LETTER_STAGGER_S = 0.07;
const SUPPORT_RISE_PX = 22;
const SUPPORT_DURATION_S = 0.6;
const SUPPORT_OVERLAP_S = 0.25;

/**
 * Builds the one-shot hero entrance: title letters drop into place with a heavy ease,
 * then the supporting lines fade up. Played once the loading screen clears.
 *
 * :param options: Elements to animate.
 * :return: The timeline; killing it releases everything.
 */
export function createIntroTimeline(options: IntroTimelineOptions): gsap.core.Timeline {
  const timeline = gsap.timeline();

  timeline.from([...options.letterElements], {
    yPercent: LETTER_DROP_PERCENT,
    autoAlpha: 0,
    duration: LETTER_DURATION_S,
    ease: 'power3.out',
    stagger: LETTER_STAGGER_S,
  });
  timeline.from(
    [...options.supportingElements],
    { autoAlpha: 0, y: SUPPORT_RISE_PX, duration: SUPPORT_DURATION_S, ease: 'power2.out' },
    `-=${SUPPORT_OVERLAP_S}`,
  );

  return timeline;
}
