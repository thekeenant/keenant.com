import { defineMiddleware } from "astro:middleware";

// Every link to another site opens in a new tab. This runs on every rendered
// page, so markdown, MDX, and components all get the same treatment and no
// page can opt out by accident.

const SITE_HOSTS = new Set(["keenant.com", "www.keenant.com"]);

function isExternal(href: string): boolean {
  if (!/^(https?:)?\/\//i.test(href)) return false;
  try {
    return !SITE_HOSTS.has(new URL(href, "https://keenant.com").hostname);
  } catch {
    return false;
  }
}

export function openExternalLinksInNewTab(html: string): string {
  return html.replace(/<a\b([^>]*)>/gi, (tag, attrs: string) => {
    const href = attrs.match(/\shref\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
    if (!href || !isExternal(href[1] ?? href[2] ?? "")) return tag;
    const rest = attrs
      .replace(/\s(?:target|rel)\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "")
      .replace(/\s*\/?\s*$/, "");
    return `<a${rest} target="_blank" rel="noopener noreferrer">`;
  });
}

export const onRequest = defineMiddleware(async (_context, next) => {
  const response = await next();
  const type = response.headers.get("content-type") ?? "";
  if (!type.includes("text/html")) return response;
  const html = openExternalLinksInNewTab(await response.text());
  const headers = new Headers(response.headers);
  headers.delete("content-length");
  return new Response(html, { status: response.status, statusText: response.statusText, headers });
});
