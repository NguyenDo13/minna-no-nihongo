#!/usr/bin/env node
/* Gộp cột kanji/kana của từ vựng ở MỌI bài (cả bài cũ data.js lẫn bài mới data/) thành assets/dict.json,
   để tooltip romaji đọc được chữ Hán trong ví dụ ngữ pháp (vốn không có furigana).
   Chạy lại mỗi khi thêm bài hoặc sửa từ vựng:   node tools/build-dict.js
   Cuối cùng in báo cáo: bao nhiêu chữ Hán trong ví dụ ngữ pháp đã có cách đọc, và những từ còn thiếu. */
const fs = require("fs"), path = require("path");
const { read, lessonDirs, fmt } = require("./lib.js");
const R = require("../assets/romaji.js");

const root = path.resolve(__dirname, "..");
const dirs = lessonDirs(root), lessons = [], entries = [];
for (const dir of dirs) {
  try { const c = read(dir); lessons.push({ name: path.basename(dir), c }); (c.V || []).forEach(v => entries.push([v[2], v[1]])); }
  catch (e) { console.log("⚠ bỏ qua " + path.basename(dir) + ": " + e.message); }
}
const d = R.buildDict(entries);
const sort = o => Object.fromEntries(Object.keys(o).sort().map(k => [k, o[k]]));
fs.writeFileSync(path.join(root, "assets", "dict.json"), fmt({ words: sort(d.words), stems: sort(d.stems) }) + "\n");
console.log("Đã ghi assets/dict.json từ " + lessons.length + " bài: " + Object.keys(d.words).length + " từ, " + Object.keys(d.stems).length + " gốc từ (có okurigana).");
if (d.dropped.length) console.log("Bỏ " + d.dropped.length + " khóa có nhiều cách đọc khác nhau (để không đọc sai): " + d.dropped.join("、"));

/* Báo cáo độ phủ trên các ví dụ ngữ pháp */
const full = R.merge(null, d), miss = {};
let kanji = 0, unknown = 0, examples = 0;
for (const { c } of lessons) {
  const own = R.merge(full, R.buildDict((c.V || []).map(v => [v[2], v[1]])));
  const re = /<div class="ex">\s*<div class="jp">([\s\S]*?)<\/div>/g; let m;
  while ((m = re.exec((c.LESSON && c.LESSON.gram) || ""))) {
    const r = R.describe(m[1], own); examples++; kanji += r.kanjiChars;
    for (const u of r.missing) { unknown += u.length; miss[u] = (miss[u] || 0) + 1; }
  }
}
const covered = kanji - unknown;
console.log("\nVí dụ ngữ pháp: " + examples + " câu, " + kanji + " chữ Hán. Đã có cách đọc: " + covered + " (" + (kanji ? Math.round(covered / kanji * 100) : 100) + "%).");
const top = Object.entries(miss).sort((a, b) => b[1] - a[1]).slice(0, 40);
if (top.length) console.log("Chữ Hán còn thiếu cách đọc (nhiều nhất trước):\n  " + top.map(([k, n]) => k + (n > 1 ? "×" + n : "")).join("  "));
console.log("\nChữ Hán còn thiếu sẽ hiện trong tooltip dạng ‹字›. Muốn đọc đúng: thêm furigana vào ví dụ (<ruby>字<rt>じ</rt></ruby>) hoặc thêm từ đó vào từ vựng.");
