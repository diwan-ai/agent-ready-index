// Tests for the scoring logic, with fake HTTP answers (no network).
import { test } from "node:test";
import assert from "node:assert/strict";
import { parseRobots, robotsAllows, looksBlocked, createClient } from "../scripts/lib/http.mjs";
import {
  scanOrg, levelFor, findEndpoint, registrableDomain, registryMatch, isOpenApi, reverseDomain, REGISTRY,
  classifyMcp, arabicSupport, METHOD_VERSION, githubSpecRaw,
} from "../scripts/lib/score.mjs";
import { renderEn, renderAr } from "../scripts/lib/render.mjs";

// A fake client: `pages` maps URL -> { status, text, contentType }. Missing URLs answer 404.
// `rendered` maps URL -> { text, links } for the fake headless browser (only when given).
function fakeClient(pages, robots = {}, rendered = null) {
  const seen = [];
  const get = async (url) => {
    seen.push(url);
    const p = pages[url];
    if (!p) return { url, finalUrl: url, status: 404, ok: false, text: "not found", contentType: "text/plain", headers: {}, blocked: false, error: null };
    const status = p.status ?? 200;
    return {
      url, finalUrl: url, status, ok: status === 200, text: p.text ?? "", contentType: p.contentType ?? "text/html",
      headers: {}, blocked: looksBlocked(status, {}, p.text), error: p.error ?? null,
    };
  };
  const robotsFor = async (origin) => ({ groups: parseRobots(robots[origin] || "") });
  const renderedSeen = [];
  const render = rendered && (async (url) => {
    renderedSeen.push(url);
    const p = rendered[url];
    if (!p) return { url, finalUrl: url, status: 404, ok: false, text: "", links: [], rendered: true };
    return { url, finalUrl: url, status: 200, ok: true, text: p.text || "", links: p.links || [], rendered: true };
  });
  return { get, robotsFor, render, seen, renderedSeen };
}

const emptyRegistry = { text: JSON.stringify({ servers: [], metadata: { count: 0 } }), contentType: "application/json" };
const reg = (q) => `${REGISTRY}/v0/servers?search=${encodeURIComponent(q)}&limit=100`;
const longText = "Use our API to create payments. ".repeat(40);

const target = { name: "Acme", sector: "payments", country: "SA", website: "https://acme.sa/", developer_portal: "https://docs.acme.sa/" };

function basePages(extra = {}) {
  return {
    "https://acme.sa/": { text: "<html><title>Acme</title></html>" },
    "https://docs.acme.sa/": { text: `<html lang="en"><body><h1>Docs</h1><p>${longText}</p></body></html>` },
    [reg("sa.acme")]: emptyRegistry,
    [reg("acme")]: emptyRegistry,
    ...extra,
  };
}

test("levels follow METHOD.md", () => {
  assert.equal(levelFor(100).id, "agent-ready");
  assert.equal(levelFor(80).id, "agent-ready");
  assert.equal(levelFor(79).id, "on-the-way");
  assert.equal(levelFor(50).id, "on-the-way");
  assert.equal(levelFor(49).id, "early");
  assert.equal(levelFor(20).id, "early");
  assert.equal(levelFor(19).id, "not-yet");
  assert.equal(levelFor(0).id, "not-yet");
});

test("registrable domains", () => {
  assert.equal(registrableDomain("www.stc.com.sa"), "stc.com.sa");
  assert.equal(registrableDomain("docs.salla.dev"), "salla.dev");
  assert.equal(registrableDomain("developers.paymob.com"), "paymob.com");
  assert.equal(reverseDomain("paymob.com"), "com.paymob");
});

test("registry match needs the org's own name space or remote URL, not just websiteUrl", () => {
  assert.ok(registryMatch({ name: "com.paymob/mcp" }, ["paymob.com"]));
  assert.ok(registryMatch({ name: "io.other/x", remotes: [{ url: "https://mcp.paymob.com/mcp" }] }, ["paymob.com"]));
  assert.equal(registryMatch({ name: "io.other/paymob", websiteUrl: "https://paymob.com" }, ["paymob.com"]), null);
  assert.equal(registryMatch({ name: "com.paymobile/x" }, ["paymob.com"]), null);
});

