import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface PreferencesState {
  /** Has the user finished onboarding? Gates the navigator. */
  onboarded: boolean;
  /** Selected internal category ids (see constants/categories.ts). */
  categories: string[];
  /** Selected ISO country code (single primary region for now). */
  region: string;
}

const initialState: PreferencesState = {
  onboarded: false,
  categories: [],
  region: 'us',
};

const preferencesSlice = createSlice({
  name: 'preferences',
  initialState,
  reducers: {
    toggleCategory(state, action: PayloadAction<string>) {
      const id = action.payload;
      state.categories = state.categories.includes(id)
        ? state.categories.filter((c) => c !== id)
        : [...state.categories, id];
    },
    setRegion(state, action: PayloadAction<string>) {
      state.region = action.payload;
    },
    completeOnboarding(state) {
      state.onboarded = true;
    },
    resetPreferences() {
      return initialState;
    },
    /** Used by the persistence layer to restore saved state on boot. */
    hydratePreferences(_state, action: PayloadAction<PreferencesState>) {
      return action.payload;
    },
  },
});

export const {
  toggleCategory,
  setRegion,
  completeOnboarding,
  resetPreferences,
  hydratePreferences,
} = preferencesSlice.actions;

export default preferencesSlice.reducer;
