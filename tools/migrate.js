#!/usr/bin/env node
/* Chuyển bài cũ (data.js một dòng) sang định dạng mới (bai-N/data/*.json, *.html).
   Dùng:  node tools/migrate.js 32          chuyển bài 32
          node tools/migrate.js 28 32 40    chuyển nhiều bài
          node tools/migrate.js --all       chuyển mọi bài còn dùng data.js
   Thêm --remove-old để xóa data.js cũ sau khi kiểm tra khớp 100% (git vẫn giữ lịch sử). */
const fs = require("fs"), path = require("path");
const { addSlots, fmt, fmtHtml, readLegacy, readNew, diff, lessonDirs, KNOWN } = require("./lib.js");

const root = path.resolve(__dirname, "..");
const args = process.argv.slice(2), rm = args.includes("--remove-old");
let dirs = args.includes("--all") ? lessonDirs(root).filter(d => !fs.existsSync(path.join(d, "data", "lesson.json")) && fs.existsSync(path.join(d, "data.js")))
  : args.filter(a => /^\d+$/.test(a)).map(n => path.join(root, "bai-" + n));
if (!dirs.length) { console.log("Không có bài nào cần chuyển. Ví dụ: node tools/migrate.js 32"); process.exit(0); }

function convert(dir) {
  const c = readLegacy(dir), L = c.LESSON, d = path.join(dir, "data"), files = {};
  const meta = {}; for (const k in L) if (k !== "gram" && k !== "extra") meta[k] = L[k];
  if (L.extra) meta.extra = L.extra.map(e => ({ id: e.id, label: e.label, file: "extra-" + e.id + ".html" }));
  files["lesson.json"] = fmt(meta);
  const groups = {}; for (const k in c.G) groups[k] = { name: c.G[k][0], hue: c.G[k][1] };
  files["vocab.json"] = fmt({ groups, words: c.V.map(v => ({ g: v[0], kana: v[1], kanji: v[2], vi: v[3] })) });
  files["grammar.html"] = addSlots(fmtHtml(L.gram));
  (L.extra || []).forEach(e => { files["extra-" + e.id + ".html"] = fmtHtml(e.html); });
  files["quiz.json"] = fmt(c.Q.map(q => ({ q: q[0], choices: q[1], answer: q[2], why: q[3] })));
  files["shadowing.json"] = fmt({ tabs: c.KT.map(t => ({
    id: t[0], label: t[1], title: c.KS[t[0]].t, audio: c.AU[t[0]],
    segments: (c.SG || {})[t[0]] || [], lines: c.KS[t[0]].l.map(x => ({ who: x[0], jp: x[1], vi: x[2] })) })) });
  const extra = {}; for (const k of Object.keys(c).filter(k => /^[A-Za-z_$][\w$]*$/.test(k) && !KNOWN.includes(k) && typeof c[k] !== "function")) extra[k] = c[k];
  if (Object.keys(extra).length) files["globals.json"] = fmt(extra);
  fs.mkdirSync(d, { recursive: true });
  for (const n in files) fs.writeFileSync(path.join(d, n), files[n].endsWith("\n") ? files[n] : files[n] + "\n");
  return c;
}

let failed = 0;
for (const dir of dirs) {
  const name = path.basename(dir);
  try {
    const old = convert(dir), bad = diff(old, readNew(dir));
    if (bad.length) { failed++; console.log("✗ " + name + ": KHÔNG khớp ở " + bad.join(", ") + " (đã giữ data.js cũ, hãy xem lại)"); continue; }
    const ih = path.join(dir, "index.html");
    if (fs.existsSync(ih)) {
      const h = fs.readFileSync(ih, "utf8"), n = h.replace(/<script src="data\.js"><\/script>\s*<script src="\.\.\/assets\/app\.js"><\/script>/, '<script src="../assets/loader.js"></script>');
      if (n === h && !h.includes("loader.js")) console.log("  ! " + name + "/index.html: không tìm thấy hai thẻ script cũ, hãy sửa tay thành <script src=\"../assets/loader.js\"></script>");
      else fs.writeFileSync(ih, n);
    }
    if (rm) fs.unlinkSync(path.join(dir, "data.js"));
    console.log("✓ " + name + ": " + old.V.length + " từ, " + old.Q.length + " câu quiz, " + old.KT.length + " bộ shadowing" + (rm ? " (đã xóa data.js)" : ""));
  } catch (e) { failed++; console.log("✗ " + name + ": " + e.message); }
}
process.exit(failed ? 1 : 0);
