import { ServerCard } from "@/components/server-card";
import { db } from "@/db";
import { servers, stars } from "@/db/schema";
import { isVisible } from "@/lib/server-visibility";
import { and, count, desc, eq, gte, sql } from "drizzle-orm";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Trending Servers | MCP Registry",
  description: "Most starred MCP servers this week",
};

export default async function TrendingServersPage() {
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

  const trendingServers = await db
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
    .limit(50);

  return (
    <div>
      <h1 className="mb-2 text-3xl font-bold">Trending Servers</h1>
      <p className="mb-8 text-[var(--color-text-muted)]">Most starred MCP servers this week</p>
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
    </div>
  );
}
