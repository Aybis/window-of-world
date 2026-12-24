import { configureStore } from "@reduxjs/toolkit";
import hubReducer from "./slices/hubSlice";
import preferencesReducer from "./slices/preferencesSlice";
import seedsReducer from "./slices/seedsSlice";
import studyReducer from "./slices/studySlice";

export function makeStore() {
  return configureStore({
    reducer: {
      hub: hubReducer,
      preferences: preferencesReducer,
      seeds: seedsReducer,
      study: studyReducer,
    },
  });
}

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];

let clientStore: AppStore | null = null;

export function registerClientStore(store: AppStore) {
  clientStore = store;
}

export function getClientStore(): AppStore | null {
  return clientStore;
}
