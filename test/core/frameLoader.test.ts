import { FrameLoader, preloadFrames } from '../../src/core/frameLoader';

interface Deferred {
  resolve: () => void;
  promise: Promise<HTMLImageElement>;
}

/** In-memory fake loader: records request order and lets tests resolve each url manually. */
function buildFakeLoader(): {
  loadImage: FrameLoader;
  requestedUrls: string[];
  resolveUrl: (url: string) => void;
  imageFor: (url: string) => HTMLImageElement;
} {
  const requestedUrls: string[] = [];
  const deferredByUrl = new Map<string, Deferred>();
  const imageByUrl = new Map<string, HTMLImageElement>();

  const loadImage: FrameLoader = (url) => {
    requestedUrls.push(url);
    const image = { src: url } as HTMLImageElement;

    imageByUrl.set(url, image);
    let resolveFn: () => void = () => undefined;
    const promise = new Promise<HTMLImageElement>((resolve) => {
      resolveFn = () => resolve(image);
    });

    deferredByUrl.set(url, { resolve: resolveFn, promise });

    return promise;
  };

  return {
    loadImage,
    requestedUrls,
    resolveUrl: (url) => {
      const deferred = deferredByUrl.get(url);

      if (deferred === undefined) {
        throw new Error(`Url was never requested: ${url}`);
      }
      deferred.resolve();
    },
    imageFor: (url) => {
      const image = imageByUrl.get(url);

      if (image === undefined) {
        throw new Error(`Url was never requested: ${url}`);
      }

      return image;
    },
  };
}

const URLS = ['/frames/s/frame_0001.svg', '/frames/s/frame_0002.svg', '/frames/s/frame_0003.svg'];

async function flushMicrotasks(): Promise<void> {
  await Promise.resolve();
  await Promise.resolve();
}

describe('preloadFrames', () => {
  test('loads the first frame before requesting any other frame', async () => {
    const fake = buildFakeLoader();

    preloadFrames(URLS, { loadImage: fake.loadImage, concurrency: 2 });
    await flushMicrotasks();

    expect(fake.requestedUrls).toEqual([URLS[0]]);

    fake.resolveUrl(URLS[0]!);
    await flushMicrotasks();

    expect(fake.requestedUrls).toEqual([URLS[0], URLS[1], URLS[2]]);
  });

  test('getFrame returns loaded frames and undefined for in-flight ones', async () => {
    const fake = buildFakeLoader();
    const { store } = preloadFrames(URLS, { loadImage: fake.loadImage, concurrency: 1 });

    fake.resolveUrl(URLS[0]!);
    await flushMicrotasks();

    expect(store.getFrame(0)).toBe(fake.imageFor(URLS[0]!));
    expect(store.getFrame(1)).toBeUndefined();
  });

  test('whenAllFramesReady resolves only after every frame loaded, with progress reported', async () => {
    const fake = buildFakeLoader();
    const progress: Array<[number, number]> = [];
    let isAllReady = false;

    const { whenAllFramesReady } = preloadFrames(URLS, {
      loadImage: fake.loadImage,
      concurrency: 1,
      onProgress: (loadedCount, frameCount) => progress.push([loadedCount, frameCount]),
    });

    whenAllFramesReady.then(() => {
      isAllReady = true;
    });

    for (const url of URLS) {
      await flushMicrotasks();
      fake.resolveUrl(url);
    }
    await whenAllFramesReady;

    expect(isAllReady).toBe(true);
    expect(progress).toEqual([
      [1, 3],
      [2, 3],
      [3, 3],
    ]);
    expect(fake.requestedUrls).toEqual(URLS);
  });

  test('handles an empty url list', async () => {
    const fake = buildFakeLoader();
    const { store, whenFirstFrameReady, whenAllFramesReady } = preloadFrames([], { loadImage: fake.loadImage });

    await whenFirstFrameReady;
    await whenAllFramesReady;

    expect(store.frameCount).toBe(0);
    expect(fake.requestedUrls).toEqual([]);
  });
});
