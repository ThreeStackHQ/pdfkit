import { Worker, Job } from "bullmq";
import { chromium } from "playwright";
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { createDb, pdfRenders, eq } from "@pdfkit/db";
import { createHmac } from "crypto";

const REDIS_URL = process.env.REDIS_URL ?? "redis://localhost:6379";
const DATABASE_URL = process.env.DATABASE_URL;
const R2_ACCOUNT_ID = process.env.R2_ACCOUNT_ID;
const R2_ACCESS_KEY_ID = process.env.R2_ACCESS_KEY_ID;
const R2_SECRET_ACCESS_KEY = process.env.R2_SECRET_ACCESS_KEY;
const R2_BUCKET = process.env.R2_BUCKET;
const WEBHOOK_SECRET = process.env.WEBHOOK_SECRET ?? "pdfkit-webhook-secret";

if (!DATABASE_URL) throw new Error("DATABASE_URL is required");
if (!R2_ACCOUNT_ID) throw new Error("R2_ACCOUNT_ID is required");
if (!R2_ACCESS_KEY_ID) throw new Error("R2_ACCESS_KEY_ID is required");
if (!R2_SECRET_ACCESS_KEY) throw new Error("R2_SECRET_ACCESS_KEY is required");
if (!R2_BUCKET) throw new Error("R2_BUCKET is required");

const db = createDb(DATABASE_URL);

const s3 = new S3Client({
  region: "auto",
  endpoint: `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: R2_ACCESS_KEY_ID,
    secretAccessKey: R2_SECRET_ACCESS_KEY,
  },
});

interface PdfRenderJob {
  renderId: string;
  workspaceId: string;
  htmlContent: string;
  templateId?: string;
  webhookUrl?: string;
}

function signWebhookPayload(payload: string): string {
  return createHmac("sha256", WEBHOOK_SECRET).update(payload).digest("hex");
}

async function deliverWebhook(
  url: string,
  renderId: string,
  status: "done" | "failed",
  fileSize?: number,
): Promise<void> {
  const payload = JSON.stringify({ renderId, status, fileSize });
  const signature = signWebhookPayload(payload);

  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-PDFKit-Signature": signature,
    },
    body: payload,
    signal: AbortSignal.timeout(10_000),
  });

  if (!res.ok) {
    console.warn(`Webhook delivery failed: ${res.status} ${res.statusText}`);
  }

  await db
    .update(pdfRenders)
    .set({ webhookDeliveredAt: new Date() })
    .where(eq(pdfRenders.id, renderId));
}

const worker = new Worker<PdfRenderJob>(
  "pdf-render",
  async (job: Job<PdfRenderJob>) => {
    const { renderId, workspaceId, htmlContent, webhookUrl } = job.data;

    console.log(`[${renderId}] Starting render...`);

    // 1. Mark as processing
    await db
      .update(pdfRenders)
      .set({ status: "processing", updatedAt: new Date() })
      .where(eq(pdfRenders.id, renderId));

    // 2. Render HTML to PDF with Playwright
    const browser = await chromium.launch({ headless: true });
    try {
      const page = await browser.newPage();
      await page.setContent(htmlContent, { waitUntil: "networkidle" });
      const pdfBuffer = await page.pdf({
        format: "A4",
        printBackground: true,
        margin: { top: "10mm", right: "10mm", bottom: "10mm", left: "10mm" },
      });

      // 3. Upload to R2
      const fileKey = `renders/${workspaceId}/${renderId}.pdf`;
      await s3.send(
        new PutObjectCommand({
          Bucket: R2_BUCKET,
          Key: fileKey,
          Body: pdfBuffer,
          ContentType: "application/pdf",
        }),
      );

      // 4. Update render: status=done
      await db
        .update(pdfRenders)
        .set({
          status: "done",
          fileKey,
          fileSize: pdfBuffer.length,
          updatedAt: new Date(),
        })
        .where(eq(pdfRenders.id, renderId));

      console.log(`[${renderId}] Done. Size: ${pdfBuffer.length} bytes`);

      // 5. Deliver webhook if configured
      if (webhookUrl) {
        try {
          await deliverWebhook(webhookUrl, renderId, "done", pdfBuffer.length);
        } catch (err) {
          console.error(`[${renderId}] Webhook delivery failed:`, err);
        }
      }
    } finally {
      await browser.close();
    }
  },
  {
    connection: { url: REDIS_URL },
    concurrency: 2,
  },
);

worker.on("completed", (job) => {
  console.log(`[${job.data.renderId}] Job completed`);
});

worker.on("failed", async (job, err) => {
  if (!job) {
    console.error("Job failed with no job reference:", err.message);
    return;
  }

  console.error(`[${job.data.renderId}] Job failed (attempt ${job.attemptsMade}/${job.opts.attempts ?? 3}):`, err.message);

  // On final failure, mark as failed
  if (job.attemptsMade >= (job.opts.attempts ?? 3)) {
    try {
      await db
        .update(pdfRenders)
        .set({
          status: "failed",
          errorMessage: err.message.slice(0, 1000),
          updatedAt: new Date(),
        })
        .where(eq(pdfRenders.id, job.data.renderId));

      if (job.data.webhookUrl) {
        await deliverWebhook(job.data.webhookUrl, job.data.renderId, "failed");
      }
    } catch (updateErr) {
      console.error(`[${job.data.renderId}] Failed to update status:`, updateErr);
    }
  }
});

console.log("PDFKit worker starting...");
