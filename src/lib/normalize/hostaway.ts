import { HostawayRawReview, NormalizedReview, HostawayNormalizedResponse } from "@/types/reviews";

function toIso(dateTime: string): string {
  const replaced = dateTime.replace(" ", "T");
  const iso = new Date(replaced).toISOString();
  return iso;
}

function toMonth(iso: string): string {
  const d = new Date(iso);
  const m = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
  return m;
}

function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function scale10to5(value: number | null | undefined): number | null {
  if (value === null || value === undefined) return null;
  const scaled = (value / 10) * 5;
  return Math.round(scaled * 10) / 10; // one decimal
}

function normalizeType(type: HostawayRawReview["type"]): NormalizedReview["type"] {
  if (type === "host-to-guest" || type === "guest-to-host") return type;
  return "other";
}

export function normalizeHostawayReviews(raw: HostawayRawReview[]): HostawayNormalizedResponse {
  const reviews: NormalizedReview[] = raw.map((r) => {
    const listingName = r.listingName ?? "Unassigned Listing";
    const listingId = String(r.listingId ?? r.listingName ?? r.id);
    const iso = toIso(r.submittedAt);
    const month = toMonth(iso);
    const categories: Record<string, number | null> = {};
    (r.reviewCategory ?? []).forEach((c) => {
      categories[c.category] = scale10to5(c.rating);
    });
    const slug = slugify(listingName);
    return {
      id: String(r.id),
      listingId,
      listingName,
      type: normalizeType(r.type),
      status: r.status ?? "published",
      ratingOverall: scale10to5(r.rating),
      categories,
      channel: r.channel ?? "hostaway",
      submittedAt: iso,
      authorName: r.guestName ?? "",
      publicReview: r.publicReview ?? "",
      month,
      slug,
    };
  });

  // Aggregates
  const byListing: HostawayNormalizedResponse["byListing"] = {};
  const channelsSet = new Set<string>();
  const typesSet = new Set<string>();
  const statusesSet = new Set<string>();
  const categoriesSet = new Set<string>();
  let minDate: string | null = null;
  let maxDate: string | null = null;

  for (const r of reviews) {
    channelsSet.add(r.channel);
    typesSet.add(r.type);
    statusesSet.add(r.status);
    Object.keys(r.categories).forEach((c) => categoriesSet.add(c));
    if (!minDate || r.submittedAt < minDate) minDate = r.submittedAt;
    if (!maxDate || r.submittedAt > maxDate) maxDate = r.submittedAt;

    if (!byListing[r.listingId]) {
      byListing[r.listingId] = {
        aggregate: {
          listingId: r.listingId,
          listingName: r.listingName,
          slug: r.slug,
          reviewCount: 0,
          averageOverall: null,
          averageByCategory: {},
          channelCounts: {},
        },
        reviews: [],
      };
    }
    byListing[r.listingId].reviews.push(r);
  }

  // compute averages per listing
  for (const listingId of Object.keys(byListing)) {
    const group = byListing[listingId];
    const listReviews = group.reviews;
    const agg = group.aggregate;
    agg.reviewCount = listReviews.length;

    const overallValues = listReviews.map((r) => r.ratingOverall).filter((v): v is number => v !== null);
    agg.averageOverall = overallValues.length
      ? Math.round((overallValues.reduce((a, b) => a + b, 0) / overallValues.length) * 10) / 10
      : null;

    const categorySums: Record<string, { sum: number; count: number }> = {};
    for (const r of listReviews) {
      for (const [cat, val] of Object.entries(r.categories)) {
        if (val === null || val === undefined) continue;
        if (!categorySums[cat]) categorySums[cat] = { sum: 0, count: 0 };
        categorySums[cat].sum += val;
        categorySums[cat].count += 1;
      }
      agg.channelCounts[r.channel] = (agg.channelCounts[r.channel] ?? 0) + 1;
    }
    for (const [cat, data] of Object.entries(categorySums)) {
      agg.averageByCategory[cat] = Math.round((data.sum / data.count) * 10) / 10;
    }
  }

  return {
    status: "success",
    source: "hostaway",
    count: reviews.length,
    fetchedAt: new Date().toISOString(),
    reviews,
    byListing,
    filters: {
      types: Array.from(typesSet).sort(),
      channels: Array.from(channelsSet).sort(),
      statuses: Array.from(statusesSet).sort(),
      categories: Array.from(categoriesSet).sort(),
      dateRange: { min: minDate, max: maxDate },
    },
  };
} 