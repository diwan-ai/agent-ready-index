// A polite HTTP client for the scanner.
// - It sends a generic User-Agent (no personal names or emails).
// - It reads robots.txt once per host and obeys it.
// - Every request has a timeout (15 s, or longer for a slow site). Requests to one host wait a little between them.
// - Every answer is cached, so the same URL is fetched only once per scan.
// - The timeout covers the network connection too. Node's built-in fetch stops a connection
//   after 10 seconds, whatever the timeout, so we use undici (the same fetch, as a package) with our own limit.

import { fetch as undiciFetch, Agent } from "undici";

export const USER_AGENT = "DiwanAgentReadyScanner/0.1 (+https://github.com/diwan-ai/agent-ready-index)";
export const ROBOTS_TOKEN = "DiwanAgentReadyScanner";

export const TIMEOUT_MS = 15000;
const MAX_BYTES = 3_000_000;
const HOST_GAP_MS = 1000;
const RETRY_429_MS = 8000;

// --- robots.txt -----------------------------------------------------------

// Parse robots.txt into groups: [{ agents: ["*"], rules: [{ allow: bool, path: "/x" }] }]
export function parseRobots(text) {
  const groups = [];
  let current = null;
  let lastWasAgent = false;
  for (const raw of String(text || "").split(/\r?\n/)) {
    const line = raw.replace(/#.*$/, "").trim();
    const m = line.match(/^([A-Za-z-]+)\s*:\s*(.*)$/);
    if (!m) continue;
    const key = m[1].toLowerCase();
    const value = m[2].trim();
    if (key === "user-agent") {
      if (!lastWasAgent || !current) {
        current = { agents: [], rules: [] };
        groups.push(current);
      }
      current.agents.push(value.toLowerCase());
      lastWasAgent = true;
    } else if (key === "allow" || key === "disallow") {
      lastWasAgent = false;
      if (!current) continue;
      if (key === "disallow" && value === "") continue; // empty disallow = allow all
      current.rules.push({ allow: key === "allow", path: value });
    } else {
      lastWasAgent = false;
    }
  }
  return groups;
}

function ruleMatches(rulePath, path) {
  // Support "*" and "$" like the big crawlers do.
  // "$" is kept as the end anchor.
  const esc = rulePath.replace(/[.+?^{}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*");
  return new RegExp("^" + esc).test(path);
}

// Is `path` allowed for `agent`? Uses the most specific group, then the longest rule.
export function robotsAllows(groups, agent, path) {
  const a = agent.toLowerCase();
  let group = groups.find((g) => g.agents.some((x) => x !== "*" && a.includes(x)));
  if (!group) group = groups.find((g) => g.agents.includes("*"));
  if (!group) return true;
  let best = null;
  for (const r of group.rules) {
    if (!ruleMatches(r.path, path)) continue;
    if (!best || r.path.length > best.path.length || (r.path.length === best.path.length && r.allow)) best = r;
  }
  return best ? best.allow : true;
}

// --- bot-protection signs -------------------------------------------------

// The text checks cover Cloudflare, DataDome, Incapsula and the F5 "Request Rejected" page
// (F5 sends this page with HTTP 200, so the status alone does not show the block).
export function looksBlocked(status, headers, text) {
  if ([401, 403, 429, 503].includes(status)) return true;
  if (headers && headers["cf-mitigated"]) return true;
  const head = String(text || "").slice(0, 4000);
  return /Attention Required! \| Cloudflare|Just a moment\.\.\.|cf-chl-|captcha-delivery|Access Denied<\/h1>|Request unsuccessful\. Incapsula|<title>Request Rejected<\/title>|The requested URL was rejected\. Please consult with your administrator/i.test(head);
}

// --- the client -----------------------------------------------------------

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// A fetch whose connection timeout is `timeoutMs` (and optionally only IPv4 or IPv6: family 4 or 6).
export function makeFetch({ timeoutMs = TIMEOUT_MS, family = null } = {}) {
  const dispatcher = new Agent({
    connect: { timeout: timeoutMs, ...(family ? { family } : {}) },
    headersTimeout: timeoutMs,
    bodyTimeout: timeoutMs,
  });
  return (url, opts) => undiciFetch(url, { ...opts, dispatcher });
}

export function createClient({ fetchImpl = null, family = null, log = () => {}, gapMs = HOST_GAP_MS, retryMs = RETRY_429_MS, timeoutMs = TIMEOUT_MS, renderImpl = null } = {}) {
  if (!fetchImpl) fetchImpl = makeFetch({ timeoutMs, family });
  const cache = new Map();
  const robotsCache = new Map();
  const lastHit = new Map();
  let count = 0;

  async function raw(url, { accept } = {}) {
    const u = new URL(url);
    const wait = (lastHit.get(u.host) || 0) + gapMs - Date.now();
    if (wait > 0) await sleep(wait);
    lastHit.set(u.host, Date.now());
    count++;
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeoutMs);
    try {
      const res = await fetchImpl(url, {
        redirect: "follow",
        signal: ctrl.signal,
        headers: { "user-agent": USER_AGENT, accept: accept || "text/html,text/plain,application/json,application/yaml,*/*;q=0.5" },
      });
      const headers = {};
      res.headers.forEach((v, k) => { headers[k] = v; });
      let text = "";
      try {
        text = await res.text();
      } catch { /* body read failed */ }
      if (text.length > MAX_BYTES) text = text.slice(0, MAX_BYTES);
      const status = res.status;
      return {
        url, finalUrl: res.url || url, status, ok: status === 200,
        contentType: headers["content-type"] || "", headers, text,
        blocked: looksBlocked(status, headers, text), error: null,
      };
    } catch (e) {
      const msg = e.name === "AbortError" ? "timeout" : (e.cause && e.cause.code) || e.message;
      return { url, finalUrl: url, status: 0, ok: false, contentType: "", headers: {}, text: "", blocked: false, error: String(msg) };
    } finally {
      clearTimeout(timer);
    }
  }

  async function robotsFor(origin) {
    if (!robotsCache.has(origin)) {
      robotsCache.set(origin, (async () => {
        const r = await raw(origin + "/robots.txt", { accept: "text/plain" });
        const isText = r.status === 200 && !/<html/i.test(r.text.slice(0, 500));
        return { groups: isText ? parseRobots(r.text) : [], text: isText ? r.text : "", status: r.status };
      })());
    }
    return robotsCache.get(origin);
  }

  // Fetch a URL politely. Returns a result object; never throws.
  async function get(url, opts = {}) {
    let u;
    try { u = new URL(url); } catch { return { url, status: 0, ok: false, text: "", error: "bad url", blocked: false, headers: {} }; }
    const key = u.href;
    if (cache.has(key)) return cache.get(key);
    const p = (async () => {
      if (!opts.skipRobots) {
        const robots = await robotsFor(u.origin);
        if (!robotsAllows(robots.groups, ROBOTS_TOKEN, u.pathname + u.search)) {
          log(`robots.txt disallows ${key}`);
          return { url: key, finalUrl: key, status: 0, ok: false, text: "", headers: {}, contentType: "", blocked: true, robotsDenied: true, error: "robots.txt disallows this path" };
        }
      }
      let r = await raw(key, opts);
      if (r.status === 429) {
        // "Too many requests": wait once, then try one more time.
        log(`429 ${key}, waiting before one retry`);
        await sleep(retryMs);
        r = await raw(key, opts);
      }
      log(`${r.status || r.error} ${key}`);
      return r;
    })();
    cache.set(key, p);
    return p;
  }

  // Open a page in a headless browser (for docs that need JavaScript). Same rules as get():
  // robots.txt first, the same wait between requests to one host, and a cache.
  // Returns null when no browser is installed, so the caller keeps its static result.
  const renderCache = new Map();
  let renders = 0;
  async function render(url) {
    if (!renderImpl) return null;
    let u;
    try { u = new URL(url); } catch { return null; }
    if (renderCache.has(u.href)) return renderCache.get(u.href);
    const p = (async () => {
      const robots = await robotsFor(u.origin);
      if (!robotsAllows(robots.groups, ROBOTS_TOKEN, u.pathname + u.search)) return null;
      const wait = (lastHit.get(u.host) || 0) + gapMs - Date.now();
      if (wait > 0) await sleep(wait);
      lastHit.set(u.host, Date.now());
      count++;
      renders++;
      const r = await renderImpl(u.href, { userAgent: USER_AGENT, timeoutMs: Math.max(timeoutMs, 30000) });
      log(`rendered ${r ? r.status : "failed"} ${u.href}`);
      return r;
    })();
    renderCache.set(u.href, p);
    return p;
  }

  return { get, robotsFor, render, requestCount: () => count, renderCount: () => renders };
}
