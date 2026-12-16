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

Có `choices` thì là trắc nghiệm (`answer` là số từ 0). Không có `choices` thì người học gõ lại (`answer` là chuỗi hoặc mảng các cách viết đúng). `script` là lời thoại, được giấu trong mục xổ xuống. Thêm `"passage"` vào section để hiện bài đọc đi kèm. Câu hỏi tự luận dùng `"open": true` (kèm `"sample"` là đáp án mẫu), được viết rồi xem đáp án mẫu và không tính điểm. Trong `instruction` và `passage` có thể dùng furigana `{漢字|かな}` và xuống dòng bằng `\n`. Gợi ý đặt tên mp3: `b1…`, `c1…` cho renshuu B, C; `m1…` cho mondai.

## Romaji khi rê chuột hoặc chạm

Rê chuột vào chữ tiếng Nhật (hoặc chạm một lần trên điện thoại) thì hiện tooltip romaji để bạn kiểm tra lại cách đọc. Không có dữ liệu romaji nào được lưu: trang tự chuyển đổi từ nội dung có sẵn. Nút "Romaji khi rê / chạm" ở đầu trang dùng để bật/tắt và nhớ lựa chọn trên máy.

Áp dụng cho: ô từ vựng, flashcard (kể cả mặt trước chỉ có chữ Hán), dòng hội thoại/shadowing, ví dụ ngữ pháp và tab Mondai. Khi đang bật "Ẩn tiếng Nhật" thì tooltip không hiện, để không lộ đáp án.

Giao diện tooltip là kính mờ kiểu Liquid Glass của iOS (làm mờ nền phía sau, viền sáng, tự đổi theo giao diện sáng/tối). Nếu hệ điều hành bật "Giảm độ trong suốt" hoặc "Tăng độ tương phản", tooltip tự chuyển sang nền đặc để dễ đọc. Muốn chỉnh độ mờ hoặc độ trong, đổi các biến `--rt-blur`, `--rt-fill-top`, `--rt-fill-bot` ở khối `#rtip` trong `assets/style.css`.

Cách đọc chữ Hán lấy theo thứ tự: furigana có sẵn (`{漢字|かな}` hoặc `<ruby>`), cột kana của từ vựng, rồi từ điển `assets/dict.json`. Chữ nào không có nguồn nào thì hiện nguyên chữ Hán trong ‹ › (không đoán, để không đọc sai).

Quy ước romaji: viết đủ nguyên âm để kiểm tra chính tả kana (`toukyou`, `ookii`, `miraa`), `ん` trước nguyên âm/y là `n'` (`hon'ya`), trợ từ を tách riêng (`hon o yomimasu`). Trợ từ は/へ chỉ nhận ra khi đứng cuối một cụm có dấu cách theo sau (`watashiwa gakusei...`); nếu câu viết liền không dấu cách thì は giữa câu sẽ ra `ha`. Số (3, 30) giữ nguyên và không đổi cách đọc theo lượng từ.

Để ví dụ ngữ pháp (vốn không có furigana) có romaji, tạo từ điển từ từ vựng của mọi bài:

```
node tools/build-dict.js
```

Lệnh này ghi `assets/dict.json` và in báo cáo bao nhiêu chữ Hán trong ví dụ ngữ pháp đã có cách đọc, kèm danh sách chữ còn thiếu. Chạy lại mỗi khi thêm bài hoặc sửa từ vựng, rồi commit file `dict.json`. Chữ còn thiếu thì thêm furigana vào ví dụ (`<ruby>熱<rt>ねつ</rt></ruby>`) hoặc thêm từ đó vào từ vựng.

## Nút nghe từ vựng (kotoba.mp3)

Đặt file đọc toàn bộ từ vựng của bài vào `bai-N/audio/kotoba.mp3` (tên đúng từng chữ, viết thường: GitHub Pages phân biệt hoa/thường). Rồi chạy:

