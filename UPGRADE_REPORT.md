# LexiCard (IM-VOCABULARY) — Production Upgrade Report

**Branch:** `upgrade`  
**Date:** 2026-12-03  
**Baseline Commit:** `75bdbc1` (`main`)

---

## 1. Before & After Comparison by Goal

| Goal | Before (`main`) | After (`upgrade`) | Evidence |
|---|---|---|---|
| **P0: Bugs, Concurrency & Data Safety** | `SEED_WORDS` mutated in-memory if `saveWord` ran before `getWords` (breaking `deleteWord`); concurrent writes unserialized; `handleUndo` didn't decrement local `completedToday`; remote index could jump past filtered deck; static `Dimensions.get('window')` broke rotation/resize; no JSON backup/restore | Serialized write queue (`withWriteLock`); immutable seed cloning; `handleUndo` decrements `completedToday`; remote progress scoped to today; `useWindowDimensions()` on cards; validated JSON Export/Restore with non-destructive merge | `src/core/storage/storageRepository.ts`, `src/core/storage/storageRepository.test.ts` (11 storage tests pass), `DeckScreen.tsx`, `WordCard.tsx`, `SentenceCard.tsx` |
| **P1: Performance** | `BrowseScreen` (1,245+ items) recreated `renderItem` on every render with no `FlatList` batching props or loading/error states | `useCallback` memoized `renderItem`, `keyExtractor`, and row handlers; `initialNumToRender=15`, `maxToRenderPerBatch=15`, `windowSize=7`, `removeClippedSubviews` on Android; loading & retry states | `src/screens/BrowseScreen.tsx`, `src/screens/SentencesScreen.tsx` |
| **P2: Dark Mode, Accessibility & 200% Font Scale** | Light themes only (`classic`, `sunset`); hardcoded dark `StatusBar`; missing `accessibilityRole`/`accessibilityLabel`; 36px buttons; card backs didn't scroll at 200% font scale | Added **Midnight Dark** (`dark`) theme + dynamic `StatusBar`; `44x44` min touch targets on icon/row buttons; `accessibilityRole`/`Label`/`State` on tabs, cards, theme options & backup controls; `ScrollView`-wrapped card backs | `tokens.ts`, `ThemeContext.tsx`, `App.tsx`, `BottomTabBar.tsx`, `WordCard.tsx`, `SentenceCard.tsx`, `StatsScreen.tsx` |
| **P3: Security & Input Validation** | Empty/unbounded inputs silently ignored; `Alert.alert` no-op on Web for sentence delete & API key save; no backup schema validation | Inline validation in `AddWordModal`/`AddSentenceModal`/`StatsScreen`; 10 MB size cap + record validation in `importBackupJson`; Web `window.confirm` + inline banners | `AddWordModal.tsx`, `AddSentenceModal.tsx`, `SentencesScreen.tsx`, `StatsScreen.tsx` |
| **P4: Regression Tests** | 2 test suites, 12 tests (`sm2.test.ts`, `aiService.test.ts`) | **4 test suites, 24 tests** (added `storageRepository.test.ts` & `tokens.test.ts`) | `npm test` output below |
| **User Review Enhancements (Milestone 6)** | No Urdu sentence translations on word cards; 36px verb forms wrapping; jumbled inline LTR/RTL pronoun meanings; swipe-down infinite re-queue & growing denominator; Classic Indigo palette | Offline Urdu translations for all 1,245 example sentences (`exampleUrduMap.ts`); compact `V1`/`V2`/`V3` pills (`19px`); aligned LTR/RTL multi-meaning rows; finite section decks with `✓ Known` / `index / total` / `↻ Later` footer; **Classic Keep** (Google Keep UI colors) | Verified via `npm test` (24/24) and live browser test on `http://localhost:8081` |

---

## 2. Verification Commands & Results

Ran after the final code edit:

1. **TypeScript Typecheck**: `npm run typecheck` (`tsc --noEmit`) → **PASS (0 errors)**
2. **Unit & Regression Tests**: `npm test` (`jest`) → **PASS (4 suites, 24/24 tests)**
   - `src/core/utils/sm2.test.ts`
   - `src/core/ai/aiService.test.ts`
   - `src/core/theme/tokens.test.ts`
   - `src/core/storage/storageRepository.test.ts`
3. **Web Production Build**: `CI=1 EXPO_NO_TELEMETRY=1 npm run build:web` (`expo export -p web`) → **PASS** (`dist/` exported cleanly, `2.9MB` web bundle + 19 font assets + `index.html`)
4. **Linter**: `CI=1 EXPO_NO_TELEMETRY=1 npx expo lint` → **NOT INSTALLED / FAILED** (`No ESLint config found. Configuring automatically.` followed by network error in offline sandbox).

---

## 3. Self-Review Checklist

- **Dark Mode**: Verified `DarkColors` token parity via `tokens.test.ts`; dynamic `StatusBar` switches to `'light'` when `isDark` is true; all screens/cards consume `useTheme().colors`.
- **Rotation & Small Screens**: `WordCard` and `SentenceCard` now use `useWindowDimensions()` instead of module-level `Dimensions.get('window')`, and `StatsScreen` theme grid uses `flexWrap: 'wrap'`.
- **200% Font Scaling**: Card backs in `WordCard` and `SentenceCard` are wrapped in `ScrollView` so enlarged text scrolls instead of clipping; tab bar labels cap at `maxFontSizeMultiplier={1.4}` to prevent tab overlap.
- **Restart & Upgrade from Old Data**: Verified via `storageRepository.test.ts` (`@lexicard_words_v7` → `@lexicard_words_v8` migration preserves custom words and SM-2 repetitions, and `exportBackupJson`/`importBackupJson` merges without overwriting user progress).

---

## 4. Not Done, Known Limits & Out-of-Scope Ideas

### Not Done & Why
- **ESLint Setup (`npx expo lint`)**: No `.eslintrc` or `eslint` package is installed in the project, and `expo lint` attempts an online install. Left uninstalled per the rule to add libraries only when necessary.
- **Android APK Rebuild & Firebase Hosting Redeploy on `upgrade`**: Web export (`dist/`) was rebuilt and verified; Android Gradle APK rebuild and `firebase deploy` were not run on `upgrade` yet so `main` remains untouched until you review/merge.

### Known Limits
- Jest tests use an in-memory mock for `@react-native-async-storage/async-storage` and `firebaseSyncService`, and UI components were verified via TypeScript compilation and `expo export -p web` rather than automated React Native Testing Library DOM snapshots.

### Out-of-Scope Ideas (Not Built)
- System-appearance auto-sync (`useColorScheme()` "Auto" option alongside Classic/Sunset/Midnight Dark).
- Automated React Native Testing Library component tests and GitHub Actions CI workflow.
- Local ESLint + Prettier configuration.
- File-picker integration (`expo-document-picker` / `expo-sharing`) for one-tap `.json` backup file export/import.

---

## 5. Next Steps & Build Output Paths

- **Web Export Output**: `dist/` (`/Users/imtiyazali/Documents/AI/MyApps/IM-VOCABULARY-New/dist`)
- **Existing Android Release APK (`main`)**: `/Users/imtiyazali/Documents/AI/MyApps/IM-VOCABULARY-New/build-apks/IM-VOCABULARY-release.apk`
- **To merge & ship**:
  1. Review changes on branch `upgrade` (`git diff main..upgrade`).
  2. Merge to `main` (`git checkout main && git merge upgrade`).
  3. Deploy web (`npm run deploy`) and rebuild Android APK (`./android/gradlew -p android assembleRelease`) when ready.
