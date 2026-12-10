# Agent-Ready Index: scores

[العربية](SCORES.md)

Scan: **2026-12** (run on 2026-12-10). Method: [v0.2](METHOD.en.md). Raw data: [data/scans/2026-12.json](data/scans/2026-12.json).

Organisations: 35. Scanned: 35 (8 of them partly blocked). Blocked: 0. Not scanned: 0. Government platforms: 8.

Every point links to the page that proves it. A score is a starting point, not a judgement. Each organisation gets steps to raise its score, and we will gladly re-scan anyone who improves. To send a correction, open an issue.

## Scores

The list is in A to Z order.

| Organisation | Sector | Country | Score | Level | Status |
|---|---|---|---|---|---|
| [Al Rajhi Bank](#org-al-rajhi-bank) | banking | SA | 0 | Not yet | Scanned, partly blocked |
| [Arab National Bank](#org-arab-national-bank) | banking | SA | 10 | Not yet | Scanned |
| [Bahrain Open Data](#org-bahrain-open-data) | government | BH | 20 | Early | Scanned |
| [Careem](#org-careem) | consumer | AE | 0 | Not yet | Scanned |
| [e&](#org-e) | telecom | AE | 0 | Not yet | Scanned |
| [Emirates NBD](#org-emirates-nbd) | banking | AE | 0 | Not yet | Scanned, partly blocked |
| [Fawry](#org-fawry) | payments | EG | 0 | Not yet | Scanned |
| [Foodics](#org-foodics) | business-software | SA | 20 | Early | Scanned, partly blocked |
| [Gulf International Bank](#org-gulf-international-bank) | banking | BH | 20 | Early | Scanned |
| [HyperPay](#org-hyperpay) | payments | SA | 25 | Early | Scanned |
| [Lean Technologies](#org-lean-technologies) | open-banking | SA | 45 | Early | Scanned |
| [Mashreq](#org-mashreq) | banking | AE | 10 | Not yet | Scanned |
| [Morocco Open Data](#org-morocco-open-data) | government | MA | 20 | Early | Scanned |
| [Moyasar](#org-moyasar) | payments | SA | 55 | On the way | Scanned |
| [noon](#org-noon) | consumer | AE | 0 | Not yet | Scanned, partly blocked |
| [Ooredoo](#org-ooredoo) | telecom | QA | 60 | On the way | Scanned, partly blocked |
| [Paymob](#org-paymob) | payments | EG | 80 | Agent-ready | Scanned |
| [Qatar Open Data](#org-qatar-open-data) | government | QA | 10 | Not yet | Scanned |
| [Qoyod](#org-qoyod) | business-software | SA | 15 | Not yet | Scanned, partly blocked |
| [Riyad Bank](#org-riyad-bank) | banking | SA | 10 | Not yet | Scanned |
| [Salla](#org-salla) | e-commerce | SA | 80 | Agent-ready | Scanned |
| [Saudi MOFA Open Data](#org-saudi-mofa-open-data) | government | SA | 10 | Not yet | Scanned |
| [Saudi National Address](#org-saudi-national-address) | government | SA | 10 | Not yet | Scanned |
| [stc](#org-stc) | telecom | SA | 0 | Not yet | Scanned |
| [Tabby](#org-tabby) | fintech | AE | 65 | On the way | Scanned |
| [Tamara](#org-tamara) | fintech | SA | 35 | Early | Scanned |
| [Tap Payments](#org-tap-payments) | payments | KW | 35 | Early | Scanned |
| [Tarabut](#org-tarabut) | open-banking | BH | 45 | Early | Scanned |
| [UAE PASS](#org-uae-pass) | government | AE | 45 | Early | Scanned |
| [Unifonic](#org-unifonic) | messaging | SA | 25 | Early | Scanned |
| [Wafeq](#org-wafeq) | business-software | SA | 75 | On the way | Scanned |
| [Wathq](#org-wathq) | government | SA | 30 | Early | Scanned |
| [Zain KSA](#org-zain-ksa) | telecom | SA | 0 | Not yet | Scanned, partly blocked |
| [ZATCA](#org-zatca) | government | SA | 10 | Not yet | Scanned, partly blocked |
| [Zid](#org-zid) | e-commerce | SA | 60 | On the way | Scanned |

## Details

<a id="org-al-rajhi-bank"></a>

### Al Rajhi Bank

Score: **0 / 100** (Not yet). Website: https://www.alrajhibank.com.sa/. Developer portal: https://developer.alrajhibank.com.sa/open-banking/.

Blocked: developer portal (the site refused the scanner (HTTP 200)). Items that need these pages are marked "blocked", not "missing".

| Item | Points | Evidence | Note |
|---|---|---|---|
| Official MCP server | 0 / 30 | — | No record in the official MCP Registry under the organisation's domain, and no MCP page found on its developer site. |
| Public API documentation | 0 / 15 (blocked) | — | Developer portal: the site refused the scanner (HTTP 200). |
| OpenAPI description | 0 / 15 (blocked) | — | Developer portal: the site refused the scanner (HTTP 200). |
| llms.txt | 0 / 10 (blocked) | — | llms.txt: the site refused the scanner (HTTP 200). |
| Agent-readable documentation | 0 / 10 (blocked) | — | Developer portal: the site refused the scanner (HTTP 200). AI agents may meet the same wall. |
| Safe agent sign-in | 0 / 10 | — | No public OAuth metadata, and the docs pages the scanner read do not describe a user OAuth flow. |
| Arabic | 0 / 10 (blocked) | — | Developer portal: the site refused the scanner (HTTP 200). |

How to improve:

- Let well-behaved scanners and AI agents read your public pages. Bot protection can stay on private pages.
- Publish an official MCP server that acts on account data, and list it in the official MCP Registry under your own domain.
- Offer OAuth with limited scopes so an agent can act for a user, and document the flow.

<a id="org-arab-national-bank"></a>

### Arab National Bank

Score: **10 / 100** (Not yet). Website: https://www.anb.com.sa/. Developer portal: https://developer.anb.com.sa/.

| Item | Points | Evidence | Note |
|---|---|---|---|
| Official MCP server | 0 / 30 | — | No record in the official MCP Registry under the organisation's domain, and no MCP page found on its developer site. |
| Public API documentation | 0 / 15 | — | The developer portal loads, but the scanner found no endpoint (method + path) in the docs pages it read. |
| OpenAPI description | 0 / 15 | — | No public OpenAPI (or Postman) file found: not linked from the docs and not at /openapi.json, /openapi.yaml or /swagger.json. |
| llms.txt | 0 / 10 | — | No valid llms.txt at https://www.anb.com.sa/llms.txt, https://developer.anb.com.sa/llms.txt. |
| Agent-readable documentation | 10 / 10 | [evidence](https://developer.anb.com.sa/) | Docs load without a browser (2214 characters of text) and robots.txt does not block AI agents. |
| Safe agent sign-in | 0 / 10 | — | No public OAuth metadata, and the docs pages the scanner read do not describe a user OAuth flow. |
| Arabic | 0 / 10 | — | No Arabic developer docs found (no lang="ar" docs page, no Arabic docs at /ar/ or linked from the portal), and the docs the scanner read do not say the API supports Arabic. |

How to improve:

- Publish an official MCP server that acts on account data, and list it in the official MCP Registry under your own domain.
- Publish public API docs that show real endpoints and open without a sign-in.
- Publish your OpenAPI file at a public URL and link to it from the docs.
- Add an llms.txt file at the root of the docs site (see llmstxt.org).
- Offer OAuth with limited scopes so an agent can act for a user, and document the flow.
- Add an Arabic version of the developer docs (and say in the docs if the API supports Arabic).

<a id="org-bahrain-open-data"></a>

### Bahrain Open Data

Score: **20 / 100** (Early). Website: https://www.data.gov.bh/. Developer portal: https://www.data.gov.bh/api-console/explore/v2.1/.

| Item | Points | Evidence | Note |
|---|---|---|---|
| Official MCP server | 0 / 30 | — | No record in the official MCP Registry under the organisation's domain, and no MCP page found on its developer site. |
| Public API documentation | 0 / 15 | — | The developer portal loads, but the scanner found no endpoint (method + path) in the docs pages it read. |
| OpenAPI description | 0 / 15 | — | No public OpenAPI (or Postman) file found: not linked from the docs and not at /openapi.json, /openapi.yaml or /swagger.json. |
| llms.txt | 0 / 10 | — | No valid llms.txt at https://www.data.gov.bh/llms.txt. |
| Agent-readable documentation | 10 / 10 | [evidence](https://www.data.gov.bh/api-console/explore/v2.1/) | Docs load without a browser (1450 characters of text) and robots.txt does not block AI agents. |
| Safe agent sign-in | 0 / 10 | — | No public OAuth metadata, and the docs pages the scanner read do not describe a user OAuth flow. |
| Arabic | 10 / 10 | [evidence](https://www.data.gov.bh/api-console/explore/v2.1/?flg=ar-001) | The docs page is in Arabic (lang="ar", 593 Arabic letters). |

How to improve:

- Publish an official MCP server that acts on account data, and list it in the official MCP Registry under your own domain.
- Publish public API docs that show real endpoints and open without a sign-in.
- Publish your OpenAPI file at a public URL and link to it from the docs.
- Add an llms.txt file at the root of the docs site (see llmstxt.org).
- Offer OAuth with limited scopes so an agent can act for a user, and document the flow.

<a id="org-careem"></a>

### Careem

Score: **0 / 100** (Not yet). Website: https://www.careem.com/.

Note: No developer portal link found on careem.com.

| Item | Points | Evidence | Note |
|---|---|---|---|
| Official MCP server | 0 / 30 | — | No record in the official MCP Registry under the organisation's domain, and no MCP page found on its developer site. |
| Public API documentation | 0 / 15 | — | No public developer portal found from the main website. |
| OpenAPI description | 0 / 15 | — | No public developer portal found from the main website. |
| llms.txt | 0 / 10 | — | No valid llms.txt at https://www.careem.com/llms.txt. |
| Agent-readable documentation | 0 / 10 | — | No public developer portal found from the main website. |
| Safe agent sign-in | 0 / 10 | — | No public developer portal found, and no public OAuth metadata. |
| Arabic | 0 / 10 | — | No public developer portal found, so no Arabic developer docs to check. |

How to improve:

- Publish an official MCP server that acts on account data, and list it in the official MCP Registry under your own domain.
- Publish public API docs that show real endpoints and open without a sign-in.
- Publish your OpenAPI file at a public URL and link to it from the docs.
- Add an llms.txt file at the root of the docs site (see llmstxt.org).
- Make the docs show their text without JavaScript, and do not block AI agents in robots.txt.
- Offer OAuth with limited scopes so an agent can act for a user, and document the flow.
- Add an Arabic version of the developer docs (and say in the docs if the API supports Arabic).

<a id="org-e"></a>

### e&

Score: **0 / 100** (Not yet). Website: https://www.eand.com/.

Note: No developer portal link found on eand.com.

| Item | Points | Evidence | Note |
|---|---|---|---|
| Official MCP server | 0 / 30 | — | No record in the official MCP Registry under the organisation's domain, and no MCP page found on its developer site. |
| Public API documentation | 0 / 15 | — | No public developer portal found from the main website. |
| OpenAPI description | 0 / 15 | — | No public developer portal found from the main website. |
| llms.txt | 0 / 10 | — | No valid llms.txt at https://www.eand.com/llms.txt. |
| Agent-readable documentation | 0 / 10 | — | No public developer portal found from the main website. |
| Safe agent sign-in | 0 / 10 | — | No public developer portal found, and no public OAuth metadata. |
| Arabic | 0 / 10 | — | No public developer portal found, so no Arabic developer docs to check. |

How to improve:

- Publish an official MCP server that acts on account data, and list it in the official MCP Registry under your own domain.
- Publish public API docs that show real endpoints and open without a sign-in.
- Publish your OpenAPI file at a public URL and link to it from the docs.
- Add an llms.txt file at the root of the docs site (see llmstxt.org).
- Make the docs show their text without JavaScript, and do not block AI agents in robots.txt.
- Offer OAuth with limited scopes so an agent can act for a user, and document the flow.
- Add an Arabic version of the developer docs (and say in the docs if the API supports Arabic).

<a id="org-emirates-nbd"></a>

### Emirates NBD

Score: **0 / 100** (Not yet). Website: https://www.emiratesnbd.com/. Developer portal: https://apisouq.emiratesnbd.com/.

Blocked: website (the site refused the scanner (HTTP 403)). Items that need these pages are marked "blocked", not "missing".

Note: The main website shows a Cloudflare bot check to automated clients, also with a 60-second timeout and a headless browser (2026-12-10). The developer portal API Souq (on emiratesnbd.com) loads, but its public page shows no API docs, and it asks developers to register.

| Item | Points | Evidence | Note |
|---|---|---|---|
| Official MCP server | 0 / 30 | — | No record in the official MCP Registry under the organisation's domain, and no MCP page found on its developer site. |
| Public API documentation | 0 / 15 | — | The developer portal loads, but the scanner found no endpoint (method + path), also after opening a JavaScript docs page in a headless browser. |
| OpenAPI description | 0 / 15 | — | No public OpenAPI (or Postman) file found: not linked from the docs and not at /openapi.json, /openapi.yaml or /swagger.json. |
| llms.txt | 0 / 10 | — | No valid llms.txt at https://www.emiratesnbd.com/llms.txt, https://apisouq.emiratesnbd.com/llms.txt. |
| Agent-readable documentation | 0 / 10 | — | The docs page needs a browser (JavaScript) to show its text: only 7 characters without one. |
| Safe agent sign-in | 0 / 10 | — | No public OAuth metadata, and the docs pages the scanner read do not describe a user OAuth flow. |
| Arabic | 0 / 10 | — | No Arabic developer docs found (no lang="ar" docs page, no Arabic docs at /ar/ or linked from the portal), and the docs the scanner read do not say the API supports Arabic. |

How to improve:

- Let well-behaved scanners and AI agents read your public pages. Bot protection can stay on private pages.
- Publish an official MCP server that acts on account data, and list it in the official MCP Registry under your own domain.
- Publish public API docs that show real endpoints and open without a sign-in.
- Publish your OpenAPI file at a public URL and link to it from the docs.
- Add an llms.txt file at the root of the docs site (see llmstxt.org).
- Make the docs show their text without JavaScript, and do not block AI agents in robots.txt.
- Offer OAuth with limited scopes so an agent can act for a user, and document the flow.
- Add an Arabic version of the developer docs (and say in the docs if the API supports Arabic).

<a id="org-fawry"></a>

### Fawry

Score: **0 / 100** (Not yet). Website: https://www.fawry.com/.

Note: No developer portal link found on fawry.com.

| Item | Points | Evidence | Note |
|---|---|---|---|
| Official MCP server | 0 / 30 | — | No record in the official MCP Registry under the organisation's domain, and no MCP page found on its developer site. |
| Public API documentation | 0 / 15 | — | No public developer portal found from the main website. |
| OpenAPI description | 0 / 15 | — | No public developer portal found from the main website. |
| llms.txt | 0 / 10 | — | No valid llms.txt at https://www.fawry.com/llms.txt. |
| Agent-readable documentation | 0 / 10 | — | No public developer portal found from the main website. |
| Safe agent sign-in | 0 / 10 | — | No public developer portal found, and no public OAuth metadata. |
| Arabic | 0 / 10 | — | No public developer portal found, so no Arabic developer docs to check. |

How to improve:

- Publish an official MCP server that acts on account data, and list it in the official MCP Registry under your own domain.
- Publish public API docs that show real endpoints and open without a sign-in.
- Publish your OpenAPI file at a public URL and link to it from the docs.
- Add an llms.txt file at the root of the docs site (see llmstxt.org).
- Make the docs show their text without JavaScript, and do not block AI agents in robots.txt.
- Offer OAuth with limited scopes so an agent can act for a user, and document the flow.
- Add an Arabic version of the developer docs (and say in the docs if the API supports Arabic).

<a id="org-foodics"></a>

### Foodics

Score: **20 / 100** (Early). Website: https://www.foodics.com/. Developer portal: https://developers.foodics.com/.

Blocked: developer portal (robots.txt asks scanners not to read this page). Items that need these pages are marked "blocked", not "missing".

| Item | Points | Evidence | Note |
|---|---|---|---|
| Official MCP server | 0 / 30 | — | No record in the official MCP Registry under the organisation's domain, and no MCP page found on its developer site. |
| Public API documentation | 0 / 15 (blocked) | — | Developer portal: robots.txt asks scanners not to read this page. |
| OpenAPI description | 0 / 15 (blocked) | — | Developer portal: robots.txt asks scanners not to read this page. |
| llms.txt | 10 / 10 | [evidence](https://www.foodics.com/llms.txt) | Valid llms.txt (plain text that starts with a # title). |
| Agent-readable documentation | 0 / 10 (blocked) | — | Developer portal: robots.txt asks scanners not to read this page. AI agents may meet the same wall. |
| Safe agent sign-in | 10 / 10 | [evidence](https://www.foodics.com/.well-known/oauth-authorization-server) | OAuth authorization server metadata is public (/.well-known/oauth-authorization-server). |
| Arabic | 0 / 10 (blocked) | — | Developer portal: robots.txt asks scanners not to read this page. |

How to improve:

- Let well-behaved scanners and AI agents read your public pages. Bot protection can stay on private pages.
- Publish an official MCP server that acts on account data, and list it in the official MCP Registry under your own domain.

<a id="org-gulf-international-bank"></a>

### Gulf International Bank

Score: **20 / 100** (Early). Website: https://www.gib.com/. Developer portal: https://apibanking.gib.com/.

| Item | Points | Evidence | Note |
|---|---|---|---|
| Official MCP server | 0 / 30 | — | No record in the official MCP Registry under the organisation's domain, and no MCP page found on its developer site. |
| Public API documentation | 0 / 15 | — | The developer portal loads, but the scanner found no endpoint (method + path) in the docs pages it read. |
| OpenAPI description | 0 / 15 | — | No public OpenAPI (or Postman) file found: not linked from the docs and not at /openapi.json, /openapi.yaml or /swagger.json. |
| llms.txt | 0 / 10 | — | No valid llms.txt at https://www.gib.com/llms.txt, https://apibanking.gib.com/llms.txt. |
| Agent-readable documentation | 10 / 10 | [evidence](https://apibanking.gib.com/) | Docs load without a browser (6768 characters of text) and robots.txt does not block AI agents. |
| Safe agent sign-in | 0 / 10 | — | No public OAuth metadata, and the docs pages the scanner read do not describe a user OAuth flow. |
| Arabic | 10 / 10 | [evidence](https://apibanking.gib.com/ar/index.html) | An Arabic version of the developer docs exists (6120 Arabic letters). |

How to improve:

- Publish an official MCP server that acts on account data, and list it in the official MCP Registry under your own domain.
- Publish public API docs that show real endpoints and open without a sign-in.
- Publish your OpenAPI file at a public URL and link to it from the docs.
- Add an llms.txt file at the root of the docs site (see llmstxt.org).
- Offer OAuth with limited scopes so an agent can act for a user, and document the flow.

<a id="org-hyperpay"></a>

### HyperPay

Score: **25 / 100** (Early). Website: https://www.hyperpay.com/. Developer portal: https://hyperpay.docs.oppwa.com/.

| Item | Points | Evidence | Note |
|---|---|---|---|
| Official MCP server | 0 / 30 | — | No record in the official MCP Registry under the organisation's domain, and no MCP page found on its developer site. |
| Public API documentation | 15 / 15 | [evidence](https://hyperpay.docs.oppwa.com/reference/parameters) | API reference shows real endpoints (for example "GET /v1/checkouts/{checkoutId}/payment"). |
| OpenAPI description | 0 / 15 | — | No public OpenAPI (or Postman) file found: not linked from the docs and not at /openapi.json, /openapi.yaml or /swagger.json. |
| llms.txt | 0 / 10 | — | No valid llms.txt at https://www.hyperpay.com/llms.txt, https://hyperpay.docs.oppwa.com/llms.txt. |
| Agent-readable documentation | 10 / 10 | [evidence](https://hyperpay.docs.oppwa.com/tutorials/mp-guide/quick-start-guide) | Docs load without a browser (7315 characters of text) and robots.txt does not block AI agents. |
| Safe agent sign-in | 0 / 10 | — | No public OAuth metadata, and the docs pages the scanner read do not describe a user OAuth flow. |
| Arabic | 0 / 10 | — | No Arabic developer docs found (no lang="ar" docs page, no Arabic docs at /ar/ or linked from the portal), and the docs the scanner read do not say the API supports Arabic. |

How to improve:

- Publish an official MCP server that acts on account data, and list it in the official MCP Registry under your own domain.
- Publish your OpenAPI file at a public URL and link to it from the docs.
- Add an llms.txt file at the root of the docs site (see llmstxt.org).
- Offer OAuth with limited scopes so an agent can act for a user, and document the flow.
- Add an Arabic version of the developer docs (and say in the docs if the API supports Arabic).

<a id="org-lean-technologies"></a>

### Lean Technologies

Score: **45 / 100** (Early). Website: https://leantech.me/. Developer portal: https://docs.leantech.me/.

| Item | Points | Evidence | Note |
|---|---|---|---|
| Official MCP server | 10 / 30 | [evidence](https://docs.leantech.me/docs/use-lean-docs-with-ai-and-mcp.md) | MCP server documented on the organisation's own developer site. It only serves the documentation (the page says "documentation MCP"), so it gets the docs-only 10 points. |
| Public API documentation | 15 / 15 | [evidence](https://docs.leantech.me/reference/postoauth2token.md) | API reference shows real endpoints (for example "paths: /oauth2/token"). |
| OpenAPI description | 0 / 15 | — | No public OpenAPI (or Postman) file found: not linked from the docs and not at /openapi.json, /openapi.yaml or /swagger.json. |
| llms.txt | 10 / 10 | [evidence](https://docs.leantech.me/llms.txt) | Valid llms.txt (plain text that starts with a # title). |
| Agent-readable documentation | 10 / 10 | [evidence](https://docs.leantech.me/) | Docs load without a browser (8448 characters of text) and robots.txt does not block AI agents. |
| Safe agent sign-in | 0 / 10 | — | No public OAuth metadata, and the docs pages the scanner read do not describe a user OAuth flow. |
| Arabic | 0 / 10 | — | No Arabic developer docs found (no lang="ar" docs page, no Arabic docs at /ar/ or linked from the portal), and the docs the scanner read do not say the API supports Arabic. |

How to improve:

- Your MCP server only serves the docs. Offer an MCP server that acts on account data (for example orders, payments or invoices) with safe sign-in, to get the full 30 points.
- Publish your OpenAPI file at a public URL and link to it from the docs.
- Offer OAuth with limited scopes so an agent can act for a user, and document the flow.
- Add an Arabic version of the developer docs (and say in the docs if the API supports Arabic).

<a id="org-mashreq"></a>

### Mashreq

Score: **10 / 100** (Not yet). Website: https://www.mashreq.com/. Developer portal: https://developer.mashreq.com/.

| Item | Points | Evidence | Note |
|---|---|---|---|
| Official MCP server | 0 / 30 | — | No record in the official MCP Registry under the organisation's domain, and no MCP page found on its developer site. |
| Public API documentation | 0 / 15 | — | The developer portal loads, but the scanner found no endpoint (method + path) in the docs pages it read. |
| OpenAPI description | 0 / 15 | — | No public OpenAPI (or Postman) file found: not linked from the docs and not at /openapi.json, /openapi.yaml or /swagger.json. |
| llms.txt | 0 / 10 | — | No valid llms.txt at https://www.mashreq.com/llms.txt, https://developer.mashreq.com/llms.txt. |
| Agent-readable documentation | 10 / 10 | [evidence](https://developer.mashreq.com/) | Docs load without a browser (5000 characters of text) and robots.txt does not block AI agents. |
| Safe agent sign-in | 0 / 10 | — | No public OAuth metadata, and the docs pages the scanner read do not describe a user OAuth flow. |
| Arabic | 0 / 10 | — | No Arabic developer docs found (no lang="ar" docs page, no Arabic docs at /ar/ or linked from the portal), and the docs the scanner read do not say the API supports Arabic. |

How to improve:

- Publish an official MCP server that acts on account data, and list it in the official MCP Registry under your own domain.
- Publish public API docs that show real endpoints and open without a sign-in.
- Publish your OpenAPI file at a public URL and link to it from the docs.
- Add an llms.txt file at the root of the docs site (see llmstxt.org).
- Offer OAuth with limited scopes so an agent can act for a user, and document the flow.
- Add an Arabic version of the developer docs (and say in the docs if the API supports Arabic).

<a id="org-morocco-open-data"></a>

### Morocco Open Data

Score: **20 / 100** (Early). Website: https://data.gov.ma/. Developer portal: https://data.gov.ma/fr/guide-api.

| Item | Points | Evidence | Note |
|---|---|---|---|
| Official MCP server | 0 / 30 | — | No record in the official MCP Registry under the organisation's domain, and no MCP page found on its developer site. |
| Public API documentation | 0 / 15 | — | The developer portal loads, but the scanner found no endpoint (method + path) in the docs pages it read. |
| OpenAPI description | 0 / 15 | — | No public OpenAPI (or Postman) file found: not linked from the docs and not at /openapi.json, /openapi.yaml or /swagger.json. |
| llms.txt | 0 / 10 (blocked) | — | llms.txt: the site refused the scanner (HTTP 403). |
| Agent-readable documentation | 10 / 10 | [evidence](https://data.gov.ma/fr/guide-api) | Docs load without a browser (113674 characters of text) and robots.txt does not block AI agents. |
| Safe agent sign-in | 0 / 10 | — | No public OAuth metadata, and the docs pages the scanner read do not describe a user OAuth flow. |
| Arabic | 10 / 10 | [evidence](https://data.gov.ma/ar/%D8%AF%D9%84%D9%8A%D9%84-%D9%88%D8%A7%D8%AC%D9%87%D8%A9-%D8%A8%D8%B1%D9%85%D8%AC%D8%A9-%D8%A7%D9%84%D8%AA%D8%B7%D8%A8%D9%8A%D9%82%D8%A7%D8%AA) | An Arabic version of the developer docs exists (49736 Arabic letters). |

How to improve:

- Publish an official MCP server that acts on account data, and list it in the official MCP Registry under your own domain.
- Publish public API docs that show real endpoints and open without a sign-in.
- Publish your OpenAPI file at a public URL and link to it from the docs.
- Offer OAuth with limited scopes so an agent can act for a user, and document the flow.

<a id="org-moyasar"></a>

### Moyasar

Score: **55 / 100** (On the way). Website: https://moyasar.com/. Developer portal: https://docs.moyasar.com/.

| Item | Points | Evidence | Note |
|---|---|---|---|
| Official MCP server | 0 / 30 | — | No record in the official MCP Registry under the organisation's domain, and no MCP page found on its developer site. |
| Public API documentation | 15 / 15 | [evidence](https://docs.moyasar.com/api/api-introduction) | Public docs show real endpoints (for example "https://api.moyasar.com/v1"). |
| OpenAPI description | 15 / 15 | [evidence](https://docs.moyasar.com/assets/postman/moyasar_api_collection.postman_collection.json) | Postman collection file, public and machine-readable. |
| llms.txt | 10 / 10 | [evidence](https://docs.moyasar.com/llms.txt) | Valid llms.txt (plain text that starts with a # title). |
| Agent-readable documentation | 10 / 10 | [evidence](https://docs.moyasar.com/) | Docs load without a browser (2543 characters of text) and robots.txt does not block AI agents. |
| Safe agent sign-in | 0 / 10 | — | No public OAuth metadata, and the docs pages the scanner read do not describe a user OAuth flow. |
| Arabic | 5 / 10 | [evidence](https://docs.moyasar.com/docs/guides/references/form-configuration/translations.md) | No Arabic developer docs, but the docs show the API supports Arabic ("Arabic and English"). |

How to improve:

- Publish an official MCP server that acts on account data, and list it in the official MCP Registry under your own domain.
- Offer OAuth with limited scopes so an agent can act for a user, and document the flow.
- Your docs show the API supports Arabic. Add Arabic developer docs to get the full 10 points.

<a id="org-noon"></a>

### noon

Score: **0 / 100** (Not yet). Website: https://www.noon.com/. Developer portal: https://developer.noon.partners/.

Blocked: website (the site did not answer (timeout)). Items that need these pages are marked "blocked", not "missing".

Note: The website (noon.com) closes the connection for automated clients (HTTP/2 error), also with a 90-second timeout and a headless browser (checked again 2026-12-10). The developer portal developer.noon.partners exists (its TLS certificate names Noon E Commerce), but every page, also llms.txt and robots.txt, sends you to a partner login. There are no public API docs.

| Item | Points | Evidence | Note |
|---|---|---|---|
| Official MCP server | 0 / 30 | — | No record in the official MCP Registry under the organisation's domain, and no MCP page found on its developer site. |
| Public API documentation | 0 / 15 | — | The developer portal loads, but the scanner found no endpoint (method + path), also after opening a JavaScript docs page in a headless browser. |
| OpenAPI description | 0 / 15 | — | No public OpenAPI (or Postman) file found: not linked from the docs and not at /openapi.json, /openapi.yaml or /swagger.json. |
| llms.txt | 0 / 10 | — | No valid llms.txt at https://www.noon.com/llms.txt, https://developer.noon.partners/llms.txt. |
| Agent-readable documentation | 0 / 10 | — | The docs page needs a browser (JavaScript) to show its text: only 40 characters without one. |
| Safe agent sign-in | 0 / 10 | — | No public OAuth metadata, and the docs pages the scanner read do not describe a user OAuth flow. |
| Arabic | 0 / 10 | — | No Arabic developer docs found (no lang="ar" docs page, no Arabic docs at /ar/ or linked from the portal), and the docs the scanner read do not say the API supports Arabic. |

How to improve:

- Let well-behaved scanners and AI agents read your public pages. Bot protection can stay on private pages.
- Publish an official MCP server that acts on account data, and list it in the official MCP Registry under your own domain.
- Publish public API docs that show real endpoints and open without a sign-in.
- Publish your OpenAPI file at a public URL and link to it from the docs.
- Add an llms.txt file at the root of the docs site (see llmstxt.org).
- Make the docs show their text without JavaScript, and do not block AI agents in robots.txt.
- Offer OAuth with limited scopes so an agent can act for a user, and document the flow.
- Add an Arabic version of the developer docs (and say in the docs if the API supports Arabic).

<a id="org-ooredoo"></a>

### Ooredoo

Score: **60 / 100** (On the way). Website: https://www.ooredoo.com/. Developer portal: https://developer.ooredoo.com/.

Blocked: website (the site refused the scanner (HTTP 403)). Items that need these pages are marked "blocked", not "missing".

| Item | Points | Evidence | Note |
|---|---|---|---|
| Official MCP server | 0 / 30 | — | No record in the official MCP Registry under the organisation's domain, and no MCP page found on its developer site. |
| Public API documentation | 15 / 15 | [evidence](https://developer.ooredoo.com/) | Public docs show real endpoints (for example "https://api.ooredoo.com/oauth/v4/token"). |
| OpenAPI description | 15 / 15 | [evidence](https://developer.ooredoo.com/sites/default/files/apidoc_specs/sim-swap.yaml) | OpenAPI 3.0.3 file, public and machine-readable. |
| llms.txt | 10 / 10 | [evidence](https://developer.ooredoo.com/llms.txt) | Valid llms.txt (plain text that starts with a # title). |
| Agent-readable documentation | 10 / 10 | [evidence](https://developer.ooredoo.com/api/sim-swap) | Docs load without a browser (8421 characters of text) and robots.txt does not block AI agents. |
| Safe agent sign-in | 0 / 10 | — | No public OAuth metadata, and the docs pages the scanner read do not describe a user OAuth flow. |
| Arabic | 10 / 10 | [evidence](https://developer.ooredoo.com/ar) | An Arabic version of the developer docs exists (1123 Arabic letters). |

How to improve:

- Let well-behaved scanners and AI agents read your public pages. Bot protection can stay on private pages.
- Publish an official MCP server that acts on account data, and list it in the official MCP Registry under your own domain.
- Offer OAuth with limited scopes so an agent can act for a user, and document the flow.

<a id="org-paymob"></a>

### Paymob

Score: **80 / 100** (Agent-ready). Website: https://paymob.com/. Developer portal: https://developers.paymob.com/paymob-docs/getting-started/overview.

| Item | Points | Evidence | Note |
|---|---|---|---|
| Official MCP server | 30 / 30 | [evidence](https://developers.paymob.com/paymob-docs/ai-solutions/model-context-protocol-mcp) | MCP server documented on the organisation's own developer site. It acts on account data (the page says "manage Paymob payments"), so it gets the full 30 points. |
| Public API documentation | 15 / 15 | [evidence](https://developers.paymob.com/api-runner/paymob-solutions-s-a-e/paymob-docs) | The docs need JavaScript. The page's own data lists real endpoints (for example "https://accept.paymob.com/api/acceptance/post_pay"). |
| OpenAPI description | 15 / 15 | [evidence](https://github.com/PaymobAccept/API-Postman-Collections/blob/main/Intention%20APIs.postman_collection.json) | Postman collection file on GitHub, public and machine-readable. The organisation's own docs page links it: https://developers.paymob.com/paymob-docs/intention-apis/overview.md |
| llms.txt | 0 / 10 | — | No valid llms.txt at https://paymob.com/llms.txt, https://developers.paymob.com/llms.txt, https://developers.paymob.com/paymob-docs/llms.txt. |
| Agent-readable documentation | 10 / 10 | [evidence](https://developers.paymob.com/paymob-docs/getting-started/overview) | Docs load without a browser (6659 characters of text) and robots.txt does not block AI agents. |
| Safe agent sign-in | 10 / 10 | [evidence](https://developers.paymob.com/paymob-docs/ai-solutions/model-context-protocol-mcp) | The MCP server page documents OAuth sign-in. |
| Arabic | 0 / 10 | — | No Arabic developer docs found (no lang="ar" docs page, no Arabic docs at /ar/ or linked from the portal), and the docs the scanner read do not say the API supports Arabic. |

How to improve:

- Add an llms.txt file at the root of the docs site (see llmstxt.org).
- Add an Arabic version of the developer docs (and say in the docs if the API supports Arabic).

<a id="org-qatar-open-data"></a>

### Qatar Open Data

Score: **10 / 100** (Not yet). Website: https://www.data.gov.qa/. Developer portal: https://www.data.gov.qa/api-console/explore/v2.1/.

| Item | Points | Evidence | Note |
|---|---|---|---|
| Official MCP server | 0 / 30 | — | No record in the official MCP Registry under the organisation's domain, and no MCP page found on its developer site. |
| Public API documentation | 0 / 15 | — | The developer portal loads, but the scanner found no endpoint (method + path) in the docs pages it read. |
| OpenAPI description | 0 / 15 | — | No public OpenAPI (or Postman) file found: not linked from the docs and not at /openapi.json, /openapi.yaml or /swagger.json. |
| llms.txt | 0 / 10 | — | No valid llms.txt at https://www.data.gov.qa/llms.txt. |
| Agent-readable documentation | 10 / 10 | [evidence](https://www.data.gov.qa/api-console/explore/v2.1/?flg=ar-001) | Docs load without a browser (601 characters of text) and robots.txt does not block AI agents. |
| Safe agent sign-in | 0 / 10 | — | No public OAuth metadata, and the docs pages the scanner read do not describe a user OAuth flow. |
| Arabic | 0 / 10 | — | No Arabic developer docs found (no lang="ar" docs page, no Arabic docs at /ar/ or linked from the portal), and the docs the scanner read do not say the API supports Arabic. An Arabic page exists (https://www.data.gov.qa/api-console/explore/v2.1/?flg=ar-001), but it is not developer docs. |

How to improve:

- Publish an official MCP server that acts on account data, and list it in the official MCP Registry under your own domain.
- Publish public API docs that show real endpoints and open without a sign-in.
- Publish your OpenAPI file at a public URL and link to it from the docs.
- Add an llms.txt file at the root of the docs site (see llmstxt.org).
- Offer OAuth with limited scopes so an agent can act for a user, and document the flow.
- Add an Arabic version of the developer docs (and say in the docs if the API supports Arabic).

<a id="org-qoyod"></a>

### Qoyod

Score: **15 / 100** (Not yet). Website: https://www.qoyod.com/. Developer portal: https://apidoc.qoyod.com/.

Blocked: website (the site refused the scanner (HTTP 403)). Items that need these pages are marked "blocked", not "missing".

| Item | Points | Evidence | Note |
|---|---|---|---|
| Official MCP server | 0 / 30 | — | No record in the official MCP Registry under the organisation's domain, and no MCP page found on its developer site. |
| Public API documentation | 15 / 15 | [evidence](https://apidoc.qoyod.com/api/collections/3850881/RzZ6HLRA?environment&) | API reference shows real endpoints (for example "https://api.qoyod.com/2.0/products"). |
| OpenAPI description | 0 / 15 | — | No public OpenAPI (or Postman) file found: not linked from the docs and not at /openapi.json, /openapi.yaml or /swagger.json. |
| llms.txt | 0 / 10 | — | No valid llms.txt at https://www.qoyod.com/llms.txt, https://apidoc.qoyod.com/llms.txt. |
| Agent-readable documentation | 0 / 10 | — | The docs page needs a browser (JavaScript) to show its text: only 9 characters without one. |
| Safe agent sign-in | 0 / 10 | — | No public OAuth metadata, and the docs pages the scanner read do not describe a user OAuth flow. |
| Arabic | 0 / 10 | — | No Arabic developer docs found (no lang="ar" docs page, no Arabic docs at /ar/ or linked from the portal), and the docs the scanner read do not say the API supports Arabic. |

How to improve:

- Let well-behaved scanners and AI agents read your public pages. Bot protection can stay on private pages.
- Publish an official MCP server that acts on account data, and list it in the official MCP Registry under your own domain.
- Publish your OpenAPI file at a public URL and link to it from the docs.
- Add an llms.txt file at the root of the docs site (see llmstxt.org).
- Make the docs show their text without JavaScript, and do not block AI agents in robots.txt.
- Offer OAuth with limited scopes so an agent can act for a user, and document the flow.
- Add an Arabic version of the developer docs (and say in the docs if the API supports Arabic).

<a id="org-riyad-bank"></a>

### Riyad Bank

Score: **10 / 100** (Not yet). Website: https://www.riyadbank.com/. Developer portal: https://www.riyadbank.com/riyadaccess.

Note: Riyad Access is an API sandbox for corporate clients. Developers sign up to see the API docs.

| Item | Points | Evidence | Note |
|---|---|---|---|
| Official MCP server | 0 / 30 | — | No record in the official MCP Registry under the organisation's domain, and no MCP page found on its developer site. |
| Public API documentation | 0 / 15 | — | The developer portal loads, but the scanner found no endpoint (method + path) in the docs pages it read. |
| OpenAPI description | 0 / 15 | — | No public OpenAPI (or Postman) file found: not linked from the docs and not at /openapi.json, /openapi.yaml or /swagger.json. |
| llms.txt | 0 / 10 | — | No valid llms.txt at https://www.riyadbank.com/llms.txt. |
| Agent-readable documentation | 10 / 10 | [evidence](https://www.riyadbank.com/riyadaccess) | Docs load without a browser (4631 characters of text) and robots.txt does not block AI agents. |
| Safe agent sign-in | 0 / 10 | — | No public OAuth metadata, and the docs pages the scanner read do not describe a user OAuth flow. |
| Arabic | 0 / 10 | — | No Arabic developer docs found (no lang="ar" docs page, no Arabic docs at /ar/ or linked from the portal), and the docs the scanner read do not say the API supports Arabic. An Arabic page exists (https://www.riyadbank.com/ar/), but it is not developer docs. |

How to improve:

- Publish an official MCP server that acts on account data, and list it in the official MCP Registry under your own domain.
- Publish public API docs that show real endpoints and open without a sign-in.
- Publish your OpenAPI file at a public URL and link to it from the docs.
- Add an llms.txt file at the root of the docs site (see llmstxt.org).
- Offer OAuth with limited scopes so an agent can act for a user, and document the flow.
- Add an Arabic version of the developer docs (and say in the docs if the API supports Arabic).

<a id="org-salla"></a>

### Salla

Score: **80 / 100** (Agent-ready). Website: https://salla.com/. Developer portal: https://docs.salla.dev/.

| Item | Points | Evidence | Note |
|---|---|---|---|
| Official MCP server | 30 / 30 | [evidence](https://registry.modelcontextprotocol.io/v0/servers/dev.salla%2Fmerchant/versions/latest) | Official MCP Registry record dev.salla/merchant (name space dev.salla belongs to salla.dev). It acts on account data (the page says "Run your Salla store from any AI app: orders"), so it gets the full 30 points. |
| Public API documentation | 15 / 15 | [evidence](https://docs.salla.dev/) | Public docs show real endpoints (for example "https://api.salla.dev/admin/v2"). |
| OpenAPI description | 0 / 15 | — | No public OpenAPI (or Postman) file found: not linked from the docs and not at /openapi.json, /openapi.yaml or /swagger.json. |
| llms.txt | 10 / 10 | [evidence](https://salla.com/llms.txt) | Valid llms.txt (plain text that starts with a # title). |
| Agent-readable documentation | 10 / 10 | [evidence](https://docs.salla.dev/) | Docs load without a browser (8112 characters of text) and robots.txt does not block AI agents. |
| Safe agent sign-in | 10 / 10 | [evidence](https://mcp.salla.dev/.well-known/oauth-authorization-server) | OAuth authorization server metadata is public (/.well-known/oauth-authorization-server). |
| Arabic | 5 / 10 | [evidence](https://docs.salla.dev/multi-lang-support.md) | No Arabic developer docs, but the docs show the API supports Arabic ("Accept-Language, a request HTTP header, advertises which languages the merchant "). |

How to improve:

- Publish your OpenAPI file at a public URL and link to it from the docs.
- Your docs show the API supports Arabic. Add Arabic developer docs to get the full 10 points.

<a id="org-saudi-mofa-open-data"></a>

### Saudi MOFA Open Data

Score: **10 / 100** (Not yet). Website: https://www.mofa.gov.sa/. Developer portal: https://www.mofa.gov.sa/en/OpenData/Pages/APIDocs.aspx.

Note: The site answers, but slowly: on 2026-12-10 the network connection alone took about 20 seconds (checked with curl). Node's built-in fetch stops a connection after 10 seconds, so the first scan saw every page as blocked. The scanner now waits up to 60 seconds for this site. AI agents with a short timeout may still meet this wall.

| Item | Points | Evidence | Note |
|---|---|---|---|
| Official MCP server | 0 / 30 | — | No record in the official MCP Registry under the organisation's domain, and no MCP page found on its developer site. |
| Public API documentation | 0 / 15 | — | The developer portal loads, but the scanner found no endpoint (method + path) in the docs pages it read. |
| OpenAPI description | 0 / 15 | — | No public OpenAPI (or Postman) file found: not linked from the docs and not at /openapi.json, /openapi.yaml or /swagger.json. |
| llms.txt | 0 / 10 | — | No valid llms.txt at https://www.mofa.gov.sa/llms.txt. |
| Agent-readable documentation | 10 / 10 | [evidence](https://www.mofa.gov.sa/en/OpenData/Pages/APIDocs.aspx) | Docs load without a browser (5489 characters of text) and robots.txt does not block AI agents. |
| Safe agent sign-in | 0 / 10 | — | No public OAuth metadata, and the docs pages the scanner read do not describe a user OAuth flow. |
| Arabic | 0 / 10 | — | No Arabic developer docs found (no lang="ar" docs page, no Arabic docs at /ar/ or linked from the portal), and the docs the scanner read do not say the API supports Arabic. An Arabic page exists (https://www.mofa.gov.sa/ar/OpenData/Pages/APIDocs.aspx), but it is not developer docs. |

How to improve:

- Publish an official MCP server that acts on account data, and list it in the official MCP Registry under your own domain.
- Publish public API docs that show real endpoints and open without a sign-in.
- Publish your OpenAPI file at a public URL and link to it from the docs.
- Add an llms.txt file at the root of the docs site (see llmstxt.org).
- Offer OAuth with limited scopes so an agent can act for a user, and document the flow.
- Add an Arabic version of the developer docs (and say in the docs if the API supports Arabic).

<a id="org-saudi-national-address"></a>

### Saudi National Address

Score: **10 / 100** (Not yet). Website: https://www.address.gov.sa/. Developer portal: https://api.address.gov.sa/.

| Item | Points | Evidence | Note |
|---|---|---|---|
| Official MCP server | 0 / 30 | — | No record in the official MCP Registry under the organisation's domain, and no MCP page found on its developer site. |
| Public API documentation | 0 / 15 | — | The developer portal loads, but the scanner found no endpoint (method + path), also after opening a JavaScript docs page in a headless browser. |
| OpenAPI description | 0 / 15 | — | No public OpenAPI (or Postman) file found: not linked from the docs and not at /openapi.json, /openapi.yaml or /swagger.json. |
| llms.txt | 0 / 10 | — | No valid llms.txt at https://www.address.gov.sa/llms.txt, https://api.address.gov.sa/llms.txt. |
| Agent-readable documentation | 10 / 10 | [evidence](https://api.address.gov.sa/) | Docs load without a browser (1250 characters of text) and robots.txt does not block AI agents. |
| Safe agent sign-in | 0 / 10 | — | No public OAuth metadata, and the docs pages the scanner read do not describe a user OAuth flow. |
| Arabic | 0 / 10 | — | No Arabic developer docs found (no lang="ar" docs page, no Arabic docs at /ar/ or linked from the portal), and the docs the scanner read do not say the API supports Arabic. |

How to improve:

- Publish an official MCP server that acts on account data, and list it in the official MCP Registry under your own domain.
- Publish public API docs that show real endpoints and open without a sign-in.
- Publish your OpenAPI file at a public URL and link to it from the docs.
- Add an llms.txt file at the root of the docs site (see llmstxt.org).
- Offer OAuth with limited scopes so an agent can act for a user, and document the flow.
- Add an Arabic version of the developer docs (and say in the docs if the API supports Arabic).

<a id="org-stc"></a>

### stc

Score: **0 / 100** (Not yet). Website: https://www.stc.com.sa/.

Note: No developer portal link found on stc.com.sa.

| Item | Points | Evidence | Note |
|---|---|---|---|
| Official MCP server | 0 / 30 | — | No record in the official MCP Registry under the organisation's domain, and no MCP page found on its developer site. |
| Public API documentation | 0 / 15 | — | No public developer portal found from the main website. |
| OpenAPI description | 0 / 15 | — | No public developer portal found from the main website. |
| llms.txt | 0 / 10 | — | No valid llms.txt at https://www.stc.com.sa/llms.txt. |
| Agent-readable documentation | 0 / 10 | — | No public developer portal found from the main website. |
| Safe agent sign-in | 0 / 10 | — | No public developer portal found, and no public OAuth metadata. |
| Arabic | 0 / 10 | — | No public developer portal found, so no Arabic developer docs to check. |

How to improve:

- Publish an official MCP server that acts on account data, and list it in the official MCP Registry under your own domain.
- Publish public API docs that show real endpoints and open without a sign-in.
- Publish your OpenAPI file at a public URL and link to it from the docs.
- Add an llms.txt file at the root of the docs site (see llmstxt.org).
- Make the docs show their text without JavaScript, and do not block AI agents in robots.txt.
- Offer OAuth with limited scopes so an agent can act for a user, and document the flow.
- Add an Arabic version of the developer docs (and say in the docs if the API supports Arabic).

<a id="org-tabby"></a>

### Tabby

Score: **65 / 100** (On the way). Website: https://tabby.ai/. Developer portal: https://docs.tabby.ai/.

| Item | Points | Evidence | Note |
|---|---|---|---|
| Official MCP server | 10 / 30 | [evidence](https://docs.tabby.ai/introduction/ai-tools.md) | MCP server documented on the organisation's own developer site. It only serves the documentation (the page says "documentation only"), so it gets the docs-only 10 points. |
| Public API documentation | 15 / 15 | [evidence](https://docs.tabby.ai/api-reference/response-codes.md) | API reference shows real endpoints (for example "POST /api/v2/checkout"). |
| OpenAPI description | 15 / 15 | [evidence](https://docs.tabby.ai/openapi.yaml) | OpenAPI 3.1.0 file, public and machine-readable. |
| llms.txt | 10 / 10 | [evidence](https://docs.tabby.ai/llms.txt) | Valid llms.txt (plain text that starts with a # title). |
| Agent-readable documentation | 10 / 10 | [evidence](https://docs.tabby.ai/) | Docs load without a browser (51280 characters of text) and robots.txt does not block AI agents. |
| Safe agent sign-in | 0 / 10 | — | No public OAuth metadata, and the docs pages the scanner read do not describe a user OAuth flow. |
| Arabic | 5 / 10 | [evidence](https://docs.tabby.ai/llms-full.txt) | No Arabic developer docs, but the docs (llms-full.txt) show the API supports Arabic ("supports English and Arabic"). |

How to improve:

- Your MCP server only serves the docs. Offer an MCP server that acts on account data (for example orders, payments or invoices) with safe sign-in, to get the full 30 points.
- Offer OAuth with limited scopes so an agent can act for a user, and document the flow.
- Your docs show the API supports Arabic. Add Arabic developer docs to get the full 10 points.

<a id="org-tamara"></a>

### Tamara

Score: **35 / 100** (Early). Website: https://tamara.co/. Developer portal: https://docs.tamara.co/.

| Item | Points | Evidence | Note |
|---|---|---|---|
| Official MCP server | 0 / 30 | — | No record in the official MCP Registry under the organisation's domain, and no MCP page found on its developer site. |
| Public API documentation | 15 / 15 | [evidence](https://docs.tamara.co/reference/pre-checkout-eligibility.md) | API reference shows real endpoints (for example "paths: /pre-checkout/v1/eligibility"). |
| OpenAPI description | 0 / 15 | — | No public OpenAPI (or Postman) file found: not linked from the docs and not at /openapi.json, /openapi.yaml or /swagger.json. |
| llms.txt | 10 / 10 | [evidence](https://docs.tamara.co/llms.txt) | Valid llms.txt (plain text that starts with a # title). |
| Agent-readable documentation | 10 / 10 | [evidence](https://docs.tamara.co/reference) | Docs load without a browser (2560029 characters of text) and robots.txt does not block AI agents. |
| Safe agent sign-in | 0 / 10 | — | No public OAuth metadata, and the docs pages the scanner read do not describe a user OAuth flow. |
| Arabic | 0 / 10 | — | No Arabic developer docs found (no lang="ar" docs page, no Arabic docs at /ar/ or linked from the portal), and the docs the scanner read do not say the API supports Arabic. |

How to improve:

- Publish an official MCP server that acts on account data, and list it in the official MCP Registry under your own domain.
- Publish your OpenAPI file at a public URL and link to it from the docs.
- Offer OAuth with limited scopes so an agent can act for a user, and document the flow.
- Add an Arabic version of the developer docs (and say in the docs if the API supports Arabic).

<a id="org-tap-payments"></a>

### Tap Payments

Score: **35 / 100** (Early). Website: https://www.tap.company/. Developer portal: https://developers.tap.company/.

| Item | Points | Evidence | Note |
|---|---|---|---|
| Official MCP server | 0 / 30 | — | No record in the official MCP Registry under the organisation's domain, and no MCP page found on its developer site. |
| Public API documentation | 15 / 15 | [evidence](https://developers.tap.company/reference/authorize.md) | API reference shows real endpoints (for example "https://sandbox.payments.tap.company/test_gosell/v2/payment/response.a"). |
| OpenAPI description | 0 / 15 | — | No public OpenAPI (or Postman) file found: not linked from the docs and not at /openapi.json, /openapi.yaml or /swagger.json. |
| llms.txt | 10 / 10 | [evidence](https://developers.tap.company/llms.txt) | Valid llms.txt (plain text that starts with a # title). |
| Agent-readable documentation | 10 / 10 | [evidence](https://developers.tap.company/docs) | Docs load without a browser (14691 characters of text) and robots.txt does not block AI agents. |
| Safe agent sign-in | 0 / 10 | — | No public OAuth metadata, and the docs pages the scanner read do not describe a user OAuth flow. |
| Arabic | 0 / 10 | — | No Arabic developer docs found (no lang="ar" docs page, no Arabic docs at /ar/ or linked from the portal), and the docs the scanner read do not say the API supports Arabic. |

How to improve:

- Publish an official MCP server that acts on account data, and list it in the official MCP Registry under your own domain.
- Publish your OpenAPI file at a public URL and link to it from the docs.
- Offer OAuth with limited scopes so an agent can act for a user, and document the flow.
- Add an Arabic version of the developer docs (and say in the docs if the API supports Arabic).

<a id="org-tarabut"></a>

### Tarabut

Score: **45 / 100** (Early). Website: https://tarabut.com/. Developer portal: https://docs.tarabut.com/.

| Item | Points | Evidence | Note |
|---|---|---|---|
| Official MCP server | 0 / 30 | — | No record in the official MCP Registry under the organisation's domain, and no MCP page found on its developer site. |
| Public API documentation | 15 / 15 | [evidence](https://docs.tarabut.com/reference/createaccesstokenv2.md) | API reference shows real endpoints (for example "paths: /token"). |
| OpenAPI description | 0 / 15 | — | No public OpenAPI (or Postman) file found: not linked from the docs and not at /openapi.json, /openapi.yaml or /swagger.json. |
| llms.txt | 10 / 10 | [evidence](https://tarabut.com/llms.txt) | Valid llms.txt (plain text that starts with a # title). |
| Agent-readable documentation | 10 / 10 | [evidence](https://docs.tarabut.com/reference) | Docs load without a browser (2865 characters of text) and robots.txt does not block AI agents. |
| Safe agent sign-in | 10 / 10 | [evidence](https://docs.tarabut.com/reference) | The docs describe an OAuth flow where a user gives an app limited access. |
| Arabic | 0 / 10 | — | No Arabic developer docs found (no lang="ar" docs page, no Arabic docs at /ar/ or linked from the portal), and the docs the scanner read do not say the API supports Arabic. |

How to improve:

- Publish an official MCP server that acts on account data, and list it in the official MCP Registry under your own domain.
- Publish your OpenAPI file at a public URL and link to it from the docs.
- Add an Arabic version of the developer docs (and say in the docs if the API supports Arabic).

<a id="org-uae-pass"></a>

### UAE PASS

Score: **45 / 100** (Early). Website: https://www.uaepass.ae/. Developer portal: https://docs.uaepass.ae/.

| Item | Points | Evidence | Note |
|---|---|---|---|
| Official MCP server | 0 / 30 | — | No record in the official MCP Registry under the organisation's domain, and no MCP page found on its developer site. |
| Public API documentation | 15 / 15 | [evidence](https://docs.uaepass.ae/feature-guides/data-processing-consent/endpoints/send-consent-request.md) | API reference shows real endpoints (for example "https://stg-apis.uaepass.ae/api/v1/consent/transaction/send"). |
| OpenAPI description | 0 / 15 | — | No public OpenAPI (or Postman) file found: not linked from the docs and not at /openapi.json, /openapi.yaml or /swagger.json. |
| llms.txt | 10 / 10 | [evidence](https://docs.uaepass.ae/llms.txt) | Valid llms.txt (plain text that starts with a # title). |
| Agent-readable documentation | 10 / 10 | [evidence](https://docs.uaepass.ae/quick-start-guide-uae-pass-staging-environment/user-account-types) | Docs load without a browser (2430 characters of text) and robots.txt does not block AI agents. |
| Safe agent sign-in | 10 / 10 | [evidence](https://docs.uaepass.ae/llms.txt) | The docs describe an OAuth flow where a user gives an app limited access. |
| Arabic | 0 / 10 | — | No Arabic developer docs found (no lang="ar" docs page, no Arabic docs at /ar/ or linked from the portal), and the docs the scanner read do not say the API supports Arabic. |

How to improve:

- Publish an official MCP server that acts on account data, and list it in the official MCP Registry under your own domain.
- Publish your OpenAPI file at a public URL and link to it from the docs.
- Add an Arabic version of the developer docs (and say in the docs if the API supports Arabic).

<a id="org-unifonic"></a>

### Unifonic

Score: **25 / 100** (Early). Website: https://www.unifonic.com/. Developer portal: https://docs.unifonic.com/.

| Item | Points | Evidence | Note |
|---|---|---|---|
| Official MCP server | 0 / 30 | — | No record in the official MCP Registry under the organisation's domain, and no MCP page found on its developer site. |
| Public API documentation | 15 / 15 | [evidence](https://docs.unifonic.com/smart/project-products-documentation/authenticate-overview) | Public docs show real endpoints (for example "https://flow-api.cloud.unifonic.com/api/v1/execution/flow/{flowID}/exe"). |
| OpenAPI description | 0 / 15 | — | No public OpenAPI (or Postman) file found: not linked from the docs and not at /openapi.json, /openapi.yaml or /swagger.json. |
| llms.txt | 0 / 10 | — | No valid llms.txt at https://www.unifonic.com/llms.txt, https://docs.unifonic.com/llms.txt. |
| Agent-readable documentation | 10 / 10 | [evidence](https://docs.unifonic.com/smart/project-products-documentation/authenticate-overview) | Docs load without a browser (7097 characters of text) and robots.txt does not block AI agents. |
| Safe agent sign-in | 0 / 10 | — | No public OAuth metadata, and the docs pages the scanner read do not describe a user OAuth flow. |
| Arabic | 0 / 10 | — | No Arabic developer docs found (no lang="ar" docs page, no Arabic docs at /ar/ or linked from the portal), and the docs the scanner read do not say the API supports Arabic. |

How to improve:

- Publish an official MCP server that acts on account data, and list it in the official MCP Registry under your own domain.
- Publish your OpenAPI file at a public URL and link to it from the docs.
- Add an llms.txt file at the root of the docs site (see llmstxt.org).
- Offer OAuth with limited scopes so an agent can act for a user, and document the flow.
- Add an Arabic version of the developer docs (and say in the docs if the API supports Arabic).

<a id="org-wafeq"></a>

### Wafeq

Score: **75 / 100** (On the way). Website: https://www.wafeq.com/. Developer portal: https://docs.wafeq.com/.

| Item | Points | Evidence | Note |
|---|---|---|---|
| Official MCP server | 30 / 30 | [evidence](https://docs.wafeq.com/accounting/mcp) | MCP server documented on the organisation's own developer site. It acts on account data (the page says "draft a bill"), so it gets the full 30 points. |
| Public API documentation | 15 / 15 | [evidence](https://docs.wafeq.com/) | Public docs show real endpoints (for example "https://api.wafeq.com/v1/contacts"). |
| OpenAPI description | 0 / 15 | — | No public OpenAPI (or Postman) file found: not linked from the docs and not at /openapi.json, /openapi.yaml or /swagger.json. |
| llms.txt | 10 / 10 | [evidence](https://www.wafeq.com/llms.txt) | Valid llms.txt (plain text that starts with a # title). |
| Agent-readable documentation | 10 / 10 | [evidence](https://docs.wafeq.com/accounting/reference/contacts_create) | Docs load without a browser (15153 characters of text) and robots.txt does not block AI agents. |
| Safe agent sign-in | 10 / 10 | [evidence](https://docs.wafeq.com/accounting/mcp) | The MCP server page documents OAuth sign-in. |
| Arabic | 0 / 10 | — | No Arabic developer docs found (no lang="ar" docs page, no Arabic docs at /ar/ or linked from the portal), and the docs the scanner read do not say the API supports Arabic. |

How to improve:

- Publish your OpenAPI file at a public URL and link to it from the docs.
- Add an Arabic version of the developer docs (and say in the docs if the API supports Arabic).

<a id="org-wathq"></a>

### Wathq

Score: **30 / 100** (Early). Website: https://wathq.sa/. Developer portal: https://wathq.sa/apis/national-address.

| Item | Points | Evidence | Note |
|---|---|---|---|
| Official MCP server | 0 / 30 | — | No record in the official MCP Registry under the organisation's domain, and no MCP page found on its developer site. |
| Public API documentation | 15 / 15 | [evidence](https://wathq.sa/apis/national-address) | The docs need JavaScript. Opened in a headless browser, they show real endpoints (for example "https://api.wathq.sa/spl/national/address"). |
| OpenAPI description | 15 / 15 | [evidence](https://wathq.sa/api/v1/products/national-address/spec?download=true) | OpenAPI 2.0 file, public and machine-readable. |
| llms.txt | 0 / 10 | — | No valid llms.txt at https://wathq.sa/llms.txt. |
| Agent-readable documentation | 0 / 10 | — | The docs page needs a browser (JavaScript) to show its text: only 18 characters without one. |
| Safe agent sign-in | 0 / 10 | — | No public OAuth metadata, and the docs pages the scanner read do not describe a user OAuth flow. |
| Arabic | 0 / 10 | — | No Arabic developer docs found (no lang="ar" docs page, no Arabic docs at /ar/ or linked from the portal), and the docs the scanner read do not say the API supports Arabic. |

How to improve:

- Publish an official MCP server that acts on account data, and list it in the official MCP Registry under your own domain.
- Add an llms.txt file at the root of the docs site (see llmstxt.org).
- Make the docs show their text without JavaScript, and do not block AI agents in robots.txt.
- Offer OAuth with limited scopes so an agent can act for a user, and document the flow.
- Add an Arabic version of the developer docs (and say in the docs if the API supports Arabic).

<a id="org-zain-ksa"></a>

### Zain KSA

Score: **0 / 100** (Not yet). Website: https://sa.zain.com/. Developer portal: https://developer.sa.zain.com/.

Blocked: developer portal (the site refused the scanner (HTTP 200)). Items that need these pages are marked "blocked", not "missing".

| Item | Points | Evidence | Note |
|---|---|---|---|
| Official MCP server | 0 / 30 | — | No record in the official MCP Registry under the organisation's domain, and no MCP page found on its developer site. |
| Public API documentation | 0 / 15 (blocked) | — | Developer portal: the site refused the scanner (HTTP 200). |
| OpenAPI description | 0 / 15 (blocked) | — | Developer portal: the site refused the scanner (HTTP 200). |
| llms.txt | 0 / 10 | — | No valid llms.txt at https://sa.zain.com/llms.txt, https://developer.sa.zain.com/llms.txt. |
| Agent-readable documentation | 0 / 10 (blocked) | — | Developer portal: the site refused the scanner (HTTP 200). AI agents may meet the same wall. |
| Safe agent sign-in | 0 / 10 | — | No public OAuth metadata, and the docs pages the scanner read do not describe a user OAuth flow. |
| Arabic | 0 / 10 (blocked) | — | Developer portal: the site refused the scanner (HTTP 200). |

How to improve:

- Let well-behaved scanners and AI agents read your public pages. Bot protection can stay on private pages.
- Publish an official MCP server that acts on account data, and list it in the official MCP Registry under your own domain.
- Add an llms.txt file at the root of the docs site (see llmstxt.org).
- Offer OAuth with limited scopes so an agent can act for a user, and document the flow.

<a id="org-zatca"></a>

### ZATCA

Score: **10 / 100** (Not yet). Website: https://zatca.gov.sa/. Developer portal: https://sandbox.zatca.gov.sa/.

Blocked: developer portal (the site did not answer (UND_ERR_CONNECT_TIMEOUT)). Items that need these pages are marked "blocked", not "missing".

Note: The e-invoicing developer portal (sandbox.zatca.gov.sa) did not answer our scanner (connection timed out after 60 seconds, 2026-12-10). It may only answer from inside Saudi Arabia.

| Item | Points | Evidence | Note |
|---|---|---|---|
| Official MCP server | 0 / 30 | — | No record in the official MCP Registry under the organisation's domain, and no MCP page found on its developer site. |
| Public API documentation | 0 / 15 (blocked) | — | Developer portal: the site did not answer (UND_ERR_CONNECT_TIMEOUT). |
| OpenAPI description | 0 / 15 (blocked) | — | Developer portal: the site did not answer (UND_ERR_CONNECT_TIMEOUT). |
| llms.txt | 10 / 10 | [evidence](https://zatca.gov.sa/llms.txt) | Valid llms.txt (plain text that starts with a # title). |
| Agent-readable documentation | 0 / 10 (blocked) | — | Developer portal: the site did not answer (UND_ERR_CONNECT_TIMEOUT). AI agents may meet the same wall. |
| Safe agent sign-in | 0 / 10 | — | No public OAuth metadata, and the docs pages the scanner read do not describe a user OAuth flow. |
| Arabic | 0 / 10 (blocked) | — | Developer portal: the site did not answer (UND_ERR_CONNECT_TIMEOUT). |

How to improve:

- Let well-behaved scanners and AI agents read your public pages. Bot protection can stay on private pages.
- Publish an official MCP server that acts on account data, and list it in the official MCP Registry under your own domain.
- Offer OAuth with limited scopes so an agent can act for a user, and document the flow.

<a id="org-zid"></a>

### Zid

Score: **60 / 100** (On the way). Website: https://zid.sa/. Developer portal: https://docs.zid.sa/.

| Item | Points | Evidence | Note |
|---|---|---|---|
| Official MCP server | 10 / 30 | [evidence](https://docs.zid.sa/our-custom-mcp-server-1363315m0.md) | MCP server documented on the organisation's own developer site. It only serves the documentation (the page says "to fetch this API documentation"), so it gets the docs-only 10 points. |
| Public API documentation | 15 / 15 | [evidence](https://docs.zid.sa/create-product-types-2197235m0.md) | API reference shows real endpoints (for example "POST /v1/products/"). |
| OpenAPI description | 0 / 15 | — | No public OpenAPI (or Postman) file found: not linked from the docs and not at /openapi.json, /openapi.yaml or /swagger.json. |
| llms.txt | 10 / 10 | [evidence](https://zid.sa/llms.txt) | Valid llms.txt (plain text that starts with a # title). |
| Agent-readable documentation | 10 / 10 | [evidence](https://docs.zid.sa/) | Docs load without a browser (4055 characters of text) and robots.txt does not block AI agents. |
| Safe agent sign-in | 10 / 10 | [evidence](https://docs.zid.sa/authorization.md) | The docs describe an OAuth flow where a user gives an app limited access. |
| Arabic | 5 / 10 | [evidence](https://docs.zid.sa/get-attribute-presets.md) | No Arabic developer docs, but the docs show the API supports Arabic ("in both Arabic"). |

How to improve:

- Your MCP server only serves the docs. Offer an MCP server that acts on account data (for example orders, payments or invoices) with safe sign-in, to get the full 30 points.
- Publish your OpenAPI file at a public URL and link to it from the docs.
- Your docs show the API supports Arabic. Add Arabic developer docs to get the full 10 points.

## How the scanner checks

The scanner is [scripts/scan.mjs](scripts/scan.mjs). It reads only public pages. It sends the User-Agent `DiwanAgentReadyScanner/0.1 (+https://github.com/diwan-ai/agent-ready-index)`, obeys robots.txt, waits between requests, and stops each request after 15 seconds (60 seconds for a few slow sites). It never signs in and never tests private systems. If a site refuses it, we write "blocked" and do not count that as missing evidence.

It reads: the main website, the developer portal (only when the website links to it or it is on the organisation's own domain), up to 2 docs pages linked from the portal, and `/llms.txt` on both sites. When a docs page has almost no text without JavaScript, it opens ONE such page in a headless browser (Chromium, same User-Agent, same robots.txt rules).

| Item | Points | Signal the scanner uses |
|---|---|---|
| Official MCP server | 30 (product) or 10 (docs-only) | Where: a record in the official MCP Registry (`registry.modelcontextprotocol.io`) whose name space is the organisation's reversed domain (for example `com.example/...`), or whose remote URL is on its domain (the registry checks name spaces with DNS or HTTP, so this proves ownership); or a page on the organisation's domain, linked from its docs or its llms.txt, that describes its MCP server. Kind: 30 when the record or page says the server acts on account data (for example "create payment links", "manage orders", "real actions"). 10 when it only serves the docs, or when its public text does not show that it acts on account data. |
| Public API documentation | 15 | The developer portal loads (HTTP 200) and its pages (or up to 2 API reference pages they link to) show a real endpoint: an API URL on the organisation's own domain (an `api.` host, or a `/api/` or `/v1/` path on a host that is not the docs site), an OpenAPI `paths` entry, or an HTTP method and a path. For docs that need JavaScript: the same signals in the page opened in a headless browser, or an API URL in the data the page ships. A public OpenAPI file on the portal also counts. |
| OpenAPI description | 15 | A public file that parses as OpenAPI/Swagger (or a Postman collection): linked from the docs, or at `/openapi.json`, `/openapi.yaml` or `/swagger.json` on the portal. |
| llms.txt | 10 | `/llms.txt` on the website or portal answers 200 with plain text (not HTML) whose first line is a `# ` title, as in llmstxt.org. |
| Agent-readable documentation | 10 | A docs page shows at least 500 characters of text without JavaScript, and robots.txt does not block GPTBot, ChatGPT-User, ClaudeBot, Claude-User, PerplexityBot, Google-Extended from it. |
| Safe agent sign-in | 10 | One of: public `/.well-known/oauth-authorization-server` metadata with an `authorization_endpoint`; the MCP page says it uses OAuth; or the docs (or up to 2 OAuth pages they link to) describe a user OAuth flow: OAuth plus words like "authorization code", "redirect URI" or "consent screen". |
| Arabic | 10 (docs) or 5 (API support) | 10: Arabic developer docs: a docs page with `lang="ar"`, an Arabic version linked from the portal (`hreflang="ar"`, `/ar/` or `?lang=ar`), or the portal's `/ar/` path, with at least 200 Arabic letters and developer words (for example "واجهة برمجة"); or the portal's llms.txt with Arabic text. 5: no Arabic docs, but a docs page says the API supports Arabic (for example `Accept-Language: ar`, an `ar` locale, Arabic and English texts). Marketing pages do not count. |

Limits of this version:

- The headless browser opens at most one page per check, so docs that need JavaScript can still hide OpenAPI links and MCP pages. In that case the score can be lower than the truth. Send us a correction with the link.
- The MCP kind (product or docs-only) and Arabic support come from words on public pages. The scanner does not connect to the MCP server or call the API.
- The sign-in check uses simple signals from public docs. It does not test the flow.

