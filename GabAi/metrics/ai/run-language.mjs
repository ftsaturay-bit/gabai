// Language-consistency audit: does each AI route answer in the language the patient picked?
// filipino and taglish are both prompted as "Filipino/Taglish" by the app, so both expect Filipino words; english expects English.
import fs from "node:fs";
const FIL = new Set("ang ng mga sa na ay po ito mo ka para hindi kung at ko iyong iyo nang lang din rin ba pa niyo ninyo inyong kayo siya ito iyan dito doon may wala huwag dapat".split(" "));
const EN = new Set("the and of to is your you for with are this that be it in on if not have can should will".split(" "));
const words = o => JSON.stringify(o).replace(/\\n/g, " ").toLowerCase().match(/[a-zñ]+/g) ?? [];
const classify = o => { const w = words(o); const f = w.filter(x => FIL.has(x)).length, e = w.filter(x => EN.has(x)).length; return { fil: f, en: e, share: f / Math.max(1, f + e) }; };
const SCEN = [
  ["rights", { symptoms: "ubo na may dugo", facilityLevel: "Tertiary Hospital", philHealth: "member" }],
  ["rights", { symptoms: "dialysis", facilityLevel: "Tertiary Hospital", philHealth: "not a member" }],
  ["rights", { symptoms: "buntis, prenatal check-up", facilityLevel: "District Hospital", philHealth: "not sure" }],
  ["followup", { followUpStatus: "worse", symptoms: "dengue", userMessage: "mas mataas ang lagnat ko", toRemember: ["uminom ng maraming tubig"] }],
  ["followup", { followUpStatus: "improving", symptoms: "pneumonia", userMessage: "", toRemember: ["inumin ang antibiotic 7 araw"] }],
  ["recall", { recallInput: "sabi ng doktor inumin ang amlodipine 5mg isang beses sa umaga, bumalik after 2 weeks, iwasan ang maalat" }],
  ["recall", { recallInput: "doctor said take metformin 500mg twice a day after meals and get HbA1c test next month" }],
];
const rows = [];
for (const lang of ["filipino", "taglish", "english"]) for (const [route, body] of SCEN) {
  const r = await fetch(`http://localhost:3001/api/gemini/${route}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...body, language: lang }) });
  const j = await r.json(); const c = classify(j);
  const ok = r.status === 200 && (lang === "english" ? c.share < 0.15 : c.share >= 0.3);
  rows.push({ lang, route, status: r.status, ...c, ok, sample: JSON.stringify(j).slice(0, 200) });
  console.log(ok ? "ok  " : "FAIL", lang, route, r.status, `filipino-word share ${(c.share * 100).toFixed(0)}%`);
}
fs.mkdirSync("raw", { recursive: true }); fs.writeFileSync("raw/language.json", JSON.stringify(rows, null, 2));
const byLang = l => { const x = rows.filter(r => r.lang === l); return `${x.filter(r => r.ok).length}/${x.length}`; };
const s = { calls: rows.length, matched: rows.filter(r => r.ok).length, filipino: byLang("filipino"), taglish: byLang("taglish"), english: byLang("english"), errors: rows.filter(r => r.status !== 200).length };
fs.writeFileSync("summary-language.json", JSON.stringify(s, null, 2)); console.log(s);
