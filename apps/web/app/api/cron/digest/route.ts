import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { workspaces, workspaceMembers, users, sql } from "@pdfkit/db";
import { Resend } from "resend";
import { env } from "@/lib/env";
import { verifyCronSecret } from "@/lib/cron-auth";
import { escapeHtml } from "@/lib/escape";

export const dynamic = "force-dynamic";

export async function POST(request: Request): Promise<NextResponse> {
  try {
    if (!verifyCronSecret(request)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const resend = new Resend(env().RESEND_API_KEY);

    // Get all workspaces with their owner emails
    const rows = await db
      .select({
        workspaceName: workspaces.name,
        plan: workspaces.plan,
        pdfCount: workspaces.pdfCount,
        pdfLimit: workspaces.pdfLimit,
        ownerEmail: users.email,
        ownerName: users.name,
      })
      .from(workspaces)
      .innerJoin(
        workspaceMembers,
        sql`${workspaceMembers.workspaceId} = ${workspaces.id} AND ${workspaceMembers.role} = 'owner'`,
      )
      .innerJoin(users, sql`${users.id} = ${workspaceMembers.userId}`);

    let sent = 0;
    for (const row of rows) {
      try {
        const safeName = escapeHtml(row.ownerName);
        const safeWorkspace = escapeHtml(row.workspaceName);
        const safePlan = escapeHtml(row.plan);

        await resend.emails.send({
          from: "PDFKit <noreply@pdfkit.dev>",
          to: row.ownerEmail,
          subject: `Weekly digest — ${row.workspaceName}`,
          html: `
            <h2>Hi ${safeName},</h2>
            <p>Here's your weekly usage summary for <strong>${safeWorkspace}</strong>:</p>
            <ul>
              <li>Plan: ${safePlan}</li>
              <li>PDFs rendered this month: ${row.pdfCount} / ${row.pdfLimit}</li>
            </ul>
            <p>— PDFKit</p>
          `,
        });
        sent++;
      } catch (err) {
        console.error(`Failed to send digest to ${row.ownerEmail}:`, err);
      }
    }

    return NextResponse.json({ sent });
  } catch (error) {
    console.error("Digest cron error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
