# Animation Performance Rules

- DOM animations may only touch `transform` and `opacity`. Anything that triggers layout or paint during scroll is a defect.
- All scroll-driven work goes through GSAP ScrollTrigger (rAF-mediated). Never attach raw `scroll` listeners that do work per event.
- Canvas drawing: one `drawImage` per frame update; scale by `devicePixelRatio` once on resize, not per frame.
- Frame sequences are preloaded and decoded (`img.decode()`) before the scene becomes scrubbable; the first frame
  is prioritized so the page never shows an empty canvas.
- Every scene must define a `posterFrame` used as the static fallback when `prefers-reduced-motion: reduce` is set.
- Cleanup is non-negotiable: `useGSAP` scoping for timelines, explicit `kill()`/`destroy()` for ScrollTriggers and Lenis,
  disconnect for observers.
- Mobile: if low-resolution frame variants are introduced, their breakpoint belongs in `src/config/` and selection
  belongs inside `useFrameSequence` — callers must not branch on viewport size.
