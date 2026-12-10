# Scoring method (v0.2)

[العربية](METHOD.md)

Version: **0.2** (2026-12-10). Every score comes from public evidence. A script checks each item, and every point links to the page that proves it.

| Item | Points | How we check |
|---|---|---|
| Official MCP server | 30 or 10 | Listed in the official MCP Registry under the organisation's own domain, or documented on its own website. **30** for a product MCP server: it acts on account data (for example orders, payments or invoices). **10** for a docs-only MCP server: it only searches or reads the documentation, or its public text does not show that it acts on account data. |
| Public API documentation | 15 | A public developer portal with real endpoints. If the docs need JavaScript, we open one page in a headless browser (a browser with no screen). |
| OpenAPI description | 15 | A public OpenAPI or similar machine-readable description of the API (for example a Postman collection). The file can be on GitHub when the organisation's own developer portal links to it. |
| llms.txt | 10 | A valid `llms.txt` file at the root of the main website or developer portal. When the portal lives in a folder (for example `/docs/`) and its page links an `llms.txt` at that folder's root, that file counts too. |
| Agent-readable documentation | 10 | Documentation pages that load without a browser and are not blocked for AI agents. |
| Safe agent sign-in | 10 | OAuth or a similar flow that lets an agent act for a user with limited rights. |
| Arabic | 10 or 5 | **10** for Arabic developer docs (an `/ar/` docs path, docs pages with `lang="ar"`, or an Arabic API reference). **5** when there are no Arabic docs, but the docs show that the API or MCP server supports Arabic (for example Arabic responses or an `ar` locale). The docs include the portal's `llms-full.txt` file (all docs pages in one file). Marketing pages in Arabic do not count. |

## Grades

- 80 to 100: Agent-ready
- 50 to 79: On the way
- 20 to 49: Early
- 0 to 19: Not yet

## Rules

- We only use public facts. We never test private systems or break any terms of use.
- Each organisation can send us corrections before and after each scan.
- The method will change in the open, and every change is versioned. Older versions stay in the git history of this file.

## What changed from v0.1

1. **MCP points are split.** v0.1 gave 30 points to any MCP server. Now a product MCP server (it acts on account data) gets 30, and a docs-only MCP server gets 10. The scanner decides from public words: the registry description, or the organisation's own MCP page. The note says which words it used.
2. **Docs that need JavaScript.** v0.1 read pages only without a browser, so it missed endpoints in some docs. Now, when a docs page has almost no text without JavaScript, the scanner opens one such page in a headless browser, or reads the API URLs in the data the page ships. The "agent-readable" item still needs text without a browser.
3. **Arabic check fixed.** v0.1 looked only at the first docs pages and gave no points to anyone. Now the scanner also checks the portal's `/ar/` path, asks that an Arabic page is developer docs (not marketing), and gives 5 points when the docs show Arabic support in the API.
4. **Slow or blocked sites.** A site can get a longer timeout (60 seconds). We checked Emirates NBD and noon again. Emirates NBD is now scanned through its developer portal (API Souq); its main website still blocks scanners. noon still closes the connection, so it stays "not scanned".
5. **Later on 2026-12-10 (same version).** The OpenAPI check also follows a link from the developer portal to a spec file on GitHub. The Arabic check also reads the portal's `llms-full.txt`. We rescanned only the orgs these changes could affect: Paymob and Tabby.
6. **Later on 2026-12-10: slow connections and a new target.** Node's built-in fetch stops a network connection after 10 seconds, whatever the timeout. The scanner now uses the same fetch as a package (undici), so the timeout also covers the connection. A target can also set `ip_family` (4 or 6). When a docs page needs JavaScript, the OpenAPI check also reads the links of the page opened in the headless browser (only links on the organisation's own domain; the file itself must be a real spec). We rescanned only the targets this could change and that answered: Saudi MOFA Open Data (now scanned), noon (its developer portal found, but behind a login), and the new target Wathq.
