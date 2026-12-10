---
license: cc0-1.0
language:
- ar
- en
pretty_name: Agent-Ready Index (Diwan)
tags:
- arabic
- mena
- ai-agents
- mcp
- llms-txt
- openapi
- agent-readiness
- benchmark
size_categories:
- n<1K
configs:
- config_name: default
  data_files: scans/*.jsonl
---

<div dir="rtl">

# مؤشر الجاهزية للوكلاء: مدى جاهزية مؤسسات منطقة الشرق الأوسط وشمال أفريقيا لوكلاء الذكاء الاصطناعي

درجة شهرية معلنة من 0 إلى 100 تقيس مدى جاهزية الشركات والمنصات الحكومية في منطقة الشرق الأوسط وشمال أفريقيا لوكلاء الذكاء الاصطناعي. يحتسب برنامج نصي الدرجة بناءً على معلومات متاحة للعامة فقط، ولكل نقطة رابط إلى دليلها. مجموعة البيانات هذه جزء من ديوان، السجلّ المفتوح للذكاء الاصطناعي باللغة العربية وفي منطقة الشرق الأوسط وشمال أفريقيا. البيانات متاحة بموجب CC0.

كل صف يمثّل مؤسسة واحدة في فحص شهري واحد. يوجد ملف كل شهر في `scans/` (مثل `scans/2026-12.jsonl`).

- المصدر والمنهجية وأداة الفحص: [github.com/diwan-ai/agent-ready-index](https://github.com/diwan-ai/agent-ready-index)
- الموقع: [diwan-ai.github.io](https://diwan-ai.github.io)

</div>

# Agent-Ready Index: how ready MENA organisations are for AI agents

A public, monthly score (0 to 100) of how ready the MENA region's companies and government platforms are for AI agents. A script scores only public facts, and every point links to its evidence. This dataset is part of Diwan, the open record of Arabic and MENA AI. Data is CC0.

One row = one organisation in one monthly scan. The file for each month is in `scans/` (for example `scans/2026-12.jsonl`).

## Columns

- `scan`, `date`, `method_version`: the month of the scan, the day it ran, and the version of the [method](https://github.com/diwan-ai/agent-ready-index/blob/main/METHOD.en.md).
- `name`, `kind` (company or government), `sector`, `country`, `website`, `developer_portal`: the organisation.
- `status`: `scanned`, `partly-blocked` (the site refused some requests; this is not counted as missing evidence) or `not-scanned`.
- `score` (0 to 100) and `level_id` / `level_en` / `level_ar`.
- `points_<check>`: the points for each check (`mcp`, `api_docs`, `openapi`, `llms_txt`, `agent_readable`, `agent_signin`, `arabic`).
- `items`: each check with `max`, `points`, `status`, `evidence` (a link) and `note`.
- `note`, `note_ar`, `blocked`: why an organisation was not fully scanned.

- Source, method and scanner: [github.com/diwan-ai/agent-ready-index](https://github.com/diwan-ai/agent-ready-index)
- Website: [diwan-ai.github.io](https://diwan-ai.github.io)
