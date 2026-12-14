// Serves the CleanSea design prototype as a public page (ADR-018).
// "/" opens the prototype entry file. "/apresentacao" serves the guided, self-running
// presentation, which drives the prototype in a same-origin iframe.
// Every HTML page gets a visible notice.
// Search engines are told not to index the site.
import PRESENTATION from "./apresentacao.html";

const ENTRY = "/Cleansea%20App.dc.html";
const NOTICE =
  "Protótipo de design — dados simulados (SIMULADO), sem integrações reais. Não é o app de produção.";

const banner = `<div role="note" style="font:600 13px/1.4 system-ui,sans-serif;background:#1d1d1f;color:#fff;padding:8px 16px;text-align:center">${NOTICE} <a href="/apresentacao" style="color:#6cb6ff;margin-left:8px">Ver apresentação guiada</a></div>`;

const SECURITY = {
  "x-robots-tag": "noindex, nofollow",
  "referrer-policy": "no-referrer",
  "x-content-type-options": "nosniff",
};

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method !== "GET" && request.method !== "HEAD") {
      return new Response("Method not allowed", { status: 405, headers: { allow: "GET, HEAD" } });
    }
    if (url.pathname === "/apresentacao" || url.pathname === "/apresentacao/") {
      return new Response(request.method === "HEAD" ? null : PRESENTATION, {
        headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-cache", ...SECURITY },
      });
    }
    if (url.pathname === "/" || url.pathname === "/index.html") url.pathname = ENTRY;
    if (url.pathname.toLowerCase().endsWith(".md")) return new Response("Not found", { status: 404 });

    let res = await env.ASSETS.fetch(new Request(url, request));
    const type = res.headers.get("content-type") || "";
    if (type.includes("text/html")) {
      res = new HTMLRewriter().on("body", { element: (el) => el.prepend(banner, { html: true }) }).transform(res);
    }
    res = new Response(res.body, res);
    for (const [k, v] of Object.entries(SECURITY)) res.headers.set(k, v);
    return res;
  },
};
