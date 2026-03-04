import { NextResponse } from "next/server";
import { authenticateApiKey } from "@/lib/api-auth";
import { db } from "@/lib/db";
import { pdfRenders, eq, and } from "@pdfkit/db";
import { getPresignedDownloadUrl, deleteR2Object } from "@/lib/r2";

export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
): Promise<NextResponse> {
  try {
    const authResult = await authenticateApiKey(request);
    if ("error" in authResult) {
      return NextResponse.json(
        { error: authResult.error },
        { status: authResult.status },
      );
    }

    const { id } = await params;
    const { workspace } = authResult;

    const [render] = await db
      .select()
      .from(pdfRenders)
      .where(and(eq(pdfRenders.id, id), eq(pdfRenders.workspaceId, workspace.id)))
      .limit(1);

    if (!render) {
      return NextResponse.json({ error: "Render not found" }, { status: 404 });
    }

    let downloadUrl: string | null = null;
    if (render.fileKey && render.status === "done") {
      downloadUrl = await getPresignedDownloadUrl(render.fileKey);
    }

    return NextResponse.json({
      id: render.id,
      status: render.status,
      fileSize: render.fileSize,
      templateId: render.templateId,
      errorMessage: render.errorMessage,
      downloadUrl,
      createdAt: render.createdAt,
      expiresAt: render.expiresAt,
    });
  } catch (error) {
    console.error("Get render error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
): Promise<NextResponse> {
  try {
    const authResult = await authenticateApiKey(request);
    if ("error" in authResult) {
      return NextResponse.json(
        { error: authResult.error },
        { status: authResult.status },
      );
    }

    const { id } = await params;
    const { workspace } = authResult;

    const [render] = await db
      .select({ id: pdfRenders.id, fileKey: pdfRenders.fileKey })
      .from(pdfRenders)
      .where(and(eq(pdfRenders.id, id), eq(pdfRenders.workspaceId, workspace.id)))
      .limit(1);

    if (!render) {
      return NextResponse.json({ error: "Render not found" }, { status: 404 });
    }

    if (render.fileKey) {
      await deleteR2Object(render.fileKey);
    }

    await db
      .delete(pdfRenders)
      .where(eq(pdfRenders.id, render.id));

    return new NextResponse(null, { status: 204 });
  } catch (error) {
    console.error("Delete render error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
