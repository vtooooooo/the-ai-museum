import { beforeEach, describe, expect, it } from "vitest";
import { emptyProgress, parseProgress, sanitizeName, STORAGE_KEY } from "@/lib/progress/schema";
import { createProgressStore } from "@/lib/progress/store";
import type { SafeStorage } from "@/lib/progress/storage";
import { galleryStatus, overallProgress, resumeTarget, stampDate, stampsEarned } from "@/lib/progress/derive";

function memoryStorage(initial: Record<string, string> = {}, opts: { failWrites?: boolean } = {}): SafeStorage & { data: Record<string, string> } {
  const data = { ...initial };
  return {
    data,
    available: !opts.failWrites,
    read: (k) => data[k] ?? null,
    write: (k, v) => {
      if (opts.failWrites) return false;
      data[k] = v;
      return true;
    },
    remove: (k) => {
      delete data[k];
    },
  };
}

describe("parseProgress", () => {
  it("returns empty state for missing storage", () => {
    expect(parseProgress(null)).toEqual({ state: emptyProgress(), recovered: false });
  });
  it("recovers from invalid JSON", () => {
    const r = parseProgress("{not json");
    expect(r.recovered).toBe(true);
    expect(r.state).toEqual(emptyProgress());
  });
  it("recovers from a wrong schema version", () => {
    expect(parseProgress(JSON.stringify({ version: 99, exhibits: {} })).recovered).toBe(true);
  });
  it("rejects non-object payloads", () => {
    for (const raw of ["[]", "42", '"x"', "null"]) expect(parseProgress(raw).state).toEqual(emptyProgress());
  });
  it("drops unknown IDs and malformed records but keeps valid ones", () => {
    const raw = JSON.stringify({
      version: 2,
      visitorName: "  Ada\u0007  Lovelace ",
      galleries: { g01: { visitedAt: 5 }, g99: { visitedAt: 5 }, g02: { visitedAt: "x" } },
      exhibits: { "g01-e1": { visitedAt: 5, completedAt: 9 }, "g01-e9": { visitedAt: 5 }, "g02-e1": { visitedAt: -1 }, "g03-e2": { visitedAt: 7, completedAt: "soon" } },
    });
    const { state, recovered } = parseProgress(raw);
    expect(recovered).toBe(true);
    expect(state.visitorName).toBe("Ada Lovelace");
    expect(Object.keys(state.galleries)).toEqual(["g01"]);
    expect(state.exhibits).toEqual({ "g01-e1": { visitedAt: 5, completedAt: 9 }, "g03-e2": { visitedAt: 7 } });
  });

  it("migrates v1 progress: whole galleries keep their badge, partial galleries keep visits only", () => {
    const raw = JSON.stringify({
      version: 1,
      visitorName: "Sam",
      galleries: { g01: { visitedAt: 1 }, g02: { visitedAt: 2 } },
      exhibits: {
        "g01-e1": { visitedAt: 1, completedAt: 2 },
        "g01-e2": { visitedAt: 1, completedAt: 3 },
        "g01-e3": { visitedAt: 1, completedAt: 4 },
        "g01-e4": { visitedAt: 1, completedAt: 5 },
        "g02-e1": { visitedAt: 2, completedAt: 6 },
        "g02-e2": { visitedAt: 2 },
      },
      storySeen: { g01: true },
    });
    const { state, recovered } = parseProgress(raw);
    expect(recovered).toBe(false);
    expect(state.version).toBe(2);
    expect(state.visitorName).toBe("Sam");
    expect(state.exhibits["g01-e4"]).toEqual({ visitedAt: 1, completedAt: 5 });
    expect(state.exhibits["g02-e1"]).toEqual({ visitedAt: 2 });
    expect(state.exhibits["g02-e2"]).toEqual({ visitedAt: 2 });
    expect(Object.keys(state.galleries)).toEqual(["g01", "g02"]);
    expect(state).not.toHaveProperty("storySeen");
  });
});

describe("sanitizeName", () => {
  it("clamps length and strips control characters", () => {
    expect(sanitizeName("x".repeat(100))).toHaveLength(40);
    expect(sanitizeName("<b>\n</b>")).toBe("<b> </b>");
    expect(sanitizeName(42)).toBe("");
  });
});

