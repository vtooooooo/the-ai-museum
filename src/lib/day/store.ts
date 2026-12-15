"use client";

import { useSyncExternalStore } from "react";
import { createSafeStorage } from "@/lib/progress/storage";
import { DAY_KEY, emptyDay, parseDay, type DayState } from "./state";

type Listener = () => void;
const SERVER = emptyDay();
const listeners = new Set<Listener>();
let state: DayState = SERVER;
let loaded = false;
const storage = typeof window === "undefined" ? null : createSafeStorage();

function load() {
  if (loaded || !storage) return;
  loaded = true;
  state = parseDay(storage.read(DAY_KEY));
}

function emit() {
  listeners.forEach((l) => l());
}

function onStorage(e: StorageEvent) {
  if (e.key !== DAY_KEY) return;
  state = parseDay(e.newValue);
  emit();
}

export const day = {
  get(): DayState {
    load();
    return state;
  },
  /** Merge a change into one gallery's slot. */
  set<K extends Exclude<keyof DayState, "version">>(key: K, patch: Partial<NonNullable<DayState[K]>>) {
    load();
    state = { ...state, [key]: { ...(state[key] ?? {}), ...patch } };
    storage?.write(DAY_KEY, JSON.stringify(state));
    emit();
  },
  /** Start one gallery afresh (keeps the rest of the day). */
  clear<K extends Exclude<keyof DayState, "version">>(key: K) {
    load();
    const next = { ...state };
    delete next[key];
    state = next;
    storage?.write(DAY_KEY, JSON.stringify(state));
    emit();
  },
  reset() {
    state = emptyDay();
    storage?.remove(DAY_KEY);
    emit();
  },
  subscribe(l: Listener) {
    listeners.add(l);
    if (listeners.size === 1 && typeof window !== "undefined") window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(l);
      if (listeners.size === 0 && typeof window !== "undefined") window.removeEventListener("storage", onStorage);
    };
  },
};

export function useDay(): DayState {
  return useSyncExternalStore(day.subscribe, day.get, () => SERVER);
}
