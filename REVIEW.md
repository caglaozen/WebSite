# AI Code Review Rules — Burger Scroll Experience

Severity calibration for AI reviews of this repo. Cap 🟡 nits at five per review.

## 🔴 Important (always block)

1. Animating non-compositor properties (`top`, `left`, `width`, `height`, `margin`) instead of `transform`/`opacity` — causes layout thrash during scroll.
2. Missing `prefers-reduced-motion` handling in any new animated component.
3. ScrollTrigger, Lenis, ResizeObserver, or event listener created without a cleanup path (component unmount must kill it).
4. Drawing frames before the sequence reports ready, or blocking the main thread with synchronous decode of a full sequence.
5. Raw scroll/resize listeners doing work per event without rAF/ScrollTrigger mediation.
6. GSAP timeline/ScrollTrigger construction outside `src/animation/` — orchestration must stay in one place.
7. Magic numbers for frame counts, scroll lengths, or timings outside `src/config/`/module constants.
8. `any`, untyped object bags, or props without an explicit interface.
9. Real customer data or PII in fixtures or demo content.

## 🟡 Nit examples

- Inconsistent CSS Module class naming.
- Missing reST-style docblock on an exported function.
- Test asserting "not null" instead of exact values.

## Always check on every PR

- New scene additions touch only `src/config/scenes.ts` + `public/frames/` (architecture invariant).
- `CLAUDE.md` stays in sync with structural changes.
- Tests mirror the source tree.
