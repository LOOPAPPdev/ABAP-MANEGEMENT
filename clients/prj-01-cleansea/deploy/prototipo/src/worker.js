// Serves the CleanSea design prototype as a public page (ADR-018).
// "/" is the entry dashboard (hub). "/app" opens the prototype. "/apresentacao" serves the
// guided, self-running presentation, which drives the prototype in a same-origin iframe.
// "/roteiro" serves the presenter script.
// Every HTML page gets a visible notice.
// Search engines are told not to index the site.
import PRESENTATION from "./apresentacao.html";
import HUB from "./hub.html";
import SCRIPT from "./roteiro.html";

const PAGES = { "/": HUB, "/index.html": HUB, "/apresentacao": PRESENTATION, "/roteiro": SCRIPT };

const ENTRY = "/Cleansea%20App.dc.html";
const NOTICE =
  "Protótipo de design — dados simulados (SIMULADO), sem integrações reais. Não é o app de produção.";

const banner = `<div role="note" style="font:600 13px/1.4 system-ui,sans-serif;background:#1d1d1f;color:#fff;padding:8px 16px;text-align:center">${NOTICE} <a href="/" style="color:#6cb6ff;margin-left:8px">Painel</a> <a href="/apresentacao" style="color:#6cb6ff;margin-left:8px">Apresentação guiada</a></div>`;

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
    const page = PAGES[url.pathname.length > 1 ? url.pathname.replace(/\/$/, "") : url.pathname];
    if (page) {
      return new Response(request.method === "HEAD" ? null : page, {
        headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-cache", ...SECURITY },
      });
    }
    if (url.pathname === "/app" || url.pathname === "/app/") url.pathname = ENTRY;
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
