import Link from "next/link";
import {
  FileText,
  Copy,
  Zap,
  Clock,
  Download,
  Trash2,
} from "lucide-react";
import { CopyButton } from "./copy-button";

const kpis = [
  {
    label: "PDFs This Month",
    value: "247",
    subtitle: "of 1,000 quota",
    icon: FileText,
    iconColor: "text-indigo-400 bg-indigo-500/10",
  },
  {
    label: "Templates",
    value: "8",
    subtitle: "3 template limit on Free",
    icon: Copy,
    iconColor: "text-slate-400 bg-slate-500/10",
  },
  {
    label: "API Calls Today",
    value: "34",
    subtitle: "Last 30 days: 892",
    icon: Zap,
    iconColor: "text-indigo-400 bg-indigo-500/10",
  },
  {
    label: "Avg Render Time",
    value: "1.8s",
    subtitle: "Playwright + BullMQ",
    icon: Clock,
    iconColor: "text-slate-400 bg-slate-500/10",
  },
];

const recentRenders = [
  {
    filename: "invoice-2847.pdf",
    template: "Invoice Template",
    status: "done" as const,
    size: "142 KB",
    created: "2 min ago",
  },
  {
    filename: "report-q4.pdf",
    template: "Report Template",
    status: "done" as const,
    size: "287 KB",
    created: "15 min ago",
  },
  {
    filename: "receipt-4521.pdf",
    template: "None",
    status: "processing" as const,
    size: "—",
    created: "just now",
  },
  {
    filename: "summary-dec.pdf",
    template: "Summary",
    status: "done" as const,
    size: "98 KB",
    created: "1 hr ago",
  },
  {
    filename: "contract-acme.pdf",
    template: "None",
    status: "failed" as const,
    size: "—",
    created: "3 hrs ago",
  },
];

const statusStyles = {
  done: "bg-green-500/10 text-green-400",
  processing: "bg-indigo-500/10 text-indigo-400",
  failed: "bg-red-500/10 text-red-400",
};

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Dashboard</h1>
        <p className="mt-1 text-slate-400">HTML to PDF generation overview</p>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-xl border border-slate-800 bg-slate-900 p-5"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-400">{kpi.label}</p>
              <div className={`rounded-lg p-2 ${kpi.iconColor}`}>
                <kpi.icon className="h-4 w-4" />
              </div>
            </div>
            <p className="mt-2 text-2xl font-bold text-white">{kpi.value}</p>
            <p className="mt-1 text-xs text-slate-500">{kpi.subtitle}</p>
          </div>
        ))}
      </div>

      {/* Monthly quota */}
      <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
        <div className="flex items-center gap-3">
          <h2 className="text-lg font-semibold text-white">Monthly Quota</h2>
          <span className="rounded bg-slate-800 px-2 py-0.5 text-xs text-slate-400">
            Free Plan
          </span>
        </div>
        <p className="mt-3 text-2xl font-bold text-white">
          247 <span className="text-base font-normal text-slate-400">of 1,000 PDFs used</span>
        </p>
        <div className="mt-3 h-2 rounded-full bg-slate-800">
          <div className="h-2 w-[24.7%] rounded-full bg-indigo-500" />
        </div>
        <p className="mt-2 text-sm text-slate-500">
          753 remaining · Resets in 24 days
        </p>
        <Link
          href="/pricing"
          className="mt-3 inline-block text-sm text-indigo-400 hover:text-indigo-300"
        >
          Upgrade to Pro for unlimited PDFs &rarr;
        </Link>
      </div>

      {/* API Key quick-copy */}
      <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
        <h2 className="text-lg font-semibold text-white">API Key</h2>
        <p className="mt-1 text-sm text-slate-400">
          Use this key in your API requests
        </p>
        <div className="mt-3 flex items-center gap-2">
          <code className="rounded-lg border border-slate-700 bg-slate-800 px-4 py-2 font-mono text-sm text-slate-300">
            pk_live_••••••••••••3f9a
          </code>
          <CopyButton text="pk_live_xxxxxxxxxxxx3f9a" />
        </div>
      </div>

      {/* Recent Renders */}
      <div className="rounded-xl border border-slate-800 bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
          <h2 className="text-lg font-semibold text-white">Recent Renders</h2>
          <Link
            href="/dashboard/pdfs"
            className="text-sm text-indigo-400 hover:text-indigo-300"
          >
            View all &rarr;
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-800 text-slate-500">
                <th className="px-5 py-3 font-medium">Filename</th>
                <th className="px-5 py-3 font-medium">Template</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 font-medium">Size</th>
                <th className="px-5 py-3 font-medium">Created</th>
                <th className="px-5 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {recentRenders.map((render) => (
                <tr
                  key={render.filename}
                  className="border-b border-slate-800/50 last:border-0"
                >
                  <td className="px-5 py-3 font-medium text-white">
                    {render.filename}
                  </td>
                  <td className="px-5 py-3 text-slate-400">
                    {render.template}
                  </td>
                  <td className="px-5 py-3">
                    <span
                      className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${statusStyles[render.status]}`}
                    >
                      {render.status}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-slate-400">{render.size}</td>
                  <td className="px-5 py-3 text-slate-400">{render.created}</td>
                  <td className="flex gap-2 px-5 py-3">
                    {render.status === "done" && (
                      <>
                        <button type="button" className="text-indigo-400 hover:text-indigo-300">
                          <Download className="h-4 w-4" />
                        </button>
                        <button type="button" className="text-red-400 hover:text-red-300">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
