import { CHARACTERS } from "@/content/characters";
import type { CharacterId } from "@/content/types";
import { AtlasOrb } from "./AtlasOrb";

/**
 * Geometric portrait glyphs. Consistent style across the museum:
 * a circle head, shoulder arc, and one signature shape per character.
 */
export function CharacterGlyph({ id, size = 48, atlasLevel = 1 }: { id: CharacterId; size?: number; atlasLevel?: number }) {
  if (id === "atlas") return <AtlasOrb level={atlasLevel} size={size} />;
  if (id === "visitor" || id === "narrator") {
    return (
      <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true" className="shrink-0 text-ivory-mute">
        <circle cx="24" cy="24" r="22" fill="none" stroke="currentColor" strokeDasharray="2 4" />
        <path d="M17 24h14M24 17v14" stroke="currentColor" strokeWidth="1.2" />
      </svg>
    );
  }
  const c = CHARACTERS[id];
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      role="img"
      aria-label={`${c.name}, ${c.role} (fictional)`}
      className="shrink-0"
    >
      <circle cx="24" cy="24" r="23" fill="#1C1916" stroke={c.accent} strokeWidth="1.2" />
      <circle cx="24" cy="19" r="7.5" fill={c.accent} fillOpacity="0.9" />
      <path d="M10 41c2.5-8 8-11.5 14-11.5S35.5 33 38 41" fill={c.accent} fillOpacity="0.35" stroke={c.accent} strokeWidth="1" />
      {id === "maya" && <path d="M30 31h7v9h-7z M31.5 29.5h4" fill="none" stroke="#F4EEE3" strokeWidth="1.1" />}
      {id === "alex" && <path d="M18 18.5h4.5M25.5 18.5H30M22.5 18.5h3" fill="none" stroke="#0E0D0C" strokeWidth="1.4" strokeLinecap="round" />}
      {id === "sarah" && <path d="M14 35h20" fill="none" stroke="#F4EEE3" strokeWidth="1.2" strokeLinecap="round" />}
    </svg>
  );
}
