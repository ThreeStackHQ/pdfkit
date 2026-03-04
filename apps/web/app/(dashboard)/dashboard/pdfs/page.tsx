"use client";

import { useState } from "react";
import { Download, Trash2, RefreshCw } from "lucide-react";

type Status = "done" | "processing" | "failed";

interface PdfRow {
  filename: string;
  template: string;
  status: Status;
  size: string;
  expiresIn: string;
  created: string;
}

const allPdfs: PdfRow[] = [
  { filename: "invoice-2847.pdf", template: "Invoice Template", status: "done", size: "142 KB", expiresIn: "6 days", created: "2 min ago" },
  { filename: "report-q4.pdf", template: "Report", status: "done", size: "287 KB", expiresIn: "5 days", created: "15 min ago" },
  { filename: "receipt-4521.pdf", template: "None", status: "processing", size: "—", expiresIn: "—", created: "just now" },
  { filename: "summary-dec.pdf", template: "Summary", status: "done", size: "98 KB", expiresIn: "4 days", created: "1 hr ago" },
  { filename: "contract-acme.pdf", template: "None", status: "failed", size: "—", expiresIn: "—", created: "3 hrs ago" },
  { filename: "statement-jan.pdf", template: "None", status: "done", size: "201 KB", expiresIn: "3 days", created: "4 hrs ago" },
  { filename: "invoice-2848.pdf", template: "Invoice", status: "done", size: "138 KB", expiresIn: "2 days", created: "yesterday" },
  { filename: "report-nov.pdf", template: "Report", status: "failed", size: "—", expiresIn: "—", created: "2 days ago" },
];

const tabs = ["All", "Done", "Processing", "Failed"] as const;

const statusStyles: Record<Status, string> = {
  done: "bg-green-500/10 text-green-400",
  processing: "bg-indigo-500/10 text-indigo-400",
  failed: "bg-red-500/10 text-red-400",
};

const codeSnippet = `curl -X POST https://pdfkit.threestack.io/api/v1/render \\
  -H "Authorization: Bearer pk_live_..." \\
  -d '{"html": "<h1>Hello PDF</h1>"}'`;

export default function PdfsPage() {
  const [activeTab, setActiveTab] = useState<(typeof tabs)[number]>("All");

  const filtered =
    activeTab === "All"
      ? allPdfs
      : allPdfs.filter(
          (p) => p.status === activeTab.toLowerCase()
        );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">PDFs</h1>
        <p className="mt-1 text-slate-400">Your rendered PDF files</p>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-1 rounded-lg bg-slate-900 p-1">
        {tabs.map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab)}
            className={`rounded-md px-4 py-1.5 text-sm font-medium transition-colors ${
              activeTab === tab
                ? "bg-slate-800 text-white"
                : "text-slate-400 hover:text-slate-300"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {filtered.length > 0 ? (
        <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-800 text-slate-500">
                  <th className="px-5 py-3 font-medium">Filename</th>
                  <th className="px-5 py-3 font-medium">Template</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 font-medium">Size</th>
                  <th className="px-5 py-3 font-medium">Expires In</th>
                  <th className="px-5 py-3 font-medium">Created</th>
                  <th className="px-5 py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((pdf) => (
                  <tr
                    key={pdf.filename}
                    className="border-b border-slate-800/50 last:border-0"
                  >
                    <td className="px-5 py-3 font-medium text-white">
                      {pdf.filename}
                    </td>
                    <td className="px-5 py-3 text-slate-400">
                      {pdf.template}
                    </td>
                    <td className="px-5 py-3">
                      <span
                        className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${statusStyles[pdf.status]}`}
                      >
                        {pdf.status}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-slate-400">{pdf.size}</td>
                    <td className="px-5 py-3 text-slate-400">
                      {pdf.expiresIn}
                    </td>
                    <td className="px-5 py-3 text-slate-400">{pdf.created}</td>
                    <td className="px-5 py-3">
                      <div className="flex gap-2">
                        {pdf.status === "done" && (
                          <>
                            <button type="button" className="text-indigo-400 hover:text-indigo-300">
                              <Download className="h-4 w-4" />
                            </button>
                            <button type="button" className="text-red-400 hover:text-red-300">
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </>
                        )}
                        {pdf.status === "failed" && (
                          <>
                            <button type="button" className="text-amber-400 hover:text-amber-300">
                              <RefreshCw className="h-4 w-4" />
                            </button>
                            <button type="button" className="text-red-400 hover:text-red-300">
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-slate-800 bg-slate-900 p-8 text-center">
          <p className="text-lg font-medium text-white">No PDFs found</p>
          <p className="mt-2 text-sm text-slate-400">
            Make your first render with the API
          </p>
          <div className="mx-auto mt-4 max-w-lg rounded-xl border border-slate-800 bg-slate-900 p-4 text-left">
            <pre className="overflow-x-auto font-mono text-sm text-green-300">
              {codeSnippet}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}
