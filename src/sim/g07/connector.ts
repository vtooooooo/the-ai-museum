/**
 * g07-e1 The Universal Connector — bespoke integrations vs a shared protocol.
 * Bespoke: every app needs its own integration with every system (apps × systems).
 * MCP: each app implements a client once and each system a server once (apps + systems).
 */

export const APPS = [
  { id: "assistant", name: "Nova Assistant" },
  { id: "mobile", name: "Maintenance app" },
  { id: "dashboard", name: "Supervisor dashboard" },
] as const;

export const SYSTEMS = [
  { id: "inventory", name: "Inventory" },
  { id: "machines", name: "Machine database" },
  { id: "docs", name: "Handbook docs" },
  { id: "tickets", name: "Ticketing" },
] as const;

export type AppId = (typeof APPS)[number]["id"];
export type SystemId = (typeof SYSTEMS)[number]["id"];
export type Wiring = "bespoke" | "mcp";

export const BESPOKE_TOTAL = APPS.length * SYSTEMS.length;
export const MCP_TOTAL = APPS.length + SYSTEMS.length;

export const cableId = (app: AppId, sys: SystemId) => `${app}->${sys}`;

export interface Network {
  bespoke: string[];
  clients: AppId[];
  servers: SystemId[];
}

export const EMPTY_NETWORK: Network = { bespoke: [], clients: [], servers: [] };

export function connectBespoke(n: Network, app: AppId, sys: SystemId): Network {
  const id = cableId(app, sys);
  return n.bespoke.includes(id) ? n : { ...n, bespoke: [...n.bespoke, id] };
}

/** Finishes the remaining bespoke cables (offered after a few manual ones). */
export function connectAllBespoke(n: Network): Network {
  return { ...n, bespoke: APPS.flatMap((a) => SYSTEMS.map((s) => cableId(a.id, s.id))) };
}

export function addClient(n: Network, app: AppId): Network {
  return n.clients.includes(app) ? n : { ...n, clients: [...n.clients, app] };
}

export function addServer(n: Network, sys: SystemId): Network {
  return n.servers.includes(sys) ? n : { ...n, servers: [...n.servers, sys] };
}

export function integrationsBuilt(n: Network, w: Wiring): number {
  return w === "bespoke" ? n.bespoke.length : n.clients.length + n.servers.length;
}

/** Can `app` reach `sys` under this wiring? */
export function canReach(n: Network, w: Wiring, app: AppId, sys: SystemId): boolean {
  return w === "bespoke" ? n.bespoke.includes(cableId(app, sys)) : n.clients.includes(app) && n.servers.includes(sys);
}

/** Integrations that must be updated when one system changes its API. */
export function fixesAfterChange(w: Wiring, sys: SystemId, n: Network): number {
  if (w === "bespoke") return n.bespoke.filter((c) => c.endsWith(`->${sys}`)).length;
  return n.servers.includes(sys) ? 1 : 0;
}

export function isConnectorComplete(n: Network): boolean {
  return n.bespoke.length === BESPOKE_TOTAL && n.clients.length + n.servers.length === MCP_TOTAL;
}
