import { frameUrl, SceneConfig, validateSceneConfig } from '../../src/model/SceneConfig';

function buildScene(overrides: Partial<SceneConfig> = {}): SceneConfig {
  return {
    name: 'sample',
    frameCount: 10,
    frameExtension: 'svg',
    posterFrameIndex: 0,
    scrollLengthVh: 200,
    overlays: [],
    ...overrides,
  };
}

describe('frameUrl', () => {
  test('builds a zero-padded 1-based url from a 0-based index', () => {
    expect(frameUrl(buildScene(), 0)).toBe('/frames/sample/frame_0001.svg');
    expect(frameUrl(buildScene(), 41)).toBe('/frames/sample/frame_0042.svg');
  });

  test('uses the scene extension', () => {
    expect(frameUrl(buildScene({ frameExtension: 'webp' }), 0)).toBe('/frames/sample/frame_0001.webp');
  });
});

describe('validateSceneConfig', () => {
  test('accepts a well-formed scene', () => {
    const scene = buildScene({
      overlays: [{ id: 'a', value: '120g', label: 'fresh', start: 0.2, end: 0.4, align: 'left' }],
    });

    expect(() => validateSceneConfig(scene)).not.toThrow();
  });

  test('rejects frameCount below 1', () => {
    expect(() => validateSceneConfig(buildScene({ frameCount: 0 }))).toThrow('frameCount must be at least 1');
  });

  test('rejects posterFrameIndex outside the sequence', () => {
    expect(() => validateSceneConfig(buildScene({ posterFrameIndex: 10 }))).toThrow(
      'posterFrameIndex must be within [0, frameCount)',
    );
  });

  test('rejects non-positive scrollLengthVh', () => {
    expect(() => validateSceneConfig(buildScene({ scrollLengthVh: 0 }))).toThrow('scrollLengthVh must be positive');
  });

  test('rejects an overlay whose start is not before its end', () => {
    const scene = buildScene({
      overlays: [{ id: 'bad', value: 'X', label: 'y', start: 0.5, end: 0.5, align: 'left' }],
    });

    expect(() => validateSceneConfig(scene)).toThrow('overlay "bad": requires 0 <= start < end <= 1');
  });

  test('rejects an overlay extending past the scene end', () => {
    const scene = buildScene({
      overlays: [{ id: 'late', value: 'X', label: 'y', start: 0.9, end: 1.1, align: 'right' }],
    });

    expect(() => validateSceneConfig(scene)).toThrow('overlay "late"');
  });

  test('rejects a counter with a non-positive target', () => {
    const scene = buildScene({
      overlays: [
        { id: 'cold', value: '0°C', label: 'y', start: 0.1, end: 0.3, align: 'left', counter: { to: 0, suffix: '°C' } },
      ],
    });

    expect(() => validateSceneConfig(scene)).toThrow('counter.to must be positive');
  });
});
