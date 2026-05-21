import { db } from "@/db";
import { servers } from "@/db/schema";
import { validateMcpServer } from "@/lib/mcp-validator";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";

interface RouteParams {
  params: Promise<{ slug: string }>;
}

export async function POST(_request: Request, { params }: RouteParams) {
  const { slug } = await params;

  const [server] = await db.select().from(servers).where(eq(servers.slug, slug)).limit(1);

  if (!server) {
    return NextResponse.json({ error: "Server not found" }, { status: 404 });
  }

  if (!server.installCommand) {
    return NextResponse.json({ error: "Server has no install command" }, { status: 400 });
  }

  const parts = server.installCommand.split(/\s+/);
  const command = parts[0];
  const args = parts.slice(1);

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
  }

  return NextResponse.json({
    slug,
    valid: result.valid,
    capabilities: result.capabilities,
    errors: result.errors,
  });
}
