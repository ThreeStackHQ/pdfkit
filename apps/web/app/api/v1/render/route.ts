import { NextResponse } from "next/server";
import { z } from "zod";
import { authenticateApiKey } from "@/lib/api-auth";
import { db } from "@/lib/db";
import { pdfRenders, workspaces, sql } from "@pdfkit/db";
import { pdfRenderQueue } from "@/lib/queue";
import { sanitizeHtml } from "@/lib/sanitize-html";
import { checkRateLimit } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

const renderSchema = z.object({
  html: z.string().min(1).max(5_000_000),
  webhookUrl: z.string().url().max(500).startsWith("https://").optional(),
});

export async function POST(request: Request): Promise<NextResponse> {
  try {
    const authResult = await authenticateApiKey(request);
    if ("error" in authResult) {
      return NextResponse.json(
        { error: authResult.error },
        { status: authResult.status },
      );
    }

    const { workspace } = authResult;

    const rl = checkRateLimit(workspace.id);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Rate limit exceeded" },
        {
          status: 429,
          headers: { "Retry-After": String(Math.ceil(rl.retryAfterMs / 1000)) },
        },
      );
    }

    if (workspace.pdfCount >= workspace.pdfLimit) {
      return NextResponse.json(
        { error: "Monthly PDF quota exceeded. Upgrade your plan." },
        { status: 402 },
      );
    }

    const body: unknown = await request.json();
    const parsed = renderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid request body", details: parsed.error.flatten().fieldErrors },
        { status: 400 },
      );
    }

    const sanitized = sanitizeHtml(parsed.data.html);

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    const [render] = await db
      .insert(pdfRenders)
      .values({
        workspaceId: workspace.id,
        htmlContent: sanitized,
        webhookUrl: parsed.data.webhookUrl,
        expiresAt,
      })
      .returning({
        id: pdfRenders.id,
        status: pdfRenders.status,
        createdAt: pdfRenders.createdAt,
      });

    await db
      .update(workspaces)
      .set({ pdfCount: sql`${workspaces.pdfCount} + 1` })
      .where(sql`${workspaces.id} = ${workspace.id}`);

    await pdfRenderQueue.add("render", {
      renderId: render.id,
      workspaceId: workspace.id,
      htmlContent: sanitized,
      webhookUrl: parsed.data.webhookUrl,
    });

    return NextResponse.json(
      { id: render.id, status: render.status, createdAt: render.createdAt },
      { status: 202 },
    );
  } catch (error) {
    console.error("Render API error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
