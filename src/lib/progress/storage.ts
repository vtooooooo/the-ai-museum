/** localStorage access that never throws (private mode, disabled storage, quota). */
export interface SafeStorage {
  read(key: string): string | null;
  write(key: string, value: string): boolean;
  remove(key: string): void;
  available: boolean;
}

function probe(): Storage | null {
  try {
    if (typeof window === "undefined" || !window.localStorage) return null;
    const k = "__ai_museum_probe__";
    window.localStorage.setItem(k, "1");
    window.localStorage.removeItem(k);
    return window.localStorage;
  } catch {
    return null;
  }
}

export function createSafeStorage(): SafeStorage {
  const ls = probe();
  return {
    available: ls !== null,
    read(key) {
      try {
        return ls ? ls.getItem(key) : null;
      } catch {
        return null;
      }
    },
    write(key, value) {
      try {
        if (!ls) return false;
        ls.setItem(key, value);
        return true;
      } catch {
        return false;
      }
    },
    remove(key) {
      try {
        ls?.removeItem(key);
      } catch {
        /* ignore */
      }
    },
  };
}
