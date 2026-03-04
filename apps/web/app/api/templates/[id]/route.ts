import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: { id: string } },
): Promise<NextResponse> {
  // TODO: get template by id
  return NextResponse.json({ id: params.id });
}

export async function PATCH(
  _request: Request,
  { params }: { params: { id: string } },
): Promise<NextResponse> {
  // TODO: update template
  return NextResponse.json({ id: params.id, updated: true });
}

export async function DELETE(
  _request: Request,
  { params }: { params: { id: string } },
): Promise<NextResponse> {
  // TODO: delete template
  return NextResponse.json({ id: params.id, deleted: true });
}
