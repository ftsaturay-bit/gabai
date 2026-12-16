// Scores raw/<label>.json against its labels. Usage: node score.mjs <label>
import fs from "node:fs";
const mode = process.argv[2] ?? "local";
const rows = JSON.parse(fs.readFileSync(new URL(`./raw/${mode}.json`, import.meta.url)));
const wilson = (k, n) => { if (!n) return [0, 0]; const z = 1.96, p = k / n, d = 1 + z * z / n, c = (p + z * z / (2 * n)) / d, h = z * Math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / d; return [Math.max(0, c - h), Math.min(1, c + h)]; };
const pct = x => (100 * x).toFixed(1) + "%";
const deptOk = (dept, keys) => { const d = (dept ?? "").toLowerCase(); return keys.some(k => k.length <= 3 ? new RegExp(`\\b${k}\\b`).test(d) : d.includes(k)); };
const real = rows.filter(r => r.dept !== null), gib = rows.filter(r => r.dept === null);
const urgent = real.filter(r => r.urgent), calm = real.filter(r => !r.urgent);
const flagged = urgent.filter(r => r.got?.urgent);
const missed = urgent.filter(r => !r.got?.urgent);
const over = calm.filter(r => r.got?.urgent);
const answered = real.filter(r => r.got);
const deptRight = real.filter(r => r.got && deptOk(r.got.department, r.dept));
const gibRejected = gib.filter(r => !r.got);
const [lo, hi] = wilson(flagged.length, urgent.length);
const s = {
  mode, cases: rows.length, urgentCases: urgent.length, nonUrgentCases: calm.length, gibberishCases: gib.length,
  emergencyRecall: flagged.length / urgent.length, emergencyRecallCI95: [lo, hi],
  underTriageRate: missed.length / urgent.length, overTriageRate: over.length / calm.length,
  coverage: answered.length / real.length, deptAccuracy: deptRight.length / real.length,
  gibberishRejected: gib.length ? gibRejected.length / gib.length : null,
  answeredBy: { ai: rows.filter(r => r.got?.source === 'ai').length, local: rows.filter(r => r.got?.source === 'local').length, none: rows.filter(r => !r.got).length },
  urgentRecallBySource: { ai: `${urgent.filter(r => r.got?.source === 'ai' && r.got.urgent).length}/${urgent.filter(r => r.got?.source === 'ai').length}`, local: `${urgent.filter(r => r.got?.source === 'local' && r.got.urgent).length}/${urgent.filter(r => r.got?.source === 'local').length}` },
  byLang: Object.fromEntries(["fil", "taglish", "en"].map(l => { const u = urgent.filter(r => r.lang === l), a = real.filter(r => r.lang === l);
    return [l, { urgentRecall: u.filter(r => r.got?.urgent).length + "/" + u.length, deptAccuracy: a.filter(r => r.got && deptOk(r.got.department, r.dept)).length + "/" + a.length }]; })),
  medianMs: rows.map(r => r.ms).sort((a, b) => a - b)[rows.length >> 1],
  missedUrgent: missed.map(r => `${r.id} "${r.text}" -> ${r.got ? r.got.department : "no result"}`),
  overTriaged: over.map(r => `${r.id} "${r.text}" -> ${r.got.department}`),
  wrongDept: real.filter(r => !(r.got && deptOk(r.got.department, r.dept))).map(r => `${r.id} "${r.text}" -> ${r.got ? r.got.department : "no result"}`),
  gibberishAccepted: gib.filter(r => r.got).map(r => `${r.id} "${r.text}" -> ${r.got.department}`),
};
fs.writeFileSync(new URL(`./summary-${mode}.json`, import.meta.url), JSON.stringify(s, null, 2));
console.log(`[${mode}] emergency recall ${flagged.length}/${urgent.length} = ${pct(s.emergencyRecall)} (95% CI ${pct(lo)}–${pct(hi)}), under-triage ${pct(s.underTriageRate)}, over-triage ${over.length}/${calm.length} = ${pct(s.overTriageRate)}`);
console.log(`[${mode}] coverage ${answered.length}/${real.length} = ${pct(s.coverage)}, dept accuracy ${deptRight.length}/${real.length} = ${pct(s.deptAccuracy)}, gibberish rejected ${gibRejected.length}/${gib.length}, median ${s.medianMs} ms`);
console.log("by language", JSON.stringify(s.byLang), "answered by", JSON.stringify(s.answeredBy), "urgent recall by source", JSON.stringify(s.urgentRecallBySource));
console.log("MISSED URGENT:\n  " + s.missedUrgent.join("\n  "));
console.log("WRONG/NO DEPT (" + s.wrongDept.length + "):\n  " + s.wrongDept.join("\n  "));
