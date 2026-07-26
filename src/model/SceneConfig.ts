/**
 * Typed models for scroll scenes. All per-scene data (frame counts, overlay keyframes,
 * scroll lengths) is expressed through these — components never receive loose objects.
 */

/** A spec text block ("120g — fresh ground daily") shown during a slice of a scene. */
export interface OverlaySpec {
  /** Stable identifier, also used as the React key. */
  id: string;
  /** The big value, e.g. "120g". */
  value: string;
  /** The supporting line, e.g. "fresh ground daily". */
  label: string;
  /** Scene progress (0..1) at which the overlay starts appearing. */
  start: number;
  /** Scene progress (0..1) at which the overlay has fully disappeared. */
  end: number;
  /** Horizontal placement within the pinned viewport. */
  align: 'left' | 'right' | 'center';
  /** When set, the value counts up to this number (with suffix) as the overlay enters. */
  counter?: { to: number; suffix: string };
}

/** Everything a ScrollScene needs to render and scrub one frame sequence. */
export interface SceneConfig {
  /** Directory name under public/frames/. */
  name: string;
  /** Number of frame files in the sequence. */
  frameCount: number;
  /** File extension of the frames ('svg' for placeholders, 'jpg'/'webp' for extracted video). */
  frameExtension: 'svg' | 'jpg' | 'webp';
  /** Frame shown as the static poster when prefers-reduced-motion is set (0-based). */
  posterFrameIndex: number;
  /** Total scrollable height of the scene in viewport-height units. */
  scrollLengthVh: number;
  /** Spec overlays tied to scene progress. */
  overlays: OverlaySpec[];
}

const FRAME_INDEX_PADDING = 4;

/**
 * Builds the public URL of a frame.
 *
 * :param scene: Scene the frame belongs to.
 * :param frameIndex: 0-based frame index.
 * :return: URL under /frames/.
 */
export function frameUrl(scene: SceneConfig, frameIndex: number): string {
  const fileNumber = String(frameIndex + 1).padStart(FRAME_INDEX_PADDING, '0');

  return `/frames/${scene.name}/frame_${fileNumber}.${scene.frameExtension}`;
}

/**
 * Validates a scene's internal consistency; throws with a descriptive message on violation.
 *
 * :param scene: Scene to validate.
 */
export function validateSceneConfig(scene: SceneConfig): void {
  if (scene.frameCount < 1) {
    throw new Error(`Scene "${scene.name}": frameCount must be at least 1.`);
  }
  if (scene.posterFrameIndex < 0 || scene.posterFrameIndex >= scene.frameCount) {
    throw new Error(`Scene "${scene.name}": posterFrameIndex must be within [0, frameCount).`);
  }
  if (scene.scrollLengthVh <= 0) {
    throw new Error(`Scene "${scene.name}": scrollLengthVh must be positive.`);
  }

  for (const overlay of scene.overlays) {
    const isRangeValid = overlay.start >= 0 && overlay.end <= 1 && overlay.start < overlay.end;

    if (!isRangeValid) {
      throw new Error(`Scene "${scene.name}", overlay "${overlay.id}": requires 0 <= start < end <= 1.`);
    }
    if (overlay.counter !== undefined && overlay.counter.to <= 0) {
      throw new Error(`Scene "${scene.name}", overlay "${overlay.id}": counter.to must be positive.`);
    }
  }
}
