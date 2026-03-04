import Link from "next/link";
import {
  FileText,
  Cpu,
  Cloud,
  Key,
  Webhook,
  ExternalLink,
  Check,
} from "lucide-react";

const features = [
  {
    icon: FileText,
    title: "Template Editor",
    description:
      "Write HTML once, render with variables (Handlebars). Live preview.",
  },
  {
    icon: Cpu,
    title: "Async Rendering",
    description: "Playwright-powered. BullMQ queue. Webhook on complete.",
  },
  {
    icon: Cloud,
    title: "Cloud Storage",
    description:
      "PDFs stored in Cloudflare R2 with presigned download URLs.",
  },
  {
    icon: Key,
    title: "API Keys",
    description: "SHA-256 hashed keys. Quota tracking per workspace.",
  },
  {
    icon: Webhook,
    title: "Webhook Events",
    description:
      "HMAC-SHA256 signed payloads on render complete or failed.",
  },
  {
    icon: ExternalLink,
    title: "InvoiceKit",
    description:
      "Pairs perfectly with InvoiceKit for automated invoice generation.",
  },
];

const plans = [
  {
    name: "Free",
    price: "$0",
    features: [
      "50 PDFs/mo",
      "3 templates",
      "Community support",
    ],
    cta: "Start free",
    popular: false,
  },
  {
    name: "Indie",
    price: "$9",
    features: [
      "1,000 PDFs/mo",
      "20 templates",
      "Email support",
      "Webhooks",
    ],
    cta: "Get started",
    popular: true,
  },
  {
    name: "Pro",
    price: "$29",
    features: [
      "Unlimited PDFs",
      "Unlimited templates",
      "Priority queue",
      "Priority support",
    ],
    cta: "Get started",
    popular: false,
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-slate-950">
      {/* Navbar */}
      <nav className="border-b border-slate-800/50">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Link href="/" className="flex items-center gap-2">
            <span className="text-lg">📄</span>
            <span className="text-lg font-bold text-indigo-400">PDFKit</span>
          </Link>
          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="rounded-lg px-4 py-2 text-sm text-slate-400 hover:text-white"
            >
              Sign in
            </Link>
            <Link
              href="/register"
              className="rounded-lg bg-indigo-500 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-600"
            >
              Start free
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="mx-auto max-w-4xl px-6 py-24 text-center">
        <div className="inline-flex items-center rounded-full border border-indigo-500/20 bg-indigo-500/10 px-3 py-1 text-sm text-indigo-400">
          🚀 HTML → PDF in 2 seconds
        </div>
        <h1 className="mt-6 text-5xl font-bold text-white">
          Generate PDFs programmatically.
        </h1>
        <p className="mt-2 text-5xl font-bold text-indigo-400">$9/mo.</p>
        <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-400">
          One API call. Async rendering. Template editor. DocRaptor costs $49+ —
          PDFKit costs $9. 50 free PDFs to start.
        </p>

        {/* Code snippet */}
        <div className="mx-auto mt-10 max-w-lg rounded-xl border border-slate-800 bg-slate-900 p-4 text-left font-mono text-sm">
          <div>
            <span className="text-indigo-400">POST</span>{" "}
            <span className="text-white">/api/v1/render</span>
          </div>
          <div className="text-slate-500">
            Authorization: Bearer pk_live_your_key
          </div>
          <div className="mt-2 text-white">{"{"}</div>
          <div className="pl-4">
            <span className="text-indigo-400">&quot;html&quot;</span>
            <span className="text-white">: </span>
            <span className="text-green-400">
              &quot;&lt;h1&gt;Invoice #2847&lt;/h1&gt;&lt;p&gt;$1,299.00&lt;/p&gt;&quot;
            </span>
          </div>
          <div className="text-white">{"}"}</div>
          <div className="mt-2 text-slate-500">
            → {"{"} &quot;jobId&quot;: &quot;pdf_xyz&quot;, &quot;status&quot;: &quot;queued&quot; {"}"}
          </div>
        </div>

        {/* CTAs */}
        <div className="mt-8 flex items-center justify-center gap-4">
          <Link
            href="/register"
            className="rounded-lg bg-indigo-500 px-6 py-3 font-semibold text-white hover:bg-indigo-600"
          >
            Start for free
          </Link>
          <Link
            href="/docs"
            className="text-slate-400 hover:text-white"
          >
            See the docs &rarr;
          </Link>
        </div>
      </section>

      {/* Features grid */}
      <section className="mx-auto max-w-6xl px-6 py-16">
        <h2 className="text-center text-3xl font-bold text-white">
          Everything you need
        </h2>
        <p className="mt-2 text-center text-slate-400">
          A complete HTML-to-PDF API built for developers
        </p>
        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="rounded-xl border border-slate-800 bg-slate-900 p-6"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-500/10">
                <feature.icon className="h-5 w-5 text-indigo-400" />
              </div>
              <h3 className="mt-4 font-semibold text-white">
                {feature.title}
                {feature.title === "InvoiceKit" && (
                  <span className="ml-1 text-indigo-400">↗</span>
                )}
              </h3>
              <p className="mt-2 text-sm text-slate-400">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Pricing */}
      <section className="mx-auto max-w-5xl px-6 py-16">
        <h2 className="text-center text-3xl font-bold text-white">
          Simple pricing
        </h2>
        <p className="mt-2 text-center text-slate-400">
          Start free, scale when you need to
        </p>
        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-3">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`relative rounded-xl border p-6 ${
                plan.popular
                  ? "border-indigo-500 bg-slate-900"
                  : "border-slate-800 bg-slate-900"
              }`}
            >
              {plan.popular && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-indigo-500 px-3 py-0.5 text-xs font-medium text-white">
                  POPULAR
                </span>
              )}
              <h3 className="text-lg font-semibold text-white">{plan.name}</h3>
              <div className="mt-2">
                <span className="text-4xl font-bold text-white">
                  {plan.price}
                </span>
                <span className="text-slate-400">/mo</span>
              </div>
              <ul className="mt-6 space-y-3">
                {plan.features.map((feat) => (
                  <li
                    key={feat}
                    className="flex items-center gap-2 text-sm text-slate-300"
                  >
                    <Check className="h-4 w-4 text-indigo-400" />
                    {feat}
                  </li>
                ))}
              </ul>
              <Link
                href="/register"
                className={`mt-6 block rounded-lg py-2 text-center text-sm font-medium ${
                  plan.popular
                    ? "bg-indigo-500 text-white hover:bg-indigo-600"
                    : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                }`}
              >
                {plan.cta}
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-800/50 py-8 text-center text-sm text-slate-500">
        PDFKit by ThreeStack · pdfkit.threestack.io · DocRaptor alternative at
        $9/mo
      </footer>
    </div>
  );
}
