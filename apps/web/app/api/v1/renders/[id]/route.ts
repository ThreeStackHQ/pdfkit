import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: { id: string } },
): Promise<NextResponse> {
  // TODO: get render by id
  return NextResponse.json({ id: params.id, status: "pending" });
}

export async function DELETE(
  _request: Request,
  { params }: { params: { id: string } },
): Promise<NextResponse> {
  // TODO: delete render and associated file
  return NextResponse.json({ id: params.id, deleted: true });
}
