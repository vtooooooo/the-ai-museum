/**
 * g07-e2 Follow the Signal — one MCP round trip, message by message.
 * Messages are simplified JSON-RPC-style illustrations, not wire-exact.
 */

export type Party = "host" | "client" | "server" | "system";
export type Transport = "stdio" | "http";

export const PARTIES: { id: Party; name: string; sub: string }[] = [
  { id: "host", name: "Host app", sub: "Nova Assistant, with Claude" },
  { id: "client", name: "MCP client", sub: "Inside the host" },
  { id: "server", name: "MCP server", sub: "Inventory server" },
  { id: "system", name: "Inventory", sub: "The real system" },
];

export const TRANSPORTS: Record<Transport, { name: string; detail: string }> = {
  stdio: { name: "stdio", detail: "Server runs as a local process; messages travel over standard input/output." },
  http: { name: "HTTP", detail: "Server runs remotely; messages travel over HTTP." },
};

export const TOOL_LIST = [
  { name: "check_stock", description: "Read the quantity in stock for a part SKU.", correct: true },
  { name: "reserve_part", description: "Reserve units of a part for a work order (changes stock).", correct: false },
  { name: "create_ticket", description: "Open a maintenance ticket.", correct: false },
] as const;

export type ToolName = (typeof TOOL_LIST)[number]["name"];

export interface Step {
  id: string;
  from: Party;
  to: Party;
  title: string;
  message: string;
  /** Step requires the visitor to choose the tool before it can be sent. */
  choice?: boolean;
}

export const QUESTION = "Do we have spare conveyor belts for line 3? Part C200-BELT.";

export const STEPS: Step[] = [
  { id: "init", from: "client", to: "server", title: "Initialise the connection", message: '{ "method": "initialize", "params": { "client": "nova-assistant" } }' },
  { id: "init-ok", from: "server", to: "client", title: "Server describes its capabilities", message: '{ "result": { "capabilities": { "tools": {}, "resources": {} } } }' },
  { id: "list", from: "client", to: "server", title: "Discover tools (list_tools)", message: '{ "method": "tools/list" }' },
  { id: "list-ok", from: "server", to: "client", title: "Server returns three tools", message: '{ "result": { "tools": ["check_stock", "reserve_part", "create_ticket"] } }' },
  { id: "ask", from: "host", to: "client", title: "Maya asks; Claude chooses a tool", message: `"${QUESTION}"`, choice: true },
  { id: "call", from: "client", to: "server", title: "Call the tool (call_tool)", message: '{ "method": "tools/call", "params": { "name": "check_stock", "arguments": { "sku": "C200-BELT" } } }' },
  { id: "query", from: "server", to: "system", title: "Server queries the real system", message: "SELECT qty FROM stock WHERE sku = 'C200-BELT'" },
  { id: "rows", from: "system", to: "server", title: "System returns data", message: "qty = 37" },
  { id: "result", from: "server", to: "client", title: "Tool result", message: '{ "result": { "content": [{ "type": "text", "text": "{\\"sku\\": \\"C200-BELT\\", \\"in_stock\\": 37}" }] } }' },
  { id: "answer", from: "client", to: "host", title: "Claude answers Maya", message: '"Yes — 37 C200 belts are in stock."' },
];

export const CHOICE_STEP = STEPS.findIndex((s) => s.choice);

export function judgeTool(name: ToolName): { ok: boolean; message: string } {
  if (name === "check_stock") return { ok: true, message: "Right tool: the question is a read — how many are there?" };
  if (name === "reserve_part") return { ok: false, message: "That would change stock. Maya only asked whether parts exist — reading is enough." };
  return { ok: false, message: "A ticket doesn't answer the question. Which tool reads stock?" };
}

/** Can the visitor send the step at `index`, given the tool chosen so far? */
export function canSend(index: number, chosen: ToolName | null): boolean {
  if (index >= STEPS.length) return false;
  if (index === CHOICE_STEP) return chosen === "check_stock";
  return true;
}

export function isSignalComplete(sent: number, transportsSeen: readonly Transport[]): boolean {
  return sent >= STEPS.length && transportsSeen.includes("stdio") && transportsSeen.includes("http");
}
