/**
 * Cover-fit geometry for drawing a frame onto a canvas: scales the image so it fully
 * covers the canvas while preserving aspect ratio, cropping the overflow symmetrically.
 */

export interface CoverFitRect {
  dx: number;
  dy: number;
  dw: number;
  dh: number;
}

/**
 * Computes the destination rectangle for drawImage so the image covers the canvas.
 *
 * :param imageWidth: Natural image width in px.
 * :param imageHeight: Natural image height in px.
 * :param canvasWidth: Canvas width in px.
 * :param canvasHeight: Canvas height in px.
 * :return: Destination rectangle (may extend beyond the canvas bounds).
 */
export function computeCoverFitRect(
  imageWidth: number,
  imageHeight: number,
  canvasWidth: number,
  canvasHeight: number,
): CoverFitRect {
  const scale = Math.max(canvasWidth / imageWidth, canvasHeight / imageHeight);
  const dw = imageWidth * scale;
  const dh = imageHeight * scale;

  return {
    dx: (canvasWidth - dw) / 2,
    dy: (canvasHeight - dh) / 2,
    dw,
    dh,
  };
}
