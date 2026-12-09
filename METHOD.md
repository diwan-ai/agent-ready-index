# Scoring method (draft v0.1)

[العربية](METHOD.ar.md)

Every score comes from public evidence. A script checks each item, and every point links to the page that proves it.

| Item | Points | How we check |
|---|---|---|
| Official MCP server | 30 | Listed in the official MCP Registry under the organisation's own domain, or documented on its own website. |
| Public API documentation | 15 | A public developer portal with real endpoints. |
| OpenAPI description | 15 | A public OpenAPI or similar machine-readable description of the API. |
| llms.txt | 10 | A valid `llms.txt` file at the root of the main website or developer portal. |
| Agent-readable documentation | 10 | Documentation pages that load without a browser and are not blocked for AI agents. |
| Safe agent sign-in | 10 | OAuth or a similar flow that lets an agent act for a user with limited rights. |
| Arabic | 10 | Arabic documentation, or Arabic support in the API or MCP server. |

## Grades

- 80 to 100: Agent-ready
- 50 to 79: On the way
- 20 to 49: Early
- 0 to 19: Not yet

## Rules

- We only use public facts. We never test private systems or break any terms of use.
- Each organisation can send us corrections before and after each scan.
- The method will change in the open, and every change is versioned.
