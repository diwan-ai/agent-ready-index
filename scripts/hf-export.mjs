// Write hf/scans/<month>.jsonl from data/scans/<month>.json, for the Hugging Face dataset copy.
// One line = one organisation in one scan. Points per check are also flat columns (points_<check>).
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from "node:fs";

mkdirSync("hf/scans", { recursive: true });
for (const file of readdirSync("data/scans").filter((f) => f.endsWith(".json"))) {
  const scan = JSON.parse(readFileSync(`data/scans/${file}`, "utf8"));
  const checks = [...new Set(scan.orgs.flatMap((o) => o.items.map((i) => i.id)))];
  const lines = scan.orgs.map((o) => {
    const row = {
      scan: scan.scan,
      date: scan.date,
      method_version: scan.method_version,
      name: o.name,
      kind: o.kind ?? "company",
      sector: o.sector,
      country: o.country,
      website: o.website,
      developer_portal: o.developer_portal,
      status: o.status,
      score: o.score,
      level_id: o.level?.id ?? null,
      level_en: o.level?.en ?? null,
      level_ar: o.level?.ar ?? null,
      note: o.note,
      note_ar: o.note_ar,
      blocked: o.blocked,
    };
    for (const id of checks) row[`points_${id}`] = o.items.find((i) => i.id === id)?.points ?? null;
    row.items = o.items;
    return JSON.stringify(row);
  });
  const out = `hf/scans/${file.replace(/\.json$/, ".jsonl")}`;
  writeFileSync(out, lines.join("\n") + "\n");
  console.log(`${lines.length} organisations written to ${out}`);
}
