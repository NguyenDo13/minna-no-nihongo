# Dữ liệu bài học: cách sửa tay

Mỗi bài có thư mục `bai-N/data/`. Mở bằng VS Code, mỗi file chỉ lo một việc:

| File | Nội dung | Ghi chú khi sửa |
|---|---|---|
| `lesson.json` | Tên bài, mô tả, link video, danh sách tab tham khảo | `extra[].id` không được đặt là `md` |
| `vocab.json` | `groups` (nhóm + màu) và `words` (mỗi từ một dòng) | `g` phải có trong `groups`; `kana` không trùng nhau trong một bài |
| `grammar.html` | Ngữ pháp, mỗi thẻ `.card` phải có `.fm` | Mỗi thẻ có sẵn một ô `<div class="my">` để bạn ghi chú |
| `extra-<id>.html` | Nội dung từng tab tham khảo | |
| `quiz.json` | Quiz mẫu | `answer` đếm từ 0; đặt đáp án đúng xen kẽ các vị trí |
| `shadowing.json` | Hội thoại, mẫu câu, ví dụ, mp3 và mốc thời gian | `segments[i]` ứng với đoạn nghe thứ i; mp3 để trong `audio/` |
| `globals.json` | Dữ liệu riêng của vài bài (ví dụ bảng thời tiết bài 32) | Chỉ có khi bài cần |
| `mondai.json` | Mondai theo giáo trình (nếu có) | Không có file này thì không hiện tab Mondai |

## Ghi chú và ví dụ của riêng bạn

Ghi chú nằm ngay tại từng từ và từng mẫu ngữ pháp, không có tab riêng.

**Từ vựng** (`vocab.json`): thêm `note` và/hoặc `ex` vào đúng dòng của từ.

```json
{ "g": "dt", "kana": "うんどうします", "kanji": "運動します", "vi": "vận động (nhóm III)",
  "note": "nhớ: 運 = vận chuyển",
  "ex": [ { "jp": "{毎日|まいにち} 運動します。", "vi": "Hằng ngày tôi tập thể dục." } ] }
```

Ghi chú hiện dưới nghĩa trong bảng từ vựng và ở mặt sau flashcard. Khi bật "Ẩn nghĩa", ghi chú cũng bị làm mờ cùng nghĩa. Trong JSON, furigana viết dạng `{漢字|かな}`.

**Ngữ pháp** (`grammar.html`): cuối mỗi thẻ có sẵn dòng

```html
<div class="my"><!-- Ghi chú / ví dụ của bạn cho mẫu này --></div>
```

Bạn viết vào trong ô đó (xóa dòng chú thích cũng được). Ô trống thì tự ẩn, có nội dung thì hiện khung "Của tôi" ngay dưới thẻ:

```html
<div class="my">
  <div class="ex"><div class="jp">毎日 歩いた ほうが いいです。</div><span>Nên đi bộ mỗi ngày.</span></div>
  <p class="mynote">Hay nhầm: khuyên đừng làm thì dùng thể ない.</p>
</div>
```

Ví dụ dùng đúng khối `ex` như các ví dụ có sẵn trong thẻ (chép một khối rồi sửa). Trong file HTML, furigana viết bằng thẻ `<ruby>毎日<rt>まいにち</rt></ruby>`, không dùng `{漢字|かな}`.

## mondai.json

```json
{
  "title": "問題",
  "sections": [
    {
      "title": "問題1",
      "audio": "audio/m1.mp3",
      "instruction": "Nghe và chọn đáp án đúng.",
      "questions": [
        { "q": "{男|おとこ}の人は どうしますか。", "choices": ["…", "…", "…"], "answer": 2, "why": "…" },
        { "q": "Gõ lại: あした", "answer": ["あした", "明日"] }
      ],
      "script": [ { "who": "A", "jp": "こんにちは。", "vi": "Xin chào." } ]
    }
  ]
}
```

Có `choices` thì là trắc nghiệm (`answer` là số từ 0). Không có `choices` thì người học gõ lại (`answer` là chuỗi hoặc mảng các cách viết đúng). `script` là lời thoại, được giấu trong mục xổ xuống. Gợi ý đặt tên mp3: `b1…`, `c1…` cho renshuu B, C; `m1…` cho mondai.

## Công cụ

```
node tools/check.js            kiểm tra mọi bài, in bảng tình trạng (mp3, SG, video, số ghi chú, mondai)
node tools/migrate.js 28 32    chuyển bài cũ (data.js) sang định dạng mới, tự đối chiếu 100%
node tools/migrate.js --all    chuyển mọi bài còn dùng data.js
node tools/migrate.js --all --remove-old   như trên và xóa data.js cũ nếu khớp
```

Lưu ý: `migrate` ghi đè mọi file trong `bai-N/data/` của bài được chuyển. Chỉ chạy cho bài còn dùng `data.js`, đừng chạy lại cho bài bạn đã ghi chú.

Bài nào chưa chuyển vẫn chạy bình thường bằng `data.js` cũ, nên có thể chuyển dần.

## Xem thử trên máy

Trang đọc dữ liệu bằng `fetch`, nên không mở trực tiếp bằng `file://` được. Dùng VS Code Live Server hoặc `npx serve` trong thư mục repo, hoặc xem trên GitHub Pages. Nếu JSON sai cú pháp, trang sẽ báo tên file, dòng và cột bị lỗi.
