#!/usr/bin/env node
/* Bật nút "Nghe từ vựng" cho những bài có file audio/kotoba.mp3, gỡ nút ở bài không có file.
   Công cụ chỉ thêm hoặc xóa một dòng "kotoba" trong bai-N/data/lesson.json, phần còn lại của file giữ nguyên.
     node tools/add-kotoba.js            quét mọi bài, ghi thay đổi
     node tools/add-kotoba.js 32 40      chỉ các bài này
     node tools/add-kotoba.js --dry      chỉ báo cáo, không ghi gì
   Bài chưa chuyển sang định dạng data/ (còn data.js) bị bỏ qua: chạy tools/migrate.js trước. */
const fs = require("fs"), path = require("path");
const { lessonDirs, isNew, fmt } = require("./lib.js");

const root = path.resolve(__dirname, "..");
const args = process.argv.slice(2), dry = args.includes("--dry");
const want = args.filter(a => /^\d+$/.test(a)).map(Number);
const FILE = "kotoba.mp3", REL = "audio/" + FILE;
const stable = v => JSON.stringify(v, (k, x) => x && typeof x === "object" && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort().map(y => [y, x[y]])) : x);

/* Bật/tắt trường "kotoba" bằng cách sửa đúng một dòng; nếu kết quả không đúng ý thì viết lại cả file bằng fmt() */
function setField(file, on) {
  const text = fs.readFileSync(file, "utf8"), obj = JSON.parse(text), has = obj.kotoba !== undefined;
  if (on && obj.kotoba === REL) return "đã bật từ trước";
  if (!on && !has) return "không có nút";
  const want = Object.assign({}, obj); if (on) want.kotoba = REL; else delete want.kotoba;
  let out = null;
  if (on && !has) out = text.replace(/^(\s*\{[ \t]*)(\r?\n)/, (m, a, nl) => a + nl + '  "kotoba": "' + REL + '",' + nl);
  else if (on) out = text.replace(/("kotoba"\s*:\s*)"[^"]*"/, '$1"' + REL + '"');
  else out = text.replace(/^[ \t]*"kotoba"\s*:[^\r\n]*\r?\n/m, "");
  let ok = false; try { ok = stable(JSON.parse(out)) === stable(want); } catch (e) {}
  if (!ok) out = fmt(want) + "\n";
  if (!dry) fs.writeFileSync(file, out);
  return on ? (has ? "đã đổi đường dẫn" : "đã bật nút") : "đã gỡ nút";
}

const rows = []; let warn = 0, changed = 0;
for (const dir of lessonDirs(root)) {
  const n = +path.basename(dir).slice(4);
  if (want.length && !want.includes(n)) continue;
  const adir = path.join(dir, "audio"), names = fs.existsSync(adir) ? fs.readdirSync(adir) : [];
  const exact = names.includes(FILE), near = names.find(x => x.toLowerCase() === FILE && x !== FILE) || names.find(x => /^kotoba\./i.test(x) && x !== FILE);
  const size = exact ? fs.statSync(path.join(adir, FILE)).size : 0;
  const row = { bài: n, "kotoba.mp3": exact ? (size / 1048576).toFixed(1) + " MB" : "-", "kết quả": "" };
  if (!isNew(dir)) { row["kết quả"] = "bỏ qua (chưa migrate, còn data.js)"; if (exact) { row["kết quả"] += ", có file"; warn++; } rows.push(row); continue; }
  const lf = path.join(dir, "data", "lesson.json");
  try { row["kết quả"] = setField(lf, exact); if (/đã (bật nút|gỡ nút|đổi)/.test(row["kết quả"])) changed++; }
  catch (e) { row["kết quả"] = "LỖI: " + e.message; warn++; }
  if (!exact && near) { row["kết quả"] += `  ⚠ có "${near}" nhưng tên phải đúng là ${FILE} (GitHub Pages phân biệt hoa/thường)`; warn++; }
  if (exact && size > 50 * 1048576) { row["kết quả"] += "  ⚠ file lớn hơn 50 MB"; warn++; }
  rows.push(row);
}
if (!rows.length) { console.log("Không tìm thấy bài nào."); process.exit(0); }
console.table(rows);
const on = rows.filter(r => r["kotoba.mp3"] !== "-").length;
console.log(`${rows.length} bài: ${on} bài có kotoba.mp3, ${changed} bài ${dry ? "sẽ thay đổi (chạy thử, chưa ghi)" : "đã thay đổi"}${warn ? ", " + warn + " cảnh báo" : ""}.`);
