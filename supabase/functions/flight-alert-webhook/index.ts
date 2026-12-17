import { createClient } from "npm:@supabase/supabase-js@2.57.4";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL") ?? "";
const SERVICE_ROLE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const WEBHOOK_SECRET = Deno.env.get("SONGA_FLIGHT_WEBHOOK_SECRET") ?? "";
const admin = SUPABASE_URL && SERVICE_ROLE
  ? createClient(SUPABASE_URL, SERVICE_ROLE, { auth: { persistSession: false } })
  : null;

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
}
function record(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : {};
}
function firstString(...values: unknown[]): string {
  for (const value of values) if (typeof value === "string" && value.trim()) return value.trim();
  return "";
}
function safeEvent(value: string): string {
  return value.replace(/[_-]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 80) || "status update";
}
async function digest(value: string): Promise<string> {
  const bytes = new TextEncoder().encode(value);
  const hash = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(hash)).map(x => x.toString(16).padStart(2, "0")).join("");
}

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") return json({ error: "method_not_allowed" }, 405);
  if (!admin || !WEBHOOK_SECRET) return json({ error: "not_configured" }, 503);
  const supplied = new URL(req.url).searchParams.get("token") ?? "";
  if (!supplied || supplied !== WEBHOOK_SECRET) return json({ error: "unauthorized" }, 401);

  let payload: unknown;
  try { payload = await req.json(); } catch { return json({ error: "invalid_json" }, 400); }
  const root = record(payload);
  const flight = record(root.flight);
  const ident = firstString(root.ident, root.ident_iata, root.flight_ident, flight.ident, flight.ident_iata, flight.flight_number);
  const rawEvent = firstString(root.event, root.event_type, root.alert_type, root.type, flight.event, flight.status, root.status);
  const event = safeEvent(rawEvent);
  const departureDelay = Number(flight.departure_delay ?? root.departure_delay ?? 0);
  const arrivalDelay = Number(flight.arrival_delay ?? root.arrival_delay ?? 0);
  const delayMinutes = Math.max(0, Math.round(Math.max(departureDelay, arrivalDelay) / 60));
  const sourceTimestamp = firstString(root.timestamp, root.updated, root.created, flight.updated, flight.timestamp);
  const parsedTimestamp = sourceTimestamp && !Number.isNaN(Date.parse(sourceTimestamp)) ? new Date(sourceTimestamp).toISOString() : null;
  const routeOrigin = firstString(root.origin, record(flight.origin).code_iata, record(flight.origin).code);
  const routeDestination = firstString(root.destination, record(flight.destination).code_iata, record(flight.destination).code);
  const alertId = firstString(root.alert_id, root.id);
  const title = `${ident ? "Flight " + ident : "Flight update"} · ${event}`;
  const message = `FlightAware AeroAPI reported ${event}.${delayMinutes ? " Provider-reported delay: " + delayMinutes + " minutes." : ""} Check the latest flight details and confirm operational instructions with the airline.`;
  const uniqueKey = await digest([alertId, ident, event, parsedTimestamp ?? JSON.stringify(root)].join("|"));

  const { error } = await admin.from("songa_live_announcements").upsert({
    event_type: "flight",
    title: title.slice(0, 160),
    message: message.slice(0, 600),
    flight_ident: ident || null,
    source: "FlightAware AeroAPI",
    source_timestamp: parsedTimestamp,
    unique_key: uniqueKey,
    metadata: { event, origin: routeOrigin, destination: routeDestination, alert_id: alertId || null },
  }, { onConflict: "unique_key", ignoreDuplicates: true });

  if (error) {
    console.error("Could not persist FlightAware announcement", error.code);
    return json({ error: "persist_failed" }, 500);
  }
  return json({ ok: true });
});
