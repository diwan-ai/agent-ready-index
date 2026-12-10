// Writes SCORES.en.md (English) and SCORES.md (Arabic) from one scan result.
// Wording rule: neutral and helpful. No ranking words, only facts and next steps.
import { ITEMS, AI_AGENTS } from "./score.mjs";

const TIPS = {
  mcp: {
    en: "Publish an official MCP server and list it in the official MCP Registry under your own domain.",
    ar: "انشر خادم MCP رسميًا وسجّله في سجل MCP الرسمي باسم نطاقك.",
  },
  api_docs: {
    en: "Publish public API docs that show real endpoints and open without a sign-in.",
    ar: "انشر توثيقًا عامًا لواجهة API يعرض نقاط الاتصال الفعلية ويفتح دون تسجيل دخول.",
  },
  openapi: {
    en: "Publish your OpenAPI file at a public URL and link to it from the docs.",
    ar: "انشر ملف OpenAPI على رابط عام، وضع رابطه في صفحات التوثيق.",
  },
  llms_txt: {
    en: "Add an llms.txt file at the root of the docs site (see llmstxt.org).",
    ar: "أضف ملف llms.txt في المسار الجذري لموقع التوثيق (راجع llmstxt.org).",
  },
  agent_readable: {
    en: "Make the docs show their text without JavaScript, and do not block AI agents in robots.txt.",
    ar: "اجعل صفحات التوثيق تعرض نصها دون JavaScript، ولا تحظر وكلاء الذكاء الاصطناعي في robots.txt.",
  },
  agent_signin: {
    en: "Offer OAuth with limited scopes so an agent can act for a user, and document the flow.",
    ar: "وفّر OAuth بصلاحيات محدودة ليعمل الوكيل نيابةً عن المستخدم، ووثّق خطوات ذلك.",
  },
  arabic: {
    en: "Add an Arabic version of the developer docs.",
    ar: "أضف نسخة عربية من توثيق المطوّرين.",
  },
};

const FAIL_AR = {
  mcp: "لا يوجد سجل في سجل MCP الرسمي تحت نطاق الجهة، ولم نجد صفحة عن خادم MCP في موقع المطوّرين.",
  api_docs: "لم نجد نقاط اتصال (طريقة ومسار) في صفحات التوثيق التي قرأها الماسح.",
  openapi: "لم نجد ملف OpenAPI (أو Postman) عامًا.",
  llms_txt: "لم نجد ملف llms.txt صالحًا في المسار الجذري.",
  agent_readable: "صفحات التوثيق تحتاج إلى متصفح لعرض نصها، أو أن robots.txt يحظر وكلاء الذكاء الاصطناعي.",
  agent_signin: "لم نجد بيانات OAuth عامة، ولا وصفًا لتدفق OAuth للمستخدم في صفحات التوثيق.",
  arabic: "لم نجد نسخة عربية من توثيق المطوّرين.",
};
const NO_PORTAL_AR = "لم نجد بوابة مطوّرين مرتبطة بالموقع الرئيسي.";
const PASS_AR = {
  mcp: "خادم MCP رسمي: في سجل MCP الرسمي أو موثّق على موقع الجهة.",
  api_docs: "التوثيق العام يعرض نقاط اتصال فعلية.",
  openapi: "ملف وصف عام قابل للقراءة آليًا.",
  llms_txt: "ملف llms.txt صالح.",
  agent_readable: "التوثيق يُقرأ دون متصفح، وrobots.txt لا يحظر وكلاء الذكاء الاصطناعي.",
  agent_signin: "يوجد OAuth موثّق يتيح صلاحيات محدودة.",
  arabic: "يوجد توثيق بالعربية.",
};

const STATUS = {
  scanned: { en: "Scanned", ar: "تم الفحص" },
  "partly-blocked": { en: "Scanned, partly blocked", ar: "تم الفحص، مع حجب جزئي" },
  blocked: { en: "Blocked", ar: "محجوب" },
  "not-scanned": { en: "Not scanned", ar: "لم تُفحص" },
};

