// Tests for the scoring logic, with fake HTTP answers (no network).
import { test } from "node:test";
import assert from "node:assert/strict";
import { parseRobots, robotsAllows, looksBlocked } from "../scripts/lib/http.mjs";
import {
  scanOrg, levelFor, findEndpoint, registrableDomain, registryMatch, isOpenApi, reverseDomain, REGISTRY,
} from "../scripts/lib/score.mjs";
import { renderEn, renderAr } from "../scripts/lib/render.mjs";

// A fake client: `pages` maps URL -> { status, text, contentType }. Missing URLs answer 404.
function fakeClient(pages, robots = {}) {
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
  return { get, robotsFor, seen };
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
    [reg("sa.acme")]: { text: JSON.stringify({ servers: [{ server: { name: "sa.acme/mcp", remotes: [{ url: "https://mcp.acme.sa/mcp" }] } }] }), contentType: "application/json" },
    "https://docs.acme.sa/": {
      text: `<html lang="en"><head><link rel="alternate" hreflang="ar" href="https://docs.acme.sa/ar/"></head><body>
        <p>${longText}</p><p>POST /v1/payments creates a payment.</p>
        <a href="/openapi.json">OpenAPI</a></body></html>`,
    },
    "https://docs.acme.sa/ar/": { text: `<html lang="ar"><body>${"وثائق واجهة برمجة التطبيقات ".repeat(20)}</body></html>` },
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
    "https://docs.acme.sa/ai/mcp": { text: "<html><body>The Acme MCP server uses the Model Context Protocol. Sign in with OAuth.</body></html>" },
  });
  const r = await scanOrg(target, fakeClient(pages));
  const mcp = r.items.find((i) => i.id === "mcp");
  assert.equal(mcp.points, 30);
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
