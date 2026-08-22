import { SERVERS_INDEX, searchClient } from "@/lib/meilisearch";
import { checkRateLimit } from "@/lib/rate-limit";
import { VISIBLE_STATUS_FILTER } from "@/lib/server-visibility";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const rateLimited = checkRateLimit(request);
  if (rateLimited) return rateLimited;

  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q") ?? "";
  const category = searchParams.get("category");
  const page = Math.max(1, Number(searchParams.get("page") ?? 1));
  const limit = Math.min(50, Math.max(1, Number(searchParams.get("limit") ?? 20)));

  const filter: string[] = [VISIBLE_STATUS_FILTER];
  if (category) filter.push(`category = "${category}"`);

  const index = searchClient.index(SERVERS_INDEX);
  const results = await index.search(q, {
    filter,
    limit,
    offset: (page - 1) * limit,
  });

  return NextResponse.json({
    query: q,
    hits: results.hits,
    totalHits: results.estimatedTotalHits,
    page,
    limit,
  });
}
