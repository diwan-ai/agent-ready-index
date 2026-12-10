// The scoring logic. It follows METHOD.md (v0.2): 7 items, 100 points.
// Every check gets a `get(url)` function, so the tests can give fake answers.
// Rule: a point is given only with evidence (a URL that answered 200, or a registry record).

import { robotsAllows } from "./http.mjs";

export const METHOD_VERSION = "0.2";
export const REGISTRY = "https://registry.modelcontextprotocol.io";

export const ITEMS = [
  { id: "mcp", max: 30, en: "Official MCP server", ar: "خادم MCP رسمي" },        // 30 product MCP, 10 docs-only MCP
  { id: "api_docs", max: 15, en: "Public API documentation", ar: "توثيق متاح للجميع لواجهة API" },
  { id: "openapi", max: 15, en: "OpenAPI description", ar: "وصف OpenAPI" },
  { id: "llms_txt", max: 10, en: "llms.txt", ar: "llms.txt" },
  { id: "agent_readable", max: 10, en: "Agent-readable documentation", ar: "توثيق يمكن للوكلاء قراءته" },
  { id: "agent_signin", max: 10, en: "Safe agent sign-in", ar: "تسجيل دخول آمن للوكلاء" },
  { id: "arabic", max: 10, en: "Arabic", ar: "العربية" },                       // 10 Arabic developer docs, 5 Arabic support in the API
];

// AI agents and crawlers we check in robots.txt for the "agent-readable" item.
export const AI_AGENTS = ["GPTBot", "ChatGPT-User", "ClaudeBot", "Claude-User", "PerplexityBot", "Google-Extended"];

export function levelFor(score) {
  if (score >= 80) return { id: "agent-ready", en: "Agent-ready", ar: "جاهز للوكلاء" };
  if (score >= 50) return { id: "on-the-way", en: "On the way", ar: "في طريقه للجاهزية" };
  if (score >= 20) return { id: "early", en: "Early", ar: "في مرحلة مبكرة" };
  return { id: "not-yet", en: "Not yet", ar: "غير جاهز بعد" };
}

// --- small helpers --------------------------------------------------------

const TWO_LEVEL = new Set(["com.sa", "net.sa", "org.sa", "gov.sa", "edu.sa", "com.eg", "gov.eg", "com.kw", "com.bh", "co.ae", "gov.ae", "com.qa", "com.om", "com.jo", "co.uk", "com.au"]);

export function registrableDomain(host) {
  const parts = String(host).toLowerCase().replace(/^www\./, "").split(".");
  const last2 = parts.slice(-2).join(".");
  return TWO_LEVEL.has(last2) ? parts.slice(-3).join(".") : last2;
}

export function hostOf(url) {
  try { return new URL(url).host.toLowerCase(); } catch { return ""; }
}

export function onDomains(url, domains) {
  const h = hostOf(url);
  return !!h && domains.some((d) => h === d || h.endsWith("." + d));
}

export function htmlToText(html) {
  return String(html || "")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;|&#160;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function arabicCount(text) {
  const m = String(text || "").match(/[؀-ۿ]/g);
  return m ? m.length : 0;
}

