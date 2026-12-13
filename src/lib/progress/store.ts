import type { ExhibitId, GalleryId } from "@/content/types";
import { emptyProgress, parseProgress, sanitizeName, STORAGE_KEY, type ProgressState } from "./schema";
import { createSafeStorage, type SafeStorage } from "./storage";

type Listener = () => void;

export interface ProgressStore {
  getSnapshot(): ProgressState;
  getServerSnapshot(): ProgressState;
  subscribe(listener: Listener): () => void;
  /** Storage health, for user-facing notices. */
  status(): { persistent: boolean; recovered: boolean };
  visitGallery(id: GalleryId): void;
  visitExhibit(id: ExhibitId): void;
  completeExhibit(id: ExhibitId): void;
  markStorySeen(id: GalleryId): void;
  setVisitorName(name: string): void;
  reset(): void;
}

const SERVER_SNAPSHOT = emptyProgress();

export function createProgressStore(storage: SafeStorage, now: () => number = Date.now): ProgressStore {
  let state: ProgressState = SERVER_SNAPSHOT;
  let loaded = false;
  let recovered = false;
  let persistent = storage.available;
  const listeners = new Set<Listener>();

  function load() {
    if (loaded) return;
    loaded = true;
    const parsed = parseProgress(storage.read(STORAGE_KEY));
    state = parsed.state;
    recovered = parsed.recovered;
    if (recovered) persist();
  }

  function persist() {
    persistent = storage.write(STORAGE_KEY, JSON.stringify(state)) && storage.available;
  }

  function update(mutator: (draft: ProgressState) => ProgressState | void) {
    load();
    const draft: ProgressState = structuredClone(state);
    const result = mutator(draft) ?? draft;
    if (JSON.stringify(result) === JSON.stringify(state)) return;
    state = result;
    persist();
    listeners.forEach((l) => l());
  }

  function onStorage(e: StorageEvent) {
    if (e.key !== STORAGE_KEY) return;
    state = parseProgress(e.newValue).state;
    listeners.forEach((l) => l());
  }

  return {
    getSnapshot() {
      load();
      return state;
    },
    getServerSnapshot() {
      return SERVER_SNAPSHOT;
    },
    subscribe(listener) {
      listeners.add(listener);
      if (listeners.size === 1 && typeof window !== "undefined") window.addEventListener("storage", onStorage);
      return () => {
        listeners.delete(listener);
        if (listeners.size === 0 && typeof window !== "undefined") window.removeEventListener("storage", onStorage);
      };
    },
    status() {
      load();
      return { persistent, recovered };
    },
    visitGallery(id) {
      update((d) => {
        if (!d.galleries[id]) d.galleries[id] = { visitedAt: now() };
      });
    },
    visitExhibit(id) {
      update((d) => {
        if (!d.exhibits[id]) d.exhibits[id] = { visitedAt: now() };
        const g = id.slice(0, 3) as GalleryId;
        if (!d.galleries[g]) d.galleries[g] = { visitedAt: now() };
      });
    },
    completeExhibit(id) {
      update((d) => {
        const rec = d.exhibits[id] ?? { visitedAt: now() };
        if (rec.completedAt === undefined) rec.completedAt = now();
        d.exhibits[id] = rec;
        const g = id.slice(0, 3) as GalleryId;
        if (!d.galleries[g]) d.galleries[g] = { visitedAt: now() };
      });
    },
    markStorySeen(id) {
      update((d) => {
        d.storySeen[id] = true;
      });
    },
    setVisitorName(name) {
      update((d) => {
        d.visitorName = sanitizeName(name);
      });
    },
    reset() {
      update(() => emptyProgress());
      recovered = false;
    },
  };
}

let singleton: ProgressStore | null = null;

export function getProgressStore(): ProgressStore {
  if (!singleton) singleton = createProgressStore(createSafeStorage());
  return singleton;
}

/** Test helper. */
export function __resetProgressStoreForTests(store: ProgressStore | null = null) {
  singleton = store;
}