const esc = (s) => String(s ?? "").replace(/\|/g, "\\|").replace(/\n/g, " ");
const link = (url, label) => (url ? `[${label || "link"}](${url})` : "—");
const anchor = (name) => "org-" + name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const byName = (a, b) => a.name.localeCompare(b.name, "en", { sensitivity: "base" });

function arNote(o) {
  return o.note_ar || "";
}

function itemAr(i, org) {
  if (i.status === "pass" && i.id === "mcp" && /documentation MCP/.test(i.note)) return PASS_AR.mcp + " يبدو أنه خادم MCP للتوثيق فقط (يقدّم التوثيق، وقد لا ينفّذ عمليات على الحسابات).";
  if (i.status === "pass") return PASS_AR[i.id];
  if (i.status === "blocked") return "تعذّر الفحص: الموقع لا يسمح للماسح بقراءة هذه الصفحة.";
  if (!org.developer_portal && ["api_docs", "openapi", "agent_readable", "arabic"].includes(i.id)) return NO_PORTAL_AR;
  return FAIL_AR[i.id];
}

function counts(scan) {
  const c = { scanned: 0, "partly-blocked": 0, blocked: 0, "not-scanned": 0 };
  for (const o of scan.orgs) c[o.status]++;
  return c;
}

// --- English --------------------------------------------------------------

export function renderEn(scan) {
  const orgs = [...scan.orgs].sort(byName);
  const c = counts(scan);
  const L = [];
  L.push("# Agent-Ready Index: scores", "", "[العربية](SCORES.md)", "");
  L.push(`Scan: **${scan.scan}** (run on ${scan.date}). Method: [v${scan.method_version}](METHOD.en.md). Raw data: [data/scans/${scan.scan}.json](data/scans/${scan.scan}.json).`, "");
  L.push(`Organisations: ${scan.orgs.length}. Scanned: ${c.scanned + c["partly-blocked"]} (${c["partly-blocked"]} of them partly blocked). Blocked: ${c.blocked}. Not scanned: ${c["not-scanned"]}.`, "");
  L.push("Every point links to the page that proves it. A score is a starting point, not a judgement. Each organisation gets steps to raise its score, and we will gladly re-scan anyone who improves. To send a correction, open an issue.", "");
  L.push("## Scores", "", "The list is in A to Z order.", "");
  L.push("| Organisation | Sector | Country | Score | Level | Status |", "|---|---|---|---|---|---|");
  for (const o of orgs) {
    L.push(`| [${esc(o.name)}](#${anchor(o.name)}) | ${o.sector} | ${o.country} | ${o.status === "not-scanned" ? "—" : o.score} | ${o.level ? o.level.en : "—"} | ${STATUS[o.status].en} |`);
  }
  L.push("", "## Details", "");
  for (const o of orgs) {
    L.push(`<a id="${anchor(o.name)}"></a>`, "", `### ${o.name}`, "");
    if (o.status === "not-scanned") {
      L.push(esc(o.note || "Not scanned."), "");
      continue;
    }
    L.push(`Score: **${o.score} / 100** (${o.level.en}). Website: ${o.website}${o.developer_portal ? `. Developer portal: ${o.developer_portal}` : ""}.`, "");
    if (o.blocked.length) L.push(`Blocked: ${o.blocked.map((b) => `${b.page.replace("_", " ")} (${b.why})`).join("; ")}. Items that need these pages are marked "blocked", not "missing".`, "");
    if (o.note) L.push(`Note: ${esc(o.note)}`, "");
    L.push("| Item | Points | Evidence | Note |", "|---|---|---|---|");
    for (const i of o.items) {
      const def = ITEMS.find((d) => d.id === i.id);
      const pts = i.status === "blocked" ? `0 / ${i.max} (blocked)` : `${i.points} / ${i.max}`;
      L.push(`| ${def.en} | ${pts} | ${link(i.evidence, "evidence")} | ${esc(i.note)} |`);
    }
    const tips = o.items.filter((i) => i.status === "fail").map((i) => TIPS[i.id].en);
    if (o.blocked.length) tips.unshift("Let well-behaved scanners and AI agents read your public pages. Bot protection can stay on private pages.");
    if (tips.length) L.push("", "How to improve:", "", ...tips.map((t) => `- ${t}`));
    L.push("");
  }
  L.push(...howEn(scan));
  return L.join("\n").replace(/\n{3,}/g, "\n\n") + "\n";
}

