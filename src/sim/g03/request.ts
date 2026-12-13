/** g03-e1 Behind the Conversation — assemble a Messages-style request and see what comes back. */

export type ModelSlot = "haiku" | "sonnet" | "opus";
export type SystemSlot = "none" | "maintenance";
export type MessageSlot = "none" | "summarise";
export type MaxTokens = 20 | 400 | 1000;

export interface RequestSlots {
  model: ModelSlot | null;
  system: SystemSlot;
  message: MessageSlot;
  maxTokens: MaxTokens;
}

export const EMPTY_REQUEST: RequestSlots = { model: null, system: "none", message: "none", maxTokens: 400 };

export const MODEL_LABEL: Record<ModelSlot, string> = { haiku: "Haiku", sonnet: "Sonnet", opus: "Opus" };

export const SYSTEM_TEXT = "You are Nova's maintenance assistant. Summarise tickets as: Asset, Issue, Next step, Priority.";
export const MESSAGE_TEXT = "Summarise ticket #4471: Press line 3 hydraulic pump. Pressure drops under load since Monday. Seal kit in stock. Planned stop Thursday.";

/** The request body as the application would send it (illustrative shape). */
export function buildRequest(s: RequestSlots): Record<string, unknown> {
  const body: Record<string, unknown> = {};
  if (s.model) body.model = `<${MODEL_LABEL[s.model].toLowerCase()} model id>`;
  body.max_tokens = s.maxTokens;
  if (s.system !== "none") body.system = SYSTEM_TEXT;
  body.messages = s.message === "none" ? [] : [{ role: "user", content: MESSAGE_TEXT }];
  return body;
}

export type StopReason = "end_turn" | "max_tokens";

export type RequestResult =
  | { ok: false; status: 400; error: string; hint: string }
  | { ok: true; status: 200; stopReason: StopReason; text: string; usage: { input_tokens: number; output_tokens: number } };

const PLAIN_ANSWER =
  "Ticket #4471 concerns the hydraulic pump on press line 3, which has been losing pressure under load since Monday. A worn seal is the likely cause. The seal kit is in stock, so the replacement can be done during Thursday's planned stop. Treat it as high priority to avoid an unplanned shutdown.";
const STRUCTURED_ANSWER =
  "Asset: Press line 3 hydraulic pump. Issue: Pressure drops under load since Monday (likely worn seal). Next step: Replace seal kit (in stock) at Thursday's planned stop. Priority: High.";

/** Illustrative token counts: deterministic functions of the request. */
export function inputTokens(s: RequestSlots): number {
  return 8 + (s.system !== "none" ? 24 : 0) + (s.message !== "none" ? 38 : 0);
}

export function naturalOutputTokens(s: RequestSlots): number {
  return s.system !== "none" ? 52 : 74;
}

export function sendRequest(s: RequestSlots): RequestResult {
  if (!s.model) return { ok: false, status: 400, error: "model: field required", hint: "Every request must say which model should answer." };
  if (s.message === "none") return { ok: false, status: 400, error: "messages: at least one message is required", hint: "There is nothing for the model to respond to." };
  const full = s.system !== "none" ? STRUCTURED_ANSWER : PLAIN_ANSWER;
  const natural = naturalOutputTokens(s);
  const usageIn = inputTokens(s);
  if (s.maxTokens < natural) {
    const words = full.split(" ");
    const kept = Math.max(1, Math.floor((words.length * s.maxTokens) / natural));
    return { ok: true, status: 200, stopReason: "max_tokens", text: words.slice(0, kept).join(" "), usage: { input_tokens: usageIn, output_tokens: s.maxTokens } };
  }
  return { ok: true, status: 200, stopReason: "end_turn", text: full, usage: { input_tokens: usageIn, output_tokens: natural } };
}

export type Observed = "success" | "error" | "truncated";

export function classify(r: RequestResult): Observed {
  if (!r.ok) return "error";
  return r.stopReason === "max_tokens" ? "truncated" : "success";
}

export function isRequestComplete(seen: readonly Observed[]): boolean {
  return seen.includes("success") && (seen.includes("error") || seen.includes("truncated"));
}
