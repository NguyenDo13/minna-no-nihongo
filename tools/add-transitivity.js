#!/usr/bin/env node
/* Tự động phân loại Tha động từ ("vt": 他) / Tự động từ ("vi": 自) và ghi trường "tr" vào bai-N/data/vocab.json.
   Chạy:
     node tools/add-transitivity.js 38          chỉ bài 38
     node tools/add-transitivity.js 38-50       từ bài 38 đến 50
     node tools/add-transitivity.js             toàn bộ các bài
     node tools/add-transitivity.js 38 --dry    chạy thử, không ghi file
     node tools/add-transitivity.js 38 --force  ghi đè cả những từ đã có "tr" */
const fs = require("fs"), path = require("path");
const { lessonDirs, isNew, fmt } = require("./lib.js");

const root = path.resolve(__dirname, "..");
const args = process.argv.slice(2);
const dry = args.includes("--dry"), force = args.includes("--force");
const want = new Set();
for (const a of args) {
  const r = /^(\d+)-(\d+)$/.exec(a);
  if (r) { for (let i = +r[1]; i <= +r[2]; i++) want.add(i); }
  else if (/^\d+$/.test(a)) want.add(+a);
}

const DICT = JSON.parse(fs.readFileSync(path.join(__dirname, "transitivity.json"), "utf8"));
const I_MAP = { "い": "う", "き": "く", "ぎ": "ぐ", "し": "す", "ち": "つ", "に": "ぬ", "び": "ぶ", "み": "む", "り": "る" };

/* Ngoại lệ (kính ngữ, khiêm nhường ngữ, động từ ghép không theo quy tắc hoặc lưỡng tính cần chốt theo ngữ cảnh Minna) */
const OVERRIDES = {
  "いらっしゃる": "vi",
  "いらっしゃう": "vi",
  "くださる": "vt",
  "くださう": "vt",
  "おっしゃる": "vt",
  "おっしゃう": "vt",
  "なさる": "vt",
  "なさう": "vt",
  "おる": "vi",
  "ご存じです": "vt",
  "がっかりする": "vi",
  "びっくりする": "vi",
  "あんしんする": "vi",
  "安心する": "vi",
  "りこんする": "vi",
  "離婚する": "vi",
  "けんかする": "vi",
  "しんせつにする": "vi",
  "親切にする": "vi",
  "ついている": "vi",
  "ついる": "vi",
  "つとめる": "vi",
  "勤める": "vi",
  "謝る": "vt",
  "あやまる": "vt",
  "受賞する": "vt",
  "じゅしょうする": "vt",
  "感謝する": "vi",
  "かんしゃする": "vi",
  "西洋化する": "vt,vi",
  "せいようかする": "vt,vi",
  "似る": "vi"
};

function cleanWord(s) {
  return String(s || "").replace(/\[[^\]]*\]/g, "").replace(/[～〜\s\u3000]/g, "");
}

function toDict(w, grp) {
  w = cleanWord(w);
  if (/ています$/.test(w)) {
    const pre = w.slice(0, -4);
    if (pre === "似") return "似る";
    if (grp === "II") return pre + "る";
  }
  if (w === "きます" && grp === "III") return "くる";
  if (w.endsWith("きます") && grp === "III") return w.slice(0, -3) + "くる";
  if (w.endsWith("します") && grp === "III") return w.slice(0, -3) + "する";
  if (w.endsWith("ます")) {
    const stem = w.slice(0, -2);
    if (grp === "II") return stem + "る";
    const last = stem.slice(-1);
    if (I_MAP[last]) return stem.slice(0, -1) + I_MAP[last];
    return stem + "る";
  }
  return w;
}

function getVerbPart(s) {
  const t = String(s || "").replace(/\[[^\]]*\]/g, "").trim();
  if (/て\s*います$/.test(t)) return cleanWord(t);
  const m = /(?:^|[\s\u3000])([^\s\u3000]+)$/.exec(t);
  return m ? m[1] : t;
}

