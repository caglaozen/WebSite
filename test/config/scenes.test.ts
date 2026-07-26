import { readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { SCENES } from '../../src/config/scenes';

const FRAMES_ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'public', 'frames');

describe('SCENES registry', () => {
  test('every scene frameCount and extension match the files on disk', () => {
    for (const scene of Object.values(SCENES)) {
      const files = readdirSync(path.join(FRAMES_ROOT, scene.name)).filter((file) =>
        file.endsWith(`.${scene.frameExtension}`),
      );

      expect(files).toHaveLength(scene.frameCount);
    }
  });

  test('overlay windows do not overlap within a scene', () => {
    for (const scene of Object.values(SCENES)) {
      const sorted = [...scene.overlays].sort((a, b) => a.start - b.start);

      for (let index = 1; index < sorted.length; index += 1) {
        const previous = sorted[index - 1];
        const current = sorted[index];

        expect(previous).toBeDefined();
        expect(current).toBeDefined();
        expect(current!.start).toBeGreaterThanOrEqual(previous!.end);
      }
    }
  });
});
