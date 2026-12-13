import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Sets the gallery's accent for every shared component inside it. */
export function GalleryTheme({ accent, children, className }: { accent: string; children: ReactNode; className?: string }) {
  return (
    <div data-accent className={cn("wall", className)} style={{ "--accent": accent } as CSSProperties}>
      {children}
    </div>
  );
}