function detectTr(w) {
  const vi = w.vi || "", kana = w.kana || "", kanji = w.kanji || "";
  if (w.g !== "dt" && !/\((I|II|III)\)/.test(vi)) return "";
  const gm = /\((I|II|III)\)/.exec(vi);
  const grp = gm ? gm[1] : "";
  const rawK = kanji || kana;
  const dKanji = toDict(getVerbPart(rawK), grp);
  const dKana = toDict(getVerbPart(kana), grp);
  const suruPhrase = cleanWord(rawK).replace(/[をがに]します$/, "する");
  const suruKana = cleanWord(kana).replace(/[をがに]します$/, "する");

  // 1. Kiểm tra bảng ngoại lệ trước
  for (const cand of [dKanji, dKana, suruPhrase, suruKana]) {
    if (cand && OVERRIDES[cand]) return OVERRIDES[cand];
  }

  // 2. Tra từ điển JMdict
  let tr = DICT[dKanji] || DICT[dKana] || DICT[suruPhrase] || DICT[suruKana] || "";

  // 3. Nếu còn mơ hồ (vt,vi hoặc chưa có), dùng trợ từ ngữ cảnh trong ví dụ của từ (を -> vt, が -> vi)
  const hasWo = /を\s*[^\s]+ます/.test(vi) || /を\s*する/.test(vi) || /を\s*$/.test(vi) || /を\s/.test(kana);
  const hasGa = /が\s*[^\s]+ます/.test(vi) || /が\s/.test(kana);
  if ((!tr || tr === "vt,vi") && hasWo && !hasGa) tr = "vt";
  else if ((!tr || tr === "vt,vi") && hasGa && !hasWo) tr = "vi";

  return tr;
}

const rows = [], unresolved = [];
let totalVerbs = 0, updated = 0, changedFiles = 0;

for (const dir of lessonDirs(root)) {
  const n = +path.basename(dir).slice(4);
  if (want.size && !want.has(n)) continue;
  if (!isNew(dir)) continue;
  const vf = path.join(dir, "data", "vocab.json");
  const data = JSON.parse(fs.readFileSync(vf, "utf8"));
  let vCount = 0, vtCount = 0, viCount = 0, bothCount = 0, upd = 0;
  data.words = data.words.map(w => {
    const isVerb = w.g === "dt" || /\((I|II|III)\)/.test(w.vi || "");
    if (!isVerb) return w;
    totalVerbs++; vCount++;
    const tr = detectTr(w);
    if (tr === "vt") vtCount++;
    else if (tr === "vi") viCount++;
    else if (tr === "vt,vi") bothCount++;
    else unresolved.push(`Bài ${n}: ${w.kanji || w.kana} (${w.vi})`);
    if (!tr) return w;
    if (w.tr !== undefined && (!force || w.tr === tr)) return w;
    upd++;
    const ordered = {};
    for (const k of Object.keys(w)) {
      if (k === "tr") continue;
      ordered[k] = w[k];
      if (k === "vi") ordered.tr = tr;
    }
    if (ordered.tr === undefined) ordered.tr = tr;
    return ordered;
  });
  if (upd > 0) {
    changedFiles++;
    updated += upd;
    if (!dry) fs.writeFileSync(vf, fmt(data) + "\n", "utf8");
  }
  rows.push({ bài: n, "động từ": vCount, "他 (vt)": vtCount, "自 (vi)": viCount, "他・自": bothCount, "cập nhật": upd });
}

if (!rows.length) { console.log("Không tìm thấy bài nào."); process.exit(0); }
console.table(rows);
console.log(`${rows.length} bài (${totalVerbs} động từ): ${updated} từ ở ${changedFiles} bài ${dry ? "sẽ được cập nhật (chạy thử)" : "đã cập nhật"}.`);
if (unresolved.length) {
  console.log(`\nCòn ${unresolved.length} động từ chưa xác định được tự/tha:\n  ` + unresolved.join("\n  "));
}
