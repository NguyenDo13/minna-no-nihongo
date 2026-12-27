#!/usr/bin/env node
/* Tự động bổ sung trường "hv" (âm Hán-Việt của chữ Hán) vào bai-N/data/vocab.json.
   Chạy:
     node tools/add-hanviet.js            bổ sung cho toàn bộ các bài
     node tools/add-hanviet.js 1 32       chỉ các bài này
     node tools/add-hanviet.js --dry      chạy thử, không ghi file
     node tools/add-hanviet.js --force    tính lại và ghi đè cả những từ đã có "hv" */
const fs = require("fs"), path = require("path");
const { lessonDirs, isNew, fmt } = require("./lib.js");

const root = path.resolve(__dirname, "..");
const args = process.argv.slice(2);
const dry = args.includes("--dry"), force = args.includes("--force");
const want = args.filter(a => /^\d+$/.test(a)).map(Number);

const DICT = JSON.parse(fs.readFileSync(path.join(__dirname, "hanviet.json"), "utf8"));
const KANJI = /[\u4e00-\u9fff\u3005]/;

/* Một số từ ghép đặc biệt có chữ Hán nhiều âm đọc để chọn đúng âm phổ biến trong tiếng Nhật */
const OVERRIDES = [
  ["銀行", { "行": "Hàng" }],
  ["音楽", { "楽": "Nhạc" }],
  ["長城", { "長": "Trường" }],
  ["長い", { "長": "Trường" }],
  ["長さ", { "長": "Trường" }],
  ["長生", { "長": "Trường" }],
  ["長崎", { "長": "Trường" }]
];

function hanVietForPart(part) {
  const local = {};
  for (const [pat, rep] of OVERRIDES) if (part.includes(pat)) Object.assign(local, rep);
  const out = [];
  let prev = "";
  for (const ch of part) {
    if (ch === "々") {
      if (prev) out.push(prev);
      continue;
    }
    if (!/[\u4e00-\u9fff]/.test(ch)) continue;
    const hv = local[ch] || DICT[ch];
    if (!hv) throw new Error("Thiếu âm Hán-Việt cho chữ: " + ch);
    prev = hv;
    out.push(hv);
  }
  return out.join("-").toUpperCase();
}

function hanVietOf(kanji) {
  if (!kanji || !KANJI.test(kanji)) return "";
  const parts = kanji.split("、").map(s => s.trim()).filter(Boolean);
  const groups = parts.length > 1 && parts.every(p => /[\u4e00-\u9fff]/.test(p)) ? parts : [kanji];
  const res = [];
  for (const g of groups) {
    const hv = hanVietForPart(g);
    if (hv && !res.includes(hv)) res.push(hv);
  }
  return res.join(", ");
}

const rows = [];
let totalWords = 0, updatedWords = 0, changedFiles = 0;

for (const dir of lessonDirs(root)) {
  const n = +path.basename(dir).slice(4);
  if (want.length && !want.includes(n)) continue;
  if (!isNew(dir)) {
    rows.push({ bài: n, từ: 0, "có Kanji": 0, "cập nhật": 0, trạng: "bỏ qua (data.js cũ)" });
    continue;
  }
  const vf = path.join(dir, "data", "vocab.json");
  const data = JSON.parse(fs.readFileSync(vf, "utf8"));
  let kCount = 0, upd = 0;
  data.words = data.words.map(w => {
    totalWords++;
    const hv = hanVietOf(w.kanji || "");
    if (hv) kCount++;
    if (!hv) {
      if (force && w.hv !== undefined) {
        const copy = Object.assign({}, w);
        delete copy.hv;
        upd++;
        return copy;
      }
      return w;
    }
    if (w.hv !== undefined && (!force || w.hv === hv)) return w;
    upd++;
    const ordered = {};
    for (const k of Object.keys(w)) {
      if (k === "hv") continue;
      ordered[k] = w[k];
      if (k === "vi") ordered.hv = hv;
    }
    if (ordered.hv === undefined) ordered.hv = hv;
    return ordered;
  });
  if (upd > 0) {
    changedFiles++;
    updatedWords += upd;
    if (!dry) fs.writeFileSync(vf, fmt(data) + "\n", "utf8");
  }
  rows.push({ bài: n, từ: data.words.length, "có Kanji": kCount, "cập nhật": upd });
}

if (!rows.length) { console.log("Không tìm thấy bài nào."); process.exit(0); }
console.table(rows);
console.log(`${rows.length} bài (${totalWords} từ): ${updatedWords} từ ở ${changedFiles} bài ${dry ? "sẽ được cập nhật (chạy thử)" : "đã cập nhật"}.`);
