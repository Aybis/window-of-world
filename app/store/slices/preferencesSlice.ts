import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export type LearningLevel = "explorer" | "student" | "teacher";

export const LEARNING_LEVELS: LearningLevel[] = ["explorer", "student", "teacher"];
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
      if (typeof window === "undefined") return;
      try {
        const saved = window.localStorage.getItem(STORAGE_KEY) as LearningLevel | null;
        if (saved && LEARNING_LEVELS.includes(saved)) {
          state.learningLevel = saved;
        }
      } catch {
        // Storage can be blocked; keep default in memory.
      }
    },
    setLearningLevel(state, action: PayloadAction<LearningLevel>) {
      state.learningLevel = action.payload;
      if (typeof window !== "undefined") {
        try {
          window.localStorage.setItem(STORAGE_KEY, action.payload);
        } catch {
          // Keep preference in memory when storage is disabled.
        }
      }
    },
  },
});

export const { hydrateLearningLevel, setLearningLevel } = preferencesSlice.actions;
export default preferencesSlice.reducer;
