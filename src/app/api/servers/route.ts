import { db } from "@/db";
import { servers } from "@/db/schema";
import { auth } from "@/lib/auth";
import { generateConfigSnippets } from "@/lib/config-generator";
import { isVisible } from "@/lib/server-visibility";
import { and, count, eq, sql } from "drizzle-orm";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category");
  const featured = searchParams.get("featured");
  const page = Math.max(1, Number(searchParams.get("page") ?? 1));
  const limit = Math.min(50, Math.max(1, Number(searchParams.get("limit") ?? 20)));
  const sort = searchParams.get("sort") ?? "githubStars";
  const offset = (page - 1) * limit;

  const conditions = [isVisible()];
  if (category) conditions.push(eq(servers.category, category));
  if (featured === "true") conditions.push(eq(servers.featured, true));

  const where = conditions.length > 1 ? and(...conditions) : conditions[0];

  const sortColumn =
    sort === "name" ? servers.name : sort === "createdAt" ? servers.createdAt : servers.githubStars;
  const orderDir = sort === "name" ? sql`${sortColumn} asc` : sql`${sortColumn} desc nulls last`;

  const [data, [{ total }]] = await Promise.all([
    db.select().from(servers).where(where).orderBy(orderDir).limit(limit).offset(offset),
    db.select({ total: count() }).from(servers).where(where),
  ]);

  return NextResponse.json({
    servers: data,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  });
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  const body = await request.json();
  const { name, description, repositoryUrl, installCommand, npmPackage, category } = body;

  if (!name || !description || !category) {
    return NextResponse.json(
      { error: "name, description, and category are required" },
      { status: 400 },
    );
  }

  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

  const existing = await db
    .select({ id: servers.id })
    .from(servers)
    .where(eq(servers.slug, slug))
    .limit(1);
  if (existing.length > 0) {
    return NextResponse.json({ error: "A server with this name already exists" }, { status: 409 });
  }

  const configSnippets = generateConfigSnippets({
    name,
    slug,
    installCommand: installCommand || null,
    npmPackage: npmPackage || null,
  });

  const [inserted] = await db
    .insert(servers)
    .values({
      name,
      slug,
      description,
      repositoryUrl: repositoryUrl || null,
      installCommand: installCommand || null,
      npmPackage: npmPackage || null,
      category,
      author: session.user.name ?? "Unknown",
      status: "pending",
      configSnippets: Object.keys(configSnippets).length > 0 ? configSnippets : null,
      submittedBy: session.user.id,
    })
    .returning();

  return NextResponse.json({ server: inserted }, { status: 201 });
}
