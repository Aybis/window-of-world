import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { CardId, SeedId, ViewId } from "@/app/plants/data/types";
import { DEFAULT_SEED_ID, DEFAULT_VIEW_ID, getSeed } from "@/app/plants/data";

export type TransitionKind = "initial" | "model" | "seed";

export interface PracticeState {
  active: boolean;
  order: string[];
  index: number;
  phase: "asking" | "feedback" | "done";
  picked: string | null;
  correct: number;
}

export interface LoadingState {
  active: boolean;
  ratio: number;
  kind: TransitionKind;
}

export interface SeedsState {
  seedId: SeedId;
  viewId: ViewId;
  selectedHotspot: string | null;
  hoveredHotspot: string | null;
  isSearchOpen: boolean;
  isMenuOpen: boolean;
  isLibraryOpen: boolean;
  isLessonOpen: boolean;
  isQuizOpen: boolean;
  openCard: CardId | null;
  lessonAt: string | null;
  geoView: "globe" | "map";
  isAutoRotate: boolean;
  labelsVisible: boolean;
  tipVisible: boolean;
  standVisible: boolean;
  loading: LoadingState;
  favourites: SeedId[];
  practice: PracticeState;
}

const IDLE_PRACTICE: PracticeState = {
  active: false,
  order: [],
  index: 0,
  phase: "asking",
  picked: null,
  correct: 0,
};

function shuffle<T>(items: T[]): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

const initialState: SeedsState = {
  seedId: DEFAULT_SEED_ID,
  viewId: DEFAULT_VIEW_ID,
  selectedHotspot: null,
  hoveredHotspot: null,
  isSearchOpen: false,
  isMenuOpen: false,
  isLibraryOpen: false,
  isLessonOpen: false,
  isQuizOpen: false,
  openCard: null,
  lessonAt: null,
  geoView: "globe",
  isAutoRotate: false,
  labelsVisible: true,
  tipVisible: true,
  standVisible: true,
  loading: { active: true, ratio: 0, kind: "initial" },
  favourites: ["maize"],
  practice: IDLE_PRACTICE,
};

const seedsSlice = createSlice({
  name: "seeds",
  initialState,
  reducers: {
    selectSeed(state, action: PayloadAction<SeedId>) {
      const id = action.payload;
      if (state.seedId === id) return;
      const seed = getSeed(id);
      const keep = seed.views.some((v) => v.id === state.viewId);
      state.seedId = id;
      state.viewId = keep ? state.viewId : seed.views[0].id;
      state.selectedHotspot = null;
      state.hoveredHotspot = null;
      state.isLibraryOpen = false;
      state.isSearchOpen = false;
      state.openCard = null;
      state.practice = { ...IDLE_PRACTICE };
    },
    selectView(state, action: PayloadAction<ViewId>) {
      if (state.viewId === action.payload) return;
      state.viewId = action.payload;
      state.selectedHotspot = null;
      state.hoveredHotspot = null;
      state.practice = { ...IDLE_PRACTICE };
    },
    setSelectedHotspot(state, action: PayloadAction<string | null>) {
      state.selectedHotspot = action.payload;
    },
    setHoveredHotspot(state, action: PayloadAction<string | null>) {
      state.hoveredHotspot = action.payload;
    },
    setSearchOpen(state, action: PayloadAction<boolean>) {
      state.isSearchOpen = action.payload;
      state.isMenuOpen = false;
    },
    setMenuOpen(state, action: PayloadAction<boolean>) {
      state.isMenuOpen = action.payload;
      state.isSearchOpen = false;
    },
    setLibraryOpen(state, action: PayloadAction<boolean>) {
      state.isLibraryOpen = action.payload;
    },
    setLessonOpen(state, action: PayloadAction<{ open: boolean; atHeading?: string }>) {
      const { open, atHeading } = action.payload;
      state.isLessonOpen = open;
      state.isQuizOpen = false;
      state.openCard = null;
      state.lessonAt = open ? (atHeading ?? null) : null;
    },
    setQuizOpen(state, action: PayloadAction<boolean>) {
      state.isQuizOpen = action.payload;
      state.isLessonOpen = false;
      state.openCard = null;
    },
    setOpenCard(state, action: PayloadAction<CardId | null>) {
      state.openCard = action.payload;
    },
    setGeoView(state, action: PayloadAction<"globe" | "map">) {
      state.geoView = action.payload;
    },
    setAutoRotate(state, action: PayloadAction<boolean>) {
      state.isAutoRotate = action.payload;
    },
    toggleAutoRotate(state) {
      state.isAutoRotate = !state.isAutoRotate;
    },
    toggleLabels(state) {
      const next = !state.labelsVisible;
      state.labelsVisible = next;
      if (!next) state.selectedHotspot = null;
    },
    toggleTip(state) {
      state.tipVisible = !state.tipVisible;
    },
    toggleStand(state) {
      state.standVisible = !state.standVisible;
    },
    setLoading(state, action: PayloadAction<Partial<LoadingState>>) {
      state.loading = { ...state.loading, ...action.payload };
    },
    toggleFavourite(state, action: PayloadAction<SeedId>) {
      const id = action.payload;
      if (state.favourites.includes(id)) {
        state.favourites = state.favourites.filter((f) => f !== id);
      } else {
        state.favourites.push(id);
      }
    },
    startPractice(state, action: PayloadAction<string[]>) {
      state.practice = {
        ...IDLE_PRACTICE,
        active: true,
        order: shuffle(action.payload),
      };
      state.selectedHotspot = null;
      state.hoveredHotspot = null;
      state.labelsVisible = true;
    },
    answerPractice(state, action: PayloadAction<string>) {
      const { practice } = state;
      if (!practice.active || practice.phase !== "asking") return;
      const target = practice.order[practice.index];
      const right = action.payload === target;
      practice.phase = "feedback";
      practice.picked = action.payload;
      if (right) practice.correct += 1;
      state.selectedHotspot = target;
    },
    advancePractice(state) {
      const { practice } = state;
      if (!practice.active) return;
      const next = practice.index + 1;
      if (next >= practice.order.length) {
        practice.phase = "done";
        state.selectedHotspot = null;
      } else {
        practice.index = next;
        practice.phase = "asking";
        practice.picked = null;
        state.selectedHotspot = null;
        state.hoveredHotspot = null;
      }
    },
    endPractice(state) {
      state.practice = { ...IDLE_PRACTICE };
      state.selectedHotspot = null;
      state.hoveredHotspot = null;
    },
  },
});

export const seedsActions = seedsSlice.actions;
export default seedsSlice.reducer;
