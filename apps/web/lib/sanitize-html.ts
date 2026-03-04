/**
 * Sanitize HTML for PDF rendering:
 * Strip <script>, <iframe>, on* event handlers, and javascript: hrefs.
 */
export function sanitizeHtml(html: string): string {
  let cleaned = html;

  // Remove <script>...</script> tags
  cleaned = cleaned.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "");

  // Remove <iframe> tags
  cleaned = cleaned.replace(/<iframe\b[^>]*>[\s\S]*?<\/iframe>/gi, "");
  cleaned = cleaned.replace(/<iframe\b[^>]*\/>/gi, "");

  // Remove on* event handlers (onclick, onerror, onload, etc.)
  cleaned = cleaned.replace(/\s+on\w+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "");

  // Remove javascript: hrefs
  cleaned = cleaned.replace(/href\s*=\s*(?:"javascript:[^"]*"|'javascript:[^']*')/gi, "");

  return cleaned;
}
