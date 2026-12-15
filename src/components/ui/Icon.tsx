import type { SVGProps } from "react";

export type IconName =
  | "check" | "cross" | "alert" | "info" | "arrow-right" | "arrow-left" | "arrow-up" | "arrow-down" | "reset" | "lock" | "unlock"
  | "map" | "passport" | "play" | "pause" | "step" | "eye" | "spark" | "download" | "share" | "flag" | "plus" | "minus" | "chevron-down";

const PATHS: Record<IconName, string> = {
  check: "M4 12.5l5 5L20 6.5",
  cross: "M6 6l12 12M18 6L6 18",
  alert: "M12 4l9 16H3L12 4zm0 6v4m0 3v.5",
  info: "M12 21a9 9 0 100-18 9 9 0 000 18zm0-11v6m0-9v.5",
  "arrow-right": "M5 12h14m-6-6l6 6-6 6",
  "arrow-left": "M19 12H5m6-6l-6 6 6 6",
  "arrow-up": "M12 19V5m-6 6l6-6 6 6",
  "arrow-down": "M12 5v14m-6-6l6 6 6-6",
  reset: "M4 12a8 8 0 101.7-4.9M4 4v4h4",
  lock: "M7 11V8a5 5 0 0110 0v3M5 11h14v9H5z",
  unlock: "M7 11V8a5 5 0 019.6-2M5 11h14v9H5z",
  map: "M9 4L3 6v14l6-2 6 2 6-2V4l-6 2-6-2zm0 0v14m6-12v14",
  passport: "M6 3h12v18H6zM12 14a3 3 0 100-6 3 3 0 000 6zm-3 4h6",
  play: "M7 5l12 7-12 7z",
  pause: "M8 5v14M16 5v14",
  step: "M6 5l9 7-9 7zM18 5v14",
  eye: "M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zm10 3a3 3 0 100-6 3 3 0 000 6z",
  spark: "M12 3v4m0 10v4M3 12h4m10 0h4M6 6l2.5 2.5m7 7L18 18M6 18l2.5-2.5m7-7L18 6",
  download: "M12 4v11m-5-5l5 5 5-5M5 20h14",
  share: "M12 15V4m-4 4l4-4 4 4M5 13v7h14v-7",
  flag: "M5 21V4h11l-2 4 2 4H5",
  plus: "M12 5v14M5 12h14",
  minus: "M5 12h14",
  "chevron-down": "M6 9l6 6 6-6",
};

export function Icon({ name, size = 18, ...rest }: { name: IconName; size?: number } & SVGProps<SVGSVGElement>) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...rest}
    >
      <path d={PATHS[name]} />
    </svg>
  );
}
