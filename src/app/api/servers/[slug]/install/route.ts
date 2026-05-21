import { db } from "@/db";
import { servers } from "@/db/schema";
import { eq, sql } from "drizzle-orm";
import { NextResponse } from "next/server";

interface RouteParams {
  params: Promise<{ slug: string }>;
}

export async function POST(_request: Request, { params }: RouteParams) {
  const { slug } = await params;

  const result = await db
    .update(servers)
    .set({ downloadCount: sql`${servers.downloadCount} + 1` })
    .where(eq(servers.slug, slug))
    .returning({ downloadCount: servers.downloadCount });

  if (result.length === 0) {
    return NextResponse.json({ error: "Server not found" }, { status: 404 });
  }

  return NextResponse.json({ downloadCount: result[0].downloadCount });
}
