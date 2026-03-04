import { createHash, timingSafeEqual } from "crypto";
import { eq, and, isNull } from "drizzle-orm";
import { workspaceApiKeys, workspaces } from "@pdfkit/db";
import { db } from "./db";

export async function authenticateApiKey(request: Request) {
  const authHeader = request.headers.get("authorization");
  if (!authHeader?.startsWith("Bearer ")) {
    return { error: "Missing or invalid Authorization header", status: 401 };
  }

  const plainKey = authHeader.slice(7);
  const keyHash = createHash("sha256").update(plainKey).digest("hex");

  const [apiKey] = await db
    .select({
      id: workspaceApiKeys.id,
      workspaceId: workspaceApiKeys.workspaceId,
      revokedAt: workspaceApiKeys.revokedAt,
    })
    .from(workspaceApiKeys)
    .where(
      and(
        isNull(workspaceApiKeys.revokedAt),
      ),
    )
    .limit(100);

  // Find matching key using timingSafeEqual
  const allKeys = await db
    .select({
      id: workspaceApiKeys.id,
      workspaceId: workspaceApiKeys.workspaceId,
      keyHash: workspaceApiKeys.keyHash,
      revokedAt: workspaceApiKeys.revokedAt,
    })
    .from(workspaceApiKeys)
    .where(isNull(workspaceApiKeys.revokedAt));

  const matchedKey = allKeys.find((k) => {
    try {
      return timingSafeEqual(
        Buffer.from(k.keyHash, "hex"),
        Buffer.from(keyHash, "hex"),
      );
    } catch {
      return false;
    }
  });

  if (!matchedKey) {
    return { error: "Invalid API key", status: 401 };
  }

  const [workspace] = await db
    .select()
    .from(workspaces)
    .where(eq(workspaces.id, matchedKey.workspaceId))
    .limit(1);

  if (!workspace) {
    return { error: "Workspace not found", status: 404 };
  }

  return { workspace, apiKeyId: matchedKey.id };
}
