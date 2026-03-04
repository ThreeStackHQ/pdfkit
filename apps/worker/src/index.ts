import { Worker, Job } from "bullmq";

const REDIS_URL = process.env.REDIS_URL ?? "redis://localhost:6379";

interface PdfRenderJob {
  renderId: string;
  workspaceId: string;
  htmlContent: string;
  templateId?: string;
  webhookUrl?: string;
}

const worker = new Worker<PdfRenderJob>(
  "pdf-render",
  async (job: Job<PdfRenderJob>) => {
    const { renderId, htmlContent } = job.data;

    // TODO: render HTML to PDF with Puppeteer/Playwright
    // TODO: upload to R2 with @aws-sdk/client-s3
    // TODO: update pdf_renders row with fileKey, fileSize, status=done
    // TODO: deliver webhook if webhookUrl set

    console.log(`Processing render ${renderId}, html length: ${htmlContent.length}`);
  },
  {
    connection: { url: REDIS_URL },
    concurrency: 2,
  },
);

worker.on("completed", (job) => {
  console.log(`Render ${job.data.renderId} completed`);
});

worker.on("failed", (job, err) => {
  console.error(`Render ${job?.data.renderId} failed:`, err.message);
});

console.log("PDFKit worker starting...");
