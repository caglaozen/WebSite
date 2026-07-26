# Testing Rules

- Vitest + React Testing Library. Tests live under `test/` mirroring `src/` exactly.
- Test names: `test('<function> <case>', …)` — descriptive, one scenario per test.
- Assert exact values, not "not null"/"truthy". Assert mock calls with exact arguments.
- Prefer in-memory fakes (fake Image loader, mock 2D context object) over module-level patching.
- No `Math.random()`, no time-dependent assertions, no network in tests.
- Canvas and GSAP are not exercised for real in unit tests: assert the _parameters_ passed to the 2D context /
  timeline factory, not pixels. Visual correctness is verified manually in the browser (see CLAUDE.md Verification).
