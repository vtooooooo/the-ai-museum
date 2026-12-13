import { CHARACTERS } from "@/content/characters";
import type { StoryLine } from "@/content/types";
import { CharacterGlyph } from "./CharacterGlyph";

/**
 * The gallery's scene: a short, overheard conversation at Nova Industries. No panel, no skip button —
 * a few lines that set up the problem the exhibits let you solve. Characters are introduced in passing,
 * only when they appear.
 */
export function Encounter({ setting, lines, atlasLevel }: { setting: string; lines: StoryLine[]; atlasLevel: number }) {
  const seen = new Set<string>();
  return (
    <figure aria-label="The scene" className="max-w-3xl">
      <figcaption className="text-sm italic text-ivory-mute">{setting}</figcaption>
      <ol className="mt-8 space-y-7">
        {lines.map((line, i) => {
          const delay = { animationDelay: `${150 + i * 220}ms` };
          if (line.speaker === "narrator" || line.speaker === "visitor") {
            return (
              <li key={i} className="animate-rise font-display text-xl italic leading-snug text-accent sm:text-2xl" style={delay}>
                {line.text}
              </li>
            );
          }
          const first = !seen.has(line.speaker);
          seen.add(line.speaker);
          const c = CHARACTERS[line.speaker];
          return (
            <li key={i} className="flex animate-rise items-start gap-4" style={delay}>
              <CharacterGlyph id={line.speaker} size={40} atlasLevel={atlasLevel} />
              <div>
                <p className="text-sm">
                  <span className="font-semibold text-ivory">{c.name}</span>
                  {first && <span className="text-ivory-mute">, {c.intro}</span>}
                </p>
                <blockquote className="mt-1 text-lg leading-relaxed text-ivory-dim sm:text-xl">{line.text}</blockquote>
              </div>
            </li>
          );
        })}
      </ol>
    </figure>
  );
}
