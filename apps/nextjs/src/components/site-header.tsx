import Link from "next/link";

import { getSession } from "~/auth/server";

export async function SiteHeader() {
  const session = await getSession();

  return (
    <header className="border-border bg-background/95 supports-backdrop-filter:bg-background/60 sticky top-0 z-40 w-full border-b backdrop-blur">
      <div className="container flex h-14 items-center justify-between">
        <Link href="/" className="font-semibold">
          Home
        </Link>
        <nav className="flex items-center gap-4">
          {session ? (
            <Link
              href="/dashboard"
              className="text-sm font-medium hover:underline"
            >
              Dashboard
            </Link>
          ) : (
            <Link
              href="/login"
              className="text-sm font-medium hover:underline"
            >
              Login
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
