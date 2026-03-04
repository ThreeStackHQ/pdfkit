import { NextResponse } from "next/server";
import { authenticateApiKey } from "@/lib/api-auth";
import { db } from "@/lib/db";
import { pdfRenders, eq, desc, and, sql } from "@pdfkit/db";

export const dynamic = "force-dynamic";

export async function GET(request: Request): Promise<NextResponse> {
  try {
    const authResult = await authenticateApiKey(request);
    if ("error" in authResult) {
      return NextResponse.json(
        { error: authResult.error },
        { status: authResult.status },
      );
    }

    const { workspace } = authResult;

    const url = new URL(request.url);
    const page = Math.max(1, Number(url.searchParams.get("page") ?? "1"));
    const limit = Math.min(100, Math.max(1, Number(url.searchParams.get("limit") ?? "20")));
    const status = url.searchParams.get("status");
    const offset = (page - 1) * limit;

    const conditions = [eq(pdfRenders.workspaceId, workspace.id)];
    if (status && ["pending", "processing", "done", "failed"].includes(status)) {
      conditions.push(sql`${pdfRenders.status} = ${status}`);
    }

    const where = and(...conditions);

    const [renders, countResult] = await Promise.all([
      db
        .select({
          id: pdfRenders.id,
          status: pdfRenders.status,
          fileSize: pdfRenders.fileSize,
          templateId: pdfRenders.templateId,
          createdAt: pdfRenders.createdAt,
          expiresAt: pdfRenders.expiresAt,
        })
        .from(pdfRenders)
        .where(where)
        .orderBy(desc(pdfRenders.createdAt))
        .limit(limit)
        .offset(offset),
      db
        .select({ count: sql<number>`count(*)::int` })
        .from(pdfRenders)
        .where(where),
    ]);

    return NextResponse.json({
      renders,
      total: countResult[0].count,
      page,
      limit,
    });
  } catch (error) {
    console.error("List renders error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
