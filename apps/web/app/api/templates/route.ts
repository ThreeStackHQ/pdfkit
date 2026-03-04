import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(): Promise<NextResponse> {
  // TODO: list templates for workspace
  return NextResponse.json({ templates: [] });
}

export async function POST(): Promise<NextResponse> {
  // TODO: create template
  return NextResponse.json({ id: "stub", name: "Untitled" }, { status: 201 });
}
