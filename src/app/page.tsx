import { SearchBar } from "@/components/search-bar";
import { ServerCard } from "@/components/server-card";
import { db } from "@/db";
import { categories, servers, stars } from "@/db/schema";
import { isVisible } from "@/lib/server-visibility";
import { and, count, desc, eq, gte, sql } from "drizzle-orm";
import Link from "next/link";

export default async function HomePage() {
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

  const [featuredServers, allCategories, trendingServers] = await Promise.all([
    db
      .select()
      .from(servers)
      .where(and(eq(servers.featured, true), isVisible()))
      .limit(6),
    db.select().from(categories).orderBy(categories.name),
    db
      .select({
        id: servers.id,
        slug: servers.slug,
        name: servers.name,
        description: servers.description,
        category: servers.category,
        installCommand: servers.installCommand,
        author: servers.author,
        githubStars: servers.githubStars,
        featured: servers.featured,
        status: servers.status,
        downloadCount: servers.downloadCount,
        validatedAt: servers.validatedAt,
        starCount: count(stars.userId),
      })
      .from(servers)
      .leftJoin(stars, and(eq(stars.serverId, servers.id), gte(stars.createdAt, sevenDaysAgo)))
      .where(isVisible())
      .groupBy(servers.id)
      .orderBy(desc(sql`count(${stars.userId})`), desc(servers.githubStars))
      .limit(6),
  ]);

  return (
    <div>
      <section className="py-16 text-center">
        <h1 className="mb-4 text-5xl font-bold">Discover MCP Servers</h1>
        <p className="mb-8 text-lg text-[var(--color-text-muted)]">
          Find, share, and validate Model Context Protocol servers
        </p>
        <div className="mx-auto max-w-xl">
          <SearchBar />
        </div>
      </section>

      <section className="py-12">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-2xl font-semibold">Featured Servers</h2>
          <Link
            href="/servers?featured=true"
            className="text-sm text-[var(--color-primary)] hover:underline"
          >
            View all
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {featuredServers.map((server) => (
            <ServerCard
              key={server.id}
              slug={server.slug}
              name={server.name}
              description={server.description}
              category={server.category}
              installCommand={server.installCommand ?? ""}
              author={server.author}
              githubStars={server.githubStars}
              featured={server.featured}
              status={server.status}
              downloadCount={server.downloadCount}
              validatedAt={server.validatedAt}
            />
          ))}
        </div>
      </section>

      <section className="py-12">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-2xl font-semibold">Trending This Week</h2>
          <Link
            href="/servers/trending"
            className="text-sm text-[var(--color-primary)] hover:underline"
          >
            View all
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {trendingServers.map((server) => (
            <ServerCard
              key={server.id}
              slug={server.slug}
              name={server.name}
              description={server.description}
              category={server.category}
              installCommand={server.installCommand ?? ""}
              author={server.author}
              githubStars={server.githubStars}
              featured={server.featured}
              status={server.status}
              downloadCount={server.downloadCount}
              validatedAt={server.validatedAt}
            />
          ))}
        </div>
      </section>

      <section className="py-12">
        <h2 className="mb-6 text-2xl font-semibold">Categories</h2>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4 lg:grid-cols-5">
          {allCategories.map((cat) => (
            <Link
              key={cat.id}
              href={`/servers?category=${cat.slug}`}
              className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-4 text-center transition-colors hover:border-[var(--color-primary)]"
            >
              <p className="font-medium">{cat.name}</p>
              {cat.description && (
                <p className="mt-1 text-xs text-[var(--color-text-muted)]">{cat.description}</p>
              )}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
