# Adding Components

- One directory per component under `src/components/`: `ComponentName/ComponentName.tsx` + `ComponentName.module.css`.
  File name == component name (mirrors the team rule "file name == class name").
- Every component's props are an explicit exported interface named `<ComponentName>Props`. No `any`, no loose objects.
- Hooks live in `src/hooks/`, named `useX.ts`, and export a single hook whose return type is explicit.
- Components never construct GSAP timelines or ScrollTriggers directly — they receive behavior from
  `src/animation/sceneTimeline.ts` or wrap it via `ScrollScene` (different layer, different abstraction).
- Per-scene data (frame counts, overlay keyframes, scroll lengths) belongs in `src/config/scenes.ts`,
  typed by the models in `src/model/`. Adding a scene must not require component changes.
- Tests mirror the source tree: `src/components/SpecOverlay/SpecOverlay.tsx` → `test/components/SpecOverlay.test.tsx`.
