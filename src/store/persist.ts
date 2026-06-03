import AsyncStorage from '@react-native-async-storage/async-storage';
import { store } from './index';
import { hydratePreferences, PreferencesState } from './slices/preferencesSlice';
import { BookmarksState, hydrateBookmarks } from './slices/bookmarksSlice';

const KEYS = {
  preferences: '@pulse/preferences',
  bookmarks: '@pulse/bookmarks',
} as const;

/**
 * Lightweight persistence without redux-persist: rehydrate on boot, then
 * write-through on every relevant state change (debounced).
 */
export const rehydrateStore = async (): Promise<void> => {
  try {
    const [prefRaw, bmRaw] = await Promise.all([
      AsyncStorage.getItem(KEYS.preferences),
      AsyncStorage.getItem(KEYS.bookmarks),
    ]);
    if (prefRaw) {
      store.dispatch(hydratePreferences(JSON.parse(prefRaw) as PreferencesState));
    }
    if (bmRaw) {
      store.dispatch(hydrateBookmarks(JSON.parse(bmRaw) as BookmarksState));
    }
  } catch (e) {
    if (__DEV__) console.warn('[persist] rehydrate failed', e);
  }
};

let timer: ReturnType<typeof setTimeout> | null = null;
let lastPrefs: PreferencesState | null = null;
let lastBookmarks: BookmarksState | null = null;

/** Subscribe once at app start; persists slices that changed. */
export const attachPersistence = (): (() => void) => {
  return store.subscribe(() => {
    const { preferences, bookmarks } = store.getState();
    if (timer) clearTimeout(timer);
    timer = setTimeout(async () => {
      try {
        if (preferences !== lastPrefs) {
          lastPrefs = preferences;
          await AsyncStorage.setItem(KEYS.preferences, JSON.stringify(preferences));
        }
        if (bookmarks !== lastBookmarks) {
          lastBookmarks = bookmarks;
          await AsyncStorage.setItem(KEYS.bookmarks, JSON.stringify(bookmarks));
        }
      } catch (e) {
        if (__DEV__) console.warn('[persist] write failed', e);
      }
    }, 250);
  });
};
