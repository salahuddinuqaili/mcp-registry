import { db } from "@/db";
import { servers } from "@/db/schema";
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

  const conditions = [eq(servers.status, "active")];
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
  const body = await request.json();
  return NextResponse.json(
    { message: "Server submission not yet implemented", received: body },
    { status: 201 },
  );
}
