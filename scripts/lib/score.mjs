// The scoring logic. It follows METHOD.md (v0.1): 7 items, 100 points.
// Every check gets a `get(url)` function, so the tests can give fake answers.
// Rule: a point is given only with evidence (a URL that answered 200, or a registry record).

import { robotsAllows } from "./http.mjs";

export const METHOD_VERSION = "0.1";
export const REGISTRY = "https://registry.modelcontextprotocol.io";

export const ITEMS = [
  { id: "mcp", max: 30, en: "Official MCP server", ar: "خادم MCP رسمي" },
  { id: "api_docs", max: 15, en: "Public API documentation", ar: "توثيق متاح للجميع لواجهة API" },
  { id: "openapi", max: 15, en: "OpenAPI description", ar: "وصف OpenAPI" },
  { id: "llms_txt", max: 10, en: "llms.txt", ar: "llms.txt" },
  { id: "agent_readable", max: 10, en: "Agent-readable documentation", ar: "توثيق يمكن للوكلاء قراءته" },
  { id: "agent_signin", max: 10, en: "Safe agent sign-in", ar: "تسجيل دخول آمن للوكلاء" },
  { id: "arabic", max: 10, en: "Arabic", ar: "العربية" },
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

function item(id, points, evidence, note, status) {
  const def = ITEMS.find((i) => i.id === id);
  return { id, max: def.max, points, evidence: points > 0 ? evidence : null, note, status: status || (points > 0 ? "pass" : "fail") };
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
        out.found = { name: server.name, record, why, remotes: (server.remotes || []).map((x) => x.url) };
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

export async function checkMcp(get, ctx) {
  const reg = await registryLookup(get, ctx.domains, ctx.target.name);
  ctx.registry = reg;
  if (reg.found) return item("mcp", 30, reg.found.record, `Official MCP Registry record ${reg.found.name} (${reg.found.why}).`);

  // Documented on the org's own site: a page on its domain about MCP.
  const candidates = [];
  for (const src of corpus(ctx)) {
    for (const l of extractLinks(src.text, src.url)) {
      if (onDomains(l, ctx.domains) && /(\bmcp\b|[-_/]mcp([-_/.]|$)|model-context-protocol)/i.test(new URL(l).pathname)) candidates.push(l);
    }
  }
  for (const url of [...new Set(candidates)].slice(0, 3)) {
    const r = await get(url);
    if (r.ok && !r.blocked && /model context protocol|\bMCP server\b/i.test(htmlToText(r.text))) {
      const text = plain({ text: r.text });
      ctx.mcpPage = { url, text };
      const docsOnly = /(fetch|search|query|read|answers?)[^.]{0,80}(documentation|docs)\b|\bdocs?[- ]mcp\b|documentation mcp/i.test(text);
      return item("mcp", 30, url, docsOnly
        ? "MCP server documented on the organisation's own developer site. It looks like a documentation MCP server (it serves the docs; it may not act on accounts)."
        : "MCP server documented on the organisation's own developer site.");
    }
  }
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

export function findEndpoint(text, domains) {
  const t = String(text || "");
  // 1. An API URL with a path on the organisation's own domain.
  for (const u of t.match(URL_RE) || []) {
    const h = hostOf(u);
    if (onDomains(u, domains) && /^(api|apis|sandbox|api-[a-z]+|[a-z]+-api)\./.test(h) && new URL(u).pathname.length > 1) return u;
  }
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

export async function checkApiDocs(get, ctx) {
  if (!ctx.target.developer_portal) return item("api_docs", 0, null, "No public developer portal found from the main website.");
  if (!ctx.portal.ok || ctx.portal.blocked) return item("api_docs", 0, null, `Developer portal: ${blockedNote(ctx.portal)}.`, "blocked");
  const src = corpus(ctx);
  for (const s of src) {
    const e = findEndpoint(plain(s), ctx.domains);
    if (e) return item("api_docs", 15, s.url, `Public docs show real endpoints (for example "${e.slice(0, 70)}").`);
  }
  // One more try: up to 2 API reference pages linked from the docs or llms.txt.
  const refs = [];
  for (const s of src) {
    for (const l of extractLinks(s.text, s.url)) {
      if (onDomains(l, ctx.domains) && /(api-reference|\/reference\/|\/api-docs|\/apis?\/|\/endpoints?\/|(^|[/-])(create|list|get|update|delete|retrieve)-)/i.test(new URL(l).pathname) && !ctx.pages.some((p) => p.url === l)) refs.push(l);
    }
  }
  // Markdown pages (.md) first: they are made for agents and show the raw content.
  // API reference links come first, then markdown pages (.md): they show the raw content.
  const rank = (l) => { const p = new URL(l).pathname; return (/(api-reference|\/reference\/)/i.test(p) ? 2 : 0) + (/\.md$/i.test(p) ? 1 : 0); };
  const ordered = [...new Set(refs)].sort((a, b) => rank(b) - rank(a));
  for (const ref of ordered.slice(0, 2)) {
    const r = await get(ref);
    const e = r.ok && !r.blocked && findEndpoint(plain({ text: r.text }), ctx.domains);
    if (e) return item("api_docs", 15, ref, `API reference shows real endpoints (for example "${e.slice(0, 70)}").`);
  }
  return item("api_docs", 0, null, "The developer portal loads, but the scanner found no endpoint (method + path) in the pages it read without a browser.");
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
  const origin = new URL(ctx.portal.finalUrl || ctx.target.developer_portal).origin;
  const guesses = [`${origin}/openapi.json`, `${origin}/openapi.yaml`, `${origin}/swagger.json`];
  for (const url of [...new Set([...linked.slice(0, 3), ...guesses])].slice(0, 5)) {
    const r = await get(url, { accept: "application/json,application/yaml,text/yaml,*/*;q=0.1" });
    const kind = isOpenApi(r);
    if (kind) return item("openapi", 15, url, `${kind} file, public and machine-readable.`);
  }
  return item("openapi", 0, null, "No public OpenAPI (or Postman) file found: not linked from the docs and not at /openapi.json, /openapi.yaml or /swagger.json.");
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

export async function checkArabic(get, ctx) {
  if (!ctx.target.developer_portal) return item("arabic", 0, null, "No public developer portal found, so no Arabic developer docs to check.");
  if (!ctx.portal.ok || ctx.portal.blocked) return item("arabic", 0, null, `Developer portal: ${blockedNote(ctx.portal)}.`, "blocked");
  for (const p of ctx.pages) {
    const ar = arabicCount(htmlToText(p.res.text));
    if (/<html[^>]*\blang=["']?ar/i.test(p.res.text) && ar >= 200) return item("arabic", 10, p.url, `The docs page is in Arabic (lang="ar", ${ar} Arabic letters).`);
  }
  // Look for an Arabic version: hreflang="ar", or a link with /ar/ or ?lang=ar on the portal host.
  const host = hostOf(ctx.portal.finalUrl || ctx.target.developer_portal);
  const cands = [];
  const html = ctx.portal.text;
  for (const m of html.matchAll(/<link[^>]+hreflang=["']ar[^"']*["'][^>]*>/gi)) {
    const h = m[0].match(/href=["']([^"']+)["']/i);
    if (h) cands.push(new URL(h[1], ctx.portal.finalUrl).href);
  }
  for (const l of extractLinks(html, ctx.portal.finalUrl || ctx.target.developer_portal)) {
    const u = new URL(l);
    if (u.host === host && (/(^|\/)ar([-_][a-z]{2})?(\/|$)/i.test(u.pathname) || /[?&](lang|locale)=ar/i.test(u.search))) cands.push(l);
  }
  for (const url of [...new Set(cands)].slice(0, 2)) {
    const r = await get(url);
    const ar = r.ok && !r.blocked ? arabicCount(htmlToText(r.text)) : 0;
    if (ar >= 200) return item("arabic", 10, url, `An Arabic version of the developer docs exists (${ar} Arabic letters).`);
  }
  // The portal's llms.txt (not the marketing website's) with Arabic text.
  const portalOrigin = new URL(ctx.target.developer_portal).origin;
  for (const l of ctx.llms) {
    if (l.url.startsWith(portalOrigin + "/") && validLlms(l.res) && arabicCount(l.res.text) >= 200) return item("arabic", 10, l.url, "The developer portal's llms.txt has Arabic content.");
  }
  return item("arabic", 0, null, "No Arabic version of the developer docs found (no lang=\"ar\" page and no Arabic link on the portal).");
}

// --- one organisation -----------------------------------------------------

export async function scanOrg(target, client) {
  const base = {
    name: target.name, sector: target.sector, country: target.country,
    website: target.website || null, developer_portal: target.developer_portal || null,
    note: target.note || null, note_ar: target.note_ar || null,
  };
  if (!target.website) {
    return { ...base, status: "not-scanned", blocked: [], score: 0, level: null, items: [] };
  }
  const { get, robotsFor } = client;
  const ctx = await gather(get, target);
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
