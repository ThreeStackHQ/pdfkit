"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { ArrowLeft, Plus, X } from "lucide-react";

const defaultHtml = `<html>
<head><style>body{font-family:Arial;padding:20px;}</style></head>
<body>
<h1>Invoice #{{invoice_number}}</h1>
<p>Bill to: {{customer_name}}</p>
<p>Amount: \${{amount}}</p>
</body>
</html>`;

interface Variable {
  name: string;
  type: "string" | "number" | "date" | "boolean";
}

function extractVariables(html: string): string[] {
  const matches = html.match(/\{\{(\w+)\}\}/g);
  if (!matches) return [];
  return [...new Set(matches.map((m) => m.replace(/\{\{|\}\}/g, "")))];
}

export default function TemplateEditorPage() {
  const [templateName, setTemplateName] = useState("Invoice Template");
  const [html, setHtml] = useState(defaultHtml);
  const [variables, setVariables] = useState<Variable[]>([
    { name: "invoice_number", type: "string" },
    { name: "customer_name", type: "string" },
    { name: "amount", type: "number" },
  ]);

  const detectedVars = useMemo(() => extractVariables(html), [html]);

  // Sync detected vars with existing ones, keeping user-set types
  const displayVars: Variable[] = useMemo(() => {
    return detectedVars.map((name) => {
      const existing = variables.find((v) => v.name === name);
      return existing ?? { name, type: "string" };
    });
  }, [detectedVars, variables]);

  function updateVarType(name: string, type: Variable["type"]) {
    setVariables((prev) => {
      const existing = prev.find((v) => v.name === name);
      if (existing) {
        return prev.map((v) => (v.name === name ? { ...v, type } : v));
      }
      return [...prev, { name, type }];
    });
  }

  function removeVariable(name: string) {
    setVariables((prev) => prev.filter((v) => v.name !== name));
  }

  function addVariable() {
    const newName = `var_${Date.now()}`;
    setVariables((prev) => [...prev, { name: newName, type: "string" }]);
  }

  // Build preview HTML by replacing variables with sample values
  const previewHtml = useMemo(() => {
    let result = html;
    for (const v of displayVars) {
      const sampleValues: Record<Variable["type"], string> = {
        string: `Sample ${v.name}`,
        number: "1000",
        date: "2025-01-15",
        boolean: "true",
      };
      result = result.replace(
        new RegExp(`\\{\\{${v.name}\\}\\}`, "g"),
        sampleValues[v.type]
      );
    }
    return result;
  }, [html, displayVars]);

  return (
    <div className="space-y-4">
      {/* Top bar */}
      <div className="flex items-center gap-4">
        <Link
          href="/dashboard/templates"
          className="text-slate-400 hover:text-white"
        >
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <input
          type="text"
          value={templateName}
          onChange={(e) => setTemplateName(e.target.value)}
          className="border-b border-slate-700 bg-transparent text-xl font-semibold text-white outline-none focus:border-indigo-500"
        />
        <div className="ml-auto">
          <button
            type="button"
            className="rounded-lg bg-indigo-500 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-600"
          >
            Save
          </button>
        </div>
      </div>

      {/* Two-panel layout */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Left panel: Editor */}
        <div className="space-y-4">
          <textarea
            value={html}
            onChange={(e) => setHtml(e.target.value)}
            className="min-h-[500px] w-full resize-none rounded-xl border border-slate-700 bg-slate-900 p-4 font-mono text-sm text-green-300 outline-none focus:border-indigo-500"
            spellCheck={false}
          />

          {/* Variables panel */}
          <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-white">Variables</h3>
              <button
                type="button"
                onClick={addVariable}
                className="flex items-center gap-1 rounded-lg bg-slate-800 px-3 py-1.5 text-sm text-slate-300 hover:bg-slate-700"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Variable
              </button>
            </div>
            <div className="mt-3 space-y-2">
              {displayVars.map((v) => (
                <div key={v.name} className="flex items-center gap-3">
                  <code className="flex-1 rounded bg-slate-800 px-3 py-1.5 font-mono text-sm text-slate-300">
                    {v.name}
                  </code>
                  <select
                    value={v.type}
                    onChange={(e) =>
                      updateVarType(v.name, e.target.value as Variable["type"])
                    }
                    className="rounded-lg border border-slate-700 bg-slate-800 px-2 py-1.5 text-sm text-slate-300"
                  >
                    <option value="string">string</option>
                    <option value="number">number</option>
                    <option value="date">date</option>
                    <option value="boolean">boolean</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => removeVariable(v.name)}
                    className="text-red-400 hover:text-red-300"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right panel: Preview */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-white">Preview</h3>
            <button
              type="button"
              className="rounded-lg bg-indigo-500 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-600"
            >
              Render Test PDF
            </button>
          </div>
          <iframe
            srcDoc={previewHtml}
            title="Template preview"
            className="h-[500px] w-full rounded-xl border border-slate-700 bg-white"
            sandbox="allow-same-origin"
          />
          <p className="text-sm text-slate-500">
            Test render will use sample variable values
          </p>
        </div>
      </div>
    </div>
  );
}
