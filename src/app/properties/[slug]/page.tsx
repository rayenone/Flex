"use client";

import { useEffect, useMemo, useState } from "react";
import type { HostawayNormalizedResponse, NormalizedReview } from "@/types/reviews";
import { notFound, useParams } from "next/navigation";

export default function PropertyPage() {
  const params = useParams<{ slug: string }>();
  const slug = params.slug;

  const [data, setData] = useState<HostawayNormalizedResponse | null>(null);
  const [approved, setApproved] = useState<Record<string, boolean>>({});

  useEffect(() => {
    fetch("/api/reviews/hostaway", { cache: "no-store" })
      .then((r) => r.json())
      .then((json) => setData(json));
    const raw = localStorage.getItem("approvedReviews");
    if (raw) setApproved(JSON.parse(raw));
  }, []);

  const listing = useMemo(() => {
    if (!data) return null;
    const match = Object.values(data.byListing).find((g) => g.aggregate.slug === slug);
    return match ?? null;
  }, [data, slug]);

  if (data && !listing) {
    notFound();
  }

  const approvedReviews: NormalizedReview[] = useMemo(() => {
    if (!listing) return [];
    return listing.reviews.filter((r) => approved[r.id]);
  }, [listing, approved]);

  return (
    <div className="min-h-screen">
      <div className="relative h-56 w-full bg-gradient-to-br from-neutral-100 to-neutral-200 dark:from-neutral-900 dark:to-neutral-800" />
      <div className="max-w-5xl mx-auto -mt-10 p-6">
        <div className="rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 p-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
            <div>
              <h1 className="text-2xl font-semibold">{listing?.aggregate.listingName || "Property"}</h1>
              <div className="text-sm text-neutral-500">{listing?.aggregate.reviewCount ?? 0} total reviews</div>
            </div>
            <a href="/dashboard" className="text-sm underline">Manage reviews</a>
          </div>

          <div className="mt-6 grid gap-4">
            <h2 className="text-lg font-medium">Guest Reviews</h2>
            {approvedReviews.length === 0 && (
              <div className="text-sm text-neutral-500">No reviews approved yet. Approve reviews in the dashboard to show them here.</div>
            )}
            {approvedReviews.map((r) => (
              <div key={r.id} className="border border-neutral-200 dark:border-neutral-800 rounded-md p-4">
                <div className="flex items-center justify-between text-sm text-neutral-600 dark:text-neutral-400">
                  <span>{new Date(r.submittedAt).toLocaleDateString()}</span>
                  <span>{r.channel}</span>
                </div>
                <div className="mt-1 text-base">{r.publicReview}</div>
                <div className="mt-2 text-sm text-neutral-600 dark:text-neutral-400">
                  By {r.authorName || "Guest"} — Overall {r.ratingOverall ?? "-"}/5
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
} 