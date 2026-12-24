"use client";

import { useEffect, useRef } from "react";
import { Provider } from "react-redux";
import { makeStore, registerClientStore, type AppStore } from "./store";
import { hydrateLearningLevel } from "./slices/preferencesSlice";

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const storeRef = useRef<AppStore | null>(null);
  if (!storeRef.current) {
    storeRef.current = makeStore();
    if (typeof window !== "undefined") {
      registerClientStore(storeRef.current);
    }
  }

  useEffect(() => {
    if (!storeRef.current) return;
    registerClientStore(storeRef.current);
    storeRef.current.dispatch(hydrateLearningLevel());
  }, []);

  return <Provider store={storeRef.current}>{children}</Provider>;
}
