/**
 * Generates placeholder frame sequences into public/frames/ as SVG files.
 *
 * These stand in for AI-generated footage so the whole scroll-scrubbing architecture can be
 * built and reviewed before real assets exist. The art direction matches the target footage
 * (dark studio, single warm spotlight, appetizing burger) so timings and overlay placement
 * can be judged realistically. Real videos are converted with extract_frames.sh and replace
 * these one-to-one (same directory layout, different extension in scenes.ts).
 */
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const OUTPUT_ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'public', 'frames');
const FRAME_WIDTH = 960;
const FRAME_HEIGHT = 1280;
const FRAME_INDEX_PADDING = 4;

const CENTER_X = FRAME_WIDTH / 2;
const BURGER_CENTER_Y = FRAME_HEIGHT * 0.52;
const BUN_WIDTH = 470;

/**
 * Burger layers from top to bottom. Each draws itself at a given top Y and reports its
 * height so assembly and exploded-view spacing derive from one list.
 */
const LAYERS = [
  { name: 'bun-top', height: 150, draw: drawTopBun },
  { name: 'lettuce', height: 44, draw: drawLettuce },
  { name: 'tomato', height: 40, draw: drawTomato },
  { name: 'cheese', height: 34, draw: drawCheese },
  { name: 'patty', height: 84, draw: drawPatty },
  { name: 'bun-bottom', height: 94, draw: drawBottomBun },
];

const SCENES = [
  { name: 'hero', frameCount: 120, render: renderHeroFrame },
  { name: 'deconstruct', frameCount: 160, render: renderDeconstructFrame },
];

/** Deterministic sesame seed placement on the top bun: [dx from center, dy from bun top, rotation]. */
const SESAME_SEEDS = [
  [-150, 62, -25],
  [-108, 34, 15],
  [-52, 70, 40],
  [-18, 28, -10],
  [38, 52, 22],
  [92, 30, -35],
  [138, 66, 8],
  [160, 84, 30],
  [-180, 90, 12],
  [10, 92, -28],
  [110, 96, 18],
  [-70, 100, 33],
];

const DEFS = `  <defs>
    <radialGradient id="spot" cx="50%" cy="40%" r="62%">
      <stop offset="0%" stop-color="#33261a"/>
      <stop offset="55%" stop-color="#191209"/>
      <stop offset="100%" stop-color="#080503"/>
    </radialGradient>
    <radialGradient id="vignette" cx="50%" cy="46%" r="72%">
      <stop offset="0%" stop-color="#000000" stop-opacity="0"/>
      <stop offset="78%" stop-color="#000000" stop-opacity="0"/>
      <stop offset="100%" stop-color="#000000" stop-opacity="0.6"/>
    </radialGradient>
    <linearGradient id="bunTop" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#e8ab5e"/>
      <stop offset="45%" stop-color="#c98a3d"/>
      <stop offset="100%" stop-color="#9a6226"/>
    </linearGradient>
    <linearGradient id="bunBottom" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#d1913f"/>
      <stop offset="100%" stop-color="#8f5a22"/>
    </linearGradient>
    <linearGradient id="lettuceGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#8fd04c"/>
      <stop offset="100%" stop-color="#5d9427"/>
    </linearGradient>
    <linearGradient id="tomatoGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#e85a40"/>
      <stop offset="100%" stop-color="#b03020"/>
    </linearGradient>
    <linearGradient id="cheeseGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#f8c04a"/>
      <stop offset="100%" stop-color="#d98d15"/>
    </linearGradient>
    <linearGradient id="pattyGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#7a4526"/>
      <stop offset="40%" stop-color="#5c3018"/>
      <stop offset="100%" stop-color="#3f1f0e"/>
    </linearGradient>
    <radialGradient id="shadowGrad" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#000000" stop-opacity="0.55"/>
      <stop offset="70%" stop-color="#000000" stop-opacity="0.3"/>
      <stop offset="100%" stop-color="#000000" stop-opacity="0"/>
    </radialGradient>
  </defs>`;

