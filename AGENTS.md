# AGENTS.md: Agent-Ready Index

This file is for AI coding agents (and people) who work in this repo.

## What this repo is

Diwan (ديوان) is an open-source community project: the open record of Arabic and MENA AI (models, datasets, benchmarks, packages, agent skills, plugins and MCP servers), plus the Agent-Ready Index, a monthly public score of how ready MENA companies and governments are for AI agents. Data is CC0, code is MIT.

This repo holds the Agent-Ready Index. Each organisation gets a score from 0 to 100. The score uses only public facts: an official MCP server, public API docs, an OpenAPI description, an `llms.txt` file, docs that agents can read, a safe sign-in for agents, and Arabic support. The rules are in [METHOD.en.md](METHOD.en.md).

- Org: https://github.com/diwan-ai
- Website (coming): https://diwan-ai.github.io
- Diwan directory: https://github.com/diwan-ai/diwan

## Folder layout

| Path | What it is |
|---|---|
| `METHOD.md`, `METHOD.en.md` | The scoring method (Arabic, English). Items, points, grades, rules. |
| `README.md`, `README.en.md` | What the index is (Arabic, English). |
| `data/targets.yaml` | The organisations to scan: name, kind (company or government), sector, country code. |
| `scripts/` | The scan script and its helpers (being built). |
| `tests/` | Tests for the scan script (being built). |
| `LICENSE` (MIT, code), `LICENSE-DATA` (CC0, data) | Licences. |

## Build and test

You need Node.js 20 or newer. The scan script is still being built. When `package.json` has these scripts, use them:

```sh
npm install
npm run scan     # scan the organisations in data/targets.yaml
npm run render   # write the results again without a new scan
npm test         # run the tests
```

## Rules for AI agents

1. **Arabic first.** `X.md` is the Arabic file. `X.en.md` is the English file. Change both together.
2. **Every public text is bilingual.** Reports, method changes and results go out in Arabic and English.
3. **"Official" needs proof.** An MCP server, API or `llms.txt` counts as official only when it is on the organisation's own domain or in its own GitHub org, or in the official MCP Registry under its own domain.
4. **No guessed data.** Never guess a website, a score or a fact. Fill `website` in `data/targets.yaml` only from the organisation's own site. Every point must link to public evidence.
5. **Public facts only.** Never test private systems, never log in, and never break any terms of use.
6. **Measure, do not shame.** Write results in a fair, neutral tone. Every organisation gets clear steps to raise its score.
7. **The method changes in the open.** Any change to items or points changes both METHOD files and the version number.