test("robots.txt parsing", () => {
  const g = parseRobots("User-agent: *\nDisallow: /private\n\nUser-agent: GPTBot\nDisallow: /\n");
  assert.equal(robotsAllows(g, "DiwanAgentReadyScanner", "/docs"), true);
  assert.equal(robotsAllows(g, "DiwanAgentReadyScanner", "/private/x"), false);
  assert.equal(robotsAllows(g, "GPTBot", "/docs"), false);
  const g2 = parseRobots("User-agent: *\nDisallow: /\nAllow: /docs\n");
  assert.equal(robotsAllows(g2, "X", "/docs/a"), true);
  assert.equal(robotsAllows(g2, "X", "/other"), false);
});

test("bot walls: an F5 'Request Rejected' page with HTTP 200 counts as blocked", () => {
  const f5 = "<html><head><title>Request Rejected</title></head><body>The requested URL was rejected. Please consult with your administrator.</body></html>";
  assert.equal(looksBlocked(200, {}, f5), true);
  assert.equal(looksBlocked(200, {}, "<html><head><title>API docs</title></head><body>GET /v1/accounts</body></html>"), false);
});

test("endpoints: method + path, or an API URL on the org's own domain only", () => {
  assert.equal(findEndpoint("Call POST /v1/payments to pay.", ["acme.sa"]), "POST /v1/payments");
  assert.equal(findEndpoint("Base: https://api.acme.sa/v2/orders", ["acme.sa"]), "https://api.acme.sa/v2/orders");
  assert.equal(findEndpoint("See https://api.vendor.com/api/v1/projects/1", ["acme.sa"]), null);
  assert.equal(findEndpoint("Just https://api.acme.sa/ here", ["acme.sa"]), null);
  assert.equal(findEndpoint("we get / post things", ["acme.sa"]), null);
  assert.equal(findEndpoint("Agents can GET /llms.txt first.", ["acme.sa"]), null);
  assert.equal(findEndpoint("Any page as Markdown: GET /guide/start .md", ["acme.sa"]), null);
  assert.match(findEndpoint('{"openapi":"3.1.0","paths":{"/v1/eligibility":{}}}', ["acme.sa"]), /\/v1\/eligibility/);
});

test("OpenAPI detection", () => {
  assert.ok(isOpenApi({ ok: true, text: JSON.stringify({ openapi: "3.1.0", paths: {} }), contentType: "application/json" }));
  assert.ok(isOpenApi({ ok: true, text: "openapi: 3.0.0\ninfo:\n  title: x\npaths:\n  /a: {}\n", contentType: "text/yaml" }));
  assert.equal(isOpenApi({ ok: true, text: "<!doctype html><html></html>", contentType: "text/html" }), null);
  assert.equal(isOpenApi({ ok: true, text: "{}", contentType: "application/json" }), null);
});

test("an org with nothing gets 0 and no evidence", async () => {
  const pages = basePages({ "https://docs.acme.sa/": { text: "<html><body><div id=root></div></body></html>" } });
  const r = await scanOrg(target, fakeClient(pages));
  assert.equal(r.score, 0);
  assert.equal(r.level.id, "not-yet");
  assert.equal(r.items.length, 7);
  for (const i of r.items) assert.equal(i.evidence, null);
});

