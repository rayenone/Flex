# Flex Living – Reviews Dashboard

A Next.js (App Router) app that provides a manager dashboard for normalizing and reviewing Hostaway reviews, selecting reviews for display, and showing them on property pages. Includes an exploratory Google Reviews endpoint.

## Tech stack
- Next.js 15 (App Router), React 19, TypeScript
- Tailwind CSS 4

## Development

1. Install dependencies (already installed by scaffold):
   - `npm install`
2. Run the dev server:
   - `npm run dev`
3. Open `http://localhost:3000`.

## API Routes

- GET `/api/reviews/hostaway`
  - Attempts to fetch from Hostaway Reviews API using `HOSTAWAY_ACCOUNT_ID` and `HOSTAWAY_API_KEY` headers.
  - Falls back to local mock data `src/data/hostaway-mock.json` (provided) if sandbox returns empty or credentials are missing.
  - Returns normalized structure with:
    - `reviews`: flattened normalized reviews (0–5 scale) with categories
    - `byListing`: grouped reviews and aggregates by listing
    - `filters`: available filter values and date range

- GET `/api/reviews/google`
  - If `GOOGLE_PLACES_API_KEY` and `GOOGLE_PLACES_PLACE_ID` are set, proxies a minimal Place Details response (including reviews if available).
  - Otherwise returns `{ status: "not_configured" }`.

## Environment
Create `.env.local` (optional for sandbox / Google):

```
HOSTAWAY_ACCOUNT_ID=61148
HOSTAWAY_API_KEY=f94377ebbbb479490bb3ec364649168dc443dda2e4830facaf5de2e74ccc9152
# HOSTAWAY_REVIEWS_ENDPOINT=https://api.hostaway.com/v1/reviews

# Optional Google Reviews
# GOOGLE_PLACES_API_KEY=YOUR_KEY
# GOOGLE_PLACES_PLACE_ID=YOUR_PLACE_ID
```

## UI
- Dashboard: `/dashboard`
  - Search, filter (channel/type/category/rating), review list with approval toggle.
  - Approval state is stored in `localStorage` for demo purposes.
- Property page: `/properties/[slug]`
  - Shows only reviews approved in the dashboard for the matching listing.
  - Example links are on the homepage.

## Design decisions
- Normalization scales Hostaway 0–10 ratings to 0–5 with one decimal.
- Channel is taken from data when present; otherwise set to `hostaway`.
- Aggregates include average overall and per-category ratings, channel counts, and review counts per listing.

## Notes
- Hostaway sandbox may return no data; the mock dataset provides realistic examples across multiple listings and channels.
- For production, persistence of approvals would move to a real backend/store instead of localStorage.

## Scripts
- `npm run dev` – start dev server
- `npm run build` – production build
- `npm start` – run production build
