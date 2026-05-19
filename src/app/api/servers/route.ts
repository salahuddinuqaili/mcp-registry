import { NextResponse } from "next/server";

export async function GET() {
  // TODO: Query servers from database via Drizzle
  return NextResponse.json({
    servers: [],
    message: "Server listing not yet implemented",
  });
}

export async function POST(request: Request) {
  // TODO: Validate and insert new server via Drizzle
  const body = await request.json();
  return NextResponse.json(
    { message: "Server submission not yet implemented", received: body },
    { status: 201 },
  );
}
