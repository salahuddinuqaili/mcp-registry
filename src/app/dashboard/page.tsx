import { db } from "@/db";
import { servers, users } from "@/db/schema";
import { auth } from "@/lib/auth";
import { eq } from "drizzle-orm";
import Link from "next/link";
import { redirect } from "next/navigation";

const STATUS_STYLES: Record<string, string> = {
  pending: "bg-yellow-900/30 text-yellow-300",
  active: "bg-green-900/30 text-green-300",
  validated: "bg-blue-900/30 text-blue-300",
};

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user) redirect("/api/auth/signin");

  const [dbUser] = await db
    .select()
    .from(users)
    .where(eq(users.username, session.user.name ?? ""))
    .limit(1);

  if (!dbUser) redirect("/api/auth/signin");

  const myServers = await db
    .select()
    .from(servers)
    .where(eq(servers.submittedBy, dbUser.id))
    .orderBy(servers.createdAt);

  return (
    <div>
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="mt-1 text-[var(--color-text-muted)]">
            Welcome, {dbUser.displayName ?? dbUser.username}
          </p>
        </div>
        <Link
          href="/submit"
          className="rounded-lg bg-[var(--color-primary)] px-4 py-2 text-sm font-medium text-white hover:bg-[var(--color-primary-hover)]"
        >
          Submit a Server
        </Link>
      </div>

      <h2 className="mb-4 text-xl font-semibold">Your Servers</h2>

      {myServers.length === 0 ? (
        <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-8 text-center">
          <p className="text-[var(--color-text-muted)]">
            You haven&apos;t submitted any servers yet.
          </p>
          <Link
            href="/submit"
            className="mt-4 inline-block text-sm text-[var(--color-primary)] hover:underline"
          >
            Submit your first server
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {myServers.map((server) => (
            <Link
              key={server.id}
              href={`/servers/${server.slug}`}
              className="flex items-center justify-between rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-4 transition-colors hover:border-[var(--color-primary)]"
            >
              <div>
                <h3 className="font-medium">{server.name}</h3>
                <p className="text-sm text-[var(--color-text-muted)]">{server.description}</p>
              </div>
              <div className="flex items-center gap-3">
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_STYLES[server.status] ?? "bg-[var(--color-border)] text-[var(--color-text-muted)]"}`}
                >
                  {server.status}
                </span>
                <span className="text-xs text-[var(--color-text-muted)]">
                  {server.createdAt.toLocaleDateString()}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
