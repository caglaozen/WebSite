import { computeCoverFitRect } from '../../src/core/coverFit';

describe('computeCoverFitRect', () => {
  test('image matching canvas aspect fills it exactly', () => {
    expect(computeCoverFitRect(960, 1280, 480, 640)).toEqual({ dx: 0, dy: 0, dw: 480, dh: 640 });
  });

  test('wide image on a tall canvas is scaled by height and cropped horizontally', () => {
    expect(computeCoverFitRect(2000, 1000, 500, 1000)).toEqual({ dx: -750, dy: 0, dw: 2000, dh: 1000 });
  });

  test('tall image on a wide canvas is scaled by width and cropped vertically', () => {
    expect(computeCoverFitRect(500, 1000, 1000, 500)).toEqual({ dx: 0, dy: -750, dw: 1000, dh: 2000 });
  });
});
