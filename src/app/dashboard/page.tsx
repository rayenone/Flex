"use client";

import { useEffect, useMemo, useState } from "react";
import type { HostawayNormalizedResponse, NormalizedReview } from "@/types/reviews";

type Filters = {
  query: string;
  channel: string | "all";
  type: "host-to-guest" | "guest-to-host" | "other" | "all";
  minRating: number | null;
  category: string | "all";
};

function useApprovedMap() {
  const [approved, setApproved] = useState<Record<string, boolean>>({});
  useEffect(() => {
    const raw = localStorage.getItem("approvedReviews");
    if (raw) setApproved(JSON.parse(raw));
  }, []);
  useEffect(() => {
    localStorage.setItem("approvedReviews", JSON.stringify(approved));
  }, [approved]);
  const toggle = (id: string) => setApproved((prev) => ({ ...prev, [id]: !prev[id] }));
  return { approved, toggle };
}

function ReviewRow({ r, approved, onToggle }: { r: NormalizedReview; approved: boolean; onToggle: () => void }) {
  return (
    <div className="flex flex-col gap-1 rounded-md border border-neutral-200 dark:border-neutral-800 p-3 bg-white dark:bg-neutral-900">
      <div className="flex items-center justify-between">
        <div className="text-sm font-medium">{r.listingName}</div>
        <div className="text-xs text-neutral-500">{new Date(r.submittedAt).toLocaleDateString()}</div>
      </div>
      <div className="text-sm">{r.publicReview || "(no public review)"}</div>
      <div className="flex items-center gap-3 text-xs text-neutral-600 dark:text-neutral-400">
        <span>Overall: {r.ratingOverall ?? "-"}/5</span>
        <span>Type: {r.type}</span>
        <span>Channel: {r.channel}</span>
        <span>Author: {r.authorName || "Unknown"}</span>
      </div>
      <div className="flex items-center gap-2">
        <button onClick={onToggle} className={`text-xs px-2 py-1 rounded border ${approved ? "bg-emerald-600 text-white border-emerald-700" : "bg-neutral-100 dark:bg-neutral-800 border-neutral-300 dark:border-neutral-700"}`}>
          {approved ? "Approved for website" : "Approve for website"}
        </button>
        <a href={`/properties/${r.slug}`} className="text-xs underline">View property page</a>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [data, setData] = useState<HostawayNormalizedResponse | null>(null);
  const [filters, setFilters] = useState<Filters>({ query: "", channel: "all", type: "all", minRating: null, category: "all" });
  const { approved, toggle } = useApprovedMap();

  useEffect(() => {
    fetch("/api/reviews/hostaway", { cache: "no-store" })
      .then((r) => r.json())
      .then((json: HostawayNormalizedResponse) => setData(json));
  }, []);

  const categories = data?.filters.categories ?? [];
  const types: Filters["type"][] = useMemo(() => (data ? (["all", ...data.filters.types] as Filters["type"][]) : ["all"]), [data]);
  const channels: (Filters["channel"])[] = useMemo(() => (data ? (["all", ...data.filters.channels] as (Filters["channel"])[]) : ["all"]), [data]);

  const filtered = useMemo(() => {
    if (!data) return [] as NormalizedReview[];
    return data.reviews.filter((r) => {
      if (filters.query) {
        const q = filters.query.toLowerCase();
        const hay = `${r.listingName} ${r.publicReview} ${r.authorName}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (filters.channel !== "all" && r.channel !== filters.channel) return false;
      if (filters.type !== "all" && r.type !== filters.type) return false;
      if (filters.minRating !== null && (r.ratingOverall ?? 0) < filters.minRating) return false;
      if (filters.category !== "all") {
        const catVal = r.categories[filters.category];
        if (catVal == null) return false;
      }
      return true;
    });
  }, [data, filters]);

  return (
    <div className="min-h-screen p-6 md:p-10">
      <div className="max-w-6xl mx-auto flex flex-col gap-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-semibold">Reviews Dashboard</h1>
          <div className="text-sm text-neutral-500">Source: Hostaway (mock fallback)</div>
        </div>

        <div className="grid gap-3 md:grid-cols-5">
          <input
            value={filters.query}
            onChange={(e) => setFilters((f) => ({ ...f, query: e.target.value }))}
            placeholder="Search by text, listing, guest"
            className="md:col-span-2 rounded border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 px-3 py-2 text-sm"
          />
          <select
            value={filters.channel}
            onChange={(e) => setFilters((f) => ({ ...f, channel: e.target.value }))}
            className="rounded border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 px-3 py-2 text-sm"
          >
            {channels.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <select
            value={filters.type}
            onChange={(e) => setFilters((f) => ({ ...f, type: e.target.value as Filters["type"] }))}
            className="rounded border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 px-3 py-2 text-sm"
          >
            {types.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
          <select
            value={filters.category}
            onChange={(e) => setFilters((f) => ({ ...f, category: e.target.value }))}
            className="rounded border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 px-3 py-2 text-sm"
          >
            <option value="all">Any category</option>
            {categories.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <select
            value={String(filters.minRating ?? "")}
            onChange={(e) => setFilters((f) => ({ ...f, minRating: e.target.value ? Number(e.target.value) : null }))}
            className="rounded border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 px-3 py-2 text-sm"
          >
            <option value="">Any rating</option>
            {[1,2,3,4,4.5].map((r) => (
              <option key={r} value={r}>{r}+</option>
            ))}
          </select>
        </div>

        <div className="grid gap-3">
          {filtered.map((r) => (
            <ReviewRow key={r.id} r={r} approved={!!approved[r.id]} onToggle={() => toggle(r.id)} />
          ))}
          {filtered.length === 0 && (
            <div className="text-sm text-neutral-500">No reviews match current filters.</div>
          )}
        </div>
      </div>
    </div>
  );
} 