function howEn(scan) {
  return [
    "## How the scanner checks",
    "",
    `The scanner is [scripts/scan.mjs](scripts/scan.mjs). It reads only public pages. It sends the User-Agent \`${scan.user_agent}\`, obeys robots.txt, waits between requests, and stops each request after 15 seconds. It never signs in and never tests private systems. If a site refuses it, we write "blocked" and do not count that as missing evidence.`,
    "",
    "It reads: the main website, the developer portal (only when the website links to it or it is on the organisation's own domain), up to 2 docs pages linked from the portal, and `/llms.txt` on both sites.",
    "",
    "| Item | Points | Signal the scanner uses |",
    "|---|---|---|",
    "| Official MCP server | 30 | A record in the official MCP Registry (`registry.modelcontextprotocol.io`) whose name space is the organisation's reversed domain (for example `com.example/...`), or whose remote URL is on its domain. The registry checks name spaces with DNS or HTTP, so this proves ownership. Or: a page on the organisation's domain, linked from its docs, that describes its MCP server. |",
    "| Public API documentation | 15 | The developer portal loads (HTTP 200) and its pages (or up to 2 API reference pages they link to) show a real endpoint: an `api.` URL with a path on the organisation's own domain, an OpenAPI `paths` entry, or an HTTP method and a path. A public OpenAPI file on the portal also counts. |",
    "| OpenAPI description | 15 | A public file that parses as OpenAPI/Swagger (or a Postman collection): linked from the docs, or at `/openapi.json`, `/openapi.yaml` or `/swagger.json` on the portal. |",
    "| llms.txt | 10 | `/llms.txt` on the website or portal answers 200 with plain text (not HTML) whose first line is a `# ` title, as in llmstxt.org. |",
    `| Agent-readable documentation | 10 | A docs page shows at least 500 characters of text without JavaScript, and robots.txt does not block ${AI_AGENTS.join(", ")} from it. |`,
    "| Safe agent sign-in | 10 | One of: public `/.well-known/oauth-authorization-server` metadata with an `authorization_endpoint`; the MCP page says it uses OAuth; or the docs (or up to 2 OAuth pages they link to) describe a user OAuth flow: OAuth plus words like \"authorization code\", \"redirect URI\" or \"consent screen\". |",
    "| Arabic | 10 | A docs page with `lang=\"ar\"` and Arabic text, an Arabic version linked from the portal (`hreflang=\"ar\"`, `/ar/` or `?lang=ar`) with at least 200 Arabic letters, or the developer portal's llms.txt with Arabic text. The marketing website does not count. |",
    "",
    "Limits of this version:",
    "",
    "- Docs that need JavaScript to show text can hide real endpoints, OpenAPI links and MCP pages from the scanner. In that case the score can be lower than the truth. Send us a correction with the link.",
    "- \"Arabic support in the API or MCP server\" (without Arabic docs) cannot be checked by a script yet. It needs a person.",
    "- The sign-in check uses simple signals from public docs. It does not test the flow.",
    "- Some MCP servers only serve the documentation; they do not act on accounts. METHOD v0.1 counts them, and the note says so.",
    "",
  ];
}

// --- Arabic ---------------------------------------------------------------

