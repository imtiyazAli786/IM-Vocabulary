# Changelog

All notable changes and autonomous engineering decisions during the production upgrade are documented here.

## [Unreleased] - Branch `upgrade`

### Decisions Recorded
- **Autonomous Goal & Boundary Defaults**: Since `{IMPROVEMENT_GOALS}` and `{DO_NOT_CHANGE}` were left as template placeholders, prioritized goals were set to: (1) Reliability/bugs/data safety, (2) Performance on 1,245+ word datasets, (3) Dark mode, accessibility & 200% font scaling, (4) Input validation & JSON backup/restore, and (5) Regression test coverage. Preserved all 4 tabs, SM-2 math, existing AsyncStorage keys, `Classic Indigo` & `Sunset Energy` themes, and Firebase project (`im-vocabulary-app`).
- **No Rewrite**: Audit (`AUDIT.md`) confirmed the modular architecture (`src/core`, `src/features`, `src/screens`, `src/components`) is sound; proceeding with incremental, tested milestones.
- **Tooling**: `npx expo lint` currently has no local ESLint installation and attempts network package resolution. Relying on `tsc --noEmit` (strict TypeScript), `jest` unit/regression suites, and `expo export -p web` for offline-safe verification unless ESLint is explicitly added later.
