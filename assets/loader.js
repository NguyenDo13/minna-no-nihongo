/* Nạp dữ liệu bài học từ bai-N/data/*.json rồi chạy app.js.
   - Bài nào chưa có data/lesson.json thì vẫn chạy bằng data.js cũ (chuyển dần từng bài được).
   - Cùng file này được tools/*.js dùng lại (hàm assemble) để kiểm tra dữ liệu. */
(function () {
  function assemble(f) {
    var m = f.lesson, L = {}, k, out = {};
    for (k in m) if (k !== "extra") L[k] = m[k];
    L.gram = f.gram;
    if (m.extra) L.extra = m.extra.map(function (e) { return { id: e.id, label: e.label, html: f.extra[e.id] }; });
    out.LESSON = L;
    out.G = {};
    for (k in f.vocab.groups) out.G[k] = [f.vocab.groups[k].name, f.vocab.groups[k].hue];
    out.V = f.vocab.words.map(function (w) { return [w.g, w.kana, w.kanji, w.vi]; });
    out.VX = {};
    f.vocab.words.forEach(function (w) { if (w.hv || w.tr || w.note || (w.ex && w.ex.length)) out.VX[w.kana] = { hv: w.hv || "", tr: w.tr || "", note: w.note || "", ex: w.ex || [] }; });
    out.Q = (f.quiz || []).map(function (q) { return [q.q, q.choices, q.answer, q.why]; });
    out.AU = {}; out.SG = {}; out.KS = {}; out.KT = [];
    f.shadowing.tabs.forEach(function (t) {
      out.KT.push([t.id, t.label]);
      out.KS[t.id] = { t: t.title, l: t.lines.map(function (x) { return [x.who, x.jp, x.vi]; }) };
      out.AU[t.id] = t.audio;
      out.SG[t.id] = t.segments || [];
    });
    for (k in (f.globals || {})) out[k] = f.globals[k];
    out.MONDAI = f.mondai || null;
    return out;
  }

  if (typeof module !== "undefined" && module.exports) { module.exports = { assemble: assemble }; return; }

  /* Một số máy chủ (npx serve, cleanUrls…) mở trang ở /bai-32 thay vì /bai-32/. Khi đó mọi đường dẫn tương đối
     (data/, audio/, ../assets/) bị tính từ thư mục cha và hỏng. Đặt <base> để chúng luôn tính từ thư mục bài. */
  (function () {
    var p = location.pathname;
    if (/\/$/.test(p) || /\.[A-Za-z0-9]+$/.test(p)) return;
    var b = document.createElement("base");
    b.href = p + "/";
    document.head.insertBefore(b, document.head.firstChild);
  })();
  var BASE = "data/";
  function fail(msg, hint) {
    document.getElementById("app").innerHTML =
      '<div style="max-width:720px;margin:40px auto;padding:0 16px;font:16px/1.6 system-ui,sans-serif;color:#c0392b">' +
      "<h2>Không đọc được dữ liệu bài học</h2><p><b>" + msg + "</b></p>" + (hint ? "<p>" + hint + "</p>" : "") + "</div>";
  }
  function text(name) {
    return fetch(BASE + name, { cache: "no-cache" }).then(function (r) {
      if (r.status === 404) return null;
      if (!r.ok) throw new Error("data/" + name + ": lỗi tải (" + r.status + ")");
      return r.text();
    });
  }
  function json(name, t) {
    if (t === null) return null;
    try { return JSON.parse(t); } catch (e) { throw new Error("data/" + name + ": sai cú pháp JSON. " + e.message); }
  }
  function script(src) {
    return new Promise(function (ok, no) {
      var s = document.createElement("script");
      s.src = src; s.onload = ok; s.onerror = function () { no(new Error("Không tải được " + src)); };
      document.body.appendChild(s);
    });
  }

  text("lesson.json").then(function (lt) {
    if (lt === null) return script("data.js").then(function () { return script("../assets/app.js"); }).then(function () { return script("../assets/romaji.js"); }, function () {
      throw new Error("Không tìm thấy data/lesson.json (và cũng không có data.js) tại " + new URL(BASE, location.href).href + ". Hãy kiểm tra thư mục data/ đã nằm trong bai-N, đã được commit và đã được deploy chưa.");
    });
    var lesson = json("lesson.json", lt), ids = (lesson.extra || []).map(function (e) { return e.file; });
    var names = ["vocab.json", "grammar.html", "quiz.json", "shadowing.json", "globals.json", "mondai.json"].concat(ids);
    return Promise.all(names.map(text)).then(function (r) {
      ["vocab.json", "grammar.html", "quiz.json", "shadowing.json"].forEach(function (n, i) {
        if (r[i] === null) throw new Error("Thiếu file data/" + n);
      });
      var f = {
        lesson: lesson, vocab: json("vocab.json", r[0]), gram: r[1], quiz: json("quiz.json", r[2]),
        shadowing: json("shadowing.json", r[3]), globals: json("globals.json", r[4]),
        mondai: json("mondai.json", r[5]), extra: {}
      };
      (lesson.extra || []).forEach(function (e, i) {
        if (r[6 + i] === null) throw new Error("Thiếu file data/" + e.file);
        f.extra[e.id] = r[6 + i];
      });
      var g = assemble(f);
      for (var k in g) window[k] = g[k];
      return script("../assets/app.js").then(function () { return script("../assets/romaji.js"); });
    });
  }).catch(function (e) {
    var local = e instanceof TypeError || (location.protocol === "file:" && !/JSON|Thiếu/.test(e.message));
    fail(e.message, local ? "Trang này đọc dữ liệu bằng fetch nên không mở trực tiếp bằng file://. Hãy chạy qua máy chủ cục bộ (VS Code: Live Server, hoặc <code>npx serve</code> trong thư mục repo) hoặc mở bản GitHub Pages." : "");
  });
})();
