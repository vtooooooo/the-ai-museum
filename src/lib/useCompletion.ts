"use client";

import { useEffect, useRef } from "react";

/** Calls onComplete exactly once, the first time `done` becomes true. */
export function useCompletion(done: boolean, onComplete: () => void) {
  const fired = useRef(false);
  useEffect(() => {
    if (done && !fired.current) {
      fired.current = true;
      onComplete();
    }
  }, [done, onComplete]);
}
