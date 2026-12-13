"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Catalog } from "@/content/catalog";
import { cn } from "@/lib/cn";
import { completedExhibitCount, isExhibitComplete, overallProgress, stampDate } from "@/lib/progress/derive";
import { MAX_NAME_LENGTH } from "@/lib/progress/schema";
import { getProgressStore } from "@/lib/progress/store";
import { progressActions, useHydrated, useProgress } from "@/lib/progress/hooks";
import {
  canvasToBlob,
  downloadBlob,
  renderSouvenir,
  shareBlob,
  souvenirFilename,
  type SouvenirData,
} from "@/lib/souvenir/render";
import { Button } from "@/components/ui/Button";
import { Feedback } from "@/components/ui/Feedback";
import { Icon } from "@/components/ui/Icon";
import { Motif } from "@/components/museum/Motif";
import { StampSeal } from "@/components/museum/StampSeal";

export function Passport({ catalog }: { catalog: Catalog }) {
  const progress = useProgress();
  const hydrated = useHydrated();
  const { exhibitsDone, exhibitsTotal, stamps, percent } = overallProgress(progress);
  const complete = hydrated && stamps === catalog.galleries.length;
  const storage = hydrated ? getProgressStore().status() : { persistent: true, recovered: false };

  return (
    <div className="space-y-16">
      {/* Cover */}
      <section aria-labelledby="passport-title" className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-end">
        <div>
          <p className="eyebrow">Explorer passport · No account · Stored only on this device</p>
          <h1 id="passport-title" className="mt-3 font-display text-[clamp(2.6rem,6vw,4.8rem)] leading-none text-ivory">
            {progress.visitorName && hydrated ? `${progress.visitorName}’s passport` : "Your Explorer Passport"}
          </h1>
          <p className="mt-4 max-w-2xl text-lg text-ivory-dim">
            Every gallery has a stamp. Complete its four exhibits to collect it — in any order, at your own pace.
          </p>
          <NameField key={hydrated ? "client" : "ssr"} initial={hydrated ? progress.visitorName : ""} ready={hydrated} />
        </div>
        <div className="flex items-center gap-5 rounded-[16px] border hairline bg-ink-900/70 p-6" aria-live="polite">
          <ProgressRing percent={hydrated ? percent : 0} />
          <dl className="space-y-1 text-sm">
            <div><dt className="inline text-ivory-mute">Exhibits </dt><dd className="inline font-mono text-ivory" data-testid="passport-exhibits">{hydrated ? exhibitsDone : 0} / {exhibitsTotal}</dd></div>
            <div><dt className="inline text-ivory-mute">Stamps </dt><dd className="inline font-mono text-ivory" data-testid="passport-stamps">{hydrated ? stamps : 0} / 10</dd></div>
            <div><dt className="inline text-ivory-mute">Galleries visited </dt><dd className="inline font-mono text-ivory">{hydrated ? Object.keys(progress.galleries).length : 0} / 10</dd></div>
          </dl>
        </div>
      </section>

      {hydrated && !storage.persistent && (
        <Feedback tone="warn" title="Progress can't be saved in this browser">
          Your browser is blocking local storage (private browsing or strict settings). You can still explore; progress will last until you close this tab.
        </Feedback>
      )}
      {hydrated && storage.recovered && (
        <Feedback tone="info" title="We repaired your saved progress">
          Some saved data was unreadable and has been reset. Everything that could be recovered is shown below.
        </Feedback>
      )}

      {/* Stamp pages: a two-page spread */}
      <section aria-labelledby="stamps-title">
        <h2 id="stamps-title" className="font-display text-3xl text-ivory">Stamps</h2>
        <div className="mt-6 grid overflow-hidden rounded-[18px] border hairline md:grid-cols-2">
          {[0, 1].map((page) => (
            <div key={page} className={cn("relative bg-[#141210] p-6 sm:p-8", page === 0 ? "md:border-r md:border-r-brass/30" : "border-t border-t-line md:border-t-0")}>
              <p className="eyebrow mb-6">Page {page + 1} · Wings {page === 0 ? "I–III" : "III–V"}</p>
              <ul className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-2 xl:grid-cols-3">
                {catalog.galleries.slice(page * 5, page * 5 + 5).map((g) => {
                  const date = hydrated ? stampDate(progress, g.id) : null;
                  const done = hydrated ? completedExhibitCount(progress, g.id) : 0;
                  return (
                    <li key={g.id} className="flex flex-col items-center text-center" data-stamp={g.id} data-earned={date !== null}>
                      <Link href={g.href} className="rounded-full">
                        <StampSeal gallery={g} earned={date !== null} date={date} size={132} />
                      </Link>
                      <p className="mt-2 text-sm text-ivory">{g.title}</p>
                      <p className="text-xs text-ivory-mute">{date !== null ? `“${g.stamp.motto}”` : `${done} of 4 exhibits`}</p>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* Exhibit log */}
      <section aria-labelledby="log-title">
        <h2 id="log-title" className="font-display text-3xl text-ivory">Exhibit log</h2>
        <p className="mt-1 text-sm text-ivory-mute">Revisit anything — completed exhibits can be replayed at any time.</p>
        <div className="mt-6 grid gap-x-10 gap-y-6 md:grid-cols-2">
          {catalog.galleries.map((g) => (
            <div key={g.id} style={{ ["--accent" as string]: g.accent }}>
              <h3 className="flex items-baseline gap-2 border-b hairline pb-2">
                <span className="font-mono text-xs text-accent">{String(g.number).padStart(2, "0")}</span>
                <Link href={g.href} className="font-display text-lg text-ivory hover:underline underline-offset-4">{g.title}</Link>
              </h3>
              <ul className="mt-2 space-y-1">
                {g.exhibits.map((e) => {
                  const done = hydrated && isExhibitComplete(progress, e.id);
                  const visited = hydrated && !!progress.exhibits[e.id];
                  return (
                    <li key={e.id}>
                      <Link href={e.href} className="flex items-center gap-3 rounded-md py-1 text-sm text-ivory-dim hover:text-ivory" data-log-exhibit={e.id} data-done={done}>
                        <span className={cn("flex h-5 w-5 shrink-0 items-center justify-center rounded-full border", done ? "border-accent bg-accent text-ink-950" : visited ? "border-accent/70" : "border-line")}>
                          {done && <Icon name="check" size={12} />}
                        </span>
                        <span className="flex-1">{e.title}</span>
                        <span className="text-xs text-ivory-mute">{done ? "Replay" : visited ? "Continue" : "Visit"}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <Souvenir catalog={catalog} complete={complete} />

      <ResetProgress />
    </div>
  );
}

function NameField({ initial, ready }: { initial: string; ready: boolean }) {
  const [value, setValue] = useState(initial);
  const [saved, setSaved] = useState(false);
  function save() {
    progressActions().setVisitorName(value);
    setSaved(true);
  }
  return (
    <form
      className="mt-6 flex max-w-md flex-wrap items-end gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        save();
      }}
    >
      <div className="min-w-[14rem] flex-1">
        <label htmlFor="visitor-name" className="block text-sm text-ivory-dim">
          Your name <span className="text-ivory-mute">(optional — for your souvenir)</span>
        </label>
        <input
          id="visitor-name"
          value={value}
          maxLength={MAX_NAME_LENGTH}
          autoComplete="off"
          disabled={!ready}
          onChange={(e) => {
            setValue(e.target.value);
            setSaved(false);
          }}
          onBlur={save}
          className="mt-1 h-11 w-full rounded-[10px] border border-line bg-ink-850 px-3 text-ivory placeholder:text-ivory-mute focus:border-brass"
          placeholder="e.g. Sam"
        />
      </div>
      <Button type="submit" variant="ghost" size="md" disabled={!ready}>
        Save
      </Button>
      <p className="w-full text-xs text-ivory-mute" aria-live="polite">
        {saved ? "Saved on this device." : "Never sent anywhere. Clearing your browser data removes it."}
      </p>
    </form>
  );
}

function ProgressRing({ percent }: { percent: number }) {
  const C = 2 * Math.PI * 34;
  return (
    <svg width="88" height="88" viewBox="0 0 88 88" role="img" aria-label={`${percent}% of the museum explored`} className="shrink-0">
      <circle cx="44" cy="44" r="34" fill="none" stroke="var(--color-ink-700)" strokeWidth="6" />
      <circle cx="44" cy="44" r="34" fill="none" stroke="var(--color-brass)" strokeWidth="6" strokeLinecap="round" strokeDasharray={`${(percent / 100) * C} ${C}`} transform="rotate(-90 44 44)" />
      <text x="44" y="50" textAnchor="middle" fontFamily="var(--font-display)" fontSize="20" fill="#F4EEE3">{percent}%</text>
    </svg>
  );
}

function Souvenir({ catalog, complete }: { catalog: Catalog; complete: boolean }) {
  const progress = useProgress();
  const hydrated = useHydrated();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const motifRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<string>("");
  const [canShare, setCanShare] = useState(false);
  const { exhibitsDone, exhibitsTotal } = overallProgress(progress);

  function data(): SouvenirData {
    return {
      name: progress.visitorName,
      exhibitsDone,
      exhibitsTotal,
      date: new Date(),
      stamps: catalog.galleries.map((g) => {
        const el = motifRef.current?.querySelector(`[data-souvenir-motif="${g.id}"] svg`);
        const svg = el ? el.outerHTML.replace("<svg", `<svg xmlns="http://www.w3.org/2000/svg" style="color:${g.accent}"`) : null;
        return { number: g.number, label: g.stamp.label, accent: g.accent, earned: stampDate(progress, g.id) !== null, motifSvg: svg };
      }),
    };
  }

  const key = hydrated ? `${progress.visitorName}|${exhibitsDone}|${Object.keys(progress.exhibits).length}` : "ssr";
  useEffect(() => {
    if (!hydrated || !canvasRef.current) return;
    void renderSouvenir(canvasRef.current, data());
    const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
    setCanShare(typeof nav.share === "function" && typeof nav.canShare === "function");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, hydrated]);

  async function download() {
    if (!canvasRef.current) return;
    const d = data();
    await renderSouvenir(canvasRef.current, d);
    downloadBlob(await canvasToBlob(canvasRef.current), souvenirFilename(d));
    setStatus("Souvenir downloaded as a PNG image.");
  }

  async function share() {
    if (!canvasRef.current) return;
    const d = data();
    await renderSouvenir(canvasRef.current, d);
    const result = await shareBlob(await canvasToBlob(canvasRef.current), souvenirFilename(d), "I explored The AI Museum — an independent, interactive exhibition about AI.");
    setStatus(result === "shared" ? "Shared." : result === "unsupported" ? "Sharing isn't supported in this browser — use Download instead." : "Sharing cancelled.");
  }

  return (
    <section aria-labelledby="souvenir-title" className="rounded-[18px] border hairline bg-ink-900/60 p-6 sm:p-10">
      <div className="grid gap-8 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] lg:items-center">
        <div>
          <p className="eyebrow">Souvenir</p>
          <h2 id="souvenir-title" className="mt-2 font-display text-3xl text-ivory">
            {complete ? "Your completion souvenir" : "Your journey card"}
          </h2>
          <p className="mt-3 text-ivory-dim">
            {complete
              ? "All ten stamps collected. Download your souvenir of completing The AI Museum, sized for sharing."
              : "A snapshot of your journey so far. Collect all ten stamps to turn it into a completion souvenir."}
          </p>
          <p className="mt-3 text-xs text-ivory-mute">
            A keepsake of a free, independent exhibition — not a qualification, certificate or official Anthropic credential.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button variant="primary" icon="download" onClick={download} disabled={!hydrated}>
              Download {complete ? "souvenir" : "journey card"}
            </Button>
            {canShare && (
              <Button variant="ghost" icon="share" onClick={share}>
                Share
              </Button>
            )}
          </div>
          <p className="mt-3 text-sm text-ok" aria-live="polite">{status}</p>
        </div>
        <div>
          <canvas
            ref={canvasRef}
            width={1200}
            height={630}
            className="aspect-[1200/630] w-full rounded-[10px] border hairline bg-ink-950"
            role="img"
            aria-label={hydrated ? `${complete ? "Completion souvenir" : "Explorer’s journey card"} preview for ${progress.visitorName || "a curious visitor"}: ${exhibitsDone} of ${exhibitsTotal} exhibits` : "Souvenir preview"}
          />
        </div>
      </div>
      <div ref={motifRef} hidden aria-hidden="true">
        {catalog.galleries.map((g) => (
          <span key={g.id} data-souvenir-motif={g.id}>
            <Motif id={g.motif} />
          </span>
        ))}
      </div>
    </section>
  );
}

function ResetProgress() {
  const ref = useRef<HTMLDialogElement>(null);
  const [done, setDone] = useState(false);
  return (
    <section aria-labelledby="reset-title" className="border-t hairline pt-8">
      <h2 id="reset-title" className="font-display text-xl text-ivory">Start afresh</h2>
      <p className="mt-1 max-w-xl text-sm text-ivory-mute">Clears every stamp, exhibit and your name from this device. This can&rsquo;t be undone.</p>
      <Button className="mt-4" variant="ghost" icon="reset" onClick={() => ref.current?.showModal()}>
        Reset my progress…
      </Button>
      {done && <p className="mt-3 text-sm text-ok" role="status">Progress reset. The museum is fresh again.</p>}
      <dialog
        ref={ref}
        aria-labelledby="reset-dialog-title"
        className="m-auto max-w-md rounded-[16px] border hairline bg-ink-900 p-0 text-ivory backdrop:bg-ink-950/80 backdrop:backdrop-blur-sm"
      >
        <form method="dialog" className="p-6">
          <h3 id="reset-dialog-title" className="font-display text-2xl">Reset all progress?</h3>
          <p className="mt-2 text-sm text-ivory-dim">All ten galleries will show as unvisited and your stamps will be removed.</p>
          <div className="mt-6 flex justify-end gap-3">
            <Button type="submit" variant="ghost" value="cancel" autoFocus>
              Keep my progress
            </Button>
            <Button
              type="button"
              variant="primary"
              className="bg-bad"
              onClick={() => {
                progressActions().reset();
                ref.current?.close();
                setDone(true);
              }}
            >
              Yes, reset everything
            </Button>
          </div>
        </form>
      </dialog>
    </section>
  );
}
