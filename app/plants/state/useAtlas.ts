/**
 * Seeds Atlas state adapter backed by Redux Toolkit (`app/store/slices/seedsSlice.ts`).
 *
 * Preserves the narrow selector ergonomics (`useAtlas(s => s.field)`) and
 * imperative helpers (`useAtlas.getState()`, `useAtlas.setState()`) while
 * keeping all state unified in the single Redux store.
 */
"use client";

import type { CardId, SeedId, ViewId } from "@/app/plants/data/types";
import { getSeed } from "@/app/plants/data";
import { useAppDispatch, useAppSelector } from "@/app/store/hooks";
import { getClientStore, type AppDispatch } from "@/app/store/store";
import {
  seedsActions,
  type LoadingState,
  type PracticeState,
  type SeedsState,
  type TransitionKind,
} from "@/app/store/slices/seedsSlice";

export type { LoadingState, PracticeState, TransitionKind };

interface AtlasActions {
  selectSeed: (id: SeedId) => void;
  selectView: (id: ViewId) => void;
  setSelectedHotspot: (id: string | null) => void;
  setHoveredHotspot: (id: string | null) => void;
  setSearchOpen: (open: boolean) => void;
  setMenuOpen: (open: boolean) => void;
  setLibraryOpen: (open: boolean) => void;
  setLessonOpen: (open: boolean, atHeading?: string) => void;
  setQuizOpen: (open: boolean) => void;
  setOpenCard: (card: CardId | null) => void;
  setGeoView: (view: "globe" | "map") => void;
  toggleAutoRotate: () => void;
  toggleLabels: () => void;
  toggleTip: () => void;
  toggleStand: () => void;
  setLoading: (loading: Partial<LoadingState>) => void;
  toggleFavourite: (id: SeedId) => void;
  startPractice: (hotspotIds: string[]) => void;
  answerPractice: (hotspotId: string) => void;
  advancePractice: () => void;
  endPractice: () => void;
}

export type AtlasState = SeedsState & AtlasActions;

const boundActionsCache = new WeakMap<AppDispatch, AtlasActions>();

function getBoundActions(dispatch: AppDispatch): AtlasActions {
  const cached = boundActionsCache.get(dispatch);
  if (cached) return cached;

  const actions: AtlasActions = {
    selectSeed: (id) => dispatch(seedsActions.selectSeed(id)),
    selectView: (id) => dispatch(seedsActions.selectView(id)),
    setSelectedHotspot: (id) => dispatch(seedsActions.setSelectedHotspot(id)),
    setHoveredHotspot: (id) => dispatch(seedsActions.setHoveredHotspot(id)),
    setSearchOpen: (open) => dispatch(seedsActions.setSearchOpen(open)),
    setMenuOpen: (open) => dispatch(seedsActions.setMenuOpen(open)),
    setLibraryOpen: (open) => dispatch(seedsActions.setLibraryOpen(open)),
    setLessonOpen: (open, atHeading) => dispatch(seedsActions.setLessonOpen({ open, atHeading })),
    setQuizOpen: (open) => dispatch(seedsActions.setQuizOpen(open)),
    setOpenCard: (card) => dispatch(seedsActions.setOpenCard(card)),
    setGeoView: (view) => dispatch(seedsActions.setGeoView(view)),
    toggleAutoRotate: () => dispatch(seedsActions.toggleAutoRotate()),
    toggleLabels: () => dispatch(seedsActions.toggleLabels()),
    toggleTip: () => dispatch(seedsActions.toggleTip()),
    toggleStand: () => dispatch(seedsActions.toggleStand()),
    setLoading: (loading) => dispatch(seedsActions.setLoading(loading)),
    toggleFavourite: (id) => dispatch(seedsActions.toggleFavourite(id)),
    startPractice: (hotspotIds) => dispatch(seedsActions.startPractice(hotspotIds)),
    answerPractice: (hotspotId) => dispatch(seedsActions.answerPractice(hotspotId)),
    advancePractice: () => dispatch(seedsActions.advancePractice()),
    endPractice: () => dispatch(seedsActions.endPractice()),
  };

  boundActionsCache.set(dispatch, actions);
  return actions;
}

function useAtlasHook<T>(selector: (state: AtlasState) => T): T {
  const dispatch = useAppDispatch();
  const actions = getBoundActions(dispatch);
  return useAppSelector((root) => selector({ ...root.seeds, ...actions }));
}

export const useAtlas = Object.assign(useAtlasHook, {
  getState(): AtlasState {
    const store = getClientStore();
    if (!store) {
      throw new Error("Redux store is not initialized on the client yet.");
    }
    return {
      ...store.getState().seeds,
      ...getBoundActions(store.dispatch),
    };
  },
  setState(partial: Partial<Pick<SeedsState, "isAutoRotate" | "loading">>) {
    const store = getClientStore();
    if (!store) return;
    if (typeof partial.isAutoRotate === "boolean") {
      store.dispatch(seedsActions.setAutoRotate(partial.isAutoRotate));
    }
    if (partial.loading) {
      store.dispatch(seedsActions.setLoading(partial.loading));
    }
  },
});

/** Convenience selectors — keep components subscribed to the narrowest slice. */
export const useSeed = () => useAppSelector((s) => getSeed(s.seeds.seedId));
export const useViewId = () => useAppSelector((s) => s.seeds.viewId);
