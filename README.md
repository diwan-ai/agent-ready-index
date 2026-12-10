<p align="center"><img src="assets/banner.jpg" alt="Agent-Ready Index: an Islamic star pattern turning into circuit lines (AI-generated image)" width="100%"></p>

<p align="center">

[![test](https://github.com/diwan-ai/agent-ready-index/actions/workflows/test.yml/badge.svg)](https://github.com/diwan-ai/agent-ready-index/actions/workflows/test.yml)
[![code: MIT](https://img.shields.io/badge/code-MIT-blue)](https://github.com/diwan-ai/agent-ready-index/blob/main/LICENSE)
[![data: CC0-1.0](https://img.shields.io/badge/data-CC0--1.0-1f6f4a)](https://github.com/diwan-ai/agent-ready-index/blob/main/LICENSE-DATA)
[![method: v0.1](https://img.shields.io/badge/method-v0.1-c9a227)](https://github.com/diwan-ai/agent-ready-index/blob/main/METHOD.en.md)
[![website](https://img.shields.io/website?url=https%3A%2F%2Fdiwan-ai.github.io&label=website)](https://diwan-ai.github.io)
[![Hugging Face dataset](https://img.shields.io/badge/%F0%9F%A4%97%20dataset-diwan--ai%2Fagent--ready--index-yellow)](https://huggingface.co/datasets/diwan-ai/agent-ready-index)

</p>

<div dir="rtl">

# مؤشر الجاهزية للوكلاء

[English](README.en.md)

تقييم شهري متاح للجميع يقيس مدى جاهزية الشركات والمنصات الحكومية في منطقة الشرق الأوسط وشمال أفريقيا لوكلاء الذكاء الاصطناعي.

## لماذا يهمّ ذلك؟

أصبح وكلاء الذكاء الاصطناعي يقرؤون الوثائق، ويستخدمون واجهات برمجة التطبيقات (API)، وينجزون المهام نيابةً عن المستخدمين. والشركة التي لا يستطيع الوكلاء الوصول إلى خدماتها ستخسر هؤلاء العملاء لصالح شركة يستطيعون التعامل معها. واليوم، لا تنشر إلا قلة من البنوك وشركات الاتصالات والأسواق الإلكترونية وشركات التقنية المالية والمنصات الحكومية في المنطقة ما يمكن للوكلاء استخدامه.

## ما الذي نقيسه؟

تحصل كل جهة على درجة من 0 إلى 100، تستند فقط إلى معلومات متاحة للجميع ويمكن لأي شخص التحقق منها:

- وجود خادم MCP رسمي؛
- إتاحة وثائق واجهة برمجة التطبيقات (API) وملف وصف بصيغة OpenAPI للجميع؛
- وجود ملف `llms.txt` ووثائق يمكن للوكلاء قراءتها؛
- توفير طريقة آمنة للوكلاء لتسجيل الدخول نيابةً عن المستخدم؛
- دعم العربية في كل ما سبق.

القواعد كاملة في [METHOD.md](METHOD.md).

## ما نلتزم به

- **الإنصاف.** قواعد موحّدة للجميع، يطبّقها برنامج نصي، مع ربط كل نتيجة بدليلها.
- **الشفافية.** المنهجية والبيانات والشيفرة البرمجية متاحة للجميع.
- **الفائدة.** تحصل كل جهة على خطوات واضحة لرفع درجتها. ويسعدنا إعادة تقييم أي جهة تُجري تحسينات.

## الوضع الحالي

صدر الفحص الأول (ديسمبر 2026)، والنتائج في [SCORES.md](SCORES.md). قائمة الجهات موجودة في [data/targets.yaml](data/targets.yaml). لاقتراح جهة، افتح تذكرة.

أحدث النتائج، مع دليل لكل نقطة، موجودة في [SCORES.md](SCORES.md).

</div>
