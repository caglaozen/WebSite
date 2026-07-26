import { SceneConfig, validateSceneConfig } from '../model/SceneConfig';

/**
 * Data-driven scene registry. Adding a scene to the page means adding an entry here
 * plus a frame set under public/frames/<name>/ — no component changes.
 *
 * Frame counts must match the files on disk (placeholders come from
 * scripts/generate_placeholder_frames.mjs; real footage from scripts/extract_frames.sh).
 */

const HERO_SCENE: SceneConfig = {
  name: 'hero',
  frameCount: 121,
  frameExtension: 'jpg',
  posterFrameIndex: 0,
  scrollLengthVh: 200,
  overlays: [],
};

const DECONSTRUCT_SCENE: SceneConfig = {
  name: 'deconstruct',
  frameCount: 161,
  frameExtension: 'jpg',
  posterFrameIndex: 160,
  scrollLengthVh: 400,
  overlays: [
    { id: 'pickles', value: 'CRISP', label: 'dill pickles, cut fresh', start: 0.15, end: 0.35, align: 'left' },
    { id: 'cheddar', value: 'MOLTEN', label: 'cheddar, melted on the sear', start: 0.35, end: 0.55, align: 'right' },
    { id: 'patty-weight', value: '2×120g', label: 'double smash, ground daily', start: 0.55, end: 0.75, align: 'left' },
    {
      id: 'patty-heat',
      value: '230°C',
      label: 'seared on steel, 8 seconds',
      start: 0.75,
      end: 0.95,
      align: 'right',
      counter: { to: 230, suffix: '°C' },
    },
  ],
};

export const SCENES = {
  hero: HERO_SCENE,
  deconstruct: DECONSTRUCT_SCENE,
} as const;

Object.values(SCENES).forEach(validateSceneConfig);
