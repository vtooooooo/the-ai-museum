/**
 * g07-e4 The Connection Inspector — test an MCP server's tools, resources and prompts,
 * and see how schemas, missing data and permissions produce different outcomes.
 */

export type Outcome = "ok" | "validation-error" | "not-found" | "permission-denied";

export const OUTCOME_NAMES: Record<Outcome, string> = {
  ok: "Success",
  "validation-error": "Validation error",
  "not-found": "Resource not found",
  "permission-denied": "Permission denied",
};

export const STOCK: Record<string, number> = { "C200-BELT": 37, "M12-BOLT": 410 };

export type ToolName = "check_stock" | "reserve_part";

export const TOOL_SCHEMAS: Record<ToolName, { signature: string; writes: boolean; schema: string }> = {
  check_stock: { signature: "check_stock(sku: str)", writes: false, schema: '{ "sku": { "type": "string", "description": "Part SKU" } }' },
  reserve_part: { signature: "reserve_part(sku: str, qty: int)", writes: true, schema: '{ "sku": { "type": "string" }, "qty": { "type": "integer", "minimum": 1 } }' },
};

export type SkuArg = { kind: "string"; value: "C200-BELT" } | { kind: "number"; value: 200 };

export const SKU_ARGS: Record<"string" | "number", SkuArg> = {
  string: { kind: "string", value: "C200-BELT" },
  number: { kind: "number", value: 200 },
};

export interface InspectorResult {
  outcome: Outcome;
  request: string;
  response: string;
  explanation: string;
}

export function callTool(tool: ToolName, sku: SkuArg, allowWrite: boolean): InspectorResult {
  const argJson = sku.kind === "string" ? `"${sku.value}"` : String(sku.value);
  const request = `call_tool("${tool}", { "sku": ${argJson}${tool === "reserve_part" ? ', "qty": 2' : ""} })`;
  if (sku.kind !== "string") {
    return {
      outcome: "validation-error",
      request,
      response: '{ "isError": true, "error": "sku: Input should be a valid string (got integer 200)" }',
      explanation: "The type hint said str, so the generated schema rejected a number before your function ran.",
    };
  }
  if (TOOL_SCHEMAS[tool].writes && !allowWrite) {
    return {
      outcome: "permission-denied",
      request,
      response: '{ "isError": true, "error": "reserve_part requires write access; this connection is read-only" }',
      explanation: "The call was well-formed, but this connection isn't authorised to change stock. Valid is not the same as allowed.",
    };
  }
  if (tool === "reserve_part") {
    return {
      outcome: "ok",
      request,
      response: `{ "content": [{ "type": "text", "text": "Reserved 2 × ${sku.value}. Remaining: ${STOCK[sku.value]! - 2}" }] }`,
      explanation: "Write access was granted, so the reservation went through. Stock really changed.",
    };
  }
  return {
    outcome: "ok",
    request,
    response: `{ "content": [{ "type": "text", "text": "{\\"sku\\": \\"${sku.value}\\", \\"in_stock\\": ${STOCK[sku.value]}}" }] }`,
    explanation: "Valid input, read-only tool: the server returned live data.",
  };
}

export const HANDBOOK: Record<string, string> = {
  "line-3": "Line 3 conveyor: lock out power before replacing belts. Torque guide pins to 12 Nm.",
};

export const RESOURCE_URIS = ["docs://handbook/line-3", "docs://handbook/line-9"] as const;
export type ResourceUri = (typeof RESOURCE_URIS)[number];

export function readResource(uri: ResourceUri): InspectorResult {
  const section = uri.split("/").pop()!;
  const text = HANDBOOK[section];
  const request = `read_resource("${uri}")`;
  if (!text) {
    return {
      outcome: "not-found",
      request,
      response: `{ "error": "Resource not found: ${uri}" }`,
      explanation: "The template docs://handbook/{section} matched, but there is no section line-9. The app should handle that, not invent content.",
    };
  }
  return {
    outcome: "ok",
    request,
    response: `{ "contents": [{ "uri": "${uri}", "mimeType": "text/plain", "text": "${text}" }] }`,
    explanation: "The app can now inject this text into the conversation as context.",
  };
}

export function getPrompt(machine: string): InspectorResult {
  return {
    outcome: "ok",
    request: `get_prompt("incident_summary", { "machine": "${machine}" })`,
    response: `{ "messages": [{ "role": "user", "content": "Summarise the latest incident on ${machine}: cause, impact, fix, and follow-up owner." }] }`,
    explanation: "A reusable, parameterised prompt: the user picks it, the server fills it in.",
  };
}

export const REQUIRED: Outcome[] = ["ok", "validation-error", "not-found", "permission-denied"];

export function isInspectorComplete(seen: readonly Outcome[]): boolean {
  return REQUIRED.every((o) => seen.includes(o));
}

/** Course-style server code, shown as an optional deeper layer. */
export const SERVER_CODE = `from mcp.server.fastmcp import FastMCP
from pydantic import Field

mcp = FastMCP("inventory")

@mcp.tool()
def check_stock(sku: str = Field(description="Part SKU")) -> dict:
    """Read the quantity in stock for a part SKU."""
    return {"sku": sku, "in_stock": db.qty(sku)}

@mcp.resource("docs://handbook/{section}")
def handbook(section: str) -> str:
    return docs.read(section)

@mcp.prompt()
def incident_summary(machine: str) -> str:
    return f"Summarise the latest incident on {machine}: ..."`;

export const CLIENT_CODE = `tools = await session.list_tools()
result = await session.call_tool("check_stock", {"sku": "C200-BELT"})
doc = await session.read_resource("docs://handbook/line-3")
prompts = await session.list_prompts()
prompt = await session.get_prompt("incident_summary", {"machine": "Line 3"})`;
