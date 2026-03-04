import Link from "next/link";
import { Plus, Pencil, Trash2 } from "lucide-react";

const templates = [
  {
    id: "tpl_1",
    name: "Invoice Template",
    variables: 5,
    usedCount: 124,
    updatedAt: "2 days ago",
  },
  {
    id: "tpl_2",
    name: "Report Template",
    variables: 3,
    usedCount: 67,
    updatedAt: "1 week ago",
  },
  {
    id: "tpl_3",
    name: "Receipt Template",
    variables: 4,
    usedCount: 31,
    updatedAt: "3 days ago",
  },
];

export default function TemplatesPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Templates</h1>
          <p className="mt-1 text-slate-400">
            Manage your HTML templates with variables
          </p>
        </div>
        <Link
          href="/dashboard/templates/new"
          className="flex items-center gap-2 rounded-lg bg-indigo-500 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-600"
        >
          <Plus className="h-4 w-4" />
          New Template
        </Link>
      </div>

      {/* Plan gate banner */}
      <div className="rounded-xl border border-amber-500/20 bg-amber-500/10 p-4">
        <p className="text-sm text-amber-400">
          You have 8 templates. Upgrade to Indie to create more templates (limit
          3 on Free plan).
        </p>
      </div>

      {/* Template cards grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {templates.map((tpl) => (
          <div
            key={tpl.id}
            className="rounded-xl border border-slate-800 bg-slate-900 p-4"
          >
            <div className="flex items-start justify-between">
              <h3 className="font-semibold text-white">{tpl.name}</h3>
              <span className="rounded bg-slate-800 px-2 py-0.5 text-xs text-slate-400">
                {tpl.variables} vars
              </span>
            </div>
            <p className="mt-2 text-sm text-slate-500">
              Used {tpl.usedCount} times
            </p>
            <p className="text-xs text-slate-600">Updated {tpl.updatedAt}</p>
            <div className="mt-4 flex items-center gap-2">
              <Link
                href={`/dashboard/templates/${tpl.id}`}
                className="flex items-center gap-1.5 rounded-lg bg-slate-800 px-3 py-1.5 text-sm text-slate-300 hover:bg-slate-700"
              >
                <Pencil className="h-3.5 w-3.5" />
                Edit
              </Link>
              <button
                type="button"
                className="rounded-lg p-1.5 text-red-400 hover:bg-slate-800"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}

        {/* Empty state card */}
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-700 bg-slate-900/50 p-8">
          <p className="text-sm text-slate-500">Create your first template</p>
          <Link
            href="/dashboard/templates/new"
            className="mt-3 flex items-center gap-1.5 rounded-lg bg-indigo-500 px-3 py-1.5 text-sm font-medium text-white hover:bg-indigo-600"
          >
            <Plus className="h-4 w-4" />
            New
          </Link>
        </div>
      </div>
    </div>
  );
}
