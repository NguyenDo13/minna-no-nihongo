#!/usr/bin/env node
/* Chép file "NN 第N課 ことば Kotoba.mp3" từ thư mục giáo trình (Google Drive) về bai-N/audio/kotoba.mp3 của dự án.
     node tools/copy-kotoba.js              chép mọi bài tìm thấy
     node tools/copy-kotoba.js 26 27        chỉ các bài này
     node tools/copy-kotoba.js --dry        xem trước, không chép gì
     node tools/copy-kotoba.js --force      ghi đè khi file đích đã có nhưng khác nội dung
     node tools/copy-kotoba.js --enable     chép xong thì chạy luôn tools/add-kotoba.js để bật nút nghe
     node tools/copy-kotoba.js --src "<thư mục nguồn>" --dest "<thư mục dự án>"
   Mặc định: nguồn là thư mục Audio Sách Honsatsu trên ổ G:, đích là thư mục dự án chứa tools/ này.
   Tên file được nhận bằng số bài trong "第N課" và từ "ことば/Kotoba", không phụ thuộc số thứ tự đầu tên (01, 09, 17...)
   và không phụ thuộc số viết toàn chiều rộng (２６) hay nửa chiều rộng (26). */
const fs = require("fs"), path = require("path"), crypto = require("crypto"), cp = require("child_process");

const DEFAULT_SRC = String.raw`G:\.shortcut-targets-by-id\1lAGO_CjahLgsnJbQsKCS_GRKX3W3xBBE\N4L18\1. Giáo trình học\Audio Sách Honsatsu (Kotoba, Kaiwa, Renshu, Mondai)`;
const DEFAULT_DEST = path.resolve(__dirname, "..");
const OUT_NAME = "kotoba.mp3";

/* ---- tham số dòng lệnh ---- */
const argv = process.argv.slice(2), flags = new Set(), opts = {}, lessons = [];
for (let i = 0; i < argv.length; i++) {
  const a = argv[i], m = /^--(src|dest)(?:=(.*))?$/.exec(a);
  if (m) { opts[m[1]] = m[2] !== undefined ? m[2] : argv[++i]; }
  else if (a.startsWith("--")) flags.add(a.slice(2));
  else if (/^\d+$/.test(a)) lessons.push(+a);
  else { console.log("Không hiểu tham số: " + a); process.exit(1); }
}
const SRC = path.resolve(opts.src || DEFAULT_SRC), DEST = path.resolve(opts.dest || DEFAULT_DEST);
const dry = flags.has("dry"), force = flags.has("force"), enable = flags.has("enable");

/* ---- kiểm tra thư mục ---- */
const isDir = p => { try { return fs.statSync(p).isDirectory(); } catch (e) { return false; } };
if (!isDir(SRC)) {
  console.log("Không thấy thư mục nguồn:\n  " + SRC +
    "\nHãy kiểm tra: ứng dụng Google Drive đang chạy và ổ G: đã kết nối; thư mục đã được đồng bộ về máy (không để ở chế độ chỉ-trực-tuyến);" +
    "\nhoặc chỉ đường dẫn khác bằng --src \"<thư mục>\".");
  process.exit(1);
}
if (!isDir(DEST) || !(isDir(path.join(DEST, "assets")) || fs.readdirSync(DEST).some(n => /^bai-\d+$/.test(n)))) {
  console.log("Thư mục đích không giống thư mục dự án (không có assets/ hoặc bai-N/):\n  " + DEST + "\nDùng --dest \"<thư mục dự án>\" nếu cần.");
  process.exit(1);
}

/* ---- quét nguồn (tối đa 3 cấp thư mục) ---- */
const nfkc = s => s.normalize("NFKC");
function walk(dir, depth, out) {
  let ents; try { ents = fs.readdirSync(dir, { withFileTypes: true }); } catch (e) { console.log("⚠ không đọc được " + dir + ": " + e.message); return out; }
  for (const e of ents) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) { if (depth < 3) walk(full, depth + 1, out); }
    else if (/\.mp3$/i.test(e.name)) out.push(full);
  }
  return out;
}
const files = walk(SRC, 0, []);

/* Các bài dự kiến, lấy từ tên thư mục con, ví dụ "第２６～３０課 …" → 26..30 */
const expected = new Set();
for (const e of fs.readdirSync(SRC, { withFileTypes: true })) {
  if (!e.isDirectory()) continue;
  const m = /第\s*(\d+)\s*[~〜\-–]\s*(\d+)\s*課/.exec(nfkc(e.name));
  if (m) for (let n = +m[1]; n <= +m[2]; n++) expected.add(n);
}