```
node tools/add-kotoba.js          quét mọi bài: có file thì bật nút, không có thì gỡ
node tools/add-kotoba.js 32 40    chỉ các bài này
node tools/add-kotoba.js --dry    chỉ báo cáo, không ghi gì
```

Công cụ thêm dòng `"kotoba": "audio/kotoba.mp3"` vào `data/lesson.json` (hoặc gỡ dòng đó), phần còn lại của file giữ nguyên. Bài có dòng này sẽ hiện thẻ nghe ở đầu tab Từ vựng: nút phát/tạm dừng, thanh tua, thời gian và tốc độ 0.75x đến 1.15x. Bài còn dùng `data.js` cần `migrate` trước (hoặc tự thêm `"kotoba":"audio/kotoba.mp3"` vào `LESSON`). Khi một âm thanh bắt đầu phát, các âm thanh khác trên trang (shadowing, mondai, từ vựng) tự tạm dừng.

### Chép kotoba.mp3 từ thư mục giáo trình trên Google Drive

```
node tools/copy-kotoba.js              chép mọi bài tìm thấy ở nguồn
node tools/copy-kotoba.js 26 27        chỉ các bài này
node tools/copy-kotoba.js --dry        xem trước, không chép gì
node tools/copy-kotoba.js --force      ghi đè khi file đích đã có nhưng khác nội dung
node tools/copy-kotoba.js --enable     chép xong thì chạy luôn add-kotoba.js để bật nút nghe
node tools/copy-kotoba.js --src "<thư mục nguồn>" --dest "<thư mục dự án>"
```

Nguồn mặc định là thư mục `Audio Sách Honsatsu (Kotoba, Kaiwa, Renshu, Mondai)` trên ổ G: (hằng `DEFAULT_SRC` ở đầu file, sửa tại đó nếu đường dẫn đổi), đích mặc định là thư mục dự án chứa `tools/`. File được nhận theo số bài trong `第N課` và từ `ことば/Kotoba`, nên không phụ thuộc số thứ tự đầu tên (01, 06, 11...) hay số toàn chiều rộng (２６). Mỗi file chép thành `bai-N/audio/kotoba.mp3`. Công cụ không tự tạo thư mục `bai-N` mới, bỏ qua bài có nhiều file khớp (báo để bạn chọn), không ghi đè file khác nội dung nếu không có `--force`, và chép qua file tạm rồi đổi tên để không để lại file dở khi bị ngắt. Nếu Google Drive đang để file ở chế độ chỉ-trực-tuyến thì lần chép đầu có thể chậm vì Drive phải tải file về.

## Công cụ

```
node tools/check.js            kiểm tra mọi bài, in bảng tình trạng (mp3, SG, video, số ghi chú, mondai)
node tools/migrate.js 28 32    chuyển bài cũ (data.js) sang định dạng mới, tự đối chiếu 100%
node tools/migrate.js --all    chuyển mọi bài còn dùng data.js
node tools/migrate.js --all --remove-old   như trên và xóa data.js cũ nếu khớp
node tools/build-dict.js       tạo assets/dict.json cho romaji và báo cáo độ phủ
node tools/add-kotoba.js       bật/gỡ nút nghe từ vựng (kotoba.mp3) cho từng bài
node tools/copy-kotoba.js      chép kotoba.mp3 từ thư mục Google Drive về từng bài
```

Lưu ý: `migrate` ghi đè mọi file trong `bai-N/data/` của bài được chuyển. Chỉ chạy cho bài còn dùng `data.js`, đừng chạy lại cho bài bạn đã ghi chú.

Bài nào chưa chuyển vẫn chạy bình thường bằng `data.js` cũ, nên có thể chuyển dần.

## Xem thử trên máy

Trang đọc dữ liệu bằng `fetch`, nên không mở trực tiếp bằng `file://` được. Dùng VS Code Live Server hoặc `npx serve` trong thư mục repo, hoặc xem trên GitHub Pages. Nếu JSON sai cú pháp, trang sẽ báo tên file, dòng và cột bị lỗi.
