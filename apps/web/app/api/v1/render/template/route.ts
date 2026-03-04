import { NextResponse } from "next/server";
import { z } from "zod";
import Handlebars from "handlebars";
import { authenticateApiKey } from "@/lib/api-auth";
import { db } from "@/lib/db";
import { pdfRenders, templates, workspaces, eq, and, sql } from "@pdfkit/db";
import { pdfRenderQueue } from "@/lib/queue";
import { sanitizeHtml } from "@/lib/sanitize-html";
import { checkRateLimit } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

const templateRenderSchema = z.object({
  templateId: z.string().uuid(),
  variables: z.record(z.string(), z.unknown()).optional(),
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
    const parsed = templateRenderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid request body", details: parsed.error.flatten().fieldErrors },
        { status: 400 },
      );
    }

    const [template] = await db
      .select()
      .from(templates)
      .where(
        and(
          eq(templates.id, parsed.data.templateId),
          eq(templates.workspaceId, workspace.id),
        ),
      )
      .limit(1);

    if (!template) {
      return NextResponse.json({ error: "Template not found" }, { status: 404 });
    }

    let compiledHtml: string;
    try {
      const compile = Handlebars.compile(template.htmlContent);
      compiledHtml = compile(parsed.data.variables ?? {});
    } catch {
      return NextResponse.json(
        { error: "Failed to compile template" },
        { status: 422 },
      );
    }

    const sanitized = sanitizeHtml(compiledHtml);

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    const [render] = await db
      .insert(pdfRenders)
      .values({
        workspaceId: workspace.id,
        templateId: template.id,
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
      templateId: template.id,
      webhookUrl: parsed.data.webhookUrl,
    });

    return NextResponse.json(
      { id: render.id, status: render.status, createdAt: render.createdAt },
      { status: 202 },
    );
  } catch (error) {
    console.error("Template render API error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
