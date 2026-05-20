import { SERVERS_INDEX, searchClient } from "./meilisearch";

async function setupMeilisearch() {
  console.log("Creating Meilisearch index...");
  try {
    await searchClient.createIndex(SERVERS_INDEX, { primaryKey: "id" });
  } catch {
    console.log("Index already exists, updating settings...");
  }

  const index = searchClient.index(SERVERS_INDEX);

  console.log("Configuring searchable attributes...");
  await index.updateSearchableAttributes(["name", "description", "author", "npmPackage", "tags"]);

  console.log("Configuring filterable attributes...");
  await index.updateFilterableAttributes(["category", "tags", "status", "featured"]);

  console.log("Configuring sortable attributes...");
  await index.updateSortableAttributes(["githubStars", "name", "createdAt", "downloadCount"]);

  console.log("Meilisearch index configured successfully.");
}

setupMeilisearch().catch((err) => {
  console.error("Failed to setup Meilisearch:", err);
  process.exit(1);
});
