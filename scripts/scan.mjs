// The Agent-Ready Index scanner.
// node scripts/scan.mjs                  -> scan every org in data/targets.yaml, write data/scans/<YYYY-MM>.json and the SCORES files
// node scripts/scan.mjs --only Paymob    -> scan one org and print the result (writes nothing)
// node scripts/scan.mjs --render-only    -> rebuild the SCORES files from the newest file in data/scans/
// node scripts/scan.mjs --scan 2026-12   -> use this scan name instead of the current month
// node scripts/scan.mjs --no-browser      -> do not open docs that need JavaScript in a headless browser
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import YAML from "yaml";
import { createClient, USER_AGENT } from "./lib/http.mjs";
import { scanOrg, METHOD_VERSION } from "./lib/score.mjs";
import { renderEn, renderAr } from "./lib/render.mjs";
import { openBrowser } from "./lib/browser.mjs";

const root = new URL("..", import.meta.url).pathname;
const args = process.argv.slice(2);
const opt = (name) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : null; };
const verbose = args.includes("--verbose");

function writeScores(scan) {
  writeFileSync(join(root, "SCORES.en.md"), renderEn(scan));
  writeFileSync(join(root, "SCORES.md"), renderAr(scan));
}

if (args.includes("--render-only")) {
  const dir = join(root, "data/scans");
  const name = opt("--scan") || readdirSync(dir).filter((f) => f.endsWith(".json")).sort().pop().replace(/\.json$/, "");
  writeScores(JSON.parse(readFileSync(join(dir, name + ".json"), "utf8")));
  console.log(`Wrote SCORES.md and SCORES.en.md from ${name}.json`);
  process.exit(0);
}

// Use the local date (not UTC), so a scan run early in the morning gets the right day.
const now = new Date();
const pad = (n) => String(n).padStart(2, "0");
const today = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
const scanName = opt("--scan") || today.slice(0, 7);
let targets = YAML.parse(readFileSync(join(root, "data/targets.yaml"), "utf8"));
const only = opt("--only");
if (only) targets = targets.filter((t) => t.name.toLowerCase() === only.toLowerCase());

// A headless browser for docs that need JavaScript (optional: without Playwright the scan still runs).
const browser = args.includes("--no-browser") ? null : await openBrowser({ log: (m) => console.error(m) });

const orgs = [];
for (const t of targets) {
  const client = createClient({
    log: verbose ? (m) => console.error(`  [${t.name}] ${m}`) : () => {},
    // A slow site can get a longer timeout in targets.yaml (timeout_seconds).
    // The timeout also covers the network connection (some sites take 20 seconds to connect).
    ...(t.timeout_seconds ? { timeoutMs: t.timeout_seconds * 1000 } : {}),
    // ip_family: 4 or 6, for a site that only answers on one of them.
    ...(t.ip_family ? { family: t.ip_family } : {}),
    renderImpl: browser ? browser.render : null,
  });
  const res = await scanOrg(t, client);
  res.requests = client.requestCount();
  if (client.renderCount()) res.rendered_pages = client.renderCount();
  orgs.push(res);
  console.error(`${t.name}: ${res.status}${res.level ? `, ${res.score}/100` : ""} (${res.requests} requests${res.rendered_pages ? `, ${res.rendered_pages} in a browser` : ""})`);
}
if (browser) await browser.close();

const scan = {
  scan: scanName,
  date: today,
  method_version: METHOD_VERSION,
  user_agent: USER_AGENT,
  orgs,
};

if (only) {
  console.log(JSON.stringify(scan, null, 2));
} else {
  mkdirSync(join(root, "data/scans"), { recursive: true });
  writeFileSync(join(root, "data/scans", scanName + ".json"), JSON.stringify(scan, null, 2) + "\n");
  writeScores(scan);
  console.error(`Wrote data/scans/${scanName}.json, SCORES.md and SCORES.en.md`);
}
