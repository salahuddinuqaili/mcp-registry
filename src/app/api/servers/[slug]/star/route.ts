import { db } from "@/db";
import { servers, stars, users } from "@/db/schema";
import { auth } from "@/lib/auth";
import { and, count, eq } from "drizzle-orm";
import { NextResponse } from "next/server";

interface RouteParams {
  params: Promise<{ slug: string }>;
}

async function getUserId(session: { user?: { name?: string | null } } | null) {
  if (!session?.user?.name) return null;
  const [dbUser] = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.username, session.user.name))
    .limit(1);
  return dbUser?.id ?? null;
}

export async function POST(_request: Request, { params }: RouteParams) {
  const session = await auth();
  const userId = await getUserId(session);
  if (!userId) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  const { slug } = await params;
  const [server] = await db
    .select({ id: servers.id })
    .from(servers)
    .where(eq(servers.slug, slug))
    .limit(1);
  if (!server) {
    return NextResponse.json({ error: "Server not found" }, { status: 404 });
  }

  await db.insert(stars).values({ userId, serverId: server.id }).onConflictDoNothing();

  const [{ starCount }] = await db
    .select({ starCount: count() })
    .from(stars)
    .where(eq(stars.serverId, server.id));

  return NextResponse.json({ starred: true, starCount });
}

export async function DELETE(_request: Request, { params }: RouteParams) {
  const session = await auth();
  const userId = await getUserId(session);
  if (!userId) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  const { slug } = await params;
  const [server] = await db
    .select({ id: servers.id })
    .from(servers)
    .where(eq(servers.slug, slug))
    .limit(1);
  if (!server) {
    return NextResponse.json({ error: "Server not found" }, { status: 404 });
  }

  await db.delete(stars).where(and(eq(stars.userId, userId), eq(stars.serverId, server.id)));

  const [{ starCount }] = await db
    .select({ starCount: count() })
    .from(stars)
    .where(eq(stars.serverId, server.id));

  return NextResponse.json({ starred: false, starCount });
}
