import { NextResponse } from "next/server";
import { eq, and } from "drizzle-orm";
import { db } from "@/lib/db";
import { workspaceApiKeys } from "@pdfkit/db";
import { getWorkspaceFromSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function DELETE(
  _request: Request,
  { params }: { params: { id: string } },
): Promise<NextResponse> {
  const workspace = await getWorkspaceFromSession();
  if (!workspace) {
    return NextResponse.json(
      { status: "fail", message: "Unauthorized" },
      { status: 401 },
    );
  }

  const [updated] = await db
    .update(workspaceApiKeys)
    .set({ revokedAt: new Date() })
    .where(
      and(
        eq(workspaceApiKeys.id, params.id),
        eq(workspaceApiKeys.workspaceId, workspace.id),
      ),
    )
    .returning({ id: workspaceApiKeys.id });

  if (!updated) {
    return NextResponse.json(
      { status: "fail", message: "API key not found" },
      { status: 404 },
    );
  }

  return NextResponse.json({ status: "success", data: { id: updated.id, revoked: true } });
}
