import { SERVERS_INDEX, searchClient } from "@/lib/meilisearch";
import { VISIBLE_STATUS_FILTER } from "@/lib/server-visibility";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q") ?? "";
  const category = searchParams.get("category");
  const page = Math.max(1, Number(searchParams.get("page") ?? 1));
  const limit = Math.min(50, Math.max(1, Number(searchParams.get("limit") ?? 20)));

  const filter: string[] = [];
  if (category) filter.push(`category = "${category}"`);
  filter.push(VISIBLE_STATUS_FILTER);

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
