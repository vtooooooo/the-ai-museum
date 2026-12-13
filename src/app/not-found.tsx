import { ButtonLink } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-3xl flex-col items-start px-4 py-24 sm:px-6">
      <p className="eyebrow">404 · Room not found</p>
      <h1 className="mt-4 font-display text-5xl leading-tight text-ivory">This room is not part of the collection.</h1>
      <p className="mt-4 text-lg text-ivory-dim">
        The link may be mistyped, or the exhibit may have moved. The map shows every gallery that&rsquo;s open.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <ButtonLink href="/map" variant="primary" icon="map">Open the museum map</ButtonLink>
        <ButtonLink href="/" variant="ghost">Back to the entrance</ButtonLink>
      </div>
    </div>
  );
}
