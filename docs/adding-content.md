# Thêm đề và kỳ thi mới

Mọi nội dung nằm trong `content/`. App tự nhận thư mục mới, không cần sửa code.

```text
content/
└── saa/                     một kỳ thi; tên thư mục là id, dùng trong địa chỉ trang
    ├── exam.json            tên, màu, điểm đạt, danh sách đề
    ├── cover.svg            hình minh hoạ (không bắt buộc)
    ├── quizzes/quiz-1.json  câu hỏi của từng đề
    ├── notes/quiz-1.json    kiến thức cần nhớ của từng đề (không bắt buộc)
    └── reference.json       tài liệu ôn tập của cả kỳ thi (không bắt buộc)
```

Cấu trúc đầy đủ của từng file nằm trong `src/content/schema.ts`.

## Thêm một đề vào kỳ thi có sẵn

Với file JSON xuất từ bài practice test của Udemy, hoặc trang HTML có dòng `const quizData = {...}`:

```bash
npm run import-quiz -- duong-dan/de-moi.json --exam saa --quiz quiz-7 --title "Quiz 7"
```

Lệnh này tạo `content/saa/quizzes/quiz-7.json` và ghi đề vào `exam.json`. Chạy lại với cùng `--quiz` sẽ thay câu hỏi của đề đó.

Với nguồn khác, tự viết file đề theo mẫu sau rồi thêm một dòng vào `quizzes` trong `exam.json`:

```json
{
  "questions": [
    {
      "id": "sap-1-001",
      "topic": "Storage",
      "text": "<p>Nội dung câu hỏi</p>",
      "options": ["Đáp án A", "Đáp án B", "Đáp án C"],
      "correct": [1],
      "explanation": "<p>Vì sao B đúng</p>"
    }
  ]
}
```

`correct` là vị trí của đáp án đúng, đếm từ 0. Nhiều vị trí nghĩa là câu chọn nhiều đáp án. `topic` và `explanation` có thể bỏ.

## Thêm một kỳ thi mới

1. Tạo `content/<id>/exam.json`, ví dụ `content/sap/exam.json`:

   ```json
   {
     "label": "AWS SAP",
     "name": "AWS Solutions Architect Professional",
     "color": "blue",
     "passPercent": 75,
     "order": 2,
     "quizzes": []
   }
   ```

   `color` là một trong `orange`, `blue`, `green`, `pink`, `yellow`.

2. Thêm từng đề như phần trên, với `--exam sap`.

Mỗi kỳ thi tự có một tấm thẻ lớn ở trang chủ, tô bằng màu đã chọn.

## Kiểm tra trước khi đẩy lên

```bash
npm run check
```

Lệnh này kiểm tra kiểu, lint, test và toàn bộ nội dung: thiếu file, sai số câu, đáp án đúng trỏ sai chỗ, id trùng, thẻ HTML không cho phép. GitHub Actions chạy lại lệnh này trước mỗi lần đưa lên web, nên đề lỗi sẽ không lên được.

## Khi sửa đề đã có người làm

- Số câu cố định (Q1, Q2…) là vị trí trong file. Tài liệu và lịch sử thi dùng số này, nên hãy thêm câu vào cuối, đừng đổi thứ tự.
- Thêm, bớt câu hoặc đổi số đáp án sẽ làm bài đang làm dở của đề đó bắt đầu lại. Sửa chữ thì không ảnh hưởng.
