# LexiCard (IM-VOCABULARY) — Production Audit (`AUDIT.md`)

**Date:** 2026-12-03  
**Branch:** `upgrade`  
**Baseline Commit:** `75bdbc1` (`main`)

---

## 1. Improvement Goals & Scope Decisions (Autonomous Defaults)

Because the request template left `{IMPROVEMENT_GOALS}` and `{DO_NOT_CHANGE}` as placeholders and instructed autonomous execution without asking questions, the following prioritized goals and preservation boundaries were adopted and recorded in `CHANGELOG.md`:

### Prioritized Improvement Goals
1. **P0 — Reliability, Bugs & Data Safety**: Fix state/sync bugs (remote deck index bounds, undo counter sync, responsive rotation/resize via `useWindowDimensions`), add storage concurrency safety, add validated JSON backup/restore (export/import), and ensure zero data loss on kill/rotation/restart.
2. **P1 — Performance & Large Dataset Smoothness**: Optimize `FlatList` rendering (`BrowseScreen` 1,245+ words, `SentencesScreen` Notebook), memoize `renderItem` callbacks, and avoid redundant work on the UI thread.
3. **P2 — UI/UX Polish, Dark Mode, Accessibility & 200% Font Scaling**: Add a true **Midnight Dark** theme alongside Classic Indigo and Sunset Energy, dynamic `StatusBar` styling, comprehensive `accessibilityLabel`/`accessibilityRole`/`accessibilityState` attributes, `>= 44x44` touch targets, ScrollView-safe card backs for 200% font scaling & small screens, and designed loading/error/empty states.
4. **P3 — Security & Input Validation**: Validate all user inputs (word, sentence, Firebase credentials, imported JSON backup schema/size limits) with clear inline error messages.
5. **P4 — Regression Safety Net & Test Coverage**: Add unit/integration tests for `StorageRepository` (including v2–v7 migration, SM-2 persistence, streak logic), `syncService`, theme tokens, and backup validation.

### Do Not Change (Preserved)
- All 4 existing tabs (`Cards`, `Sentences`, `Search`, `Progress`) and their core user flows.
- Existing `AsyncStorage` keys (`@lexicard_words_v8`, `@lexicard_sentences_v3`, `@lexicard_stats_v1`, `@lexicard_theme_id`, `@lexicard_haptics_enabled`) and backwards-compatible domain models (`Word`, `UserSentence`, `UserStats`).
- Pure SM-2 spaced repetition math in `src/core/utils/sm2.ts`.
- Existing `Classic Indigo` and `Sunset Energy` themes, Firebase project (`im-vocabulary-app`), and 1,245+ seeded words / 48 seeded sentences.

---

## 2. What the App Does & Tech Stack

**LexiCard (IM-VOCABULARY)** is a local-first English-Urdu vocabulary & sentence learning app with SM-2 spaced repetition, native TTS audio, Nastaliq Urdu script support, dual themes, and optional Firebase Cloud Firestore sync.

- **Framework**: Expo SDK 58 (`~58.0.25`), React Native `0.88.1`, React `19.3.0`
- **Language**: TypeScript `~6.0.3` (`strict: true`)
- **Persistence**: `@react-native-async-storage/async-storage` `2.2.0`
- **Cloud**: `firebase` `^13.1.0` (Firestore + Anonymous Auth, project `im-vocabulary-app`)
- **Audio & Haptics**: `expo-speech`, `expo-haptics`
- **Testing**: `jest` `^30.5.2` + `ts-jest` `^29.4.15`

---

## 3. Baseline Build, Lint & Test Results

| Check | Command | Result | Notes |
|---|---|---|---|
| TypeScript | `npm run typecheck` (`tsc --noEmit`) | **PASS (0 errors)** | Clean baseline |
| Unit Tests | `npm test` (`jest`) | **PASS (2 suites, 12 tests)** | `sm2.test.ts`, `aiService.test.ts` |
| Web Export | `CI=1 EXPO_NO_TELEMETRY=1 npm run build:web` | **PASS** | Exports `dist/` cleanly |
| Linter | `CI=1 EXPO_NO_TELEMETRY=1 npx expo lint` | **FAIL (no ESLint config)** | Prompts to install ESLint over network; no `.eslintrc` / `eslint` installed |

---

## 4. Architecture Overview

- `App.tsx`: Root shell, font loading (`Ionicons`), splash screen lifecycle, `SafeAreaProvider`, `ThemeProvider`, tab state (`cards | sentences | browse | stats`).
- `src/core/`:
  - `storage/storageRepository.ts` + `seed*.ts`: 1,245+ preloaded words, 48 sentences, AsyncStorage persistence, v2–v7 migration, listener pub/sub.
  - `utils/sm2.ts`, `speech.ts`, `haptics.ts`: Pure SM-2 scheduling, cross-platform TTS, haptic toggle.
  - `ai/`: `AIService` interface, `GeminiAIService`, `MockAIService`, `aiFactory.ts`.
  - `firebase/` & `sync/`: `firebaseConfig.ts`, `firebaseSyncService.ts`, `syncService.ts`.
  - `theme/`: `tokens.ts`, `ThemeContext.tsx`.
