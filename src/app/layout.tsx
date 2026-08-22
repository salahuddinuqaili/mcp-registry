import { AuthButton } from "@/components/auth-button";
import { auth } from "@/lib/auth";
import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "MCP Registry",
  description: "Discover and share Model Context Protocol servers",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();

  return (
    <html lang="en">
      <body>
        <nav className="border-b border-[var(--color-border)] px-6 py-4">
          <div className="mx-auto flex max-w-6xl items-center justify-between">
            <Link href="/" className="text-xl font-bold text-[var(--color-primary)]">
              MCP Registry
            </Link>
            <div className="flex items-center gap-6">
              <Link
                href="/servers"
                className="text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
              >
                Browse
              </Link>
              <Link
                href="/servers/trending"
                className="text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
              >
                Trending
              </Link>
              <Link
                href="/servers/new"
                className="text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
              >
                New
              </Link>
              <Link
                href="/submit"
                className="text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
              >
                Submit
              </Link>
              <Link
                href="/docs"
                className="text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
              >
                API Docs
              </Link>
              <AuthButton user={session?.user ?? null} />
            </div>
          </div>
        </nav>
        <main className="mx-auto max-w-6xl px-6 py-8">{children}</main>
      </body>
    </html>
  );
}
