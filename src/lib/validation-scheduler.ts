import { and, eq, isNotNull, or } from "drizzle-orm";
import { db } from "../db/index";
import { servers } from "../db/schema";
import { validateMcpServer } from "./mcp-validator";

async function validateAllServers() {
  const toValidate = await db
    .select()
    .from(servers)
    .where(
      and(
        or(eq(servers.status, "active"), eq(servers.status, "validated")),
        isNotNull(servers.installCommand),
      ),
    );

  console.log(`Found ${toValidate.length} servers to validate...`);

  let success = 0;
  let failed = 0;

  for (const server of toValidate) {
    if (!server.installCommand) continue;

    const parts = server.installCommand.split(/\s+/);
    const command = parts[0];
    const args = parts.slice(1);

    console.log(`Validating ${server.name} (${server.slug})...`);

    try {
      const result = await validateMcpServer(command, args);

      if (result.valid && result.capabilities) {
        await db
          .update(servers)
          .set({
            status: "validated",
            capabilities: result.capabilities,
            validatedAt: new Date(),
          })
          .where(eq(servers.id, server.id));
        success++;
        console.log(`  -> Validated (${result.capabilities.tools.length} tools)`);
      } else {
        failed++;
        console.log(`  -> Failed: ${result.errors.join(", ")}`);
      }
    } catch (err) {
      failed++;
      const msg = err instanceof Error ? err.message : String(err);
      console.log(`  -> Error: ${msg}`);
    }
  }

  console.log(`\nDone. ${success} validated, ${failed} failed.`);
  process.exit(0);
}

validateAllServers().catch((err) => {
  console.error("Validation scheduler failed:", err);
  process.exit(1);
});
