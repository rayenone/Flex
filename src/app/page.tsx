import Link from "next/link";

export default function Home() {
  return (
    <div className="font-sans min-h-screen p-8">
      <main className="max-w-3xl mx-auto flex flex-col gap-6">
        <h1 className="text-2xl font-semibold">Flex Living - Reviews Toolkit</h1>
        <p className="text-neutral-600 dark:text-neutral-400 text-sm">
          Use the manager dashboard to review guest feedback, filter by channel/type/date, and approve reviews for the public property page.
        </p>
        <div className="grid gap-3">
          <Link href="/dashboard" className="rounded border border-neutral-300 dark:border-neutral-700 px-4 py-3 hover:bg-neutral-50 dark:hover:bg-neutral-900">
            Open Manager Dashboard
          </Link>
          <div className="text-sm text-neutral-600 dark:text-neutral-400">
            Example property pages (slugs are derived from listing names):
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            <Link href="/properties/2b-n1-a-29-shoreditch-heights" className="rounded border border-neutral-300 dark:border-neutral-700 px-4 py-3 hover:bg-neutral-50 dark:hover:bg-neutral-900">
              2B N1 A - 29 Shoreditch Heights
            </Link>
            <Link href="/properties/studio-soho-central" className="rounded border border-neutral-300 dark:border-neutral-700 px-4 py-3 hover:bg-neutral-50 dark:hover:bg-neutral-900">
              Studio - Soho Central
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
