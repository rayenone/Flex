import { NextRequest } from "next/server";
import { normalizeHostawayReviews } from "@/lib/normalize/hostaway";
import type { HostawayRawReview } from "@/types/reviews";

export const dynamic = "force-dynamic";

async function fetchHostawaySandbox(): Promise<HostawayRawReview[]> {
  // Attempt to fetch from Hostaway API if credentials are provided
  const accountId = process.env.HOSTAWAY_ACCOUNT_ID;
  const apiKey = process.env.HOSTAWAY_API_KEY;
  const endpoint = process.env.HOSTAWAY_REVIEWS_ENDPOINT || "https://api.hostaway.com/v1/reviews";

  if (!accountId || !apiKey) {
    return [];
  }

  try {
    const res = await fetch(`${endpoint}`, {
      headers: {
        "Content-Type": "application/json",
        "AccountID": accountId,
        "API-Key": apiKey,
      },
      // Cache disabled for sandbox
      cache: "no-store",
    });

    if (!res.ok) {
      return [];
    }
    const json = await res.json();
    if (Array.isArray(json?.result)) {
      return json.result as HostawayRawReview[];
    }
    return [];
  } catch {
    return [];
  }
}

async function loadMock(): Promise<HostawayRawReview[]> {
  const data = await import("@/data/hostaway-mock.json");
  return (data.default ?? data) as HostawayRawReview[];
}

export async function GET(_req: NextRequest) {
  const sandbox = await fetchHostawaySandbox();
  const raw = sandbox.length > 0 ? sandbox : await loadMock();
  const normalized = normalizeHostawayReviews(raw);
  return new Response(JSON.stringify(normalized), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
} 