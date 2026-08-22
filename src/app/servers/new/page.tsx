import { ServerCard } from "@/components/server-card";
import { db } from "@/db";
import { servers } from "@/db/schema";
import { isVisible } from "@/lib/server-visibility";
import { desc } from "drizzle-orm";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "New Servers | MCP Registry",
  description: "Recently added MCP servers",
};

export default async function NewServersPage() {
  const newServers = await db
    .select()
    .from(servers)
    .where(isVisible())
    .orderBy(desc(servers.createdAt))
    .limit(50);

  return (
    <div>
      <h1 className="mb-2 text-3xl font-bold">New Servers</h1>
      <p className="mb-8 text-[var(--color-text-muted)]">Recently added MCP servers</p>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {newServers.map((server) => (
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
