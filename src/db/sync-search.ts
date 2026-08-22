import { SERVERS_INDEX, searchClient } from "../lib/meilisearch";
import { isVisible } from "../lib/server-visibility";
import { db } from "./index";
import { categories, serverTags, servers, tags } from "./schema";

async function syncToMeilisearch() {
  console.log("Fetching servers from PostgreSQL...");

  const allServers = await db.select().from(servers).where(isVisible());

  const allCategories = await db.select().from(categories);
  const categoryMap = new Map(allCategories.map((c) => [c.slug, c.name]));

  const allTags = await db.select().from(tags);
  const tagMap = new Map(allTags.map((t) => [t.id, t.name]));

  const allServerTags = await db.select().from(serverTags);
  const serverTagMap = new Map<string, string[]>();
  for (const st of allServerTags) {
    const tagName = tagMap.get(st.tagId);
    if (tagName) {
      const existing = serverTagMap.get(st.serverId) ?? [];
      existing.push(tagName);
      serverTagMap.set(st.serverId, existing);
    }
  }

  const documents = allServers.map((server) => ({
    id: server.id,
    name: server.name,
    slug: server.slug,
    description: server.description,
    repositoryUrl: server.repositoryUrl,
    npmPackage: server.npmPackage,
    installCommand: server.installCommand,
    category: server.category,
    categoryName: categoryMap.get(server.category) ?? server.category,
    author: server.author,
    githubStars: server.githubStars ?? 0,
    featured: server.featured,
    status: server.status,
    tags: serverTagMap.get(server.id) ?? [],
    downloadCount: server.downloadCount,
    createdAt: server.createdAt.getTime(),
  }));

  console.log(`Syncing ${documents.length} servers to Meilisearch...`);

  const index = searchClient.index(SERVERS_INDEX);
  const response = await index.addDocuments(documents);

  console.log(`Enqueued update: taskUid=${response.taskUid}`);
  console.log("Waiting for indexing to complete...");

  await searchClient.waitForTask(response.taskUid);
  console.log("Search index synced successfully.");

  // postgres.js keeps its pool open, so the process would hang here without this.
  process.exit(0);
}

syncToMeilisearch().catch((err) => {
  console.error("Failed to sync search index:", err);
  process.exit(1);
});
