import { eq } from "drizzle-orm";
import { generateConfigSnippets } from "../lib/config-generator";
import { db } from "./index";
import { servers } from "./schema";

async function backfillConfigSnippets() {
  const allServers = await db.select().from(servers);
  console.log(`Backfilling config snippets for ${allServers.length} servers...`);

  let updated = 0;
  for (const server of allServers) {
    const snippets = generateConfigSnippets({
      name: server.name,
      slug: server.slug,
      installCommand: server.installCommand,
      npmPackage: server.npmPackage,
    });

    if (Object.keys(snippets).length > 0) {
      await db.update(servers).set({ configSnippets: snippets }).where(eq(servers.id, server.id));
      updated++;
    }
  }

  console.log(`Updated ${updated} servers with config snippets.`);
  process.exit(0);
}

backfillConfigSnippets().catch((err) => {
  console.error("Backfill failed:", err);
  process.exit(1);
});