export function renderAr(scan) {
  const orgs = [...scan.orgs].sort(byName);
  const c = counts(scan);
  const L = [];
  L.push('<div dir="rtl">', "", "# مؤشر الجاهزية للوكلاء: النتائج", "", "[English](SCORES.en.md)", "");
  L.push(`الفحص: **${scan.scan}** (أُجري في ${scan.date}). طريقة التقييم: [v${scan.method_version}](METHOD.md). البيانات الكاملة: [data/scans/${scan.scan}.json](data/scans/${scan.scan}.json).`, "");
  L.push(`عدد الجهات: ${scan.orgs.length}. تم فحص: ${c.scanned + c["partly-blocked"]} (منها ${c["partly-blocked"]} مع حجب جزئي). محجوب: ${c.blocked}. لم تُفحص: ${c["not-scanned"]}.`, "");
  L.push("ترتبط كل نقطة بالصفحة التي تثبتها. الدرجة نقطة بداية وليست حكمًا. تحصل كل جهة على خطوات لرفع درجتها، ويسعدنا إعادة فحص أي جهة تُجري تحسينات. لإرسال تصحيح، افتح تذكرة.", "");
  L.push("## النتائج", "", "القائمة مرتبة أبجديًا حسب الاسم.", "");
  L.push("| الجهة | القطاع | الدولة | الدرجة | المستوى | الحالة |", "|---|---|---|---|---|---|");
  for (const o of orgs) {
    L.push(`| [${esc(o.name)}](#${anchor(o.name)}) | ${o.sector} | ${o.country} | ${o.status === "not-scanned" ? "—" : o.score} | ${o.level ? o.level.ar : "—"} | ${STATUS[o.status].ar} |`);
  }
  L.push("", "## التفاصيل", "");
  for (const o of orgs) {
    L.push(`<a id="${anchor(o.name)}"></a>`, "", `### ${o.name}`, "");
    if (o.status === "not-scanned") {
      L.push(arNote(o) || "لم تُفحص.", "");
      continue;
    }
    L.push(`الدرجة: **${o.score} / 100** (${o.level.ar}). الموقع: ${o.website}${o.developer_portal ? `. بوابة المطوّرين: ${o.developer_portal}` : ""}.`, "");
    if (o.blocked.length) {
      const pages = o.blocked.map((b) => (b.page === "website" ? "الموقع الرئيسي" : "بوابة المطوّرين")).join(" و");
      L.push(`محجوب: تعذّرت قراءة ${pages}، لأن الموقع لا يسمح للماسح بذلك. البنود التي تحتاج إلى هذه الصفحات مُعلَّمة بأنها «محجوبة» وليست «غير موجودة».`, "");
    }
    if (arNote(o)) L.push(`ملاحظة: ${arNote(o)}`, "");
    L.push("| البند | النقاط | الدليل | ملاحظة |", "|---|---|---|---|");
    for (const i of o.items) {
      const def = ITEMS.find((d) => d.id === i.id);
      const pts = i.status === "blocked" ? `0 / ${i.max} (محجوب)` : `${i.points} / ${i.max}`;
      L.push(`| ${def.ar} | ${pts} | ${link(i.evidence, "الدليل")} | ${itemAr(i, o)} |`);
    }
    const tips = o.items.filter((i) => i.status === "fail").map((i) => TIPS[i.id].ar);
    if (o.blocked.length) tips.unshift("اسمح للماسحات ووكلاء الذكاء الاصطناعي الملتزمين بقراءة صفحاتك العامة. ويمكن إبقاء الحماية على الصفحات الخاصة.");
    if (tips.length) L.push("", "كيف ترفع درجتك:", "", ...tips.map((t) => `- ${t}`));
    L.push("");
  }
  L.push(...howAr(scan), "</div>", "");
  return L.join("\n").replace(/\n{3,}/g, "\n\n");
}

