/**
 * Regression Safety-Net Tests for StorageRepository
 * Covers seeding, v2-v7 migration, CRUD, favourites, sentences, and streak/stats logic.
 */

const memoryStore = new Map<string, string>();

jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: {
    getItem: jest.fn(async (key: string) => memoryStore.get(key) ?? null),
    setItem: jest.fn(async (key: string, value: string) => {
      memoryStore.set(key, value);
    }),
    removeItem: jest.fn(async (key: string) => {
      memoryStore.delete(key);
    }),
    clear: jest.fn(async () => {
      memoryStore.clear();
    }),
  },
}));

jest.mock('../sync/firebaseSyncService', () => ({
  firebaseSync: {
    syncStats: jest.fn(async () => {}),
    syncWord: jest.fn(async () => {}),
    syncSentence: jest.fn(async () => {}),
    deleteSentence: jest.fn(async () => {}),
  },
}));

import { StorageRepository } from './storageRepository';
import { Word } from '../../features/words/types';
import { UserSentence } from '../../features/sentences/types';

describe('StorageRepository', () => {
  beforeEach(() => {
    memoryStore.clear();
    jest.clearAllMocks();
  });

  it('seeds 1,200+ words on first launch and persists to AsyncStorage', async () => {
    const words = await StorageRepository.getWords();
    expect(words.length).toBeGreaterThanOrEqual(1200);
    expect(memoryStore.has('@lexicard_words_v8')).toBe(true);
  });

  it('migrates words and custom additions from legacy @lexicard_words_v7 without data loss', async () => {
    const customWord: Word = {
      id: 'custom-legacy-1',
      english: 'resilient',
      urduMeaning: 'لچکدار',
      partOfSpeech: 'adjective',
      pronunciation: 'ri-ZIL-yunt',
      exampleSentence: 'She is resilient under pressure.',
      category: 'Vocabulary',
      isFavourite: true,
      repetitions: 4,
      easinessFactor: 2.6,
      intervalDays: 14,
      nextReviewAt: new Date(Date.now() + 86400000 * 14).toISOString(),
      addedAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z',
      syncedToCloud: false,
    };

    const modifiedSeed: Word = {
      ...customWord,
      id: 'pv-1',
      english: 'give up',
      repetitions: 5,
      isFavourite: true,
    };

    memoryStore.set('@lexicard_words_v7', JSON.stringify([modifiedSeed, customWord]));

    const migrated = await StorageRepository.getWords();
    const foundCustom = migrated.find((w) => w.id === 'custom-legacy-1');
    const foundSeed = migrated.find((w) => w.id === 'pv-1');

    expect(foundCustom).toBeDefined();
    expect(foundCustom?.english).toBe('resilient');
    expect(foundSeed?.repetitions).toBe(5);
    expect(foundSeed?.isFavourite).toBe(true);
    expect(migrated.length).toBeGreaterThanOrEqual(1201);
  });

  it('saves, updates, toggles favourite, and deletes words while notifying listeners', async () => {
    const listener = jest.fn();
    const unsub = StorageRepository.subscribe(listener);

    const newWord: Word = {
      id: 'test-word-1',
      english: 'ephemeral',
      urduMeaning: 'عارضی',
      partOfSpeech: 'adjective',
      pronunciation: 'ih-FEM-er-ul',
      exampleSentence: 'Fame is ephemeral.',
      category: 'Vocabulary',
      isFavourite: false,
      repetitions: 0,
      easinessFactor: 2.5,
      intervalDays: 1,
      nextReviewAt: new Date().toISOString(),
      addedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      syncedToCloud: false,
    };

    // Seed first so saveWord operates on a parsed copy
    await StorageRepository.getWords();
    await StorageRepository.saveWord(newWord);
    let words = await StorageRepository.getWords();
    expect(words[0].id).toBe('test-word-1');

    const toggled = await StorageRepository.toggleFavourite('test-word-1');
    expect(toggled?.isFavourite).toBe(true);

    await StorageRepository.deleteWord('test-word-1');
    words = await StorageRepository.getWords();
    expect(words.some((w) => w.id === 'test-word-1')).toBe(false);
    expect(listener).toHaveBeenCalledTimes(3);

    unsub();
  });

  it('seeds sentences and supports saving and deleting custom sentences', async () => {
    const initial = await StorageRepository.getSentences();
    expect(initial.length).toBeGreaterThanOrEqual(48);

    const customSentence: UserSentence = {
      id: 'sent-test-1',
      english: 'Where do you study?',
      urduMeaning: 'آپ کہاں پڑھتے ہیں؟',
      category: 'Simple Present',
      subCategory: 'WH-Questions',
      targetWord: 'Where',
      addedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      syncedToCloud: false,
    };

    await StorageRepository.saveSentence(customSentence);
    let sentences = await StorageRepository.getSentences();
    expect(sentences[0].id).toBe('sent-test-1');

    await StorageRepository.deleteSentence('sent-test-1');
    sentences = await StorageRepository.getSentences();
    expect(sentences.some((s) => s.id === 'sent-test-1')).toBe(false);
  });

  it('tracks card swipes and preserves/increments daily streak accurately', async () => {
    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
    memoryStore.set(
      '@lexicard_stats_v1',
      JSON.stringify({
        streak: 3,
        lastActiveDate: yesterday,
        totalCardsSwiped: 10,
        dailyGoal: 20,
      })
    );

    const updated = await StorageRepository.recordCardSwipe();
    expect(updated.totalCardsSwiped).toBe(11);
    expect(updated.streak).toBe(4);
    expect(updated.lastActiveDate).toBe(new Date().toISOString().split('T')[0]);
  });

  it('resets streak to 1 if user missed more than 1 day', async () => {
    const threeDaysAgo = new Date(Date.now() - 3 * 86400000).toISOString().split('T')[0];
    memoryStore.set(
      '@lexicard_stats_v1',
      JSON.stringify({
        streak: 9,
        lastActiveDate: threeDaysAgo,
        totalCardsSwiped: 50,
        dailyGoal: 20,
      })
    );

    const stats = await StorageRepository.getStats();
    expect(stats.streak).toBe(1);
    expect(stats.totalCardsSwiped).toBe(50);
  });
});
