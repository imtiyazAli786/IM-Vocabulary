# Changelog

All notable changes and autonomous engineering decisions during the production upgrade are documented here.

## [Unreleased] - Branch `upgrade`

### Decisions Recorded
- **Autonomous Goal & Boundary Defaults**: Since `{IMPROVEMENT_GOALS}` and `{DO_NOT_CHANGE}` were left as template placeholders, prioritized goals were set to: (1) Reliability/bugs/data safety, (2) Performance on 1,245+ word datasets, (3) Dark mode, accessibility & 200% font scaling, (4) Input validation & JSON backup/restore, and (5) Regression test coverage. Preserved all 4 tabs, SM-2 math, existing AsyncStorage keys, `Classic Indigo` & `Sunset Energy` themes, and Firebase project (`im-vocabulary-app`).
- **No Rewrite**: Audit (`AUDIT.md`) confirmed the modular architecture (`src/core`, `src/features`, `src/screens`, `src/components`) is sound; proceeding with incremental, tested milestones.
- **Tooling**: `npx expo lint` currently has no local ESLint installation and attempts network package resolution. Relying on `tsc --noEmit` (strict TypeScript), `jest` unit/regression suites, and `expo export -p web` for offline-safe verification unless ESLint is explicitly added later.

### Milestone 2 — Reliability, Bugs & Data Safety (P0)
- **Storage Concurrency & Seed Immutability (`src/core/storage/storageRepository.ts`)**: Added `withWriteLock` serialization queue for all write operations to prevent race conditions on rapid swipes; cloned `SEED_WORDS` and `SEED_SENTENCES` on initialization/fallback so saving then deleting a custom word never mutates seed arrays.
- **Backup & Restore (`src/core/storage/storageRepository.ts`)**: Added `exportBackupJson()` and `importBackupJson()` with JSON schema validation, 10 MB size guard, and non-destructive merge by `id`/progress.
- **Cloud Sync Hooks (`src/core/storage/storageRepository.ts`)**: Hooked `saveWord`, `toggleFavourite`, `saveSentence`, and `deleteSentence` to fire-and-forget cloud sync.
- **Deck Screen Fixes (`src/screens/DeckScreen.tsx`)**: Fixed `handleUndo` to decrement local `completedToday`, scoped remote progress sync to today's date, and added an error state with Retry button.
- **Dynamic Rotation & Resize (`src/components/WordCard.tsx`, `src/components/SentenceCard.tsx`)**: Replaced static `Dimensions.get('window')` with `useWindowDimensions()` so card sizing and swipe exit distances adapt on rotation, iPad split-view, and browser resizing.

### Milestone 3 — Performance & Large Dataset Smoothness (P1)
- **BrowseScreen Virtualization (`src/screens/BrowseScreen.tsx`)**: Memoized `renderItem`, `keyExtractor`, and row action handlers (`useCallback`), tuned `FlatList` batching (`initialNumToRender=15`, `maxToRenderPerBatch=15`, `windowSize=7`, `removeClippedSubviews` on Android), enlarged row action buttons to `44x44` min touch target, and added loading/error/retry states.
- **SentencesScreen Notebook Tuning (`src/screens/SentencesScreen.tsx`)**: Added `FlatList` batching and `keyboardShouldPersistTaps="handled"` for smooth scrolling.

### Milestone 4 — Dark Mode, Accessibility & 200% Font Scaling (P2)
- **Midnight Dark Theme (`src/core/theme/tokens.ts`, `src/core/theme/ThemeContext.tsx`, `App.tsx`, `src/screens/StatsScreen.tsx`)**: Added `DarkColors` and `DarkShadows` (`'dark'` theme) with WCAG-friendly high-contrast slate/indigo palette, dynamic `StatusBar` (`light` vs `dark`), and responsive wrapping theme switcher in `StatsScreen`.
- **Accessibility & Touch Targets (`BottomTabBar.tsx`, `WordCard.tsx`, `SentenceCard.tsx`, `DeckScreen.tsx`)**: Added `accessibilityRole`, `accessibilityLabel`, and `accessibilityState` across tabs and card controls; enlarged icon buttons to `44x44` min touch targets.
- **200% Font Scaling & Small Screen Safety (`WordCard.tsx`, `SentenceCard.tsx`)**: Wrapped card back faces in `ScrollView` so large font scales or compact screens never clip content.

### Milestone 5 — Security, Input Validation, Cross-Platform Polish & Backup UI (P3)
- **Input Validation (`src/components/AddWordModal.tsx`, `src/components/AddSentenceModal.tsx`)**: Added empty-state and length validation (`100` chars for words, `500` chars for sentences) with clear inline error messages.
- **Web-Safe Confirmation & Feedback (`src/screens/SentencesScreen.tsx`, `src/screens/StatsScreen.tsx`)**: Added `window.confirm` fallback on Web for deleting sentences, and replaced `Alert.alert` on API key save with inline feedback.
- **Backup & Restore UI (`src/screens/StatsScreen.tsx`)**: Added Export JSON and Restore/Merge JSON controls with validation and status messages.

### Milestone 6 — User Review Enhancements (UI, Alignment, Translations & Finite Decks)
- **Urdu Example Sentence Translations (`src/core/storage/exampleUrduMap.ts`, `src/components/WordCard.tsx`, `src/features/words/types.ts`, `src/core/ai/geminiService.ts`, `src/components/AddWordModal.tsx`)**: Added `exampleSentenceUrdu` field and offline Urdu translations for all 1,245 seeded example sentences, displayed right beneath the English example sentence on the card back.
- **Verb Forms & Multi-Word Card Alignment (`src/components/WordCard.tsx`)**: Reduced font size for 3-word Verb Forms (`V1`/`V2`/`V3` pills at `19px`) and long `/`-separated cards; parsed `|`-separated `English (Urdu)` meaning pairs into clean LTR/RTL aligned rows so parentheses and Urdu script never scramble.
- **Finite Category Decks & Split Up/Down Stats (`src/screens/DeckScreen.tsx`, `src/screens/SentencesScreen.tsx`)**: Removed infinite card re-queuing on swipe down; kept `filteredDeck.length` fixed per section; added distinct `✓ Known` (swipe UP) and `↻ Later` (swipe DOWN) counters alongside `currentIndex + 1 / total` in the footer (both decremented accurately on Undo).
- **Classic Keep Theme (`src/core/theme/tokens.ts`, `src/screens/StatsScreen.tsx`)**: Restyled `ClassicColors` / `ClassicShadows` (`classic`) to Google Keep UI colors (`#F1F3F4` canvas, `#FFFFFF` cards, `#FEF7E0` warm Keep yellow card back, `#FEEFC3` badges, `#202124` charcoal text, `#1A73E8` Google Blue accent).