/* Tìm file Kotoba của từng bài */
const strict = /^\d+\s*第(\d+)課\s*ことば\s*Kotoba\.mp3$/i;       // đúng mẫu "01 第26課 ことば Kotoba.mp3"
const loose = n => /ことば|言葉|kotoba/i.test(n);
const found = {};   // bài → { strict: [...], loose: [...] }
for (const f of files) {
  const base = nfkc(path.basename(f)), lm = /第\s*(\d+)\s*課/.exec(base);
  if (!lm || !loose(base)) continue;
  const n = +lm[1], slot = found[n] || (found[n] = { strict: [], loose: [] });
  (strict.test(base) ? slot.strict : slot.loose).push(f);
}

/* ---- chép ---- */
function sha1(file) { return crypto.createHash("sha1").update(fs.readFileSync(file)).digest("hex"); }
const mb = b => (b / 1048576).toFixed(1) + " MB";
const rows = []; let copied = 0, problems = 0;
const nums = [...new Set([...Object.keys(found).map(Number), ...expected])].sort((a, b) => a - b).filter(n => !lessons.length || lessons.includes(n));
if (!nums.length) { console.log("Không có bài nào để xử lý."); process.exit(0); }

for (const n of nums) {
  const row = { bài: n, "nguồn (số thứ tự đầu tên)": "-", dung_lượng: "-", "kết quả": "" };
  const slot = found[n], cand = slot ? (slot.strict.length ? slot.strict : slot.loose) : [];
  if (!cand.length) { row["kết quả"] = "⚠ không thấy file Kotoba trong nguồn"; problems++; rows.push(row); continue; }
  if (cand.length > 1) { row["kết quả"] = "⚠ có " + cand.length + " file khớp, bỏ qua: " + cand.map(f => path.basename(f)).join(" | "); problems++; rows.push(row); continue; }
  const src = cand[0], st = fs.statSync(src), extra = slot.strict.length ? slot.loose.length : 0;
  const note = extra ? "  (bỏ qua " + extra + " file tên gần giống: " + slot.loose.map(f => path.basename(f)).join(" | ") + ")" : "";
  row["nguồn (số thứ tự đầu tên)"] = (/^\s*(\d+)/.exec(path.basename(src)) || [, "?"])[1]; row.dung_lượng = mb(st.size);
  const lessonDir = path.join(DEST, "bai-" + n);
  if (!isDir(lessonDir)) { row["kết quả"] = "⚠ dự án chưa có thư mục bai-" + n + " (không tự tạo)" + note; problems++; rows.push(row); continue; }
  const dst = path.join(lessonDir, "audio", OUT_NAME);
  let status = "chép mới";
  if (fs.existsSync(dst)) {
    const ds = fs.statSync(dst);
    if (ds.size === st.size && sha1(dst) === sha1(src)) { row["kết quả"] = "đã có, giống nhau" + note; rows.push(row); continue; }
    if (!force) { row["kết quả"] = "⚠ đã có file KHÁC nội dung (dùng --force để ghi đè)" + note; problems++; rows.push(row); continue; }
    status = "ghi đè";
  }
  if (dry) { row["kết quả"] = "(chạy thử) sẽ " + status + note; rows.push(row); continue; }
  try {
    fs.mkdirSync(path.dirname(dst), { recursive: true });
    const tmp = dst + ".tmp"; fs.copyFileSync(src, tmp);           // chép ra file tạm rồi mới đổi tên: không để lại file dở nếu bị ngắt
    if (fs.statSync(tmp).size !== st.size) { fs.unlinkSync(tmp); throw new Error("kích thước sau khi chép không khớp"); }
    fs.renameSync(tmp, dst);
    row["kết quả"] = "đã " + status + note; copied++;
  } catch (e) { row["kết quả"] = "LỖI: " + e.message; problems++; }
  rows.push(row);
}

console.log("Nguồn: " + SRC + "\nĐích:  " + DEST + (dry ? "\n(chạy thử, chưa chép gì)" : ""));
console.table(rows);
console.log(`${rows.length} bài: ${copied} đã chép${problems ? ", " + problems + " cần xem lại" : ""}.`);

if (enable && !dry) {
  console.log("\nBật nút nghe từ vựng:");
  const tool = path.join(DEST, "tools", "add-kotoba.js");
  if (!fs.existsSync(tool)) { console.log("Thư mục đích chưa có tools/add-kotoba.js, hãy chạy công cụ đó trong dự án."); problems++; }
  else { const r = cp.spawnSync(process.execPath, [tool].concat(lessons.map(String)), { stdio: "inherit", cwd: DEST }); if (r.status) problems++; }
} else if (copied && !dry) console.log("\nBước tiếp theo: chạy  node tools/add-kotoba.js  để bật nút nghe trên trang (hoặc chạy lại lệnh này với --enable).");
process.exit(problems ? 2 : 0);
