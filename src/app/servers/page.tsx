import { CategoryFilter } from "@/components/category-filter";
import { Pagination } from "@/components/pagination";
import { SearchBar } from "@/components/search-bar";
import { ServerCard } from "@/components/server-card";
import { db } from "@/db";
import { categories, servers } from "@/db/schema";
import { SERVERS_INDEX, searchClient } from "@/lib/meilisearch";
import { VISIBLE_STATUS_FILTER, isVisible } from "@/lib/server-visibility";
import { and, count, eq, sql } from "drizzle-orm";
import { Suspense } from "react";

interface SearchParams {
  q?: string;
  category?: string;
  featured?: string;
  page?: string;
  limit?: string;
  sort?: string;
}

async function getCategories() {
  const results = await db
    .select({
      name: categories.name,
      slug: categories.slug,
      serverCount: count(servers.id),
    })
    .from(categories)
    .leftJoin(servers, eq(categories.slug, servers.category))
    .groupBy(categories.name, categories.slug)
    .orderBy(categories.name);
  return results;
}

async function getServers(params: SearchParams) {
  const page = Math.max(1, Number(params.page ?? 1));
  const limit = Math.min(50, Math.max(1, Number(params.limit ?? 20)));
  const offset = (page - 1) * limit;

  // Use Meilisearch for text queries
  if (params.q) {
    const filter: string[] = [VISIBLE_STATUS_FILTER];
    if (params.category) filter.push(`category = "${params.category}"`);

    const index = searchClient.index(SERVERS_INDEX);
    const results = await index.search(params.q, { filter, limit, offset });

    return {
      servers: results.hits as Array<{
        slug: string;
        name: string;
        description: string;
        category: string;
        installCommand: string;
        author: string;
        githubStars: number;
        tags: string[];
        featured: boolean;
        status: string;
        downloadCount: number;
      }>,
      total: results.estimatedTotalHits ?? 0,
      page,
      limit,
    };
  }

  // Use DB for browsing
  const conditions = [isVisible()];
  if (params.category) conditions.push(eq(servers.category, params.category));
  if (params.featured === "true") conditions.push(eq(servers.featured, true));

  const where = conditions.length > 1 ? and(...conditions) : conditions[0];
  const sort = params.sort ?? "githubStars";
  const sortColumn =
    sort === "name" ? servers.name : sort === "createdAt" ? servers.createdAt : servers.githubStars;
  const orderDir = sort === "name" ? sql`${sortColumn} asc` : sql`${sortColumn} desc nulls last`;

  const [data, [{ total }]] = await Promise.all([
    db.select().from(servers).where(where).orderBy(orderDir).limit(limit).offset(offset),
    db.select({ total: count() }).from(servers).where(where),
  ]);

  return { servers: data, total, page, limit };
}

export default async function ServersPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const [categoryList, result] = await Promise.all([getCategories(), getServers(params)]);
  const totalPages = Math.ceil(result.total / result.limit);

  return (
    <div>
      <h1 className="mb-6 text-3xl font-bold">Browse Servers</h1>
      <div className="mb-8">
        <SearchBar />
      </div>
      {params.q && (
        <p className="mb-4 text-sm text-[var(--color-text-muted)]">
          {result.total} results for &quot;{params.q}&quot;
        </p>
      )}
      <div className="flex gap-8">
        <aside className="w-48 shrink-0">
          <Suspense>
            <CategoryFilter categories={categoryList} />
          </Suspense>
        </aside>
        <div className="flex-1">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {result.servers.map((server) => (
              <ServerCard
                key={server.slug}
                slug={server.slug}
                name={server.name}
                description={server.description}
                category={server.category}
                installCommand={server.installCommand ?? ""}
                author={server.author}
                githubStars={server.githubStars}
                tags={"tags" in server ? (server.tags as string[]) : undefined}
                featured={server.featured}
                status={server.status}
                downloadCount={server.downloadCount}
                validatedAt={"validatedAt" in server ? (server.validatedAt as Date | null) : null}
              />
            ))}
          </div>
          {result.servers.length === 0 && (
            <p className="py-12 text-center text-[var(--color-text-muted)]">
              No servers found. Try a different search or category.
            </p>
          )}
          <Suspense>
            <Pagination page={result.page} totalPages={totalPages} />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
