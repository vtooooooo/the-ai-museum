import { cn } from "@/lib/cn";

export function CodeBlock({ code, label, className }: { code: string; label?: string; className?: string }) {
  return (
    <figure className={cn("overflow-hidden rounded-[10px] border hairline bg-ink-950", className)}>
      {label && <figcaption className="eyebrow border-b hairline px-4 py-2">{label}</figcaption>}
      <pre className="overflow-x-auto px-4 py-3 font-mono text-[0.8rem] leading-relaxed text-ivory-dim">
        <code>{code}</code>
      </pre>
    </figure>
  );
}
