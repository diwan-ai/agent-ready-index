// A headless browser for docs pages that need JavaScript to show their text.
// It uses Playwright (an optional dependency). If Playwright or its browser is not installed,
// openBrowser() returns null and the scanner keeps its normal (no-JavaScript) results.
// Install: npm install && npx playwright install chromium

export async function openBrowser({ log = () => {} } = {}) {
  let chromium;
  try {
    ({ chromium } = await import("playwright"));
  } catch {
    log("Playwright is not installed: pages that need JavaScript are read without it.");
    return null;
  }
  let browser;
  try {
    browser = await chromium.launch();
  } catch (e) {
    log(`The headless browser did not start (${e.message.split("\n")[0]}). Run: npx playwright install chromium`);
    return null;
  }

  // Open one page and return its rendered HTML, visible text and links.
  async function render(url, { userAgent, timeoutMs = 45000 } = {}) {
    const ctx = await browser.newContext({ userAgent });
    const page = await ctx.newPage();
    try {
      const res = await page.goto(url, { waitUntil: "networkidle", timeout: timeoutMs }).catch(() => null);
      if (!res) return { url, finalUrl: url, status: 0, ok: false, html: "", text: "", links: [], rendered: true };
      // Some single-page apps fill the page a moment after the network is quiet.
      let text = await page.evaluate(() => document.body ? document.body.innerText : "");
      if (text.length < 500) {
        await page.waitForTimeout(3000);
        text = await page.evaluate(() => document.body ? document.body.innerText : "");
      }
      const links = await page.evaluate(() => [...document.querySelectorAll("a[href]")].map((a) => ({ href: a.href, text: (a.textContent || "").trim().slice(0, 120) })));
      const html = await page.content();
      return { url, finalUrl: page.url(), status: res.status(), ok: res.status() === 200, html, text, links, rendered: true };
    } catch {
      return { url, finalUrl: url, status: 0, ok: false, html: "", text: "", links: [], rendered: true };
    } finally {
      await ctx.close().catch(() => {});
    }
  }

  return { render, close: () => browser.close().catch(() => {}) };
}
