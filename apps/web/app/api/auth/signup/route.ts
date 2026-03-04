import { NextResponse } from "next/server";
import { hash } from "bcryptjs";
import { randomBytes } from "crypto";
import { z } from "zod";
import { db } from "@/lib/db";
import { users, workspaces, workspaceMembers } from "@pdfkit/db";

const signupSchema = z.object({
  email: z.string().email().max(255),
  password: z.string().min(8).max(128),
  name: z.string().min(1).max(255),
  workspaceName: z.string().min(1).max(255),
});

function slugify(name: string): string {
  const base = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  const rand = randomBytes(2).toString("hex");
  return `${base}-${rand}`;
}

export async function POST(request: Request): Promise<NextResponse> {
  try {
    const body: unknown = await request.json();
    const parsed = signupSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { status: "fail", message: "Validation error", errors: parsed.error.flatten().fieldErrors },
        { status: 422 },
      );
    }

    const { email, password, name, workspaceName } = parsed.data;

    // Check if email already exists
    const { eq } = await import("drizzle-orm");
    const [existing] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (existing) {
      return NextResponse.json(
        { status: "fail", message: "Email already registered" },
        { status: 409 },
      );
    }

    const passwordHash = await hash(password, 10);

    // Create user
    const [user] = await db
      .insert(users)
      .values({ email, passwordHash, name })
      .returning({ id: users.id });

    // Create workspace
    const slug = slugify(workspaceName);
    const [workspace] = await db
      .insert(workspaces)
      .values({ name: workspaceName, slug })
      .returning({ id: workspaces.id, slug: workspaces.slug });

    // Create workspace membership (owner)
    await db.insert(workspaceMembers).values({
      workspaceId: workspace.id,
      userId: user.id,
      role: "owner",
    });

    return NextResponse.json(
      {
        status: "success",
        data: {
          userId: user.id,
          workspaceId: workspace.id,
          workspaceSlug: workspace.slug,
        },
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Signup error:", error);
    return NextResponse.json(
      { status: "fail", message: "Internal server error" },
      { status: 500 },
    );
  }
}
