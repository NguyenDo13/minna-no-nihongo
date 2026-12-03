const fs = require("fs"), path = require("path"), vm = require("vm");
const { assemble } = require("../assets/loader.js");

/* JSON dễ đọc: mảng/đối tượng toàn giá trị đơn giản nằm gọn trên một dòng (nếu vừa), còn lại mỗi phần tử một dòng */
const LIM = 100;
const prim = x => x === null || typeof x !== "object";
function fmt(v, ind = "") {
  if (prim(v)) return JSON.stringify(v);
  const arr = Array.isArray(v), keys = arr ? null : Object.keys(v);
  if (arr ? !v.length : !keys.length) return arr ? "[]" : "{}";
  if (arr ? v.every(prim) : keys.every(k => prim(v[k]))) {
    const s = arr ? "[" + v.map(x => JSON.stringify(x)).join(", ") + "]"
                  : "{ " + keys.map(k => JSON.stringify(k) + ": " + JSON.stringify(v[k])).join(", ") + " }";
    if ((ind + s).length <= LIM) return s;
  }
  const ni = ind + "  ";
  const parts = arr ? v.map(x => ni + fmt(x, ni)) : keys.map(k => ni + JSON.stringify(k) + ": " + fmt(v[k], ni));
  return (arr ? "[" : "{") + "\n" + parts.join(",\n") + "\n" + ind + (arr ? "]" : "}");
}

/* HTML: chỉ xuống dòng và thụt lề ở ranh giới thẻ khối, không đụng vào nội dung bên trong dòng */
const BLOCK = /^(div|p|h[1-6]|table|thead|tbody|tfoot|tr|ul|ol|li|section|details|summary)$/i;
function fmtHtml(src) {
  const toks = src.match(/<!--[\s\S]*?-->|<[^>]*>|[^<]+/g) || [];
  const info = toks.map(t => { const m = /^<(\/?)([a-zA-Z][a-zA-Z0-9]*)/.exec(t); return m && BLOCK.test(m[2]) ? { close: !!m[1], self: /\/>$/.test(t) } : null; });
  let out = "", depth = 0; const stack = [];
  const nl = () => { out = out.replace(/[ \t]+$/, ""); if (out && !out.endsWith("\n")) out += "\n"; out += "  ".repeat(depth); };
  toks.forEach((t, i) => {
    const b = info[i];
    if (b && !b.close) { if (stack.length) stack[stack.length - 1].blk = true; nl(); out += t; if (!b.self) { stack.push({ blk: false }); depth++; } }
    else if (b) { const s = stack.pop() || { blk: false }; depth = Math.max(0, depth - 1); if (s.blk) nl(); out += t; }
    else { let x = t; if (info[i - 1]) x = x.replace(/^\s+/, ""); if (info[i + 1]) x = x.replace(/\s+$/, ""); out += x; }
  });
  return out.trim() + "\n";
}
const normHtml = s => String(s).replace(/\s*(<\/?(?:div|p|h[1-6]|table|thead|tbody|tfoot|tr|ul|ol|li|section|details|summary)\b[^>]*>)\s*/gi, "$1").trim();

/* Đọc bài: ưu tiên bai-N/data/ (JSON), nếu không có thì data.js cũ. Trả về các biến toàn cục của bài */
function readJson(file, optional) {
  if (!fs.existsSync(file)) { if (optional) return null; throw new Error("Thiếu " + file); }
  try { return JSON.parse(fs.readFileSync(file, "utf8")); } catch (e) { throw new Error(file + ": " + e.message); }
}
function readNew(dir) {
  const d = path.join(dir, "data"), lesson = readJson(path.join(d, "lesson.json")), f = { lesson, extra: {} };
  f.vocab = readJson(path.join(d, "vocab.json")); f.quiz = readJson(path.join(d, "quiz.json"));
  f.shadowing = readJson(path.join(d, "shadowing.json")); f.globals = readJson(path.join(d, "globals.json"), true);
  f.mondai = readJson(path.join(d, "mondai.json"), true);
  f.gram = fs.readFileSync(path.join(d, "grammar.html"), "utf8");
  (lesson.extra || []).forEach(e => { f.extra[e.id] = fs.readFileSync(path.join(d, e.file), "utf8"); });
  return assemble(f);
}
const KNOWN = ["LESSON", "V", "G", "Q", "AU", "SG", "KS", "KT"];
const MYSLOT = /\s*<div class="my">\s*<!--[\s\S]*?-->\s*<\/div>/g;   // ô "Của tôi" còn trống (do migrate thêm)
const stripSlots = s => String(s).replace(MYSLOT, "");
function readLegacy(dir) {
  const c = {}; vm.createContext(c);
  vm.runInContext(fs.readFileSync(path.join(dir, "data.js"), "utf8"), c);
  return c;
}
const isNew = dir => fs.existsSync(path.join(dir, "data", "lesson.json"));
const read = dir => isNew(dir) ? readNew(dir) : readLegacy(dir);

const stable = v => JSON.stringify(v, (k, x) => x && typeof x === "object" && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort().map(y => [y, x[y]])) : x);

/* So bản cũ (data.js) với bản mới (data/): trả về danh sách điểm khác */
function diff(a, b) {
  const bad = [];
  for (const k of ["V", "G", "Q", "KS", "KT", "AU"]) if (stable(a[k]) !== stable(b[k])) bad.push(k);
  const sg = o => { const r = {}; for (const t of a.KT) r[t[0]] = (o.SG || {})[t[0]] || []; return r; };
  if (stable(sg(a)) !== stable(sg(b))) bad.push("SG");
  const la = a.LESSON, lb = b.LESSON, strip = L => { const x = Object.assign({}, L); delete x.gram; delete x.extra; return x; };
  if (stable(strip(la)) !== stable(strip(lb))) bad.push("LESSON.meta");
  if (normHtml(la.gram) !== normHtml(stripSlots(lb.gram))) bad.push("LESSON.gram");
  const ea = la.extra || [], eb = lb.extra || [];
  if (ea.length !== eb.length || ea.some((e, i) => e.id !== eb[i].id || e.label !== eb[i].label || normHtml(e.html) !== normHtml(eb[i].html))) bad.push("LESSON.extra");
  const others = Object.keys(a).filter(k => !KNOWN.includes(k) && !["VX", "MONDAI"].includes(k));
  for (const k of others) if (stable(a[k]) !== stable(b[k])) bad.push(k);
  return bad;
}

const lessonDirs = root => fs.readdirSync(root).filter(n => /^bai-\d+$/.test(n) && fs.statSync(path.join(root, n)).isDirectory())
  .sort((x, y) => +x.slice(4) - +y.slice(4)).map(n => path.join(root, n));

/* Thêm ô "Của tôi" (trống) vào cuối mỗi thẻ ngữ pháp của grammar.html đã định dạng */
function addSlots(h) {
  const out = []; let card = false;
  for (const l of h.split("\n")) {
    if (/^<div class="card">/.test(l) && !/<\/div>$/.test(l)) card = true;
    if (l === "</div>" && card) { out.push('  <div class="my"><!-- Ghi chú / ví dụ của bạn cho mẫu này --></div>'); card = false; }
    out.push(l);
  }
  return out.join("\n");
}

module.exports = { addSlots, fmt, fmtHtml, normHtml, read, readNew, readLegacy, isNew, diff, lessonDirs, KNOWN };