describe("progress store", () => {
  let now = 1000;
  beforeEach(() => {
    now = 1000;
  });

  it("records visits and completions, persists, and is idempotent", () => {
    const storage = memoryStorage();
    const store = createProgressStore(storage, () => now++);
    let notified = 0;
    store.subscribe(() => notified++);
    store.visitExhibit("g01-e1");
    store.completeExhibit("g01-e1");
    const first = store.getSnapshot().exhibits["g01-e1"]?.completedAt;
    store.completeExhibit("g01-e1");
    expect(store.getSnapshot().exhibits["g01-e1"]?.completedAt).toBe(first);
    expect(store.getSnapshot().galleries.g01).toBeDefined();
    expect(JSON.parse(storage.data[STORAGE_KEY]!).exhibits["g01-e1"].completedAt).toBe(first);
    expect(notified).toBe(2); // the repeated completion changes nothing and doesn't notify
  });

  it("loads existing progress and rewrites corrupted storage", () => {
    const storage = memoryStorage({ [STORAGE_KEY]: "corrupt!" });
    const store = createProgressStore(storage);
    expect(store.getSnapshot()).toEqual(emptyProgress());
    expect(store.status().recovered).toBe(true);
    expect(JSON.parse(storage.data[STORAGE_KEY]!)).toEqual(emptyProgress());
  });

  it("keeps working in memory when storage writes fail", () => {
    const store = createProgressStore(memoryStorage({}, { failWrites: true }));
    store.completeExhibit("g02-e3");
    expect(store.getSnapshot().exhibits["g02-e3"]?.completedAt).toBeDefined();
    expect(store.status().persistent).toBe(false);
  });

  it("reset clears everything", () => {
    const store = createProgressStore(memoryStorage());
    store.completeExhibit("g01-e1");
    store.setVisitorName("Maya");
    store.reset();
    expect(store.getSnapshot()).toEqual(emptyProgress());
  });

  it("server snapshot is always empty", () => {
    const store = createProgressStore(memoryStorage());
    store.completeExhibit("g01-e1");
    expect(store.getServerSnapshot()).toEqual(emptyProgress());
  });
});

describe("derived progress", () => {
  const full = (g: string, t = 10) =>
    Object.fromEntries([1, 2, 3, 4].map((n) => [`${g}-e${n}`, { visitedAt: t, completedAt: t + n }]));

  it("awards a stamp only when all four exhibits are complete", () => {
    const s = emptyProgress();
    s.exhibits = { ...full("g01"), "g02-e1": { visitedAt: 3, completedAt: 4 } };
    expect(stampsEarned(s)).toEqual(["g01"]);
    expect(stampDate(s, "g01")).toBe(14);
    expect(stampDate(s, "g02")).toBeNull();
    expect(galleryStatus(s, "g01")).toBe("completed");
    expect(galleryStatus(s, "g02")).toBe("in-progress");
    expect(galleryStatus(s, "g03")).toBe("available");
    expect(overallProgress(s)).toMatchObject({ exhibitsDone: 5, exhibitsTotal: 40, stamps: 1, percent: 13 });
  });

  it("resume target: first-time visitor gets none", () => {
    expect(resumeTarget(emptyProgress())).toBeNull();
  });

  it("resume target: first incomplete exhibit in most recent gallery, or next gallery when complete", () => {
    const s = emptyProgress();
    s.exhibits = { "g03-e1": { visitedAt: 50, completedAt: 51 }, "g01-e1": { visitedAt: 10 } };
    expect(resumeTarget(s)).toEqual({ gallery: "g03", exhibit: "g03-e2" });
    s.exhibits = { ...full("g04", 100) };
    expect(resumeTarget(s)).toEqual({ gallery: "g05", exhibit: "g05-e1" });
  });

  it("resume target: everything complete", () => {
    const s = emptyProgress();
    for (let i = 1; i <= 10; i++) Object.assign(s.exhibits, full(`g${String(i).padStart(2, "0")}`));
    expect(resumeTarget(s)?.exhibit).toBeNull();
  });
});
