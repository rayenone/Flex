export type ReviewCategory = {
  category: string;
  rating: number | null; // 0-10 in Hostaway; normalized later to 0-5
};

export type HostawayRawReview = {
  id: number | string;
  type: 'host-to-guest' | 'guest-to-host' | string;
  status: string;
  rating: number | null;
  publicReview: string | null;
  reviewCategory?: ReviewCategory[];
  submittedAt: string; // e.g., '2020-08-21 22:45:14'
  guestName?: string;
  listingId?: number | string;
  listingName?: string;
  channel?: string | null;
};

export type NormalizedReview = {
  id: string;
  listingId: string;
  listingName: string;
  type: 'host-to-guest' | 'guest-to-host' | 'other';
  status: string;
  ratingOverall: number | null; // 0-5 scale
  categories: Record<string, number | null>; // 0-5 scale
  channel: string;
  submittedAt: string; // ISO 8601
  authorName: string;
  publicReview: string;
  month: string; // YYYY-MM for grouping
  slug: string; // listing slug for property page
};

export type ListingAggregate = {
  listingId: string;
  listingName: string;
  slug: string;
  reviewCount: number;
  averageOverall: number | null;
  averageByCategory: Record<string, number | null>;
  channelCounts: Record<string, number>;
};

export type HostawayNormalizedResponse = {
  status: 'success';
  source: 'hostaway';
  count: number;
  fetchedAt: string;
  reviews: NormalizedReview[];
  byListing: Record<string, { aggregate: ListingAggregate; reviews: NormalizedReview[] }>;
  filters: {
    types: string[];
    channels: string[];
    statuses: string[];
    categories: string[];
    dateRange: { min: string | null; max: string | null };
  };
}; 