// All links in an HTML page or a markdown/text file, made absolute.
export function extractLinks(text, base) {
  const out = new Set();
  const s = String(text || "");
  for (const m of s.matchAll(/(?:href|src)\s*=\s*["']([^"'#]+)["']/gi)) out.add(m[1]);
  for (const m of s.matchAll(/https?:\/\/[^\s"'<>()\\`]+/g)) out.add(m[0].replace(/[.,;:]+$/, ""));
  for (const m of s.matchAll(/\]\(([^)\s]+)\)/g)) out.add(m[1]);
  const abs = [];
  for (const l of out) {
    try {
      const u = new URL(l.replace(/&amp;/g, "&"), base);
      if (u.protocol === "https:" || u.protocol === "http:") { u.hash = ""; abs.push(u.href); }
    } catch { /* skip */ }
  }
  return [...new Set(abs)];
}

const isHtml = (r) => /text\/html/i.test(r.contentType || "") || /^\s*<(!doctype|html)/i.test(r.text || "");

// status: "pass" (full points), "partial" (some points), "fail" (0), or "blocked".
// kind: optional, says which rule gave the points (for example "docs-mcp"). The SCORES files use it.
function item(id, points, evidence, note, status, kind) {
  const def = ITEMS.find((i) => i.id === id);
  const st = status || (points >= def.max ? "pass" : points > 0 ? "partial" : "fail");
  const out = { id, max: def.max, points, evidence: points > 0 ? evidence : null, note, status: st };
  if (kind) out.kind = kind;
  return out;
}

function blockedNote(r) {
  if (r.robotsDenied) return "robots.txt asks scanners not to read this page";
  if (r.error) return `the site did not answer (${r.error})`;
  return `the site refused the scanner (HTTP ${r.status})`;
}

// --- the registry ---------------------------------------------------------

// Reverse a domain: "paymob.com" -> "com.paymob".
export const reverseDomain = (d) => d.split(".").reverse().join(".");

// Is this registry record owned by one of the org's domains?
// Yes when the name space (before "/") is the reversed domain, or a remote URL is on the domain.
// The registry checks the name space with DNS or HTTP, so it proves ownership.
// A websiteUrl alone is not proof (anyone can type it).
export function registryMatch(server, domains) {
  const ns = String(server.name || "").split("/")[0].toLowerCase();
  for (const d of domains) {
    const rev = reverseDomain(d);
    if (ns === rev || ns.startsWith(rev + ".")) return `name space ${ns} belongs to ${d}`;
  }
  for (const r of server.remotes || []) {
    if (onDomains(r.url, domains)) return `remote URL ${r.url} is on the organisation's domain`;
  }
  return null;
}

export async function registryLookup(get, domains, name) {
  const queries = [...new Set([...domains.map(reverseDomain), name.toLowerCase()])];
  const out = { found: null, checked: [], blocked: false };
  for (const q of queries) {
    const url = `${REGISTRY}/v0/servers?search=${encodeURIComponent(q)}&limit=100`;
    const r = await get(url, { skipRobots: true, accept: "application/json" });
    out.checked.push(url);
    if (!r.ok) { out.blocked = true; continue; }
    let data;
    try { data = JSON.parse(r.text); } catch { continue; }
    for (const s of data.servers || []) {
      const server = s.server || s;
      const why = registryMatch(server, domains);
      if (why) {
        const record = `${REGISTRY}/v0/servers/${encodeURIComponent(server.name)}/versions/latest`;
        out.found = { name: server.name, record, why, title: server.title || "", description: server.description || "", remotes: (server.remotes || []).map((x) => x.url) };
        return out;
      }
    }
  }
  return out;
}

// --- gathering pages ------------------------------------------------------

// Fetch the pages every check needs. At most a handful of requests per org.
export async function gather(get, target) {
  const ctx = { target, pages: [], website: null, portal: null, llms: [], domains: [] };
  const domains = new Set();
  if (target.website) domains.add(registrableDomain(hostOf(target.website)));
  if (target.developer_portal) {
    // A portal on a vendor's domain: only that exact host is the organisation's.
    const h = hostOf(target.developer_portal);
    domains.add(target.portal_vendor_host ? h : registrableDomain(h));
  }
  ctx.domains = [...domains];

  if (target.website) ctx.website = await get(target.website);
  if (target.developer_portal) ctx.portal = await get(target.developer_portal);

  // llms.txt at the root of the website and of the portal.
  const roots = new Set();
  if (target.website) roots.add(new URL(target.website).origin);
  if (target.developer_portal) roots.add(new URL(target.developer_portal).origin);
  for (const origin of roots) {
    const url = origin + "/llms.txt";
    ctx.llms.push({ url, res: await get(url, { accept: "text/plain,text/markdown,*/*;q=0.1" }) });
  }
  // A portal that lives under a folder (for example /paymob-docs/) can have its llms.txt at that folder's root.
  // We read it only when the portal page links it.
  const sub = portalLlmsLink(ctx.portal, target.developer_portal);
  if (sub && !ctx.llms.some((l) => l.url === sub)) ctx.llms.push({ url: sub, res: await get(sub, { accept: "text/plain,text/markdown,*/*;q=0.1" }) });

  // Docs pages: the portal page, plus up to 2 "hub" pages it links to on the same host.
  if (ctx.portal && ctx.portal.ok && !ctx.portal.blocked) {
    ctx.pages.push({ url: target.developer_portal, res: ctx.portal });
    const host = hostOf(ctx.portal.finalUrl || target.developer_portal);
    const hubs = extractLinks(ctx.portal.text, ctx.portal.finalUrl || target.developer_portal)
      .filter((l) => hostOf(l) === host && /(getting-started|get-started|overview|introduction|intro|quick-?start|docs\/?$|reference|api)/i.test(new URL(l).pathname))
      .filter((l) => !/\.(png|jpe?g|svg|css|js|ico|woff2?)(\?|$)/i.test(l) && l !== target.developer_portal)
      .slice(0, 2);
    for (const h of hubs) {
      const r = await get(h);
      if (r.ok && !r.blocked && isHtml(r)) ctx.pages.push({ url: h, res: r });
    }
  }
  return ctx;
}

// The llms.txt link on the portal page at the root of the portal's first folder: https://host/<folder>/llms.txt.
export function portalLlmsLink(portal, portalUrl) {
  if (!portal || !portal.ok || portal.blocked || !portalUrl) return null;
  const base = portal.finalUrl || portalUrl;
  const folder = new URL(portalUrl).pathname.split("/").filter(Boolean)[0];
  if (!folder) return null;
  const want = `/${folder}/llms.txt`;
  return extractLinks(portal.text, base).find((l) => hostOf(l) === hostOf(base) && new URL(l).pathname === want) || null;
}

function validLlms(r) {
  if (!r || !r.ok || r.blocked || isHtml(r)) return false;
  const first = String(r.text).split(/\r?\n/).find((l) => l.trim() !== "");
  return !!first && /^#\s+\S/.test(first.trim());
}

// Text of all docs sources: docs pages and valid llms.txt files.
function corpus(ctx) {
  const out = ctx.pages.map((p) => ({ url: p.url, text: p.res.text }));
  for (const l of ctx.llms) if (validLlms(l.res)) out.push({ url: l.url, text: l.res.text });
  return out;
}

// --- the 7 checks ---------------------------------------------------------

// --- MCP: product or docs-only (METHOD v0.2) ------------------------------

// Words that show the MCP server only serves the documentation.
const DOCS_ONLY_RE = /(documentation only|docs only|only (covers|serves) (the )?(documentation|docs)|does not call the [\w ]{0,30}API|documentation MCP|docs MCP|\bto [\w'’ ]{0,30}(documentation|docs)\b|(fetch|search|query|read|retrieve|look up|explore)[^.]{0,60}\b(documentation|docs)\b)/i;
// Words that show the MCP server acts on the product: account data such as orders, payments, invoices.
const PRODUCT_RE = /((real|take|takes|taking) (real )?actions?|\b(create|creating|creates|manage|managing|manages|update|updating|cancel|refund|check|checking|pull|pulling|look up|run|runs|draft|drafting|send|sending|issue|issuing|track|tracking)\b[^.]{0,40}\b(orders?|payments?|payment links?|invoices?|bills?|transactions?|balances?|products?|stock|inventory|stores?|customers?|refunds?|records|books|expenses?|shipments?|subscriptions?|apps?)\b)/i;

// Text around each MCP mention (the rest of a page is often the menu, which says nothing about the server).
export function mcpContext(text) {
  const t = String(text || "");
  const parts = [];
  for (const m of t.matchAll(/model context protocol|\bMCP\b/gi)) parts.push(t.slice(Math.max(0, m.index - 300), m.index + 400));
  return parts.join(" … ");
}

// "product" (acts on account data), "docs" (serves the docs only) or "unclear".
// Clear docs-only words win: a page that says "documentation only" is docs-only even if it names products.
export function classifyMcp(text) {
  const t = mcpContext(text).replace(/[*_`]/g, "");
  const docs = t.match(DOCS_ONLY_RE);
  const product = t.match(PRODUCT_RE);
  const clear = t.match(/(documentation only|docs only|only (covers|serves) (the )?(documentation|docs)|does not call the [\w ]{0,30}API|documentation MCP|docs MCP)/i);
  if (clear) return { kind: "docs", why: clear[0].trim() };
  if (product) return { kind: "product", why: product[0].trim() };
  if (docs) return { kind: "docs", why: docs[0].trim() };
  return { kind: "unclear", why: null };
}

const mcpPoints = (kind) => (kind === "product" ? 30 : 10);
const short = (s) => `"${String(s).replace(/\s+/g, " ").slice(0, 80)}"`;

function mcpNote(where, c) {
  if (c.kind === "product") return `${where} It acts on account data (the page says ${short(c.why)}), so it gets the full 30 points.`;
  if (c.kind === "docs") return `${where} It only serves the documentation (the page says ${short(c.why)}), so it gets the docs-only 10 points.`;
  return `${where} Its public description does not show that it acts on account data, so it gets the docs-only 10 points.`;
}

// Links to MCP pages on the org's domain: a link with "mcp" in its path, or an llms.txt line that talks about MCP.
function mcpCandidates(ctx) {
  const out = [];
  for (const src of corpus(ctx)) {
    for (const l of extractLinks(src.text, src.url)) {
      if (onDomains(l, ctx.domains) && /(\bmcp\b|[-_/]mcp([-_/.]|$)|model-context-protocol)/i.test(new URL(l).pathname)) out.push(l);
    }
    if (!isHtml({ text: src.text })) {
      for (const line of String(src.text).split(/\r?\n/)) {
        if (!/\bMCP\b|model context protocol/i.test(line)) continue;
        const m = line.match(/\]\((https?:\/\/[^)\s]+)\)/);
        if (m && onDomains(m[1], ctx.domains)) out.push(m[1]);
      }
    }
  }
  // Markdown pages first: they have no menu text. Skip an HTML page when its .md twin is in the list.
  const set = new Set(out);
  return [...set].filter((l) => !set.has(l.replace(/\/?$/, ".md"))).sort((a, b) => Number(/\.md$/i.test(b)) - Number(/\.md$/i.test(a)));
}

export async function checkMcp(get, ctx) {
  const reg = await registryLookup(get, ctx.domains, ctx.target.name);
  ctx.registry = reg;
  let best = null;
  if (reg.found) {
    const c = classifyMcp(`MCP ${reg.found.title || ""}. ${reg.found.description || ""}`);
    best = { points: mcpPoints(c.kind), evidence: reg.found.record, kind: c.kind, note: mcpNote(`Official MCP Registry record ${reg.found.name} (${reg.found.why}).`, c) };
    if (c.kind === "product") return item("mcp", 30, best.evidence, best.note, null, "product-mcp");
  }

  // Documented on the org's own site: a page on its domain about MCP. Check up to 3 pages; keep the best.
  for (const url of mcpCandidates(ctx).slice(0, 3)) {
    const r = await get(url);
    if (!(r.ok && !r.blocked)) continue;
    const text = plain({ text: r.text });
    if (!/model context protocol|\bMCP server\b/i.test(text)) continue;
    const c = classifyMcp(text);
    if (!ctx.mcpPage || c.kind === "product") ctx.mcpPage = { url, text };
    const cand = { points: mcpPoints(c.kind), evidence: url, kind: c.kind, note: mcpNote("MCP server documented on the organisation's own developer site.", c) };
    if (!best || cand.points > best.points) best = cand;
    if (c.kind === "product") break;
  }
  if (best) return item("mcp", best.points, best.evidence, best.note, null, best.kind === "product" ? "product-mcp" : "docs-mcp");
  const note = reg.blocked && !reg.checked.length ? "Could not reach the MCP Registry." : "No record in the official MCP Registry under the organisation's domain, and no MCP page found on its developer site.";
  return item("mcp", 0, null, note);
}

// A "real endpoint": an HTTP method and a path (GET /v1/payments), or a method and a full URL,
// or an API URL with a path on the organisation's own domain (https://api.example.com/v1/x).
// URLs on other domains (for example a docs vendor's own API) do not count.
const METHOD_PATH_RE = /\b(GET|POST|PUT|PATCH|DELETE)\s+\/[A-Za-z0-9_{}:-]+[A-Za-z0-9_{}:\-./]*/;
const URL_RE = /https?:\/\/[A-Za-z0-9.-]+\/[A-Za-z0-9_{}\-./]*[A-Za-z0-9_{}]/g;

// An OpenAPI part pasted in a docs page: "paths": { "/v1/x": ...
const PATHS_RE = /"paths"\s*:\s*\{\s*"(\/[A-Za-z0-9_{}\-/.]+)"/;

// Only rule 1 below (an API URL on the organisation's own domain). Safe to use on raw page data.
export function findEndpointUrl(text, domains, docsHosts = []) {
  for (const u of String(text || "").match(URL_RE) || []) {
    const h = hostOf(u);
    if (!onDomains(u, domains)) continue;
    const path = new URL(u).pathname;
    if (/^(api|apis|sandbox|api-[a-z]+|[a-z]+-api)\./.test(h) && path.length > 1) return u;
    if (!docsHosts.includes(h) && /^\/(api|v\d+)\/[A-Za-z0-9_{}-]/.test(path)) return u;
  }
  return null;
}

// docsHosts: hosts of the docs site. An /api/ path there is a docs page, not an endpoint.
export function findEndpoint(text, domains, docsHosts = []) {
  const t = String(text || "");
  // 1. An API URL with a path on the organisation's own domain:
  //    on an api. host, or (v0.2) a path that starts with /api/ or /v1/ on a host that is not the docs site.
  const u = findEndpointUrl(t, domains, docsHosts);
  if (u) return u;
  // 2. An OpenAPI part pasted in the page.
  const p = t.match(PATHS_RE);
  if (p) return `paths: ${p[1]}`;
  // 3. Method + path, but not a file such as "GET /llms.txt" or "GET /page .md".
  for (const m of t.matchAll(new RegExp(METHOD_PATH_RE.source, "g"))) {
    const after = t.slice(m.index + m[0].length, m.index + m[0].length + 5);
    if (!/\.(txt|md|html?|xml|json|ya?ml|png|jpe?g|svg|css|js)$/i.test(m[0]) && !/^\s*\.md/i.test(after)) return m[0];
  }
  return null;
}

const plain = (src) => (isHtml({ text: src.text }) ? htmlToText(src.text) : src.text);

// Links that look like API reference pages.
const REF_PATH_RE = /(api-reference|\/reference\/|\/api-docs|\/apis?(\/|$)|\/api-(runner|explorer)\b|\/endpoints?\/|(^|[/-])(create|list|get|update|delete|retrieve)-)/i;

// Is this page an empty shell that needs JavaScript to show its text?
export const needsJs = (r) => !!r && r.ok && !r.blocked && isHtml(r) && htmlToText(r.text).length < 500;

export async function checkApiDocs(get, ctx) {
  if (!ctx.target.developer_portal) return item("api_docs", 0, null, "No public developer portal found from the main website.");
  if (!ctx.portal.ok || ctx.portal.blocked) return item("api_docs", 0, null, `Developer portal: ${blockedNote(ctx.portal)}.`, "blocked");
  const docsHosts = [hostOf(ctx.portal.finalUrl || ctx.target.developer_portal), hostOf(ctx.target.developer_portal)];
  const src = corpus(ctx);
  for (const s of src) {
    const e = findEndpoint(plain(s), ctx.domains, docsHosts);
    if (e) return item("api_docs", 15, s.url, `Public docs show real endpoints (for example "${e.slice(0, 70)}").`);
  }
  // One more try: up to 2 API reference pages linked from the docs or llms.txt.
  const refs = [];
  for (const s of src) {
    for (const l of extractLinks(s.text, s.url)) {
      if (onDomains(l, ctx.domains) && REF_PATH_RE.test(new URL(l).pathname) && !ctx.pages.some((p) => p.url === l)) refs.push(l);
    }
  }
  // API reference links come first, then markdown pages (.md): they show the raw content.
  const rank = (l) => { const p = new URL(l).pathname; return (/(api-reference|\/reference\/)/i.test(p) ? 2 : 0) + (/\.md$/i.test(p) ? 1 : 0); };
  const ordered = [...new Set(refs)].sort((a, b) => rank(b) - rank(a));
  const shells = [];
  for (const ref of ordered.slice(0, 2)) {
    const r = await get(ref);
    const e = r.ok && !r.blocked && findEndpoint(plain({ text: r.text }), ctx.domains, docsHosts);
    if (e) return item("api_docs", 15, ref, `API reference shows real endpoints (for example "${e.slice(0, 70)}").`);
    if (needsJs(r)) shells.push({ url: ref, res: r });
  }

  // v0.2: docs that need JavaScript (the page has almost no text without it).
  // a) Open ONE such page in a headless browser and look again.
  // b) Look in the data the page ships for JavaScript: an API URL on the organisation's own domain.
  for (const p of ctx.pages.slice(1)) if (needsJs(p.res)) shells.unshift(p); // docs pages read in gather()
  if (needsJs(ctx.portal)) shells.unshift({ url: ctx.portal.finalUrl || ctx.target.developer_portal, res: ctx.portal });
  if (shells.length && ctx.render) {
    const r = await ctx.render(shells[0].url);
    const e = r && r.ok && findEndpoint(r.text, ctx.domains, docsHosts);
    if (e) return item("api_docs", 15, shells[0].url, `The docs need JavaScript. Opened in a headless browser, they show real endpoints (for example "${e.slice(0, 70)}").`, null, "rendered");
  }
  for (const sh of shells) {
    const e = findEndpointUrl(String(sh.res.text).replace(/\\\//g, "/"), ctx.domains, docsHosts);
    if (e) return item("api_docs", 15, sh.url, `The docs need JavaScript. The page's own data lists real endpoints (for example "${e.slice(0, 70)}").`, null, "js-data");
  }
  return item("api_docs", 0, null, shells.length && ctx.render
    ? "The developer portal loads, but the scanner found no endpoint (method + path), also after opening a JavaScript docs page in a headless browser."
    : "The developer portal loads, but the scanner found no endpoint (method + path) in the docs pages it read.");
}

export function isOpenApi(r) {
  if (!r || !r.ok || r.blocked || isHtml(r)) return null;
  const t = String(r.text).trim();
  try {
    const j = JSON.parse(t);
    if (j && (j.openapi || j.swagger) && (j.paths || j.components || j.webhooks)) return `OpenAPI ${j.openapi || j.swagger}`;
    if (j && j.info && /getpostman\.com\/json\/collection/.test(j.info.schema || "") && Array.isArray(j.item)) return "Postman collection";
  } catch { /* not JSON */ }
  const m = t.match(/^(?:---\s*\n)?\s*["']?(openapi|swagger)["']?\s*:\s*["']?([\d.]+)/m);
  if (m && /\npaths\s*:/.test(t)) return `OpenAPI ${m[2]}`;
  return null;
}

export async function checkOpenApi(get, ctx) {
  if (!ctx.target.developer_portal) return item("openapi", 0, null, "No public developer portal found from the main website.");
  if (!ctx.portal.ok || ctx.portal.blocked) return item("openapi", 0, null, `Developer portal: ${blockedNote(ctx.portal)}.`, "blocked");
  const linked = [];
  for (const src of corpus(ctx)) {
    for (const l of extractLinks(src.text, src.url)) {
      const p = new URL(l).pathname;
      if (/(openapi|swagger|api-docs|postman_collection)[^/]*(\.(json|ya?ml))?$/i.test(p) || (/\.(json|ya?ml)$/i.test(p) && /(openapi|swagger|spec)/i.test(l))) linked.push(l);
    }
  }
  // A portal that needs JavaScript: also use the links of the page opened in the headless browser
  // (the browser result is cached, so this costs no new request when the API docs check opened it).
  // A link counts when its address or its text names OpenAPI or Swagger; the file itself is checked below.
  if (needsJs(ctx.portal) && ctx.render) {
    const r = await ctx.render(ctx.portal.finalUrl || ctx.target.developer_portal);
    for (const l of (r && r.ok && r.links) || []) {
      if (!/^https?:/i.test(l.href) || !onDomains(l.href, ctx.domains)) continue;
      if (/(openapi|swagger|api-docs|postman_collection)/i.test(l.href) || /\b(openapi|swagger)\b/i.test(l.text)) linked.unshift(l.href);
    }
  }
  const origin = new URL(ctx.portal.finalUrl || ctx.target.developer_portal).origin;
  const guesses = [`${origin}/openapi.json`, `${origin}/openapi.yaml`, `${origin}/swagger.json`];
  for (const url of [...new Set([...linked.slice(0, 3), ...guesses])].slice(0, 5)) {
    const r = await get(url, { accept: "application/json,application/yaml,text/yaml,*/*;q=0.1" });
    const kind = isOpenApi(r);
    if (kind) return item("openapi", 15, url, `${kind} file, public and machine-readable.`);
  }
  // A spec file on GitHub that the organisation's own docs pages link to (for example a Postman collection).
  const gh = await portalLinkedSpec(get, ctx);
  if (gh) return item("openapi", 15, gh.link, `${gh.kind} file on GitHub, public and machine-readable. The organisation's own docs page links it: ${gh.from}`);
  return item("openapi", 0, null, "No public OpenAPI (or Postman) file found: not linked from the docs and not at /openapi.json, /openapi.yaml or /swagger.json.");
}

// A link to an OpenAPI, Swagger or Postman file on GitHub. Returns the raw file URL, or null.
// github.com/<owner>/<repo>/blob/<ref>/<path> becomes raw.githubusercontent.com/<owner>/<repo>/<ref>/<path>.
export function githubSpecRaw(link) {
  let u;
  try { u = new URL(link); } catch { return null; }
  const file = decodeURIComponent(u.pathname.split("/").pop() || "");
  if (!/\.(json|ya?ml)$/i.test(file) || !/(openapi|swagger|postman)/i.test(file)) return null;
  if (u.host === "raw.githubusercontent.com") return u.href;
  const m = u.host === "github.com" && u.pathname.match(/^\/([^/]+)\/([^/]+)\/(?:blob|raw)\/(.+)$/);
  return m ? `https://raw.githubusercontent.com/${m[1]}/${m[2]}/${m[3]}` : null;
}

// A plain-text file that loaded (an llms.txt without a "# title" is not valid for points, but its page list is still useful).
const readableText = (r) => !!r && r.ok && !r.blocked && !isHtml(r) && String(r.text).trim() !== "";

// Look for GitHub spec links ONLY on pages of the developer portal (its own host).
// First the docs pages and llms.txt already read; then up to 2 portal pages whose llms.txt line talks about
// a Postman collection or an OpenAPI file. Then open up to 2 such files.
export async function portalLinkedSpec(get, ctx) {
  const host = hostOf(ctx.portal.finalUrl || ctx.target.developer_portal);
  const onPortal = (url) => hostOf(url) === host;
  const found = [];
  const collect = (text, url) => {
    for (const l of extractLinks(text, url)) {
      const raw = githubSpecRaw(l);
      if (raw && !found.some((f) => f.raw === raw)) found.push({ link: l, raw, from: url });
    }
  };
  const read = [...ctx.pages.map((p) => ({ url: p.url, text: p.res.text })), ...ctx.llms.filter((l) => readableText(l.res)).map((l) => ({ url: l.url, text: l.res.text }))].filter((s) => onPortal(s.url));
  for (const s of read) collect(s.text, s.url);
  if (!found.length) {
    const pages = [];
    for (const s of read) {
      if (isHtml({ text: s.text })) continue;
      for (const line of String(s.text).split(/\r?\n/)) {
        const m = line.match(/\]\((https?:\/\/[^)\s]+)\)/);
        if (m && onPortal(m[1]) && /(postman|openapi|swagger)/i.test(line)) pages.push({ url: m[1], rank: /download|\.json|\.ya?ml/i.test(line) ? 1 : 0 });
      }
    }
    pages.sort((a, b) => b.rank - a.rank);
    for (const p of [...new Map(pages.map((x) => [x.url, x])).values()].slice(0, 2)) {
      const r = await get(p.url);
      if (r.ok && !r.blocked) collect(r.text, p.url);
      if (found.length) break;
    }
  }
  for (const f of found.slice(0, 2)) {
    const kind = isOpenApi(await get(f.raw, { accept: "application/json,application/yaml,text/plain,*/*;q=0.1" }));
    if (kind) return { ...f, kind };
  }
  return null;
}

export async function checkLlmsTxt(get, ctx) {
  for (const l of ctx.llms) if (validLlms(l.res)) return item("llms_txt", 10, l.url, "Valid llms.txt (plain text that starts with a # title).");
  const blocked = ctx.llms.filter((l) => l.res.blocked || l.res.error);
  if (blocked.length && blocked.length === ctx.llms.length) return item("llms_txt", 0, null, `llms.txt: ${blockedNote(blocked[0].res)}.`, "blocked");
  const tried = ctx.llms.map((l) => l.url).join(", ");
  return item("llms_txt", 0, null, `No valid llms.txt at ${tried || "the site root"}.`);
}

export async function checkAgentReadable(get, ctx, robotsFor) {
  if (!ctx.target.developer_portal) return item("agent_readable", 0, null, "No public developer portal found from the main website.");
  const r = ctx.portal;
  if (!r.ok || r.blocked) return item("agent_readable", 0, null, `Developer portal: ${blockedNote(r)}. AI agents may meet the same wall.`, "blocked");
  const page = ctx.pages.map((p) => ({ url: p.url, len: htmlToText(p.res.text).length })).sort((a, b) => b.len - a.len)[0];
  if (!page || page.len < 500) return item("agent_readable", 0, null, `The docs page needs a browser (JavaScript) to show its text: only ${page ? page.len : 0} characters without one.`);
  const u = new URL(page.url);
  const robots = robotsFor ? await robotsFor(u.origin) : { groups: [] };
  const denied = AI_AGENTS.filter((a) => !robotsAllows(robots.groups, a, u.pathname));
  if (denied.length) return item("agent_readable", 0, null, `robots.txt blocks these AI agents from the docs: ${denied.join(", ")}.`);
  return item("agent_readable", 10, page.url, `Docs load without a browser (${page.len} characters of text) and robots.txt does not block AI agents.`);
}

const OAUTH_RE = /\bOAuth\s*(2(\.0|\.1)?)?\b/i;
const DELEGATION_RE = /(authori[sz]ation[ _-]code|\/oauth\/authori[sz]e|\/authori[sz]e\?|redirect[_ ]uri|consent screen)/i;

export async function checkAgentSignin(get, ctx) {
  // 1. A standard OAuth metadata file.
  const origins = new Set();
  if (ctx.target.developer_portal) origins.add(new URL(ctx.target.developer_portal).origin);
  if (ctx.target.website) origins.add(new URL(ctx.target.website).origin);
  for (const remote of (ctx.registry && ctx.registry.found && ctx.registry.found.remotes) || []) origins.add(new URL(remote).origin);
  for (const o of [...origins].slice(0, 3)) {
    const url = `${o}/.well-known/oauth-authorization-server`;
    const r = await get(url, { accept: "application/json" });
    try {
      const j = r.ok && !r.blocked ? JSON.parse(r.text) : null;
      if (j && j.authorization_endpoint) return item("agent_signin", 10, url, "OAuth authorization server metadata is public (/.well-known/oauth-authorization-server).");
    } catch { /* not JSON */ }
  }
  // 2. The MCP page says it uses OAuth.
  if (ctx.mcpPage && OAUTH_RE.test(ctx.mcpPage.text)) return item("agent_signin", 10, ctx.mcpPage.url, "The MCP server page documents OAuth sign-in.");
  // 3. The docs describe a user OAuth flow (authorization code, redirect URI, consent).
  for (const src of corpus(ctx)) {
    const t = isHtml({ text: src.text }) ? htmlToText(src.text) : src.text;
    if (OAUTH_RE.test(t) && DELEGATION_RE.test(t)) return item("agent_signin", 10, src.url, "The docs describe an OAuth flow where a user gives an app limited access.");
  }
  // 4. Up to 2 OAuth or authorization pages linked from the docs or llms.txt (markdown pages first).
  const oauthLinks = [];
  for (const src of corpus(ctx)) {
    for (const l of extractLinks(src.text, src.url)) if (onDomains(l, ctx.domains) && /(oauth|authori[sz]ation)/i.test(new URL(l).pathname)) oauthLinks.push(l);
  }
  const ordered = [...new Set(oauthLinks)].sort((a, b) => Number(/\.md$/i.test(b)) - Number(/\.md$/i.test(a)));
  for (const ol of ordered.slice(0, 2)) {
    const r = await get(ol);
    const t = r.ok && !r.blocked ? plain({ text: r.text }) : "";
    if (OAUTH_RE.test(t) && DELEGATION_RE.test(t)) return item("agent_signin", 10, ol, "The docs describe an OAuth flow where a user gives an app limited access.");
  }
  if (!ctx.target.developer_portal) return item("agent_signin", 0, null, "No public developer portal found, and no public OAuth metadata.");
  return item("agent_signin", 0, null, "No public OAuth metadata, and the docs pages the scanner read do not describe a user OAuth flow.");
}

// --- Arabic (METHOD v0.2) ----------------------------------------------------

// Arabic words that show a page is developer docs (not a marketing page in Arabic).
const AR_DEV_RE = /(واجهة برمجة|واجهات برمجة|واجهة API|نقطة (?:النهاية|نهاية|الاتصال|اتصال)|نقاط (?:النهاية|الاتصال)|ويب ?هوك|مفتاح (?:API|الواجهة)|التكامل|للمطورين|للمطوّرين|المطورين|المطوّرين|طلب (?:GET|POST))/;
// Words that show the API (or MCP server) supports Arabic: Arabic responses, an "ar" locale, Arabic fields or texts.
const AR_SUPPORT_RE = /(accept-language[\s\S]{0,400}\b(arabic|ar)\b|\b(arabic|ar)\b[\s\S]{0,400}accept-language|\b(supports?|supported|available in|in both)\b[^.\n]{0,40}\barabic\b|\barabic\s+(and|&|or)\s+english\b|\benglish\s+(and|&|or)\s+arabic\b|\b(locale|lang|language)\b[^.\n]{0,30}["'`]ar(-[A-Z]{2})?["'`]|\b[a-z]+_ar\b[^.\n]{0,40}\barabic\b)/i;
// llms.txt lines worth opening to look for Arabic support.
const AR_HINT_RE = /(arabic|accept-language|multi-?lang|locali[sz]|translation|عربي)/i;

const arDocsPage = (html) => {
  const text = htmlToText(html);
  return { ar: arabicCount(text), dev: AR_DEV_RE.test(text) };
};
// Long runs of "key": value pairs are site settings shipped in the page (for example a language menu), not docs text.
const JSON_RUN_RE = /(?:"[^"\n]{0,80}"\s*:\s*(?:"[^"\n]*"|[\d.]+|true|false|null|[[{])[\s,\]}]*){8,}/g;
export const arabicSupport = (text) => {
  // Minified pairs ("language":"ar", no space) are also page data; docs examples are usually written with a space.
  const m = String(text || "").replace(JSON_RUN_RE, " ").replace(/"[\w-]+":"[^"\n]*"/g, " ").replace(/\*\*|__/g, "").match(AR_SUPPORT_RE);
  return m ? m[0].replace(/\s+/g, " ").slice(0, 80) : null;
};

// Where to find the portal's llms-full.txt (only on the portal's host).
// 1. A link in a valid llms.txt or in the portal page. 2. Next to the portal's valid llms.txt.
export function llmsFullUrl(ctx, host) {
  const isFull = (l) => hostOf(l) === host && /\/llms-full\.txt$/i.test(new URL(l).pathname);
  const sources = ctx.llms.filter((l) => validLlms(l.res)).map((l) => ({ url: l.url, text: l.res.text }));
  if (ctx.portal && ctx.portal.ok) sources.push({ url: ctx.portal.finalUrl || ctx.target.developer_portal, text: ctx.portal.text });
  for (const s of sources) {
    const l = extractLinks(s.text, s.url).find(isFull);
    if (l) return l;
  }
  const own = ctx.llms.find((l) => hostOf(l.url) === host && validLlms(l.res));
  return own ? own.url.replace(/llms\.txt$/, "llms-full.txt") : null;
}

export async function checkArabic(get, ctx) {
  if (!ctx.target.developer_portal) return item("arabic", 0, null, "No public developer portal found, so no Arabic developer docs to check.");
  if (!ctx.portal.ok || ctx.portal.blocked) return item("arabic", 0, null, `Developer portal: ${blockedNote(ctx.portal)}.`, "blocked");
  const portalUrl = ctx.portal.finalUrl || ctx.target.developer_portal;
  const portalOrigin = new URL(ctx.target.developer_portal).origin;

  // 1. Arabic developer docs (10 points): a docs page with lang="ar", Arabic text and developer words.
  for (const p of ctx.pages) {
    const d = arDocsPage(p.res.text);
    if (/<html[^>]*\blang=["']?ar/i.test(p.res.text) && d.ar >= 200 && d.dev) return item("arabic", 10, p.url, `The docs page is in Arabic (lang="ar", ${d.ar} Arabic letters).`, null, "arabic-docs");
  }
  // An Arabic version: hreflang="ar", a link with /ar/ or ?lang=ar on the portal host, or the /ar/ path of the portal.
  const host = hostOf(portalUrl);
  const cands = [];
  const html = ctx.portal.text;
  for (const m of html.matchAll(/<link[^>]+hreflang=["']ar[^"']*["'][^>]*>/gi)) {
    const h = m[0].match(/href=["']([^"']+)["']/i);
    if (h) cands.push(new URL(h[1], portalUrl).href);
  }
  for (const l of extractLinks(html, portalUrl)) {
    const u = new URL(l);
    if (u.host === host && (/(^|\/)ar([-_][a-z]{2})?(\/|$)/i.test(u.pathname) || /[?&](lang|locale)=ar/i.test(u.search))) cands.push(l);
  }
  cands.push(`${new URL(portalUrl).origin}/ar/`);
  let arMarketing = null;
  for (const url of [...new Set(cands)].slice(0, 3)) {
    const r = await get(url);
    if (!(r.ok && !r.blocked) || !isHtml(r)) continue;
    const d = arDocsPage(r.text);
    if (d.ar >= 200 && d.dev) return item("arabic", 10, r.finalUrl || url, `An Arabic version of the developer docs exists (${d.ar} Arabic letters).`, null, "arabic-docs");
    if (d.ar >= 200) arMarketing = r.finalUrl || url;
  }
  // The portal's llms.txt (not the marketing website's) with Arabic text.
  for (const l of ctx.llms) {
    if (l.url.startsWith(portalOrigin + "/") && validLlms(l.res) && arabicCount(l.res.text) >= 200) return item("arabic", 10, l.url, "The developer portal's llms.txt has Arabic content.", null, "arabic-docs");
  }

  // 2. Arabic support in the API or MCP server, shown in the docs (5 points).
  for (const src of corpus(ctx)) {
    const why = arabicSupport(plain(src));
    if (why && !src.url.endsWith("/llms.txt")) return item("arabic", 5, src.url, `No Arabic developer docs, but the docs show the API supports Arabic ("${why}").`, null, "arabic-support");
  }
  const hints = [];
  for (const l of ctx.llms) {
    if (!validLlms(l.res)) continue;
    for (const line of String(l.res.text).split(/\r?\n/)) {
      const m = line.match(/\]\((https?:\/\/[^)\s]+)\)/);
      // Only developer docs pages (on the portal's host), not the marketing website.
      if (m && AR_HINT_RE.test(line) && hostOf(m[1]) === host) hints.push({ url: m[1], rank: /accept-language|multi-?lang/i.test(line) ? 2 : /arabic|عربي/i.test(line) ? 1 : 0 });
    }
  }
  hints.sort((a, b) => b.rank - a.rank);
  for (const h of [...new Map(hints.map((x) => [x.url, x])).values()].slice(0, 2)) {
    const r = await get(h.url);
    const why = r.ok && !r.blocked ? arabicSupport(plain({ text: r.text })) : null;
    if (why) return item("arabic", 5, h.url, `No Arabic developer docs, but the docs show the API supports Arabic ("${why}").`, null, "arabic-support");
  }
  // The portal's llms-full.txt (all docs pages in one text file): linked from llms.txt or the portal page,
  // or next to the portal's llms.txt (the usual place). One request.
  const full = llmsFullUrl(ctx, host);
  if (full) {
    const r = await get(full, { accept: "text/plain,text/markdown,*/*;q=0.1" });
    const why = validLlms(r) ? arabicSupport(r.text) : null;
    if (why) return item("arabic", 5, full, `No Arabic developer docs, but the docs (llms-full.txt) show the API supports Arabic ("${why}").`, null, "arabic-support");
  }
  const extra = arMarketing ? ` An Arabic page exists (${arMarketing}), but it is not developer docs.` : "";
  return item("arabic", 0, null, `No Arabic developer docs found (no lang="ar" docs page, no Arabic docs at /ar/ or linked from the portal), and the docs the scanner read do not say the API supports Arabic.${extra}`);
}

// --- one organisation -----------------------------------------------------

export async function scanOrg(target, client) {
  const base = {
    name: target.name, sector: target.sector, country: target.country,
    // company (default) or government (a government platform, for example an open data portal or a national ID service).
    kind: target.kind === "government" ? "government" : "company",
    website: target.website || null, developer_portal: target.developer_portal || null,
    note: target.note || null, note_ar: target.note_ar || null,
  };
  if (!target.website) {
    return { ...base, status: "not-scanned", blocked: [], score: 0, level: null, items: [] };
  }
  const { get, robotsFor } = client;
  const ctx = await gather(get, target);
  ctx.render = client.render || null; // a headless browser, or null
  const items = [];
  items.push(await checkMcp(get, ctx));
  items.push(await checkApiDocs(get, ctx));
  items.push(await checkOpenApi(get, ctx));
  items.push(await checkLlmsTxt(get, ctx));
  items.push(await checkAgentReadable(get, ctx, robotsFor));
  items.push(await checkAgentSignin(get, ctx));
  items.push(await checkArabic(get, ctx));
  // A public OpenAPI file on the developer portal lists real endpoints, so it also proves public API docs.
  const api = items.find((i) => i.id === "api_docs");
  const oa = items.find((i) => i.id === "openapi");
  if (api.points === 0 && api.status !== "blocked" && oa.points > 0 && hostOf(oa.evidence) === hostOf(target.developer_portal)) {
    Object.assign(api, { points: 15, evidence: oa.evidence, status: "pass", note: "The developer portal publishes a public API description file that lists the endpoints." });
  }
  const score = items.reduce((s, i) => s + i.points, 0);

  // Which main pages refused the scanner. Blocked is never counted as "missing" in silence.
  const blocked = [];
  const isBlocked = (r) => r && (r.blocked || !!r.error);
  if (isBlocked(ctx.website)) blocked.push({ page: "website", url: target.website, why: blockedNote(ctx.website) });
  if (isBlocked(ctx.portal)) blocked.push({ page: "developer_portal", url: target.developer_portal, why: blockedNote(ctx.portal) });
  const allBlocked = blocked.length > 0 && blocked.length === (ctx.portal ? 2 : 1);
  const status = allBlocked ? "blocked" : blocked.length ? "partly-blocked" : "scanned";
  return { ...base, status, blocked, score, level: levelFor(score), items };
}
