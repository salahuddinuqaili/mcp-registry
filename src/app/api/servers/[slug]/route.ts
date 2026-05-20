import { db } from "@/db";
import { serverTags, servers, tags } from "@/db/schema";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";

interface RouteParams {
  params: Promise<{ slug: string }>;
}

export async function GET(_request: Request, { params }: RouteParams) {
  const { slug } = await params;

  const [server] = await db.select().from(servers).where(eq(servers.slug, slug)).limit(1);

  if (!server) {
    return NextResponse.json({ error: "Server not found" }, { status: 404 });
  }

  const serverTagRows = await db
    .select({ name: tags.name })
    .from(serverTags)
    .innerJoin(tags, eq(serverTags.tagId, tags.id))
    .where(eq(serverTags.serverId, server.id));

  return NextResponse.json({
    ...server,
    tags: serverTagRows.map((t) => t.name),
  });
}
