/* Romaji khi rê chuột (hoặc chạm trên điện thoại) vào chữ tiếng Nhật.
   Không có dữ liệu romaji nào được lưu: cách đọc lấy từ chính nội dung trang rồi chuyển đổi bằng hàm.
   Thứ tự nguồn cách đọc cho mỗi chữ Hán:
     1. furigana có sẵn (<ruby>…<rt>…</rt></ruby>, tức {漢字|かな} trong JSON)
     2. cột kana của từ vựng (thẻ từ, flashcard)
     3. từ điển: từ vựng của bài + assets/dict.json (tạo bằng tools/build-dict.js, có thể chưa có)
     4. không biết: giữ nguyên chữ Hán trong ‹ › để biết là chưa có cách đọc, tuyệt đối không đoán.
   Cùng file này được tools/build-dict.js dùng lại để kiểm tra độ phủ. */
(function (root) {
  "use strict";
  var KANJI = /[\u4e00-\u9fff\u3005\u3006]/;
  var NUM = /[0-9０-９〇一二三四五六七八九十百千万]/;

  /* ---------- kana → romaji (Hepburn, giữ nguyên từng nguyên âm để kiểm tra cách đọc: toukyou, ookii, miraa) ---------- */
  var T = {};
  ("あa いi うu えe おo かka きki くku けke こko さsa しshi すsu せse そso たta ちchi つtsu てte とto なna にni ぬnu ねne のno " +
   "はha ひhi ふfu へhe ほho まma みmi むmu めme もmo やya ゆyu よyo らra りri るru れre ろro わwa ゐi ゑe をo んn " +
   "がga ぎgi ぐgu げge ごgo ざza じji ずzu ぜze ぞzo だda ぢji づzu でde どdo ばba びbi ぶbu べbe ぼbo ぱpa ぴpi ぷpu ぺpe ぽpo " +
   "ゔvu ぁa ぃi ぅu ぇe ぉo ゎwa ゃya ゅyu ょyo ゕka ゖke").split(" ").forEach(function (p) { T[p.charAt(0)] = p.slice(1); });
  var YOON = { "ゃ": "a", "ゅ": "u", "ょ": "o" }, SMALLV = { "ぁ": "a", "ぃ": "i", "ぅ": "u", "ぇ": "e", "ぉ": "o" };
  var CONS = { shi: "sh", chi: "ch", ji: "j", tsu: "ts", fu: "f", vu: "v" };
  var PUNCT = { "。": ".", "、": ",", "，": ",", "．": ".", "？": "?", "！": "!", "…": "…", "・": " ", "「": "“", "『": "“", "」": "”", "』": "”", "（": "(", "）": ")", "〜": "~", "～": "~", "：": ":", "\u3000": " " };

  function norm(s) {
    s = String(s).replace(/[\uff10-\uff19\uff21-\uff3a\uff41-\uff5a]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0xfee0); });
    return s.replace(/[。、，．？！…・「『」』（）〜～：\u3000]/g, function (c) { return PUNCT[c]; });
  }
  function kata2hira(s) { return s.replace(/[\u30a1-\u30f6]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0x60); }); }
  function consOf(b) { return CONS[b] || b.slice(0, -1); }

  function toRomaji(src) {
    var s = kata2hira(norm(src)), out = "", i = 0, gem = false, c, nx, b, r, used;
    function emit(x) {
      if (gem) { gem = false; if (/^ch/.test(x)) x = "t" + x; else if (/^[bcdfghjkmprstvwyz]/.test(x)) x = x.charAt(0) + x; }
      out += x;
    }
    while (i < s.length) {
      c = s.charAt(i); nx = s.charAt(i + 1);
      if (c === "っ") { gem = true; i++; continue; }
      if (c === "ー") { var m = /([aiueo])$/.exec(out); out += m ? m[1] : "-"; i++; continue; }
      if (c === "ん") { emit(/[あいうえおやゆよ]/.test(nx) ? "n'" : "n"); i++; continue; }
      b = T[c];
      if (b === undefined) { gem = false; out += c; i++; continue; }
      r = b; used = 1;
      if (YOON[nx] && b.length > 1) { r = (b === "shi" || b === "chi" || b === "ji") ? consOf(b) + YOON[nx] : consOf(b) + "y" + YOON[nx]; used = 2; }
      else if (SMALLV[nx] && (b === "u" || b.length > 1)) { r = (b === "u" ? "w" : consOf(b)) + SMALLV[nx]; used = 2; }
      else if (c === "は" && !/[\u3041-\u3096ー]/.test(nx)) r = "wa";      // trợ từ は ở cuối cụm: wa
      else if (c === "へ" && !/[\u3041-\u3096ー]/.test(nx)) r = "e";       // trợ từ へ ở cuối cụm: e
      else if (c === "を") r = " o ";                                         // trợ từ を luôn tách riêng: ... o ...
      emit(r); i += used;
    }
    return out.replace(/\s+/g, " ").replace(/ ([.,?!…:;)”])/g, "$1").replace(/([.,?!…:;])(?=[A-Za-z‹“(])/g, "$1 ").trim();
  }

  /* ---------- từ điển chữ Hán → cách đọc ---------- */
  function clean(s) { return String(s || "").replace(/\[[^\]]*\]/g, "").replace(/[～〜\s]/g, ""); }

  /* entries: [[kanji, kana], …] (đúng như cột kanji và kana của từ vựng).
     Từ có okurigana (食べます) cho "gốc" (食→た), gốc chỉ được dùng khi đứng cuối cụm chữ Hán (tránh 食 trong 食堂).
     Một khóa có hai cách đọc khác nhau thì bị bỏ hẳn (thà hiện ‹ › còn hơn đọc sai). */
  function buildDict(entries) {
    var words = {}, stems = {}, seen = {}, bad = {};
    function put(map, k, v) { var id = (map === words ? "w:" : "s:") + k; if (seen[id] === undefined) { seen[id] = v; map[k] = v; } else if (seen[id] !== v) bad[k] = 1; }
    entries.forEach(function (e) {
      var K = clean(e[0]), F = clean(e[1]);
      if (!K || !F || !KANJI.test(K)) return;
      var m = /[\u3041-\u3096\u30a1-\u30faー]+$/.exec(K), tail = m ? m[0] : "";
      if (tail && tail.length < K.length && F.length > tail.length && F.slice(-tail.length) === tail) put(stems, K.slice(0, -tail.length), F.slice(0, -tail.length));
      else put(words, K, F);
    });
    Object.keys(bad).forEach(function (k) { delete words[k]; delete stems[k]; });
    for (var k in words) if (stems[k] !== undefined && stems[k] !== words[k]) { delete words[k]; delete stems[k]; bad[k] = 1; }
    return { words: words, stems: stems, dropped: Object.keys(bad) };
  }
  function merge(a, b) {   // b ghi đè a
    var o = { words: {}, stems: {} }, k;
    [a, b].forEach(function (d) { if (d) { for (k in d.words) o.words[k] = d.words[k]; for (k in d.stems) o.stems[k] = d.stems[k]; } });
    o.maxLen = 1; for (k in o.words) o.maxLen = Math.max(o.maxLen, k.length); for (k in o.stems) o.maxLen = Math.max(o.maxLen, k.length);
    return o;
  }

  /* văn bản (đã bỏ thẻ HTML, furigana đã thay bằng cách đọc) → chuỗi kana; chữ Hán không biết cách đọc giữ trong ‹ › */
  function readKana(t, d) {
    var out = "", run = "", missing = [], i = 0, n = t.length, L, sub, hit, prev, nxt;
    function flush() { if (run) { out += "‹" + run + "›"; missing.push(run); run = ""; } }
    d = d || { words: {}, stems: {}, maxLen: 1 };
    while (i < n) {
      hit = null; prev = t.charAt(i - 1);
      for (L = Math.min(d.maxLen || 1, n - i); L >= 1 && !hit; L--) {
        sub = t.substr(i, L); nxt = t.charAt(i + L);
        if (d.words[sub] !== undefined && !(L === 1 && NUM.test(prev))) hit = [d.words[sub], L];
        else if (d.stems[sub] !== undefined && !KANJI.test(nxt) && !(NUM.test(prev) && !/[\u3041-\u3096]/.test(sub))) hit = [d.stems[sub], L];
      }
      if (hit) { flush(); out += hit[0]; i += hit[1]; }
      else if (KANJI.test(t.charAt(i))) { run += t.charAt(i); i++; }
      else { flush(); out += t.charAt(i); i++; }
    }
    flush();
    return { kana: out, missing: missing };
  }

  function htmlToText(h) {
    h = String(h).replace(/<ruby[^>]*>([\s\S]*?)<\/ruby>/gi, function (m, inner) {
      var rt = /<rt[^>]*>([\s\S]*?)<\/rt>/i.exec(inner); return rt ? rt[1].replace(/<[^>]+>/g, "") : inner;
    });
    return h.replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&");
  }
  function describe(html, d) {
    var text = htmlToText(html), k = readKana(text, d);
    return { romaji: toRomaji(k.kana), missing: k.missing, kanjiChars: (text.match(/[\u4e00-\u9fff\u3005\u3006]/g) || []).length };
  }

  var API = { toRomaji: toRomaji, buildDict: buildDict, merge: merge, readKana: readKana, htmlToText: htmlToText, describe: describe };
  if (typeof module !== "undefined" && module.exports) { module.exports = API; return; }
  root.Romaji = API;

  /* ---------- phần giao diện: tooltip khi rê chuột / chạm ---------- */
  if (typeof document === "undefined") return;
  var SEL = "td.k,#fcv .jp,#ks .jl,#gram .ex .jp,#md .jp", KEY = "mnnromaji";
  var GLOBAL = null, DICT = null, tip = null, cur = null, timer = 0, lastType = "mouse";
  function on() { try { return localStorage.getItem(KEY) !== "off"; } catch (e) { return true; } }
  function dict() {
    if (!DICT) DICT = merge(GLOBAL, buildDict((root.V || []).map(function (v) { return [v[2], v[1]]; })));
    return DICT;
  }
  try {
    fetch(new URL("../assets/dict.json", document.baseURI)).then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) { if (j && j.words) { GLOBAL = j; DICT = null; } }).catch(function () {});
  } catch (e) {}

  var KANAONLY = /^[\s\u3040-\u30ffー・\[\]～〜]*$/;
  function readingOf(t) {
    if (t.dataset && t.dataset.rd) return describe(t.dataset.rd, dict());
    if (t.matches("td.k")) {                       // ô từ vựng: lấy phần chỉ có kana (cột kana, hoặc "cách đọc" ở bảng tham khảo)
      var parts = [].slice.call(t.querySelectorAll("b,small")).map(function (e) { return e.innerHTML; });
      for (var i = 0; i < parts.length; i++) if (KANAONLY.test(htmlToText(parts[i])) && htmlToText(parts[i]).trim()) return describe(parts[i], dict());
      return describe(parts[0] || t.innerHTML, dict());
    }
    return describe(t.innerHTML, dict());
  }
  function targetOf(el) {
    var t = el && el.closest ? el.closest(SEL) : null;
    if (!t || t.matches("input,textarea,.sp,.ti")) return null;
    if (t.closest(".hj") && t.closest(".ex:not(.rv)")) return null;     // đang ẩn tiếng Nhật: không tiết lộ cách đọc
    return t;
  }
  function hide() { if (tip) tip.hidden = true; cur = null; clearTimeout(timer); }
  function show(t) {
    var d = readingOf(t); if (!d.romaji) return hide();
    if (!tip) { tip = document.createElement("div"); tip.id = "rtip"; tip.setAttribute("role", "tooltip"); document.body.appendChild(tip); }
    tip.textContent = d.romaji;
    if (d.missing.length) { var n = document.createElement("small"); n.textContent = "‹ › : chưa có cách đọc cho chữ Hán này"; tip.appendChild(n); }
    tip.hidden = false; cur = t;
    var rs = t.getClientRects(), r = rs.length ? rs[0] : t.getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight;
    var x = Math.min(Math.max(8, r.left + r.width / 2 - w / 2), Math.max(8, window.innerWidth - w - 8)), y = r.top - h - 8;
    if (y < 8) y = Math.min(window.innerHeight - h - 8, r.bottom + 8);
    tip.style.left = x + "px"; tip.style.top = y + "px";
  }
  document.addEventListener("pointerdown", function (e) { lastType = e.pointerType || "mouse"; }, true);
  document.addEventListener("pointerover", function (e) {
    if (e.pointerType !== "mouse" || !on()) return;
    var t = targetOf(e.target); if (t && t !== cur) show(t);
  });
  document.addEventListener("pointerout", function (e) {
    if (e.pointerType !== "mouse" || !cur) return;
    if (!e.relatedTarget || !cur.contains(e.relatedTarget)) hide();
  });
  document.addEventListener("click", function (e) {     // điện thoại / bút: chạm để hiện, chạm lại hoặc chạm chỗ khác để tắt
    if (lastType === "mouse" || !on()) return;
    var t = targetOf(e.target);
    if (!t || t === cur) return hide();
    show(t); clearTimeout(timer); timer = setTimeout(hide, 5000);
  });
  window.addEventListener("scroll", hide, true);

  if ((root.LESSON || document.querySelector("header .bar")) && document.body) {    // nút neo bật/tắt gọn nhẹ ở góc dưới phải, nhớ lựa chọn trên máy
    var lb = document.createElement("label"), cb = document.createElement("input"), tx = document.createElement("span");
    lb.className = "rtog";
    lb.title = "Bật/tắt hiện Romaji khi rê chuột hoặc chạm vào chữ tiếng Nhật";
    cb.type = "checkbox";
    cb.checked = on();
    cb.setAttribute("aria-label", "Hiện Romaji khi rê chuột hoặc chạm");
    tx.textContent = "Romaji";
    cb.onchange = function () {
      var v = cb.checked;
      try { localStorage.setItem(KEY, v ? "on" : "off"); } catch (e) {}
      if (!v) hide();
    };
    lb.appendChild(cb); lb.appendChild(tx);
    document.body.appendChild(lb);
  }
})(typeof window !== "undefined" ? window : this);
