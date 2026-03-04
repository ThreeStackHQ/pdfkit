import { NextResponse } from "next/server";
import { randomBytes, createHash } from "crypto";
import { eq, isNull } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/lib/db";
import { workspaceApiKeys } from "@pdfkit/db";
import { getWorkspaceFromSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(): Promise<NextResponse> {
  const workspace = await getWorkspaceFromSession();
  if (!workspace) {
    return NextResponse.json(
      { status: "fail", message: "Unauthorized" },
      { status: 401 },
    );
  }

  const keys = await db
    .select({
      id: workspaceApiKeys.id,
      keyPrefix: workspaceApiKeys.keyPrefix,
      name: workspaceApiKeys.name,
      createdAt: workspaceApiKeys.createdAt,
      revokedAt: workspaceApiKeys.revokedAt,
    })
    .from(workspaceApiKeys)
    .where(eq(workspaceApiKeys.workspaceId, workspace.id));

  return NextResponse.json({ status: "success", data: keys });
}

const createKeySchema = z.object({
  name: z.string().min(1).max(255),
});

export async function POST(request: Request): Promise<NextResponse> {
  const workspace = await getWorkspaceFromSession();
  if (!workspace) {
    return NextResponse.json(
      { status: "fail", message: "Unauthorized" },
      { status: 401 },
    );
  }

  const body: unknown = await request.json();
  const parsed = createKeySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { status: "fail", message: "Validation error", errors: parsed.error.flatten().fieldErrors },
      { status: 422 },
    );
  }

  const plainKey = `pk_live_${randomBytes(24).toString("hex")}`;
  const keyHash = createHash("sha256").update(plainKey).digest("hex");
  const keyPrefix = plainKey.slice(0, 12);

  const [apiKey] = await db
    .insert(workspaceApiKeys)
    .values({
      workspaceId: workspace.id,
      keyHash,
      keyPrefix,
      name: parsed.data.name,
    })
    .returning({
      id: workspaceApiKeys.id,
      keyPrefix: workspaceApiKeys.keyPrefix,
      name: workspaceApiKeys.name,
      createdAt: workspaceApiKeys.createdAt,
    });

  return NextResponse.json(
    {
      status: "success",
      data: { ...apiKey, key: plainKey },
    },
    { status: 201 },
  );
}