test("full marks when every signal is present, each with evidence", async () => {
  const pages = basePages({
    [reg("sa.acme")]: { text: JSON.stringify({ servers: [{ server: { name: "sa.acme/mcp", description: "Manage your Acme payments and refunds from any AI app.", remotes: [{ url: "https://mcp.acme.sa/mcp" }] } }] }), contentType: "application/json" },
    "https://docs.acme.sa/": {
      text: `<html lang="en"><head><link rel="alternate" hreflang="ar" href="https://docs.acme.sa/ar/"></head><body>
        <p>${longText}</p><p>POST /v1/payments creates a payment.</p>
        <a href="/openapi.json">OpenAPI</a></body></html>`,
    },
    "https://docs.acme.sa/ar/": { text: `<html lang="ar"><body>${"وثائق واجهة برمجة التطبيقات للمطوّرين ".repeat(20)}</body></html>` },
    "https://docs.acme.sa/openapi.json": { text: JSON.stringify({ openapi: "3.1.0", paths: { "/v1/payments": {} } }), contentType: "application/json" },
    "https://docs.acme.sa/llms.txt": { text: "# Acme\n\n> Payments API\n", contentType: "text/plain" },
    "https://mcp.acme.sa/.well-known/oauth-authorization-server": { text: JSON.stringify({ authorization_endpoint: "https://mcp.acme.sa/authorize" }), contentType: "application/json" },
  });
  const r = await scanOrg(target, fakeClient(pages));
  assert.equal(r.score, 100, JSON.stringify(r.items, null, 1));
  assert.equal(r.level.id, "agent-ready");
  for (const i of r.items) {
    assert.equal(i.status, "pass", i.id);
    assert.match(i.evidence, /^https:\/\//, i.id);
  }
  assert.match(r.items.find((i) => i.id === "mcp").evidence, /\/v0\/servers\/sa\.acme%2Fmcp\/versions\/latest$/);
});

test("MCP documented on the org's own docs counts; on another domain it does not", async () => {
  const pages = basePages({
    "https://docs.acme.sa/": { text: `<html><body><p>${longText}</p><a href="/ai/mcp">MCP</a><a href="https://other.com/mcp">x</a></body></html>` },
    "https://docs.acme.sa/ai/mcp": { text: "<html><body>The Acme MCP server uses the Model Context Protocol. Your agent can create payment links and check balances. Sign in with OAuth.</body></html>" },
  });
  const r = await scanOrg(target, fakeClient(pages));
  const mcp = r.items.find((i) => i.id === "mcp");
  assert.equal(mcp.points, 30);
  assert.equal(mcp.kind, "product-mcp");
  assert.equal(mcp.evidence, "https://docs.acme.sa/ai/mcp");
  const signin = r.items.find((i) => i.id === "agent_signin");
  assert.equal(signin.points, 10);
  assert.equal(signin.evidence, "https://docs.acme.sa/ai/mcp");
});

test("an HTML page at /llms.txt is not a valid llms.txt", async () => {
  const pages = basePages({ "https://acme.sa/llms.txt": { text: "<!doctype html><html># Acme</html>", contentType: "text/html" } });
  const r = await scanOrg(target, fakeClient(pages));
  assert.equal(r.items.find((i) => i.id === "llms_txt").points, 0);
});

test("robots.txt that blocks AI agents fails the agent-readable item", async () => {
  const pages = basePages();
  const r = await scanOrg(target, fakeClient(pages, { "https://docs.acme.sa": "User-agent: ClaudeBot\nDisallow: /\n" }));
  const it = r.items.find((i) => i.id === "agent_readable");
  assert.equal(it.points, 0);
  assert.match(it.note, /ClaudeBot/);
});

test("a blocked portal is marked blocked, not silently missing", async () => {
  const pages = basePages({ "https://docs.acme.sa/": { status: 403, text: "<title>Attention Required! | Cloudflare</title>" } });
  const r = await scanOrg(target, fakeClient(pages));
  assert.equal(r.status, "partly-blocked");
  assert.equal(r.blocked[0].page, "developer_portal");
  for (const id of ["api_docs", "openapi", "agent_readable", "arabic"]) {
    const it = r.items.find((i) => i.id === id);
    assert.equal(it.status, "blocked", id);
    assert.equal(it.points, 0);
  }
});

test("no website means not scanned", async () => {
  const r = await scanOrg({ name: "X", sector: "s", country: "AE", note: "Site blocks scanners." }, fakeClient({}));
  assert.equal(r.status, "not-scanned");
  assert.equal(r.level, null);
  assert.equal(r.items.length, 0);
});

test("kind: company by default, government only when targets.yaml says so", async () => {
  const c = await scanOrg({ name: "X", sector: "s", country: "AE" }, fakeClient({}));
  assert.equal(c.kind, "company");
  const g = await scanOrg({ name: "Y", sector: "government", country: "QA", kind: "government" }, fakeClient({}));
  assert.equal(g.kind, "government");
  const scan = { scan: "2026-12", date: "2026-12-10", method_version: "0.2", user_agent: "UA", orgs: [c, g] };
  assert.match(renderEn(scan), /Government platforms: 1\./);
  assert.match(renderAr(scan), /منصات حكومية: 1\./);
});

test("a vendor-hosted portal does not give the vendor's registry records to the org", async () => {
  const t = { ...target, developer_portal: "https://acme.docs.vendor.com/", portal_vendor_host: true };
  const pages = basePages({
    "https://acme.docs.vendor.com/": { text: `<html><body>${longText}</body></html>` },
    [reg("com.vendor.docs.acme")]: emptyRegistry,
    [reg("com.vendor")]: { text: JSON.stringify({ servers: [{ server: { name: "com.vendor/mcp" } }] }), contentType: "application/json" },
  });
  const r = await scanOrg(t, fakeClient(pages));
  assert.equal(r.items.find((i) => i.id === "mcp").points, 0);
});

test("the SCORES files render in both languages", async () => {
  const r = await scanOrg(target, fakeClient(basePages()));
  const scan = { scan: "2026-12", date: "2026-12-10", method_version: "0.1", user_agent: "UA", orgs: [r, { name: "B", sector: "s", country: "AE", status: "not-scanned", note: "n", note_ar: "ن", items: [], blocked: [] }] };
  const en = renderEn(scan);
  const ar = renderAr(scan);
  assert.match(en, /How the scanner checks/);
  assert.match(en, /How to improve/);
  assert.match(ar, /^<div dir="rtl">/);
  assert.match(ar, /كيف يفحص الماسح/);
  assert.match(ar, /<\/div>\s*$/);
});

// --- METHOD v0.2 ------------------------------------------------------------

test("method version is 0.2", () => {
  assert.equal(METHOD_VERSION, "0.2");
});

test("MCP kind: product, docs-only or unclear", () => {
  // Real wording seen on 2026-12-10 (shortened).
  assert.equal(classifyMcp("MCP Salla. Run your Salla store from any AI app: orders, sales, stock, products, prices and store design.").kind, "product");
  assert.equal(classifyMcp("The Paymob MCP server lets AI agents take real actions on your Paymob account: creating payment links, checking balances.").kind, "product");
  assert.equal(classifyMcp("The Partners MCP is a remote HTTP server that gives your agent real actions on the Salla Partners Portal.").kind, "product");
  assert.equal(classifyMcp("# Our custom MCP server\nPartners can connect to our MCP server to fetch this API documentation and get answers.").kind, "docs");
  assert.equal(classifyMcp("Connect your AI development tool to Lean's documentation. The Model Context Protocol (MCP) lets AI tools access external sources. Lean's documentation MCP gives your tool a way to retrieve documentation.").kind, "docs");
  // Clear "documentation only" wins, even when payments are named.
  assert.equal(classifyMcp("## MCP server\nSearch and read the docs. This MCP server covers the **documentation** only. It does not call the Tabby API or move money, so you cannot create payments with it.").kind, "docs");
  assert.equal(classifyMcp("We have an MCP server. Contact us.").kind, "unclear");
});

test("a docs-only MCP page gets 10 of 30, marked partial, with evidence", async () => {
  const pages = basePages({
    "https://docs.acme.sa/": { text: `<html><body><p>${longText}</p><a href="/ai/docs-mcp">MCP</a></body></html>` },
    "https://docs.acme.sa/ai/docs-mcp": { text: "<html><body>Our MCP server lets your AI tool search the Acme documentation. It uses the Model Context Protocol.</body></html>" },
  });
  const r = await scanOrg(target, fakeClient(pages));
  const mcp = r.items.find((i) => i.id === "mcp");
  assert.equal(mcp.points, 10);
  assert.equal(mcp.status, "partial");
  assert.equal(mcp.kind, "docs-mcp");
  assert.equal(mcp.evidence, "https://docs.acme.sa/ai/docs-mcp");
  assert.match(mcp.note, /docs-only 10 points/);
});

test("a registry record with no product words gets 10, but a product MCP page on the org's site gets 30", async () => {
  const pages = basePages({
    [reg("sa.acme")]: { text: JSON.stringify({ servers: [{ server: { name: "sa.acme/docs", description: "Acme docs." } }] }), contentType: "application/json" },
    "https://docs.acme.sa/llms.txt": { text: "# Acme\n\n- [Connect AI](https://docs.acme.sa/ai/connect.md): Use the hosted MCP server with Claude.\n", contentType: "text/plain" },
    "https://docs.acme.sa/ai/connect.md": { text: "# Connect AI\n\nThe Acme MCP server lets your assistant manage orders and issue refunds for your store.", contentType: "text/markdown" },
  });
  const r = await scanOrg(target, fakeClient(pages));
  const mcp = r.items.find((i) => i.id === "mcp");
  assert.equal(mcp.points, 30, mcp.note);
  assert.equal(mcp.evidence, "https://docs.acme.sa/ai/connect.md");

  // Without the page, the registry record alone gives 10.
  delete pages["https://docs.acme.sa/ai/connect.md"];
  const r2 = await scanOrg(target, fakeClient(pages));
  const mcp2 = r2.items.find((i) => i.id === "mcp");
  assert.equal(mcp2.points, 10);
  assert.match(mcp2.evidence, /\/v0\/servers\/sa\.acme%2Fdocs\/versions\/latest$/);
});

test("endpoints v0.2: /api/ or /v1/ paths on the org's domain count, but not on the docs host", () => {
  assert.equal(findEndpoint("POST https://accept.acme.sa/v1/intention/", ["acme.sa"], ["docs.acme.sa"]), "https://accept.acme.sa/v1/intention");
  assert.equal(findEndpoint("See https://docs.acme.sa/api/overview", ["acme.sa"], ["docs.acme.sa"]), null);
  assert.equal(findEndpoint("See https://accept.other.com/v1/x", ["acme.sa"], ["docs.acme.sa"]), null);
});

test("docs that need JavaScript: ONE page opened in a headless browser can show the endpoint", async () => {
  const shell = '<html lang="en"><body><div id="app"></div><script>window.x=1</script></body></html>';
  const pages = basePages({ "https://docs.acme.sa/": { text: shell } });
  const rendered = { "https://docs.acme.sa/": { text: "Create Intention\nPOST\nhttps://accept.acme.sa/v1/intention/\nBody: amount, currency" } };
  const client = fakeClient(pages, {}, rendered);
  const r = await scanOrg(target, client);
  const api = r.items.find((i) => i.id === "api_docs");
  assert.equal(api.points, 15, api.note);
  assert.equal(api.kind, "rendered");
  assert.equal(api.evidence, "https://docs.acme.sa/");
  // The real client caches browser pages, so one URL is opened once (the OpenAPI check may ask again).
  assert.deepEqual([...new Set(client.renderedSeen)], ["https://docs.acme.sa/"]);
  // Agent-readable still needs text WITHOUT a browser: rendering never gives that item.
  assert.equal(r.items.find((i) => i.id === "agent_readable").points, 0);

  // No browser installed: the same docs get 0 for API docs.
  const r2 = await scanOrg(target, fakeClient(pages));
  assert.equal(r2.items.find((i) => i.id === "api_docs").points, 0);
});

test("docs that need JavaScript: an OpenAPI link shown only in the browser counts, when on the org's domain", async () => {
  const shell = '<html lang="en"><body><div id="app"></div><script>window.x=1</script></body></html>';
  const spec = "swagger: '2.0'\ninfo:\n  title: X\npaths:\n  /info: {}\n";
  const pages = basePages({
    "https://docs.acme.sa/": { text: shell },
    "https://docs.acme.sa/api/v1/spec?download=true": { text: spec, contentType: "application/octet-stream" },
  });
  const rendered = { "https://docs.acme.sa/": { text: "GET https://api.acme.sa/v1/info", links: [
    { href: "https://openapi.other.com/x.yaml", text: "OpenAPI elsewhere" },
    { href: "https://docs.acme.sa/api/v1/spec?download=true", text: "Download OpenAPI file" },
  ] } };
  const r = await scanOrg(target, fakeClient(pages, {}, rendered));
  const oa = r.items.find((i) => i.id === "openapi");
  assert.equal(oa.points, 15, oa.note);
  assert.equal(oa.evidence, "https://docs.acme.sa/api/v1/spec?download=true");
});

test("a docs page with content never goes to the browser", async () => {
  const client = fakeClient(basePages(), {}, {});
  await scanOrg(target, client);
  assert.deepEqual(client.renderedSeen, []);
});

test("docs that need JavaScript: an API URL in the page's own data counts (an explorer page)", async () => {
  const explorer = '<html><head><title>API Explorer</title></head><body><div id="root"></div><script>self.data={"url":"https:\\/\\/accept.acme.sa\\/api\\/acceptance\\/payments","method":"POST"}</script></body></html>';
  const pages = basePages({
    "https://docs.acme.sa/": { text: `<html><body><p>${longText}</p><a href="/api-runner/acme">API explorer</a></body></html>` },
    "https://docs.acme.sa/api-runner/acme": { text: explorer },
  });
  const r = await scanOrg(target, fakeClient(pages));
  const api = r.items.find((i) => i.id === "api_docs");
  assert.equal(api.points, 15, api.note);
  assert.equal(api.kind, "js-data");
  assert.equal(api.evidence, "https://docs.acme.sa/api-runner/acme");
  assert.match(api.note, /accept\.acme\.sa\/api\/acceptance\/payments/);
});

test("Arabic support words", () => {
  assert.ok(arabicSupport("By default, Accept-Language header is set to the Arabic language, with an iso_code of ar."));
  assert.ok(arabicSupport("Reference translations for **Arabic** and **English** languages"));
  assert.ok(arabicSupport('Set "locale": "ar" to show the checkout in Arabic.'));
  assert.equal(arabicSupport("We sell in Saudi Arabia and the UAE."), null);
  assert.equal(arabicSupport("Our API supports English."), null);
});

test("Arabic: an Arabic marketing page at /ar/ does not count; Arabic docs at /ar/ get 10", async () => {
  const marketing = `<html lang="ar"><body>${"حقّق مبيعات أكثر مع متجرك اليوم ".repeat(20)}</body></html>`;
  const r = await scanOrg(target, fakeClient(basePages({ "https://docs.acme.sa/ar/": { text: marketing } })));
  const ar = r.items.find((i) => i.id === "arabic");
  assert.equal(ar.points, 0);
  assert.match(ar.note, /not developer docs/);

  const docs = `<html lang="ar"><body>${"استخدم واجهة برمجة التطبيقات لإنشاء عملية دفع. ".repeat(20)}</body></html>`;
  const r2 = await scanOrg(target, fakeClient(basePages({ "https://docs.acme.sa/ar/": { text: docs } })));
  const ar2 = r2.items.find((i) => i.id === "arabic");
  assert.equal(ar2.points, 10);
  assert.equal(ar2.kind, "arabic-docs");
  assert.equal(ar2.evidence, "https://docs.acme.sa/ar/");
});

test("Arabic: docs that show Arabic support in the API get 5 of 10, with the page as evidence", async () => {
  const pages = basePages({
    "https://docs.acme.sa/llms.txt": { text: "# Acme\n\n- [Languages](https://docs.acme.sa/multi-lang.md): The API supports multi-language responses with Accept-Language.\n", contentType: "text/plain" },
    "https://docs.acme.sa/multi-lang.md": { text: "# Languages\n\nBy default, the Accept-Language header is set to Arabic (`ar`).", contentType: "text/markdown" },
  });
  const r = await scanOrg(target, fakeClient(pages));
  const ar = r.items.find((i) => i.id === "arabic");
  assert.equal(ar.points, 5);
  assert.equal(ar.status, "partial");
  assert.equal(ar.kind, "arabic-support");
  assert.equal(ar.evidence, "https://docs.acme.sa/multi-lang.md");
});

test("the client's render() obeys robots.txt and has a timeout option", async () => {
  const fetchImpl = async (url) => ({
    status: 200, url, headers: new Map([["content-type", "text/plain"]]),
    text: async () => (url.endsWith("/robots.txt") ? "User-agent: *\nDisallow: /private\n" : "ok"),
  });
  const seen = [];
  const renderImpl = async (url, opts) => { seen.push([url, opts.timeoutMs]); return { url, ok: true, text: "x", links: [] }; };
  const c = createClient({ fetchImpl, gapMs: 0, timeoutMs: 60000, renderImpl });
  assert.equal(await c.render("https://docs.acme.sa/private/x"), null);
  assert.ok(await c.render("https://docs.acme.sa/open"));
  assert.deepEqual(seen, [["https://docs.acme.sa/open", 60000]]);
  assert.equal(c.renderCount(), 1);
  // No browser: render() gives null.
  assert.equal(await createClient({ fetchImpl, gapMs: 0 }).render("https://docs.acme.sa/open"), null);
});

test("Arabic support: a language menu in the page's settings data does not count", () => {
  const settings = '{"navigation":{"languages":[{"language":"en","default":true,"href":"intro"},{"language":"ar","href":"ar/toolkit"}]},"a":"b","c":"d","e":"f","g":"h","i":"j","k":"l"}';
  assert.equal(arabicSupport(settings), null);
  assert.ok(arabicSupport('Send {"locale": "ar"} to get Arabic messages.'));
});

test("Arabic support: an llms.txt link to the marketing website does not count", async () => {
  const pages = basePages({
    "https://acme.sa/llms.txt": { text: "# Acme\n\n- [Acme](https://acme.sa/en): Invoices in Arabic and English.\n", contentType: "text/plain" },
    "https://acme.sa/en": { text: "<html><body>Invoices in Arabic and English.</body></html>" },
  });
  const r = await scanOrg(target, fakeClient(pages));
  assert.equal(r.items.find((i) => i.id === "arabic").points, 0);
});

test("Arabic support: a minified \"language\":\"ar\" pair is page data, not docs", () => {
  assert.equal(arabicSupport('x {"language":"ar","pages":[{"title":"ar"}]} y'), null);
});

test("MCP: menu words next to a docs MCP do not make it a product MCP", () => {
  const page = "Use Lean docs with AI and MCP Getting Started Creating a Payment Destination Working with Payment Sources Connect your AI tool. The Model Context Protocol (MCP) lets AI tools access external sources. Lean's documentation MCP gives your tool a way to retrieve documentation.";
  assert.equal(classifyMcp(page).kind, "docs");
});

// --- follow-ups: specs on GitHub linked from the portal, and llms-full.txt ---

const ghBlob = "https://github.com/acme-dev/api-collections/blob/main/Refund%20APIs.postman_collection.json";
const ghRaw = "https://raw.githubusercontent.com/acme-dev/api-collections/main/Refund%20APIs.postman_collection.json";
const postman = { text: JSON.stringify({ info: { name: "Refund", schema: "https://schema.getpostman.com/json/collection/v2.1.0/collection.json" }, item: [{ name: "Refund" }] }), contentType: "text/plain" };

test("GitHub spec links: blob links become raw links; other files do not count", () => {
  assert.equal(githubSpecRaw(ghBlob), ghRaw);
  assert.equal(githubSpecRaw("https://raw.githubusercontent.com/a/b/main/openapi.yaml"), "https://raw.githubusercontent.com/a/b/main/openapi.yaml");
  assert.equal(githubSpecRaw("https://github.com/acme-dev/sdk/blob/main/README.md"), null);
  assert.equal(githubSpecRaw("https://github.com/acme-dev/api-collections"), null);
});

test("OpenAPI: a Postman collection on GitHub counts when the portal's own docs page links it", async () => {
  // Like Paymob: the portal lives under a folder and links its llms.txt; an llms.txt line points to a page with the link.
  const t = { ...target, developer_portal: "https://docs.acme.sa/acme-docs/overview" };
  const pages = basePages({
    "https://docs.acme.sa/acme-docs/overview": { text: `<html><body><a href="/acme-docs/llms.txt">llms</a><p>${longText}</p></body></html>` },
    "https://docs.acme.sa/acme-docs/llms.txt": { text: "Acme-docs\n\n- [Refund](https://docs.acme.sa/acme-docs/refund.md): Download the Postman Collection from this link.\n", contentType: "text/plain" },
    "https://docs.acme.sa/acme-docs/refund.md": { text: `# Refund\n\n<p>Download the Postman Collection from this <a href="${ghBlob}">link</a>.</p>`, contentType: "text/markdown" },
    [ghRaw]: postman,
  });
  const r = await scanOrg(t, fakeClient(pages));
  const oa = r.items.find((i) => i.id === "openapi");
  assert.equal(oa.points, 15);
  assert.equal(oa.evidence, ghBlob);
  assert.match(oa.note, /Postman collection file on GitHub/);
  assert.match(oa.note, /docs\.acme\.sa\/acme-docs\/refund\.md/);
  // That llms.txt has no "# title", so it gives no llms.txt points (like Paymob's), but its page list is still read.
  assert.equal(r.items.find((i) => i.id === "llms_txt").points, 0);
});

test("OpenAPI: a GitHub spec linked only from another site (not the portal) does not count", async () => {
  const pages = basePages({
    "https://acme.sa/llms.txt": { text: `# Acme\n\n- [Collection](${ghBlob}): Postman collection.\n`, contentType: "text/plain" },
    [ghRaw]: postman,
  });
  const c = fakeClient(pages);
  const r = await scanOrg(target, c);
  assert.equal(r.items.find((i) => i.id === "openapi").points, 0);
  assert.ok(!c.seen.includes(ghRaw));
});

test("Arabic: llms-full.txt next to the portal's llms.txt can show Arabic support (5 points)", async () => {
  const pages = basePages({
    "https://docs.acme.sa/llms.txt": { text: "# Acme\n\n- [Checkout](https://docs.acme.sa/checkout.md): Create a session.\n", contentType: "text/plain" },
    "https://docs.acme.sa/llms-full.txt": { text: "# Acme\n\n## Locale\n\nAcme supports the English and Arabic languages. Send \"lang\": \"ar\".\n", contentType: "text/plain" },
  });
  const r = await scanOrg(target, fakeClient(pages));
  const ar = r.items.find((i) => i.id === "arabic");
  assert.equal(ar.points, 5);
  assert.equal(ar.kind, "arabic-support");
  assert.equal(ar.evidence, "https://docs.acme.sa/llms-full.txt");
  assert.match(ar.note, /llms-full\.txt/);
});

test("Arabic: llms-full.txt is read only on the portal's host, never the marketing website", async () => {
  const pages = basePages({
    "https://acme.sa/llms.txt": { text: "# Acme\n\n- [Full](https://acme.sa/llms-full.txt): everything.\n", contentType: "text/plain" },
    "https://acme.sa/llms-full.txt": { text: "# Acme\n\nOur app supports English and Arabic.\n", contentType: "text/plain" },
  });
  const c = fakeClient(pages);
  const r = await scanOrg(target, c);
  assert.equal(r.items.find((i) => i.id === "arabic").points, 0);
  assert.ok(!c.seen.includes("https://acme.sa/llms-full.txt"));
});

test("llms.txt at the root of the portal's folder counts when the portal page links it", async () => {
  const t = { ...target, developer_portal: "https://docs.acme.sa/acme-docs/overview" };
  const pages = basePages({
    "https://docs.acme.sa/acme-docs/overview": { text: `<html><body><a href="/acme-docs/llms.txt">llms</a><p>${longText}</p></body></html>` },
    "https://docs.acme.sa/acme-docs/llms.txt": { text: "# Acme docs\n\n- [Intro](https://docs.acme.sa/acme-docs/intro.md): Start here.\n", contentType: "text/plain" },
  });
  const r = await scanOrg(t, fakeClient(pages));
  assert.equal(r.items.find((i) => i.id === "llms_txt").evidence, "https://docs.acme.sa/acme-docs/llms.txt");
});
