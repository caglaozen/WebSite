# Ambient Polish — Design

Date: 2026-07-26. Approved by the user ("olabilir yap bi deneyelim olmazsa değiştiririz").

Four additive features on top of the existing scroll experience. None of them changes the
scene/frame pipeline; new AI videos keep working unchanged.

## 1. Loading screen

- `useFrameSequence` additionally reports `progress` (0..1, loaded/total frames).
- `ScrollScene` accepts an optional `onLoadProgress` observer prop; `HeroSection` forwards it.
- New `LoadingScreen` component (fixed overlay, z-index above everything): "EMBER" wordmark +
  mono "SEARING… NN%" driven by the hero scene's real preload progress. Fades out
  (opacity/visibility transition only) once the hero sequence is fully loaded.
  Reduced motion: no transition, disappears instantly.

## 2. Ambient embers + film grain

- New `AmbientBackdrop` component: one fixed, pointer-events-none canvas (z-index below the
  menu overlay) with ~22 ember particles rising with sinusoidal drift, updated via
  `gsap.ticker` (rAF-mediated, pauses in background tabs). Respawn at the bottom when
  off-screen. Soft orange glow, low opacity.
- Film grain: static SVG feTurbulence noise as a CSS background on a fixed div,
  `opacity ≈ 0.05`, no animation (repaint cost not justified).
- `prefers-reduced-motion`: component renders nothing.

## 3. Temperature gauge

- New `createPageProgressTracker(onProgress)` in `src/animation/` (keeps the
  "ScrollTriggers only in src/animation/" invariant): whole-page ScrollTrigger reporting
  0..1 progress.
- New `TemperatureGauge` component: thin vertical track fixed to the right edge; fill scales
  with progress (transform only), label counts 0°C → 230°C. DOM updated through refs, no
  React state per scroll tick. Decorative (`aria-hidden`), hidden on very narrow screens.

## 4. Kinetic typography

- New `createIntroTimeline` in `src/animation/`: staggers the hero title letters
  (yPercent/autoAlpha) plus eyebrow/tagline fade, played once the loading screen clears.
  `HeroSection` renders the title as per-letter spans. Skipped under reduced motion.
- `OverlaySpec` gains optional `counter?: { to: number; suffix: string }`. `SpecOverlay`
  marks its value span with `data-overlay-value`; `createSceneTimeline` tweens the number
  during the overlay's entrance for specs with a counter. Only `patty-heat` uses it
  (0 → 230, suffix "°C"). Other overlays keep the existing fade/slide.

## Testing

- Pure helpers get exact-value tests (temperature label formatting, progress math).
- LoadingScreen/SpecOverlay render tests extended.
- GSAP/ScrollTrigger and the particle canvas stay out of unit tests per repo testing rules
  (parameters, not pixels); visual behavior verified manually in the browser.

Not committed to git: the repo has no commits yet and the user hasn't asked for git usage.
