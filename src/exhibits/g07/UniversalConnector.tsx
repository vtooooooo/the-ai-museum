"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Checklist } from "@/components/ui/Checklist";
import { ChoiceChips } from "@/components/ui/ChoiceChips";
import { Feedback } from "@/components/ui/Feedback";
import { SimLabel } from "@/components/ui/SimLabel";
import { cn } from "@/lib/cn";
import { useCompletion } from "@/lib/useCompletion";
import {
  addClient, addServer, APPS, BESPOKE_TOTAL, canReach, cableId, connectAllBespoke, connectBespoke, EMPTY_NETWORK,
  fixesAfterChange, integrationsBuilt, isConnectorComplete, MCP_TOTAL, SYSTEMS, type AppId, type Network, type Wiring,
} from "@/sim/g07/connector";
import type { ExhibitProps } from "../types";

const H = 288;
const W = 200;
const appY = (i: number) => (H * (i + 0.5)) / APPS.length;
const sysY = (i: number) => (H * (i + 0.5)) / SYSTEMS.length;

export default function UniversalConnector({ onComplete }: ExhibitProps) {
  const [wiring, setWiring] = useState<Wiring>("bespoke");
  const [net, setNet] = useState<Network>(EMPTY_NETWORK);
  const [selectedApp, setSelectedApp] = useState<AppId | null>(null);
  const [changed, setChanged] = useState<Wiring[]>([]);

  const bespokeDone = net.bespoke.length === BESPOKE_TOTAL;
  const mcpDone = net.clients.length + net.servers.length === MCP_TOTAL;
  useCompletion(isConnectorComplete(net), onComplete);

  const built = integrationsBuilt(net, wiring);
  const total = wiring === "bespoke" ? BESPOKE_TOTAL : MCP_TOTAL;
  const complete = wiring === "bespoke" ? bespokeDone : mcpDone;

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_16rem]">
        <div className="space-y-3">
          <p className="text-ivory-dim">Three of Nova&rsquo;s apps need to reach four business systems. Wire them up one way, then the other — and count what you&rsquo;d have to maintain.</p>
          <ChoiceChips<Wiring>
            legend="Wiring"
            value={wiring}
            onChange={(w) => { setWiring(w); setSelectedApp(null); }}
            options={[
              { value: "bespoke", label: "Custom integrations", description: "Each app talks to each system its own way" },
              { value: "mcp", label: "Model Context Protocol", description: "One client per app, one server per system" },
            ]}
          />
        </div>
        <Checklist
          items={[
            { label: `Build all ${BESPOKE_TOTAL} custom integrations`, done: bespokeDone },
            { label: `Connect everything through MCP (${MCP_TOTAL})`, done: mcpDone },
          ]}
        />
      </div>

      <div className="rounded-[14px] border hairline bg-ink-950 p-4 sm:p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <p className="eyebrow">Switchboard · {wiring === "bespoke" ? "custom" : "MCP"}</p>
          <p className="font-mono text-sm text-ivory" aria-live="polite">Integrations to maintain: <span className="text-accent">{built}</span> / {total}</p>
        </div>

        <div className="grid grid-cols-[minmax(0,1fr)_minmax(3rem,1fr)_minmax(0,1fr)] gap-2 sm:gap-4">
          {/* Apps */}
          <div className="relative" style={{ height: H }}>
            {APPS.map((a, i) => {
              const on = wiring === "bespoke" ? selectedApp === a.id : net.clients.includes(a.id);
              return (
                <button key={a.id} type="button" style={{ top: appY(i) - 28 }}
                  aria-pressed={wiring === "bespoke" ? selectedApp === a.id : undefined}
                  aria-label={wiring === "bespoke" ? `Select ${a.name}` : on ? `${a.name}: MCP client added` : `Add an MCP client to ${a.name}`}
                  onClick={() => (wiring === "bespoke" ? setSelectedApp(selectedApp === a.id ? null : a.id) : setNet((n) => addClient(n, a.id)))}
                  className={cn("absolute inset-x-0 flex h-14 flex-col items-center justify-center rounded-[10px] border px-1.5 text-center text-xs leading-tight transition-colors sm:text-sm",
                    on ? "border-accent bg-accent-soft text-ivory" : "border-line text-ivory-dim hover:text-ivory")}>
                  {a.name}
                  {wiring === "mcp" && on && <span className="font-mono text-[10px] text-accent">client</span>}
                </button>
              );
            })}
          </div>

          {/* Cables */}
          <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="h-full w-full text-accent" style={{ height: H }} aria-hidden="true">
            {wiring === "bespoke"
              ? APPS.flatMap((a, i) =>
                  SYSTEMS.map((s, j) =>
                    net.bespoke.includes(cableId(a.id, s.id)) ? (
                      <path key={cableId(a.id, s.id)} d={`M0 ${appY(i)} C ${W / 2} ${appY(i)}, ${W / 2} ${sysY(j)}, ${W} ${sysY(j)}`}
                        fill="none" stroke="currentColor" strokeOpacity={0.75} strokeWidth={1.6} vectorEffect="non-scaling-stroke" />
                    ) : null,
                  ),
                )
              : (
                <g>
                  {APPS.map((a, i) => net.clients.includes(a.id) && (
                    <line key={a.id} x1={0} y1={appY(i)} x2={W / 2} y2={H / 2} stroke="currentColor" strokeWidth={2} vectorEffect="non-scaling-stroke" />
                  ))}
                  {SYSTEMS.map((s, j) => net.servers.includes(s.id) && (
                    <line key={s.id} x1={W / 2} y1={H / 2} x2={W} y2={sysY(j)} stroke="currentColor" strokeWidth={2} vectorEffect="non-scaling-stroke" />
                  ))}
                  <circle cx={W / 2} cy={H / 2} r={16} className="fill-ink-900" stroke="currentColor" strokeWidth={2} vectorEffect="non-scaling-stroke" />
                </g>
              )}
            {/* travelling signal on completed networks */}
            {complete && <circle r={4} className="fill-accent motion-reduce:hidden"><animateMotion dur="2.4s" repeatCount="indefinite" path={wiring === "mcp" ? `M0 ${appY(0)} L ${W / 2} ${H / 2} L ${W} ${sysY(0)}` : `M0 ${appY(0)} C ${W / 2} ${appY(0)}, ${W / 2} ${sysY(0)}, ${W} ${sysY(0)}`} /></circle>}
          </svg>

          {/* Systems */}
          <div className="relative" style={{ height: H }}>
            {SYSTEMS.map((s, j) => {
              const app = APPS.find((a) => a.id === selectedApp);
              const linked = wiring === "bespoke" ? !!app && canReach(net, "bespoke", app.id, s.id) : net.servers.includes(s.id);
              return (
                <button key={s.id} type="button" style={{ top: sysY(j) - 28 }}
                  disabled={wiring === "bespoke" && !app}
                  aria-label={wiring === "bespoke" ? (app ? `Connect ${app.name} to ${s.name}` : `${s.name} (select an app first)`) : linked ? `${s.name}: MCP server added` : `Wrap ${s.name} in an MCP server`}
                  onClick={() => (wiring === "bespoke" ? app && setNet((n) => connectBespoke(n, app.id, s.id)) : setNet((n) => addServer(n, s.id)))}
                  className={cn("absolute inset-x-0 flex h-14 flex-col items-center justify-center rounded-[10px] border px-1.5 text-center text-xs leading-tight transition-colors disabled:opacity-60 sm:text-sm",
                    linked ? "border-accent bg-accent-soft text-ivory" : "border-line text-ivory-dim enabled:hover:text-ivory")}>
                  {s.name}
                  {wiring === "mcp" && linked && <span className="font-mono text-[10px] text-accent">server</span>}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-3 border-t hairline pt-4">
          {wiring === "bespoke" && !bespokeDone && net.bespoke.length >= 3 && (
            <Button size="sm" variant="secondary" onClick={() => setNet(connectAllBespoke)}>Connect the rest for me</Button>
          )}
          {wiring === "bespoke" && !bespokeDone && net.bespoke.length < 3 && (
            <p className="text-sm text-ivory-mute">{selectedApp ? "Now choose a system to connect it to." : "Select an app, then a system. Build at least three by hand."}</p>
          )}
          {complete && (
            <Button size="sm" variant="ghost" icon="alert" onClick={() => setChanged((c) => (c.includes(wiring) ? c : [...c, wiring]))}>Inventory changes its API</Button>
          )}
        </div>
      </div>

      {changed.includes(wiring) && (
        <Feedback tone={wiring === "bespoke" ? "bad" : "ok"} title={`${fixesAfterChange(wiring, "inventory", net)} integration${fixesAfterChange(wiring, "inventory", net) === 1 ? "" : "s"} to update`}>
          {wiring === "bespoke"
            ? "Every app had its own code for Inventory, so every app breaks. Multiply that by every system that ever changes."
            : "Only the Inventory server changes. The apps keep speaking the same protocol and never notice."}
        </Feedback>
      )}
      {bespokeDone && mcpDone && (
        <Feedback tone="ok" title={`${BESPOKE_TOTAL} versus ${MCP_TOTAL}`}>
          Custom wiring grows as apps × systems. A shared protocol grows as apps + systems. Add a fourth app and the gap widens: 16 versus 8.
        </Feedback>
      )}
      <SimLabel kind="illustrative" compact />
    </div>
  );
}
