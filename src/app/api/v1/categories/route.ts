import { db } from "@/db";
import { categories, servers } from "@/db/schema";
import { checkRateLimit } from "@/lib/rate-limit";
import { count, eq } from "drizzle-orm";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const rateLimited = checkRateLimit(request);
  if (rateLimited) return rateLimited;

  const results = await db
    .select({
      id: categories.id,
      name: categories.name,
      slug: categories.slug,
      description: categories.description,
      serverCount: count(servers.id),
    })
    .from(categories)
    .leftJoin(servers, eq(categories.slug, servers.category))
    .groupBy(categories.id, categories.name, categories.slug, categories.description)
    .orderBy(categories.name);

  return NextResponse.json({ categories: results });
}
