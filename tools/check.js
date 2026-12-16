#!/usr/bin/env node
/* Kiểm tra mọi bài và in bảng tình trạng.
   node tools/check.js            kiểm tra tất cả bài-N
   node tools/check.js 32 40      chỉ kiểm tra vài bài
   Thoát mã 1 nếu có LỖI (cảnh báo thiếu mp3/SG/video không tính là lỗi). */
const fs = require("fs"), path = require("path");
const { read, isNew, lessonDirs } = require("./lib.js");

const root = path.resolve(__dirname, "..");
const want = process.argv.slice(2).filter(a => /^\d+$/.test(a)).map(Number);
const dirs = lessonDirs(root).filter(d => !want.length || want.includes(+path.basename(d).slice(4)));
let errors = 0;
const rows = [];

for (const dir of dirs) {
  const name = path.basename(dir), err = [], info = {};
  let c;
  try { c = read(dir); } catch (e) { console.log("✗ " + name + ": " + e.message); errors++; continue; }
  const V = c.V || [], G = c.G || {}, L = c.LESSON || {};
  const ks = V.map(v => v[1]), dup = [...new Set(ks.filter((k, i) => ks.indexOf(k) !== i))];
  if (dup.length) err.push("trùng khóa kana: " + dup.join("、"));
  const badV = V.filter(v => v.length !== 4 || !G[v[0]]).map(v => v[1]);
  if (badV.length) err.push("từ thiếu phần/nhóm lạ: " + badV.join("、"));
  const gram = L.gram || "", cards = (gram.match(/class="card"/g) || []).length, fm = (gram.match(/class="fm[ "]/g) || []).length;
  if (cards !== fm) err.push("thẻ ngữ pháp " + cards + " ≠ công thức .fm " + fm);
  for (const k of Object.keys(c.AU || {})) if (!c.KS[k] || !c.KT.find(t => t[0] === k)) err.push("AU '" + k + "' không khớp KS/KT");
  (c.Q || []).forEach((q, i) => { if (!(q[2] >= 0 && q[2] < q[1].length)) err.push("quiz câu " + (i + 1) + ": đáp án ngoài phạm vi"); });
  const pos = (c.Q || []).map(q => q[2]);
  if (pos.length > 2 && new Set(pos).size === 1) err.push("quiz: đáp án luôn ở vị trí " + pos[0]);
  const slots = (gram.match(/<div class="my">/g) || []).length, emptySlots = (gram.match(/<div class="my"><!--[\s\S]*?--><\/div>/g) || []).length;
  if (isNew(dir) && slots !== cards) err.push("ngữ pháp: " + cards + " thẻ nhưng " + slots + " ô 'Của tôi' (mỗi thẻ cần một <div class=\"my\">)");
  const vnotes = Object.keys(c.VX || {}).length, gnotes = slots - emptySlots;
  const M = c.MONDAI;
  if (M) (M.sections || []).forEach(s => (s.questions || []).forEach((q, i) => { if (q.choices && !(q.answer >= 0 && q.answer < q.choices.length)) err.push("mondai " + s.title + " câu " + (i + 1) + ": đáp án ngoài phạm vi"); }));

  if (M) (M.sections || []).forEach(s => { if (s.audio && !fs.existsSync(path.join(dir, s.audio))) console.log("⚠ " + name + ": mondai '" + s.title + "' thiếu file " + s.audio); });
  if (L.kotoba && !fs.existsSync(path.join(dir, L.kotoba))) console.log("⚠ " + name + ": lesson.json bật nút kotoba nhưng thiếu file " + L.kotoba);
  const audio = Object.values(c.AU || {}), mp3 = audio.filter(a => fs.existsSync(path.join(dir, a))).length;
  const sg = Object.keys(c.KS || {}).filter(k => ((c.SG || {})[k] || []).length).length;
  rows.push({
    bài: name.slice(4), dạng: isNew(dir) ? "JSON" : "data.js", từ: V.length, quiz: (c.Q || []).length,
    mp3: mp3 + "/" + audio.length, SG: sg + "/" + Object.keys(c.KS || {}).length,
    video: (L.video && L.video.drive ? "D" : "-") + (L.video && L.video.youtube ? "Y" : "-"),
    "ghi chú từ": vnotes, "ghi chú NP": gnotes, mondai: M ? (M.sections || []).length : 0, lỗi: err.length
  });
  err.forEach(e => console.log("✗ " + name + ": " + e));
  errors += err.length;
}
if (rows.length) { console.log("\n(video: D = Drive, Y = YouTube; mp3 và SG: số bộ có / tổng số bộ)"); console.table(rows); }
console.log(errors ? "Có " + errors + " lỗi." : "Không có lỗi nào trong " + dirs.length + " bài.");
process.exit(errors ? 1 : 0);
