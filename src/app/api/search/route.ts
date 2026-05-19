import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q") ?? "";

  // TODO: Proxy search to Meilisearch index
  return NextResponse.json({
    query,
    hits: [],
    message: "Search not yet implemented",
  });
}
