export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen bg-slate-950">
      <aside className="w-64 border-r border-slate-800 bg-slate-900 p-4">
        <div className="text-lg font-bold text-white">
          PDF<span className="text-indigo-500">Kit</span>
        </div>
        <nav className="mt-8 space-y-1">
          <a href="/dashboard" className="block rounded-lg px-3 py-2 text-sm text-slate-300 hover:bg-slate-800">
            Dashboard
          </a>
          <a href="/dashboard/templates" className="block rounded-lg px-3 py-2 text-sm text-slate-300 hover:bg-slate-800">
            Templates
          </a>
          <a href="/dashboard/renders" className="block rounded-lg px-3 py-2 text-sm text-slate-300 hover:bg-slate-800">
            Renders
          </a>
          <a href="/dashboard/api-keys" className="block rounded-lg px-3 py-2 text-sm text-slate-300 hover:bg-slate-800">
            API Keys
          </a>
          <a href="/dashboard/settings" className="block rounded-lg px-3 py-2 text-sm text-slate-300 hover:bg-slate-800">
            Settings
          </a>
        </nav>
      </aside>
      <main className="flex-1 p-8">{children}</main>
    </div>
  );
}
