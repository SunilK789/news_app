import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { NormalizedArticle } from '../../api/types';

export interface BookmarksState {
  /** Full article snapshots so saved items render offline. */
  items: NormalizedArticle[];
}

const initialState: BookmarksState = { items: [] };

const bookmarksSlice = createSlice({
  name: 'bookmarks',
  initialState,
  reducers: {
    toggleBookmark(state, action: PayloadAction<NormalizedArticle>) {
      const exists = state.items.some((a) => a.id === action.payload.id);
      state.items = exists
        ? state.items.filter((a) => a.id !== action.payload.id)
        : [action.payload, ...state.items];
    },
    removeBookmark(state, action: PayloadAction<string>) {
      state.items = state.items.filter((a) => a.id !== action.payload);
    },
    hydrateBookmarks(_state, action: PayloadAction<BookmarksState>) {
      return action.payload;
    },
  },
});

export const { toggleBookmark, removeBookmark, hydrateBookmarks } =
  bookmarksSlice.actions;

export default bookmarksSlice.reducer;
