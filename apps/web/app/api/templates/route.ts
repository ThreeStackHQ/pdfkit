import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { templates, eq, desc, sql } from "@pdfkit/db";
import { getWorkspaceFromSession } from "@/lib/auth";
import { getTier } from "@/lib/tier";

export const dynamic = "force-dynamic";

const createTemplateSchema = z.object({
  name: z.string().min(1).max(255),
  htmlContent: z.string().min(1).max(5_000_000),
  variables: z.array(z.string()).optional(),
});

export async function GET(): Promise<NextResponse> {
  try {
    const workspace = await getWorkspaceFromSession();
    if (!workspace) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const result = await db
      .select({
        id: templates.id,
        name: templates.name,
        variables: templates.variables,
        createdAt: templates.createdAt,
        updatedAt: templates.updatedAt,
      })
      .from(templates)
      .where(eq(templates.workspaceId, workspace.id))
      .orderBy(desc(templates.createdAt));

    return NextResponse.json({ templates: result });
  } catch (error) {
    console.error("List templates error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}

export async function POST(request: Request): Promise<NextResponse> {
  try {
    const workspace = await getWorkspaceFromSession();
    if (!workspace) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const tier = getTier(workspace.plan);

    const [countResult] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(templates)
      .where(eq(templates.workspaceId, workspace.id));

    if (countResult.count >= tier.templateLimit) {
      return NextResponse.json(
        { error: `Template limit reached (${tier.templateLimit}). Upgrade your plan.` },
        { status: 402 },
      );
    }

    const body: unknown = await request.json();
    const parsed = createTemplateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid request body", details: parsed.error.flatten().fieldErrors },
        { status: 400 },
      );
    }

    const [template] = await db
      .insert(templates)
      .values({
        workspaceId: workspace.id,
        name: parsed.data.name,
        htmlContent: parsed.data.htmlContent,
        variables: parsed.data.variables ?? [],
      })
      .returning();

    return NextResponse.json(
      {
        id: template.id,
        name: template.name,
        variables: template.variables,
        createdAt: template.createdAt,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Create template error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
