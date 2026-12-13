"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Checklist } from "@/components/ui/Checklist";
import { ChoiceChips } from "@/components/ui/ChoiceChips";
import { CodeBlock } from "@/components/ui/CodeBlock";
import { Disclosure } from "@/components/ui/Disclosure";
import { Feedback, StatusPill, type Tone } from "@/components/ui/Feedback";
import { SimLabel } from "@/components/ui/SimLabel";
import { Toggle } from "@/components/ui/Toggle";
import { useCompletion } from "@/lib/useCompletion";
import {
  callTool, CLIENT_CODE, getPrompt, isInspectorComplete, OUTCOME_NAMES, readResource, REQUIRED, RESOURCE_URIS, SERVER_CODE,
  SKU_ARGS, TOOL_SCHEMAS, type InspectorResult, type Outcome, type ResourceUri, type ToolName,
} from "@/sim/g07/inspector";
import type { ExhibitProps } from "../types";

type Panel = "tools" | "resources" | "prompts";
const TONE: Record<Outcome, Tone> = { ok: "ok", "validation-error": "warn", "not-found": "warn", "permission-denied": "bad" };

export default function ConnectionInspector({ onComplete }: ExhibitProps) {
  const [panel, setPanel] = useState<Panel>("tools");
  const [tool, setTool] = useState<ToolName>("check_stock");
  const [skuKind, setSkuKind] = useState<"string" | "number">("string");
  const [allowWrite, setAllowWrite] = useState(false);
  const [uri, setUri] = useState<ResourceUri>("docs://handbook/line-3");
  const [result, setResult] = useState<InspectorResult | null>(null);
  const [seen, setSeen] = useState<Outcome[]>([]);

  useCompletion(isInspectorComplete(seen), onComplete);

  function record(r: InspectorResult) {
    setResult(r);
    setSeen((s) => (s.includes(r.outcome) ? s : [...s, r.outcome]));
  }

  return (
    <div>
      <Checklist items={REQUIRED.map((o) => ({ label: OUTCOME_NAMES[o], done: seen.includes(o) }))} />

      <div className="mt-10 flex flex-wrap items-baseline justify-between gap-3">
        <p className="max-w-2xl text-lg text-ivory-dim">Before Nova&rsquo;s inventory server goes live, test it. Make it succeed — and make it fail in three different ways.</p>
        <div className="flex flex-wrap gap-3"><SimLabel kind="course" compact /><SimLabel kind="fictional" compact /></div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="min-w-0 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-xl text-ivory">Inspector · inventory server</h3>
            <StatusPill tone="ok">connected</StatusPill>
          </div>
          <ChoiceChips<Panel>
            legend="Primitive"
            value={panel}
            onChange={setPanel}
            options={[
              { value: "tools", label: "Tools" },
              { value: "resources", label: "Resources" },
              { value: "prompts", label: "Prompts" },
            ]}
          />

          {panel === "tools" && (
            <div className="space-y-4">
              <ChoiceChips<ToolName>
                legend="Tool"
                layout="stack"
                value={tool}
                onChange={setTool}
                options={(Object.keys(TOOL_SCHEMAS) as ToolName[]).map((t) => ({ value: t, label: <span className="font-mono">{TOOL_SCHEMAS[t].signature}</span>, description: TOOL_SCHEMAS[t].writes ? "Changes stock" : "Read-only" }))}
              />
              <pre className="overflow-x-auto rounded-[8px] bg-ink-900 p-3 font-mono text-xs text-ivory-dim" aria-label="Input schema">{TOOL_SCHEMAS[tool].schema}</pre>
              <ChoiceChips<"string" | "number">
                legend="Value for sku"
                value={skuKind}
                onChange={setSkuKind}
                options={[
                  { value: "string", label: <span className="font-mono">&quot;C200-BELT&quot;</span>, description: "text" },
                  { value: "number", label: <span className="font-mono">200</span>, description: "a number" },
                ]}
              />
              <Toggle label="This connection may use write tools" description="Off: the server is connected read-only." checked={allowWrite} onChange={setAllowWrite} />
              <Button variant="primary" icon="play" onClick={() => record(callTool(tool, SKU_ARGS[skuKind], allowWrite))}>Run call_tool</Button>
            </div>
          )}

          {panel === "resources" && (
            <div className="space-y-4">
              <p className="text-sm text-ivory-dim">Templated resource: <code className="font-mono text-accent">docs://handbook/{"{section}"}</code></p>
              <ChoiceChips<ResourceUri>
                legend="Resource URI"
                layout="stack"
                value={uri}
                onChange={setUri}
                options={RESOURCE_URIS.map((u) => ({ value: u, label: <span className="font-mono">{u}</span> }))}
              />
              <Button variant="primary" icon="play" onClick={() => record(readResource(uri))}>Run read_resource</Button>
            </div>
          )}

          {panel === "prompts" && (
            <div className="space-y-4">
              <p className="text-sm text-ivory-dim">list_prompts returns one prompt: <code className="font-mono text-accent">incident_summary(machine)</code></p>
              <Button variant="primary" icon="play" onClick={() => record(getPrompt("Line 3 conveyor"))}>Run get_prompt</Button>
            </div>
          )}
        </div>

        <div className="min-w-0 space-y-3 border-line/70 lg:border-l lg:pl-10" aria-live="polite">
          <p className="eyebrow">Response</p>
          {result ? (
            <>
              <pre className="overflow-x-auto rounded-[8px] bg-ink-900 p-3 font-mono text-xs text-ivory-mute">{"→ "}{result.request}</pre>
              <pre className="overflow-x-auto whitespace-pre-wrap break-words rounded-[8px] bg-ink-900 p-3 font-mono text-xs text-ivory">{"← "}{result.response}</pre>
              <Feedback tone={TONE[result.outcome]} title={OUTCOME_NAMES[result.outcome]}>{result.explanation}</Feedback>
            </>
          ) : (
            <p className="text-sm text-ivory-mute">Run a request to see the raw response.</p>
          )}
        </div>
      </div>

      {isInspectorComplete(seen) && (
        <Feedback className="mt-10" tone="ok" title="Four outcomes, four lessons">
          The schema caught a wrong type, the server reported missing data honestly, and permissions stopped a valid call that wasn&rsquo;t allowed. Now you know how this server behaves before a model ever relies on it.
        </Feedback>
      )}

      <Disclosure className="mt-12" summary="Look at the code behind this server">
        <div className="space-y-3">
          <SimLabel kind="course" compact />
          <p className="text-sm text-ivory-dim">Course-style Python: decorators turn functions into tools, resources and prompts; type hints and Field descriptions become the input schema you just tested.</p>
          <CodeBlock label="server.py" code={SERVER_CODE} />
          <CodeBlock label="client.py" code={CLIENT_CODE} />
        </div>
      </Disclosure>
    </div>
  );
}
