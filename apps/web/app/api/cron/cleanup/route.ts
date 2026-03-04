import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { pdfRenders, workspaces, lt, sql, eq, isNotNull } from "@pdfkit/db";
import { deleteR2Object } from "@/lib/r2";
import { env } from "@/lib/env";

export const dynamic = "force-dynamic";

export async function POST(request: Request): Promise<NextResponse> {
  try {
    const secret = request.headers.get("x-cron-secret");
    if (secret !== env().CRON_SECRET) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const now = new Date();

    // Delete expired renders + their R2 files
    const expiredRenders = await db
      .select({ id: pdfRenders.id, fileKey: pdfRenders.fileKey })
      .from(pdfRenders)
      .where(lt(pdfRenders.expiresAt, now));

    let cleaned = 0;
    for (const render of expiredRenders) {
      if (render.fileKey) {
        try {
          await deleteR2Object(render.fileKey);
        } catch (err) {
          console.error(`Failed to delete R2 object ${render.fileKey}:`, err);
        }
      }
      await db.delete(pdfRenders).where(eq(pdfRenders.id, render.id));
      cleaned++;
    }

    // Monthly pdfCount reset: reset on first day of month
    if (now.getDate() === 1) {
      await db
        .update(workspaces)
        .set({ pdfCount: 0, updatedAt: now })
        .where(isNotNull(workspaces.id));
    }

    return NextResponse.json({ cleaned, resetPdfCount: now.getDate() === 1 });
  } catch (error) {
    console.error("Cleanup cron error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
