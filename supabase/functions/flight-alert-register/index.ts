import { createClient } from "npm:@supabase/supabase-js@2.57.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};
const BASE = "https://aeroapi.flightaware.com/aeroapi";
const SUPABASE_URL = Deno.env.get("SUPABASE_URL") ?? "";
const SERVICE_ROLE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const AEROAPI_KEY = Deno.env.get("AEROAPI_API_KEY") ?? Deno.env.get("AEROAPI_KEY") ?? "";
const WEBHOOK_SECRET = Deno.env.get("SONGA_FLIGHT_WEBHOOK_SECRET") ?? "";
const admin = SUPABASE_URL && SERVICE_ROLE
  ? createClient(SUPABASE_URL, SERVICE_ROLE, { auth: { persistSession: false } })
  : null;

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "method_not_allowed" }, 405);
  if (!admin || !AEROAPI_KEY || !WEBHOOK_SECRET) {
    return json({ error: "not_configured", message: "FlightAware alert registration needs the existing AeroAPI key and SONGA_FLIGHT_WEBHOOK_SECRET." }, 503);
  }

  const authorization = req.headers.get("Authorization") ?? "";
  const token = authorization.replace(/^Bearer\s+/i, "");
  if (!token) return json({ error: "unauthorized" }, 401);
  const { data: authData, error: authError } = await admin.auth.getUser(token);
  if (authError || !authData.user) return json({ error: "unauthorized" }, 401);

  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return json({ error: "invalid_json" }, 400); }

  const watchId = String(body.watchId ?? "");
  const ident = String(body.flightNumber ?? "").toUpperCase().replace(/\s+/g, "");
  const origin = String(body.origin ?? "").toUpperCase();
  const destination = String(body.destination ?? "").toUpperCase();
  const travelDate = String(body.travelDate ?? "");
  if (!/^[A-Z0-9]{2,8}$/.test(ident) || !/[A-Z]/.test(ident) || !/\d/.test(ident) ||
      !/^[A-Z0-9]{3,4}$/.test(origin) || !/^[A-Z0-9]{3,4}$/.test(destination) ||
      !/^\d{4}-\d{2}-\d{2}$/.test(travelDate) || !/^[0-9a-f-]{36}$/i.test(watchId)) {
    return json({ error: "invalid_request", message: "A valid watched flight, route and travel date are required." }, 400);
  }

  const { data: watch, error: watchError } = await admin.from("flight_watches")
    .select("id,user_id,active")
    .eq("id", watchId)
    .eq("user_id", authData.user.id)
    .eq("active", true)
    .maybeSingle();
  if (watchError || !watch) return json({ error: "watch_not_found", message: "The active flight watch could not be verified." }, 404);

  const flightKey = [ident, origin, destination, travelDate].join("|");
  const { data: existing } = await admin.from("songa_aeroapi_alert_registrations")
    .select("alert_id").eq("flight_key", flightKey).maybeSingle();
  if (existing?.alert_id) return json({ ok: true, registered: true, alreadyRegistered: true, alertId: existing.alert_id });

  const webhookUrl = `${SUPABASE_URL}/functions/v1/flight-alert-webhook?token=${encodeURIComponent(WEBHOOK_SECRET)}`;
  const headers = { "x-apikey": AEROAPI_KEY, "Content-Type": "application/json" };

  // FlightAware requires a default webhook destination before creating alerts.
  const endpointResponse = await fetch(`${BASE}/alerts/endpoint`, {
    method: "PUT",
    headers,
    body: JSON.stringify({ target_url: webhookUrl }),
    signal: AbortSignal.timeout(12000),
  });
  if (!endpointResponse.ok) {
    console.error("FlightAware alert endpoint registration failed", endpointResponse.status);
    return json({ error: "provider_endpoint_failed", message: "FlightAware did not accept Songa's alert destination." }, 502);
  }

  const alertResponse = await fetch(`${BASE}/alerts`, {
    method: "POST",
    headers,
    body: JSON.stringify({
      ident,
      origin,
      destination,
      start: travelDate,
      end: travelDate,
      max_weekly: 1000,
      events: { arrival: true, cancelled: true, departure: true, diverted: true },
      target_url: webhookUrl,
    }),
    signal: AbortSignal.timeout(12000),
  });
  const alertPayload = await alertResponse.json().catch(() => ({})) as Record<string, unknown>;
  if (!alertResponse.ok) {
    console.error("FlightAware alert creation failed", alertResponse.status);
    return json({ error: "provider_alert_failed", message: "FlightAware could not register an alert for this flight. The flight remains saved in Songa." }, 502);
  }

  const alertId = String(alertPayload.id ?? alertPayload.alert_id ?? (alertPayload.alert as Record<string, unknown> | undefined)?.id ?? "");
  if (!alertId) return json({ error: "provider_response_invalid", message: "FlightAware accepted the request but returned no alert identifier." }, 502);

  const { error: insertError } = await admin.from("songa_aeroapi_alert_registrations").insert({
    flight_key: flightKey,
    alert_id: alertId,
    flight_ident: ident,
    origin_code: origin,
    destination_code: destination,
    travel_date: travelDate,
  });
  if (insertError && insertError.code !== "23505") {
    console.error("Could not store FlightAware alert registration", insertError.code);
    return json({ error: "registration_store_failed", message: "FlightAware alert was created but Songa could not save its registration record." }, 500);
  }
  return json({ ok: true, registered: true, alertId });
});
