"use client";

/**
 * Every exhibit's interactive part, keyed by exhibit id. Loaded in the browser only (ssr: false),
 * because each one starts from the visitor's saved day in localStorage.
 */
import dynamic from "next/dynamic";
import type { ComponentType } from "react";
import type { ExhibitId } from "@/content/types";
import type { ExhibitProps } from "./kit";

function Loading() {
  return <div className="min-h-40" aria-busy="true" />;
}


export const EXHIBITS: Record<ExhibitId, ComponentType<ExhibitProps>> = {
  "g01-e1": dynamic(() => import("./g01").then((m) => m.E1), { ssr: false, loading: Loading }),
  "g01-e2": dynamic(() => import("./g01").then((m) => m.E2), { ssr: false, loading: Loading }),
  "g01-e3": dynamic(() => import("./g01").then((m) => m.E3), { ssr: false, loading: Loading }),
  "g01-e4": dynamic(() => import("./g01").then((m) => m.E4), { ssr: false, loading: Loading }),
  "g02-e1": dynamic(() => import("./g02").then((m) => m.E1), { ssr: false, loading: Loading }),
  "g02-e2": dynamic(() => import("./g02").then((m) => m.E2), { ssr: false, loading: Loading }),
  "g02-e3": dynamic(() => import("./g02").then((m) => m.E3), { ssr: false, loading: Loading }),
  "g02-e4": dynamic(() => import("./g02").then((m) => m.E4), { ssr: false, loading: Loading }),
  "g03-e1": dynamic(() => import("./g03").then((m) => m.E1), { ssr: false, loading: Loading }),
  "g03-e2": dynamic(() => import("./g03").then((m) => m.E2), { ssr: false, loading: Loading }),
  "g03-e3": dynamic(() => import("./g03").then((m) => m.E3), { ssr: false, loading: Loading }),
  "g03-e4": dynamic(() => import("./g03").then((m) => m.E4), { ssr: false, loading: Loading }),
  "g04-e1": dynamic(() => import("./g04").then((m) => m.E1), { ssr: false, loading: Loading }),
  "g04-e2": dynamic(() => import("./g04").then((m) => m.E2), { ssr: false, loading: Loading }),
  "g04-e3": dynamic(() => import("./g04").then((m) => m.E3), { ssr: false, loading: Loading }),
  "g04-e4": dynamic(() => import("./g04").then((m) => m.E4), { ssr: false, loading: Loading }),
  "g05-e1": dynamic(() => import("./g05").then((m) => m.E1), { ssr: false, loading: Loading }),
  "g05-e2": dynamic(() => import("./g05").then((m) => m.E2), { ssr: false, loading: Loading }),
  "g05-e3": dynamic(() => import("./g05").then((m) => m.E3), { ssr: false, loading: Loading }),
  "g05-e4": dynamic(() => import("./g05").then((m) => m.E4), { ssr: false, loading: Loading }),
  "g06-e1": dynamic(() => import("./g06").then((m) => m.E1), { ssr: false, loading: Loading }),
  "g06-e2": dynamic(() => import("./g06").then((m) => m.E2), { ssr: false, loading: Loading }),
  "g06-e3": dynamic(() => import("./g06").then((m) => m.E3), { ssr: false, loading: Loading }),
  "g06-e4": dynamic(() => import("./g06").then((m) => m.E4), { ssr: false, loading: Loading }),
  "g07-e1": dynamic(() => import("./g07").then((m) => m.E1), { ssr: false, loading: Loading }),
  "g07-e2": dynamic(() => import("./g07").then((m) => m.E2), { ssr: false, loading: Loading }),
  "g07-e3": dynamic(() => import("./g07").then((m) => m.E3), { ssr: false, loading: Loading }),
  "g07-e4": dynamic(() => import("./g07").then((m) => m.E4), { ssr: false, loading: Loading }),
  "g08-e1": dynamic(() => import("./g08").then((m) => m.E1), { ssr: false, loading: Loading }),
  "g08-e2": dynamic(() => import("./g08").then((m) => m.E2), { ssr: false, loading: Loading }),
  "g08-e3": dynamic(() => import("./g08").then((m) => m.E3), { ssr: false, loading: Loading }),
  "g08-e4": dynamic(() => import("./g08").then((m) => m.E4), { ssr: false, loading: Loading }),
  "g09-e1": dynamic(() => import("./g09").then((m) => m.E1), { ssr: false, loading: Loading }),
  "g09-e2": dynamic(() => import("./g09").then((m) => m.E2), { ssr: false, loading: Loading }),
  "g09-e3": dynamic(() => import("./g09").then((m) => m.E3), { ssr: false, loading: Loading }),
  "g09-e4": dynamic(() => import("./g09").then((m) => m.E4), { ssr: false, loading: Loading }),
  "g10-e1": dynamic(() => import("./g10").then((m) => m.E1), { ssr: false, loading: Loading }),
  "g10-e2": dynamic(() => import("./g10").then((m) => m.E2), { ssr: false, loading: Loading }),
  "g10-e3": dynamic(() => import("./g10").then((m) => m.E3), { ssr: false, loading: Loading }),
  "g10-e4": dynamic(() => import("./g10").then((m) => m.E4), { ssr: false, loading: Loading }),
};