function drawTopBun(y) {
  const x = CENTER_X - BUN_WIDTH / 2;
  const height = 150;
  const seeds = SESAME_SEEDS.map(
    ([dx, dy, rotation]) =>
      `    <ellipse cx="${CENTER_X + dx}" cy="${y + dy}" rx="9" ry="5.5" fill="#f6e3b8" opacity="0.95" transform="rotate(${rotation} ${CENTER_X + dx} ${y + dy})"/>`,
  );

  return [
    `    <path d="M ${x} ${y + height} A ${BUN_WIDTH / 2} ${height} 0 0 1 ${x + BUN_WIDTH} ${y + height} Z" fill="url(#bunTop)"/>`,
    ...seeds,
  ].join('\n');
}

function drawLettuce(y) {
  const width = BUN_WIDTH * 1.1;
  const x = CENTER_X - width / 2;
  const waveCount = 7;
  const waveWidth = width / waveCount;
  const bottom = y + 44;
  let ruffle = `M ${x} ${y + 8} L ${x + width} ${y + 8} `;

  for (let wave = waveCount; wave > 0; wave -= 1) {
    const waveEndX = x + (wave - 1) * waveWidth;
    const controlY = wave % 2 === 0 ? bottom + 14 : bottom - 4;

    ruffle += `Q ${waveEndX + waveWidth / 2} ${controlY} ${waveEndX} ${bottom - 8} `;
  }

  return `    <path d="${ruffle} Z" fill="url(#lettuceGrad)"/>`;
}

function drawTomato(y) {
  const width = BUN_WIDTH * 0.94;
  const x = CENTER_X - width / 2;

  return [
    `    <rect x="${x}" y="${y}" width="${width}" height="40" rx="20" fill="url(#tomatoGrad)"/>`,
    `    <rect x="${x + 16}" y="${y + 7}" width="${width - 32}" height="10" rx="5" fill="#f28a70" opacity="0.55"/>`,
  ].join('\n');
}

function drawCheese(y) {
  const width = BUN_WIDTH * 1.04;
  const x = CENTER_X - width / 2;
  const drips = [
    [x + width * 0.16, 30],
    [x + width * 0.42, 44],
    [x + width * 0.68, 26],
    [x + width * 0.88, 38],
  ]
    .map(([dripX, dripLength]) => `    <path d="M ${dripX} ${y + 30} q 11 ${dripLength} 22 0 Z" fill="#e59c1d"/>`)
    .join('\n');

  return [`    <rect x="${x}" y="${y}" width="${width}" height="32" rx="9" fill="url(#cheeseGrad)"/>`, drips].join(
    '\n',
  );
}

function drawPatty(y) {
  const width = BUN_WIDTH * 0.98;
  const x = CENTER_X - width / 2;
  const charMarks = [
    [x + 46, y + 58, 52],
    [x + 150, y + 66, 64],
    [x + 290, y + 56, 44],
    [x + 380, y + 64, 58],
  ]
    .map(
      ([markX, markY, markWidth]) =>
        `    <rect x="${markX}" y="${markY}" width="${markWidth}" height="9" rx="4.5" fill="#200f06" opacity="0.7"/>`,
    )
    .join('\n');

  return [
    `    <rect x="${x}" y="${y}" width="${width}" height="84" rx="34" fill="url(#pattyGrad)"/>`,
    `    <rect x="${x + 20}" y="${y + 8}" width="${width - 40}" height="12" rx="6" fill="#a56a3c" opacity="0.5"/>`,
    charMarks,
  ].join('\n');
}

function drawBottomBun(y) {
  const width = BUN_WIDTH * 0.96;
  const x = CENTER_X - width / 2;

  return [
    `    <rect x="${x}" y="${y}" width="${width}" height="94" rx="30" fill="url(#bunBottom)"/>`,
    `    <rect x="${x + 22}" y="${y + 10}" width="${width - 44}" height="12" rx="6" fill="#eec27f" opacity="0.4"/>`,
  ].join('\n');
}

/**
 * Draws steam wisps above the burger; phase (0..1) drives sway and opacity for gentle motion.
 */