function howAr(scan) {
  return [
    "## كيف يفحص الماسح",
    "",
    `الماسح هو [scripts/scan.mjs](scripts/scan.mjs). يقرأ الصفحات العامة فقط. يرسل هوية الطلب \`${scan.user_agent}\`، ويلتزم بملف robots.txt، وينتظر بين الطلبات، ويوقف كل طلب بعد 15 ثانية. لا يسجّل الدخول أبدًا ولا يختبر أنظمة خاصة. إذا رفض موقعٌ الماسح، نكتب «محجوب» ولا نعدّ ذلك غيابًا للدليل.`,
    "",
    "يقرأ الماسح: الموقع الرئيسي، وبوابة المطوّرين (فقط إذا كان الموقع يربط بها أو كانت على نطاق الجهة نفسها)، وحتى صفحتين من التوثيق مرتبطتين بالبوابة، وملف `/llms.txt` في الموقعين.",
    "",
    "| البند | النقاط | العلامة التي يستخدمها الماسح |",
    "|---|---|---|",
    "| خادم MCP رسمي | 30 | سجل في سجل MCP الرسمي (`registry.modelcontextprotocol.io`) يكون اسمه بنطاق الجهة معكوسًا (مثل `com.example/...`)، أو يكون رابطه البعيد على نطاقها. يتحقق السجل من النطاق عبر DNS أو HTTP، فهذا يثبت الملكية. أو: صفحة على نطاق الجهة، مرتبطة من توثيقها، تصف خادم MCP الخاص بها. |",
    "| توثيق متاح للجميع لواجهة API | 15 | بوابة المطوّرين تفتح (HTTP 200) وتعرض صفحاتها نقطة اتصال فعلية: طريقة HTTP ومسار، أو رابط يبدأ بـ `api.` مع مسار على نطاق الجهة، أو مدخل `paths` من OpenAPI. ويُحتسب أيضًا ملف OpenAPI عام على البوابة. |",
    "| وصف OpenAPI | 15 | ملف عام يُقرأ بصيغة OpenAPI/Swagger (أو مجموعة Postman): مرتبط من التوثيق، أو على `/openapi.json` أو `/openapi.yaml` أو `/swagger.json` في البوابة. |",
    "| llms.txt | 10 | ملف `/llms.txt` في الموقع أو البوابة يعيد 200 بنص عادي (ليس HTML) يبدأ سطره الأول بعنوان `# `، كما في llmstxt.org. |",
    `| توثيق يمكن للوكلاء قراءته | 10 | صفحة توثيق تعرض 500 حرف على الأقل دون JavaScript، ولا يحظر robots.txt عنها ${AI_AGENTS.join(" و")}. |`,
    "| تسجيل دخول آمن للوكلاء | 10 | واحد مما يلي: بيانات `/.well-known/oauth-authorization-server` عامة فيها `authorization_endpoint`؛ أو صفحة MCP تذكر OAuth؛ أو توثيق يصف تدفق OAuth للمستخدم (OAuth مع كلمات مثل \"authorization code\" أو \"redirect URI\" أو \"consent\"). |",
    "| العربية | 10 | صفحة توثيق فيها `lang=\"ar\"` ونص عربي، أو نسخة عربية مرتبطة من البوابة (`hreflang=\"ar\"` أو `/ar/` أو `?lang=ar`) فيها 200 حرف عربي على الأقل، أو ملف llms.txt في بوابة المطوّرين فيه نص عربي. لا يُحتسب موقع التسويق. |",
    "",
    "حدود هذا الإصدار:",
    "",
    "- التوثيق الذي يحتاج إلى JavaScript لعرض نصه قد يخفي عن الماسح نقاط الاتصال وروابط OpenAPI وصفحات MCP. وفي هذه الحالة قد تكون الدرجة أقل من الواقع. أرسل لنا تصحيحًا مع الرابط.",
    "- لا يستطيع البرنامج بعدُ التحقق من «دعم العربية في واجهة API أو خادم MCP» دون توثيق عربي. يحتاج ذلك إلى مراجعة بشرية.",
    "- يعتمد فحص تسجيل الدخول على علامات بسيطة في التوثيق العام، ولا يختبر التدفق نفسه.",
    "- بعض خوادم MCP تقدّم التوثيق فقط ولا تنفّذ عمليات على الحسابات. يحتسبها الإصدار v0.1 من طريقة التقييم، وتذكر الملاحظة ذلك.",
    "",
  ];
}
