/**
 * Frame preloading core. Pure of React and of the DOM Image constructor so it can be
 * tested with an in-memory fake loader (see .claude/rules/repo/testing.md).
 */

/** Loads one image URL and resolves when it is decoded and ready to draw. */
export type FrameLoader = (url: string) => Promise<HTMLImageElement>;

/** Read-only access to a (possibly still loading) frame sequence. */
export interface FrameStore {
  /** Total frames the sequence will contain once fully loaded. */
  frameCount: number;
  /** Returns the frame if it is loaded, otherwise undefined. */
  getFrame: (frameIndex: number) => HTMLImageElement | undefined;
}

export interface PreloadOptions {
  loadImage: FrameLoader;
  /** Called after every frame finishes loading with the running count. */
  onProgress?: (loadedCount: number, frameCount: number) => void;
  /** How many frames load concurrently after the priority frame. */
  concurrency?: number;
}

const DEFAULT_CONCURRENCY = 8;

/**
 * Default loader backed by the DOM Image element; decode() guarantees draw-readiness.
 */
export const domImageLoader: FrameLoader = async (url) => {
  const image = new Image();
  image.src = url;
  await image.decode();

  return image;
};

/**
 * Preloads all frame URLs. The FIRST frame is always loaded before any other so the
 * canvas can paint immediately; the rest load with bounded concurrency in index order.
 *
 * :param urls: Frame URLs in display order.
 * :param options: Loader and progress callback.
 * :return: Store giving access to frames as they arrive, plus a completion promise.
 */
export function preloadFrames(
  urls: readonly string[],
  options: PreloadOptions,
): { store: FrameStore; whenFirstFrameReady: Promise<void>; whenAllFramesReady: Promise<void> } {
  const { loadImage, onProgress, concurrency = DEFAULT_CONCURRENCY } = options;
  const frames = new Array<HTMLImageElement | undefined>(urls.length);
  let loadedCount = 0;

  const store: FrameStore = {
    frameCount: urls.length,
    getFrame: (frameIndex) => frames[frameIndex],
  };

  const loadAt = async (frameIndex: number): Promise<void> => {
    const url = urls[frameIndex];

    if (url === undefined) {
      return;
    }
    frames[frameIndex] = await loadImage(url);
    loadedCount += 1;
    onProgress?.(loadedCount, urls.length);
  };

  const whenFirstFrameReady = urls.length > 0 ? loadAt(0) : Promise.resolve();

  const whenAllFramesReady = whenFirstFrameReady.then(async () => {
    let nextIndex = 1;

    const worker = async (): Promise<void> => {
      while (nextIndex < urls.length) {
        const frameIndex = nextIndex;
        nextIndex += 1;
        await loadAt(frameIndex);
      }
    };

    await Promise.all(Array.from({ length: concurrency }, worker));
  });

  return { store, whenFirstFrameReady, whenAllFramesReady };
}
