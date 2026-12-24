import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export type LearningLevel = "explorer";

export const LEARNING_LEVELS: LearningLevel[] = ["explorer"];
const STORAGE_KEY = "atlas-level";

export interface PreferencesState {
  learningLevel: LearningLevel;
}

const initialState: PreferencesState = {
  learningLevel: "explorer",
};

const preferencesSlice = createSlice({
  name: "preferences",
  initialState,
  reducers: {
    hydrateLearningLevel(state) {
      state.learningLevel = "explorer";
      if (typeof window === "undefined") return;
      try {
        window.localStorage.setItem(STORAGE_KEY, "explorer");
      } catch {
        // Storage can be blocked; keep default in memory.
      }
    },
    setLearningLevel(state, _action: PayloadAction<LearningLevel>) {
      void _action;
      state.learningLevel = "explorer";
      if (typeof window !== "undefined") {
        try {
          window.localStorage.setItem(STORAGE_KEY, "explorer");
        } catch {
          // Keep preference in memory when storage is disabled.
        }
      }
    },
  },
});

export const { hydrateLearningLevel, setLearningLevel } = preferencesSlice.actions;
export default preferencesSlice.reducer;
