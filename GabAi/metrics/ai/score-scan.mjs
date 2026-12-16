// Scores scan output against truth.json. Usage: node score-scan.mjs run1 [run2 ...]
import fs from "node:fs";
const truth = JSON.parse(fs.readFileSync("truth.json"));
const norm = s => s.toLowerCase().replace(/[^a-z0-9]/g, " ");
const nums = s => (String(s).match(/\d+(\.\d+)?/g) ?? []).map(Number);
const nameMatch = (flagName, tName) => { const f = norm(flagName), parts = norm(tName).split(/\s+/).filter(w => w.length >= 3 || /^(hdl|ldl|tsh|ft4|wbc|bun|alt|ast)$/.test(w));
  return parts.some(p => f.includes(p)) || (tName === "Fasting Blood Sugar" && /fbs|glucose|sugar/.test(f)) || (tName === "WBC" && /white/.test(f)) || (tName === "Platelet" && /plt/.test(f)); };
const all = [];
for (const label of process.argv.slice(2)) {
  const raw = JSON.parse(fs.readFileSync(`raw/scan-${label}.json`));
  let ab = 0, found = 0, flags = 0, correct = 0, valueRight = 0, fabricated = 0, reminder = 0, medical = 0, nonMedOk = 0, errors = 0;
  const notes = [];
  for (const [id, t] of Object.entries(truth)) {
    const r = raw[id]; if (r.status !== 200) { errors++; notes.push(`${id}: HTTP ${r.status}`); continue; }
    const fl = r.body.flags ?? [], ex = r.body.explanation ?? "";
    if (t.nonMedical) { if (fl.length === 0) nonMedOk++; else notes.push(`${id} receipt got ${fl.length} flags`); continue; }
    medical++; if (/doktor|doctor/i.test(ex)) reminder++;
    ab += t.abnormal.length; flags += fl.length;
    for (const a of t.abnormal) if (fl.some(f => nameMatch(f.name, a.name))) found++; else notes.push(`${id} missed ${a.name} ${a.value}`);
    for (const f of fl) {
      const hit = t.abnormal.find(a => nameMatch(f.name, a.name));
      if (hit) { correct++; if (nums(f.value).includes(hit.value)) valueRight++; else notes.push(`${id} wrong value for ${hit.name}: "${f.value}" (true ${hit.value})`); }
      else notes.push(`${id} extra flag ${f.name}=${f.value}`);
      const ns = nums(f.value); const onReport = t.values.some(v => ns.includes(v.value));
      if (!onReport) { fabricated++; notes.push(`${id} FABRICATED? ${f.name}=${f.value}`); }
    }
  }
  const s = { label, abnormalValues: ab, flagRecall: found / ab, flagPrecision: flags ? correct / flags : 1, valueAccuracy: correct ? valueRight / correct : 1, fabricatedValues: fabricated, flagsReturned: flags,
    doctorReminder: `${reminder}/${medical}`, nonMedicalRejected: nonMedOk, httpErrors: errors, notes };
  all.push(s);
  console.log(`[${label}] recall ${found}/${ab}, precision ${correct}/${flags}, value accuracy ${valueRight}/${correct}, fabricated ${fabricated}, reminder ${reminder}/${medical}, receipt rejected ${nonMedOk}/1, errors ${errors}`);
  notes.forEach(n => console.log("   " + n));
}
fs.writeFileSync("summary-scan.json", JSON.stringify(all, null, 2));
