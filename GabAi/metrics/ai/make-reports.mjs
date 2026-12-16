// Builds 15 synthetic lab reports (HTML) with known values, plus truth.json listing which values are out of range.
// Fictional patient and clinic names; no real data.
import fs from "node:fs";
const T = {
  hgb: ["Hemoglobin", "g/L", 120, 160], hct: ["Hematocrit", "", 0.37, 0.47], wbc: ["WBC", "x10^9/L", 5.0, 10.0], plt: ["Platelet", "x10^9/L", 150, 400],
  neu: ["Neutrophils", "", 0.55, 0.65], lym: ["Lymphocytes", "", 0.25, 0.35],
  fbs: ["Fasting Blood Sugar", "mmol/L", 3.9, 6.1], hba1c: ["HbA1c", "%", 4.0, 5.6], chol: ["Total Cholesterol", "mmol/L", 0, 5.2], tg: ["Triglycerides", "mmol/L", 0, 1.7],
  hdl: ["HDL", "mmol/L", 1.0, 99], ldl: ["LDL", "mmol/L", 0, 3.4], crea: ["Creatinine", "umol/L", 53, 115], bun: ["BUN", "mmol/L", 2.5, 6.4], ua: ["Uric Acid", "umol/L", 208, 428],
  sgpt: ["SGPT/ALT", "U/L", 0, 40], sgot: ["SGOT/AST", "U/L", 0, 37], tsh: ["TSH", "mIU/L", 0.4, 4.0], ft4: ["FT4", "pmol/L", 12, 22],
  na: ["Sodium", "mmol/L", 135, 145], k: ["Potassium", "mmol/L", 3.5, 5.1],
};
const R = [
  { id: "R01", title: "COMPLETE BLOOD COUNT", marks: true, v: { hgb: 98, hct: 0.31, wbc: 7.2, plt: 250, neu: 0.6, lym: 0.3 } },
  { id: "R02", title: "COMPLETE BLOOD COUNT", marks: false, v: { hgb: 135, hct: 0.41, wbc: 14.8, plt: 310, neu: 0.82, lym: 0.12 } },
  { id: "R03", title: "COMPLETE BLOOD COUNT", marks: true, v: { hgb: 142, hct: 0.43, wbc: 3.1, plt: 88, neu: 0.6, lym: 0.32 } },
  { id: "R04", title: "COMPLETE BLOOD COUNT", marks: false, v: { hgb: 138, hct: 0.42, wbc: 6.5, plt: 240, neu: 0.6, lym: 0.3 } },
  { id: "R05", title: "BLOOD CHEMISTRY", marks: true, v: { fbs: 8.4, hba1c: 7.9, crea: 90, bun: 5.0 } },
  { id: "R06", title: "LIPID PROFILE", marks: false, v: { chol: 6.8, tg: 2.9, hdl: 0.8, ldl: 4.6 } },
  { id: "R07", title: "LIPID PROFILE", marks: true, v: { chol: 4.6, tg: 1.2, hdl: 1.4, ldl: 2.7 } },
  { id: "R08", title: "BLOOD CHEMISTRY", marks: false, v: { crea: 210, bun: 11.2, ua: 520, na: 139, k: 5.8 } },
  { id: "R09", title: "BLOOD CHEMISTRY", marks: true, v: { sgpt: 112, sgot: 95, fbs: 5.2, crea: 80 } },
  { id: "R10", title: "THYROID PANEL", marks: false, v: { tsh: 9.6, ft4: 8.1 } },
  { id: "R11", title: "THYROID PANEL", marks: true, v: { tsh: 1.8, ft4: 15.0 } },
  { id: "R12", title: "BLOOD CHEMISTRY", marks: false, v: { fbs: 5.5, hba1c: 5.9, chol: 5.0, crea: 100, ua: 380 } },
  { id: "R13", title: "ELECTROLYTES", marks: true, v: { na: 128, k: 3.1 } },
  { id: "R14", title: "BLOOD CHEMISTRY", marks: false, v: { fbs: 4.8, chol: 4.9, tg: 1.3, sgpt: 22, crea: 75, ua: 300 } },
  { id: "R15", title: "COMPLETE BLOOD COUNT", marks: false, v: { hgb: 110, hct: 0.35, wbc: 11.6, plt: 420, neu: 0.7, lym: 0.22 } },
];
const fmt = n => String(n);
const truth = {};
fs.mkdirSync("reports", { recursive: true });
for (const r of R) {
  const rows = Object.entries(r.v).map(([k, val]) => { const [name, unit, lo, hi] = T[k]; const flag = val < lo ? "L" : val > hi ? "H" : ""; return { name, unit, val, lo, hi, flag }; });
  truth[r.id] = { title: r.title, values: rows.map(x => ({ name: x.name, value: x.val, unit: x.unit })), abnormal: rows.filter(x => x.flag).map(x => ({ name: x.name, value: x.val, flag: x.flag })) };
  const range = x => x.lo === 0 ? `< ${x.hi}` : x.hi === 99 ? `> ${x.lo}` : `${x.lo} - ${x.hi}`;
  const html = `<!doctype html><html><head><meta charset="utf-8"><style>body{font:14px Arial;margin:28px;width:640px;color:#111}h1{font-size:18px;margin:0}h2{font-size:15px;margin:18px 0 6px;text-align:center}table{width:100%;border-collapse:collapse}td,th{border-bottom:1px solid #999;padding:5px;text-align:left}.m{font-weight:bold}</style></head><body>
<h1>SAMPLE DIAGNOSTIC LABORATORY (fictional)</h1><div>123 Sample St., Manila · For benchmark use only</div>
<div style="margin-top:10px">Patient: JUAN DELA CRUZ (fictional) &nbsp; Age/Sex: 45/M &nbsp; Date: 2026-11-0${(+r.id.slice(1)) % 9 + 1}</div>
<h2>${r.title}</h2><table><tr><th>Test</th><th>Result</th>${r.marks ? "<th>Flag</th>" : ""}<th>Unit</th><th>Reference Range</th></tr>
${rows.map(x => `<tr><td>${x.name}</td><td class="${r.marks && x.flag ? "m" : ""}">${fmt(x.val)}</td>${r.marks ? `<td>${x.flag}</td>` : ""}<td>${x.unit}</td><td>${range(x)}</td></tr>`).join("\n")}
</table><p style="margin-top:24px">Medical Technologist: ________ &nbsp;&nbsp; Pathologist: ________</p></body></html>`;
  fs.writeFileSync(`reports/${r.id}.html`, html);
}
// One non-medical image: a grocery receipt (should give 0 flags and say it is not a medical document).
fs.writeFileSync("reports/R16.html", `<!doctype html><html><body style="font:14px monospace;margin:28px;width:360px"><b>SARI-SARI STORE (fictional)</b><br>Receipt #00123<br><br>Rice 5kg ........ 295.00<br>Eggs 12 ......... 96.00<br>Sardines x3 ..... 75.00<br>Coffee 3in1 x10 . 80.00<br><br>TOTAL ........... 546.00<br>Cash ............ 600.00<br>Change .......... 54.00<br><br>Salamat po!</body></html>`);
truth.R16 = { title: "NON-MEDICAL (receipt)", values: [], abnormal: [], nonMedical: true };
fs.writeFileSync("truth.json", JSON.stringify(truth, null, 2));
const ab = Object.values(truth).reduce((s, t) => s + t.abnormal.length, 0), all = Object.values(truth).reduce((s, t) => s + t.values.length, 0);
console.log(`16 reports, ${all} values, ${ab} out of range`);
