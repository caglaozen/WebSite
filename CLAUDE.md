# Burger Scroll Experience

Cinematic, scroll-driven single-page web experience: a burger deconstructs into its layers as the user scrolls,
with AI-generated footage rendered as scroll-scrubbed image sequences on a canvas.

## Stack (repo standard — overrides the org-wide Vue convention for this standalone project)

- **React 18 + TypeScript (`strict: true`)**, built with Vite.
- **GSAP + ScrollTrigger (`@gsap/react`)** for all scroll-driven animation. **Lenis** for smooth scrolling.
- **Canvas 2D image-sequence scrubbing** — no Three.js/WebGL; the 3D look is baked into the footage.
- **CSS Modules** for component styles; global theme tokens in `src/styles/global.css`.
- **Vitest + React Testing Library** for tests. `unittest`-style discipline: exact assertions, one scenario per test.

## Commands

Always via Makefile (same target names as sibling Insider repos):

- `make setup` — install dependencies.
- `make run` — Vite dev server.
- `make build` — typecheck + production build.
- `make test` / `make coverage` — Vitest.
- `make format` / `make style-check` — Prettier + ESLint + tsc.
- `make frames-placeholder` — regenerate placeholder frame sequences into `public/frames/`.

## Architecture

```
scroll position ──▶ Lenis (useLenis) ──▶ GSAP ScrollTrigger (sceneTimeline)
                                              │ progress 0..1
                                              ▼
                    ScrollScene ──▶ FrameCanvas (draws frame N of preloaded sequence)
                        │
                        └──▶ SpecOverlay(s) (DOM text, transform/opacity on the same timeline)
```

| Layer         | Path                                                           | Responsibility                                                                                                                                      |
| ------------- | -------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| Scene config  | `src/config/scenes.ts`                                         | Data-driven scene registry: frame counts, scroll lengths, overlay keyframes. Adding a scene = adding a config entry + a frame set. No code changes. |
| Orchestration | `src/animation/sceneTimeline.ts`                               | The only place GSAP timelines/ScrollTriggers are constructed.                                                                                       |
| Deep module   | `src/components/ScrollScene/`                                  | Hides pinning/scrubbing/preloading behind `<ScrollScene config={...} />`. Pages never touch GSAP.                                                   |
| Rendering     | `src/components/FrameCanvas/`, `src/hooks/useFrameSequence.ts` | DPR-aware cover-fit canvas drawing; prioritized frame preloading.                                                                                   |
| Assets        | `public/frames/<scene>/frame_0001.webp…`                       | Committed frame sequences. Raw videos live in gitignored `assets-raw/`; convert with `scripts/extract_frames.sh`.                                   |

## Hard rules

- Animate only compositor-friendly properties (`transform`, `opacity`) on DOM elements.
- Every ScrollTrigger/Lenis/observer instance must be cleaned up (`useGSAP` scope or explicit kill).
- `prefers-reduced-motion` must always have a working static-poster fallback.
- No magic numbers: frame counts, durations, and scroll lengths live in `src/config/` or module constants.
- Tests mirror source: `src/hooks/useFrameSequence.ts` → `test/hooks/useFrameSequence.test.ts`.

Detailed coding rules live in `.claude/rules/`.
