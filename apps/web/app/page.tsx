export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-slate-950">
      <h1 className="text-5xl font-bold text-white">
        PDF<span className="text-indigo-500">Kit</span>
      </h1>
      <p className="mt-4 text-lg text-slate-400">
        HTML-to-PDF generation API — starting at $9/mo
      </p>
      <div className="mt-8 flex gap-4">
        <a
          href="/login"
          className="rounded-lg bg-indigo-500 px-6 py-3 font-medium text-white hover:bg-indigo-600"
        >
          Get Started
        </a>
        <a
          href="/docs"
          className="rounded-lg border border-slate-700 px-6 py-3 font-medium text-slate-300 hover:border-slate-500"
        >
          Documentation
        </a>
      </div>
    </main>
  );
}
