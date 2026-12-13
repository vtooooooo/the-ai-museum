"use client";

import { useSyncExternalStore } from "react";
import { getProgressStore } from "./store";
import type { ProgressState } from "./schema";

export function useProgress(): ProgressState {
  const store = getProgressStore();
  return useSyncExternalStore(store.subscribe, store.getSnapshot, store.getServerSnapshot);
}

const subscribeNoop = () => () => {};

/** True after hydration; lets UI avoid flashing "0 stamps" before storage is read. */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false,
  );
}

export function progressActions() {
  return getProgressStore();
}