function drawSteam(topY, phase) {
  const STROKE_LAYERS = [
    [40, 0.028],
    [26, 0.04],
    [12, 0.055],
  ];
  const wisps = [-90, 10, 100].map((offsetX, wispIndex) => {
    const sway = Math.sin(phase * Math.PI * 2 + wispIndex * 2.1) * 18;
    const pulse = 0.7 + 0.3 * Math.sin(phase * Math.PI * 2 + wispIndex);
    const baseX = CENTER_X + offsetX;
    const wispPath = `M ${baseX} ${topY} q ${14 + sway} -45 0 -85 q ${-14 + sway} -45 0 -80`;

    return STROKE_LAYERS.map(
      ([strokeWidth, opacity]) =>
        `    <path d="${wispPath}" fill="none" stroke="#e8ddca" stroke-width="${strokeWidth}" stroke-linecap="round" opacity="${(opacity * pulse).toFixed(3)}"/>`,
    ).join('\n');
  });

  return wisps.join('\n');
}

/**
 * Draws the full burger. `spread` (px) separates layers exploded-view style; `bob` shifts
 * the whole stack vertically; `progress` drives subtle per-layer sway once separated.
 */
function drawBurger(spread, bob, progress) {
  const totalHeight = LAYERS.reduce((sum, layer) => sum + layer.height, 0);
  const assembledTop = BURGER_CENTER_Y - totalHeight / 2 + bob;
  const centerIndex = (LAYERS.length - 1) / 2;
  const shadowOpacity = Math.max(0.15, 0.5 - progress * 0.35);
  const shadowWidth = 300 + spread * 0.4;

  let cursorY = assembledTop;
  const shapes = LAYERS.map((layer, index) => {
    const separation = (index - centerIndex) * spread;
    const sway = index % 2 === 0 ? -progress * 12 : progress * 12;
    const y = cursorY + separation;
    cursorY += layer.height;

    return `  <g transform="translate(${sway.toFixed(1)} ${y.toFixed(1)})">\n${layer.draw(0)}\n  </g>`;
  });

  const shadow = `  <ellipse cx="${CENTER_X}" cy="${assembledTop + totalHeight + spread * centerIndex + 46}" rx="${shadowWidth}" ry="34" fill="url(#shadowGrad)" opacity="${shadowOpacity.toFixed(2)}"/>`;

  return { top: assembledTop, body: [shadow, ...shapes].join('\n') };
}

function renderShell(body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${FRAME_WIDTH}" height="${FRAME_HEIGHT}" viewBox="0 0 ${FRAME_WIDTH} ${FRAME_HEIGHT}">
${DEFS}
  <rect width="100%" height="100%" fill="url(#spot)"/>
${body}
  <rect width="100%" height="100%" fill="url(#vignette)"/>
</svg>`;
}

/** Hero: assembled burger gently bobbing under the spotlight, steam rising. */
function renderHeroFrame(progress) {
  const BOB_AMPLITUDE = 12;
  const bob = Math.sin(progress * Math.PI * 2) * BOB_AMPLITUDE;
  const burger = drawBurger(0, bob, 0);

  return renderShell([drawSteam(burger.top - 30, progress), burger.body].join('\n'));
}

/** Deconstruct: layers spread into an exploded view as progress goes 0 → 1. */
function renderDeconstructFrame(progress) {
  const MAX_SPREAD = 90;
  const eased = progress * progress * (3 - 2 * progress);
  const burger = drawBurger(eased * MAX_SPREAD, 0, eased);

  return renderShell(burger.body);
}

async function generateScene(scene) {
  const sceneDir = path.join(OUTPUT_ROOT, scene.name);
  await mkdir(sceneDir, { recursive: true });

  const writes = [];
  for (let index = 0; index < scene.frameCount; index += 1) {
    const progress = scene.frameCount === 1 ? 0 : index / (scene.frameCount - 1);
    const fileName = `frame_${String(index + 1).padStart(FRAME_INDEX_PADDING, '0')}.svg`;
    writes.push(writeFile(path.join(sceneDir, fileName), scene.render(progress)));
  }
  await Promise.all(writes);

  console.log(`Generated ${scene.frameCount} frames for scene "${scene.name}" in ${sceneDir}.`);
}

await Promise.all(SCENES.map(generateScene));
