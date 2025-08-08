import { NextRequest } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(_req: NextRequest) {
  const apiKey = process.env.GOOGLE_PLACES_API_KEY;
  const placeId = process.env.GOOGLE_PLACES_PLACE_ID;
  if (!apiKey || !placeId) {
    return new Response(
      JSON.stringify({
        status: "not_configured",
        message: "Set GOOGLE_PLACES_API_KEY and GOOGLE_PLACES_PLACE_ID in .env.local to fetch Google Reviews.",
      }),
      { status: 200, headers: { "Content-Type": "application/json" } }
    );
  }

  const fields = ["name", "rating", "user_ratings_total", "reviews"].join(",");
  const url = `https://maps.googleapis.com/maps/api/place/details/json?place_id=${encodeURIComponent(placeId)}&fields=${fields}&key=${encodeURIComponent(apiKey)}`;
  try {
    const res = await fetch(url, { cache: "no-store" });
    const json = await res.json();
    return new Response(JSON.stringify(json), { status: 200, headers: { "Content-Type": "application/json" } });
  } catch (e) {
    return new Response(JSON.stringify({ status: "error", error: String(e) }), { status: 500 });
  }
} 