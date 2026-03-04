export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950">
      <div className="w-full max-w-md rounded-xl border border-slate-800 bg-slate-900 p-8">
        <h1 className="text-2xl font-bold text-white">Sign in to PDFKit</h1>
        <p className="mt-2 text-sm text-slate-400">
          Enter your credentials to continue
        </p>
        {/* TODO: auth form */}
      </div>
    </main>
  );
}
