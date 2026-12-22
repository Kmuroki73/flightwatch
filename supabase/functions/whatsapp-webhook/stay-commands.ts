import type { SupabaseClient } from "npm:@supabase/supabase-js@2.57.4";

export function parseStayCommand(text: string): { kind: "search" | "stays" | "flights" | "track"; query: string } | null {
  const input = text.trim();
  if (/^MY\s+STAYS$/i.test(input)) return { kind: "stays", query: "" };
  if (/^MY\s+FLIGHTS$/i.test(input)) return { kind: "flights", query: "" };
  const search = input.match(/^STAYS(?:\s+(.+))?$/i);
  if (search) return { kind: "search", query: (search[1] || "").trim().slice(0, 80) };
  const track = input.match(/^TRACK\s+([A-Z]{1,3})\s*-?\s*(\d{1,4}[A-Z]?)$/i);
  if (track) return { kind: "track", query: (track[1] + track[2]).toUpperCase() };
  return null;
}

export async function stayCommandReply(
  command: NonNullable<ReturnType<typeof parseStayCommand>>,
  phone: string,
  db: SupabaseClient,
): Promise<{ reply: string; userId?: string }> {
  if (command.kind === "track") {
    return { reply: "Open this flight in Songa to check its status and choose tracking: https://songa.co.ke/flights/search?flight=" + encodeURIComponent(command.query) + "\nUpdates depend on the available flight data and your notification preferences." };
  }
  if (command.kind === "search") {
    const q = command.query.replace(/[%_\\]/g, " ").trim();
    const fields = "id,slug,title,city,county,neighborhood,currency,nightly_rate,rental_period";
    const base = () => db.from("songa_homes").select(fields).eq("status", "published").eq("available", true);
    const results = q
      ? await Promise.all(["city", "county", "neighborhood"].map(field => base().ilike(field, "%" + q + "%").limit(5)))
      : [await base().order("created_at", { ascending: false }).limit(5)];
    if (results.some(r => r.error)) throw new Error("Stay search is temporarily unavailable.");
    const unique = new Map<string, Record<string, unknown>>();
    for (const result of results) for (const row of result.data ?? []) unique.set(String(row.id), row);
    const rows = [...unique.values()].slice(0, 5);
    if (!rows.length) return { reply: "No matching stays found. Try STAYS followed by another town, or browse https://songa.co.ke/homes" };
    const lines = rows.map(row => "• " + row.title + " · " + [row.neighborhood, row.city].filter(Boolean).join(", ") +
      (row.nightly_rate ? " · " + (row.currency || "KES") + " " + row.nightly_rate + " / " + (row.rental_period || "night") : "") +
      "\nhttps://songa.co.ke/homes/" + encodeURIComponent(String(row.slug || row.id)));
    return { reply: "Songa stays\n" + lines.join("\n\n") + "\n\nOpen a listing to request a stay or message its host." };
  }
  const { data: link, error: linkError } = await db.from("whatsapp_connections")
    .select("user_id").eq("phone_e164", phone).eq("status", "verified").maybeSingle();
  if (linkError) throw new Error("Your Songa account could not be loaded.");
  if (!link?.user_id) return { reply: "Link this number to your Songa account in WhatsApp Companion at https://songa.co.ke, then try again." };
  const userId = String(link.user_id);
  if (command.kind === "stays") {
    const { data, error } = await db.from("songa_home_enquiries")
      .select("property_id,status,message,enquiry_source,created_at")
      .eq("user_id", userId).eq("enquiry_source", "songa-booking-request")
      .order("created_at", { ascending: false }).limit(5);
    if (error) throw new Error("Your stay requests could not be loaded.");
    const lines = (data ?? []).map(row => {
      let dates = "";
      try {
        const b = JSON.parse(String(row.message).slice("SONGA_BOOKING_V1\n".length));
        dates = String(b.checkIn || "") + " to " + String(b.checkOut || "");
      } catch { /* Older enquiries may have no dates. */ }
      const status = row.status === "qualified" ? "Request accepted" : row.status === "closed" ? "Closed" : row.status === "contacted" ? "In discussion" : "Awaiting response";
      return "• " + dates + " · " + status;
    });
    return { userId, reply: "Your stay requests\n" + (lines.join("\n") || "No requests yet.") + "\nhttps://songa.co.ke/homes" };
  }
  const { data, error } = await db.from("flight_watches")
    .select("flights(ident,status,last_checked_at)").eq("user_id", userId).eq("active", true)
    .order("watched_at", { ascending: false }).limit(5);
  if (error) throw new Error("Your saved flights could not be loaded.");
  const lines = (data ?? []).map(row => {
    const raw = row.flights as unknown as { ident?: string; status?: string; last_checked_at?: string } | null;
    return raw ? "• " + (raw.ident || "Flight") + " · " + (raw.status || "Unknown") +
      (raw.last_checked_at ? " · last checked " + raw.last_checked_at : "") : "";
  }).filter(Boolean);
  return { userId, reply: "Your saved flights (last stored status)\n" + (lines.join("\n") || "No saved flights yet.") + "\nhttps://songa.co.ke/my-flights" };
}