- `src/screens/`: `DeckScreen`, `SentencesScreen`, `BrowseScreen`, `StatsScreen`.
- `src/components/`: `WordCard`, `SentenceCard`, `BottomTabBar`, `EmptyDeckView`, `SyncStatusChip`, `AddWordModal`, `AddSentenceModal`, `FirebaseSyncModal`.

*Assessment*: The codebase is cleanly layered and modular. **No rewrite is needed**; targeted, incremental milestones can bring it to production quality.

---

## 5. Findings: Bugs & Weak Spots

### Bugs Found
1. **Stale screen dimensions on rotation / resize** (`WordCard.tsx`, `SentenceCard.tsx`): `Dimensions.get('window')` is read once at module load, breaking layout and swipe-off animations on device rotation, iPad split-view, or web window resize.
2. **Remote progress index out-of-bounds** (`DeckScreen.tsx:65-72`): `subscribeToRemoteProgress` applies `Math.max(prev, remote.currentIndex)` without checking `remote.lastActiveDate === today` or clamping against `filteredDeck.length`, which can prematurely jump to "All Caught Up!".
3. **Undo does not decrement `completedToday` locally** (`DeckScreen.tsx:175-207`): `handleUndo` sends `completedToday - 1` to Firebase but never updates local `completedToday` state.
4. **Word/Sentence mutations not synced to cloud** (`StorageRepository`): `saveWord`, `deleteWord`, `toggleFavourite`, `saveSentence` do not trigger `firebaseSync` when online.
5. **Web `Alert.alert` compatibility** (`StatsScreen.tsx`, `SentencesScreen.tsx`, `FirebaseSyncModal.tsx`): `Alert.alert` with multi-button confirm dialogs (`SentencesScreen` delete) or feedback (`StatsScreen` API key save) is a no-op or limited on React Native Web.
6. **No serialization for AsyncStorage read-modify-write** (`StorageRepository`): Rapid consecutive swipes/favorites can race and overwrite each other.

### Weak Spots
- **UI/UX & Dark Mode**: No dark mode theme; `StatusBar` hardcoded to `"dark"`; no error-state fallback UI in `DeckScreen`/`SentencesScreen`/`BrowseScreen`.
- **Accessibility & 200% Font Scale**: Missing `accessibilityLabel`/`accessibilityRole`/`accessibilityState` on interactive controls; header icon buttons (`36x36`) are below `44x44` min touch target; card back faces lack `ScrollView` wrapping so 200% font scale or small screens (320px width) can clip content.
- **Performance**: `BrowseScreen` `FlatList` (1,245+ items) lacks `initialNumToRender`, `maxToRenderPerBatch`, `windowSize`, and memoized `renderItem`.
- **Security & Validation**: No JSON backup/restore with schema validation; modal inputs lack length/format validation.
- **Missing Tests**: 0 tests for `StorageRepository` (including v2–v7 migration and streak calculations), `syncService`, theme tokens, or backup validation.

---

## 6. Prioritized Fix List (Phase 3 Milestones)

1. **Milestone 1 (Phase 2 Safety Net)**: Add comprehensive Jest regression tests for `StorageRepository` (migration, CRUD, streaks, due words), `syncService`, and `ThemeContext`/tokens.
2. **Milestone 2 (P0 Reliability & Data Safety)**: Serialize `StorageRepository` writes, add validated JSON Backup/Restore (`exportBackup` / `importBackup`), hook up cloud sync for word/sentence mutations, fix `DeckScreen` remote index bounds + undo `completedToday`, and switch `WordCard`/`SentenceCard` to `useWindowDimensions()`.
3. **Milestone 3 (P1 Performance)**: Optimize `BrowseScreen` and `SentencesScreen` `FlatList`s (`useCallback` `renderItem`, batching props, `removeClippedSubviews`, `React.memo` row items).
4. **Milestone 4 (P2 Dark Mode, Accessibility & 200% Font Scaling)**: Add `Midnight Dark` theme (`'dark'`) + dynamic `StatusBar`, `44x44` touch targets, full accessibility labels/roles, scrollable card backs + flexible headers for 200% font scale and small screens, and loading/error states.
5. **Milestone 5 (P3 Security, Validation & Cross-Platform Polish)**: Add inline input validation in `AddWordModal`, `AddSentenceModal`, `FirebaseSyncModal`, and `StatsScreen` (plus web-safe feedback/confirmations) and Backup/Restore UI in `StatsScreen`.
