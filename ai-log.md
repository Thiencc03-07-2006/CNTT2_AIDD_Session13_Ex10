# Nhật ký giao việc

## 1. Lời giao đã dùng

| Lần | Lời giao (chép nguyên văn) | Agent trả về gì | Bạn kiểm thế nào |
|---|---|---|---|
| 1 | *[Tóm tắt lời giao — không có bản ghi nguyên văn]:* Khám phá workspace dự án đặt phòng họp, lập kế hoạch triển khai tính năng lọc phòng theo số người dự họp và xác nhận quy tắc nghiệp vụ bổ sung. | Báo cáo khám phá cấu trúc repo, baseline `2d43b15cdd94a576ca16a5fdb7a1fa43b6bf83df` và đề xuất quy tắc số người dự họp là số nguyên dương. | Đã đọc và phê duyệt quy tắc số nguyên dương, cho phép triển khai Phase 3. |
| 2 | *[Tóm tắt lời giao — không có bản ghi nguyên văn]:* Triển khai tính năng theo TDD (RED/GREEN), kiểm thử trình duyệt và tạo feature commit đóng băng. | Thêm lọc `minCapacity` ở `server/index.js`, input lọc + `AbortController` ở `src/RoomsView.jsx`, CSS ở `src/styles.css`, 5 API test ở `tests/rooms-filter.api.test.js`; `32/32` test pass, `vite build` pass, `13/13` kịch bản browser (`UI-01`..`UI-13`) pass; tạo commit `defc275ae2e16465a7fe10f2efebfc176e4c7366` và dừng chờ review. | Kiểm tra báo cáo Phase 3, 3 ảnh chụp màn hình (`ui-02-filter-8.png`, `ui-06-error-negative.png`, `ui-13-mobile.png`) và xác nhận commit `defc275ae2e16465a7fe10f2efebfc176e4c7366`. |
| 3 | Chạy prompt review chung nguyên văn trong [evidence/review-prompt.md](evidence/review-prompt.md) ngay trong hội thoại triển khai (**Review A — Self-review**). | Báo cáo Review A (`2026-12-30T10:06:25.811` → `10:06:38.905+07:00`, `13.094s`): `1` official finding (`F-01`: trùng lặp validation FE/BE), ghi nhận thiếu automated React test ở *Coverage limitations*, `32/32` test pass, verdict `APPROVED`, HEAD giữ nguyên `defc275ae2e16465a7fe10f2efebfc176e4c7366`. | Lưu nguyên văn báo cáo tại [evidence/review-a.md](evidence/review-a.md) để đối chiếu độc lập. |
| 4 | Chạy cùng prompt review chung nguyên văn trong [evidence/review-prompt.md](evidence/review-prompt.md) ở một hội thoại mới hoàn toàn (**Review B — Fresh-context Review**). | Báo cáo Review B (`2026-12-30T10:08:47` → `10:09:21+07:00`, `34s`): `2` official findings (`F-01`: trùng lặp validation FE/BE; `F-02`: thiếu automated UI/component test), `32/32` test pass, verdict `APPROVED`, HEAD giữ nguyên `defc275ae2e16465a7fe10f2efebfc176e4c7366`. | Lưu nguyên văn báo cáo tại [evidence/review-b.md](evidence/review-b.md) để đối chiếu độc lập. |
| 5 | *[Tóm tắt lời giao Phase 5–12]:* Thực hiện kiểm chứng độc lập hai bản review, tổng hợp finding, phân tích định lượng, hoàn thiện tài liệu/evidence, chạy audit cuối và tạo commit nộp bài local `Submit homework` (kèm bổ sung nguyên văn prompt review chung). | Kiểm tra tính toàn vẹn Git, xác minh `F-01` là `NON-BUG SUGGESTION` và `F-02` là `CONFIRMED TEST GAP — NON-BLOCKING`, xác nhận `0` bug chức năng nên giữ nguyên production code/tests (`NOT REQUIRED`), xuất toàn bộ tài liệu và evidence, chạy audit `32/32` test + build + `git fsck --full`. | Đối chiếu [answers.md](answers.md), [review-report.md](review-report.md), thư mục [evidence/](evidence/) và lịch sử Git (`git log --oneline`, `git status --short`). |

## 2. Một chỗ agent làm lệch hoặc làm thiếu

Không phát hiện chỗ agent làm lệch đặc tả chức năng hay sửa sai hợp đồng API/UI; cụ thể đã kiểm tra và ghi nhận các điểm sau:

- **Những gì đã kiểm tra:**
  - Đối chiếu git diff từ `2d43b15cdd94a576ca16a5fdb7a1fa43b6bf83df` đến `defc275ae2e16465a7fe10f2efebfc176e4c7366` với `feature-request.md` và `AGENTS.md`.
  - Xác minh trực tiếp hai điểm được nêu trong review:
    1. `F-01` (`server/index.js:76-89` và `src/RoomsView.jsx:4-17`): logic kiểm tra số nguyên dương bị viết lặp ở cả hai nơi, nhưng quy tắc và kết quả xử lý trên mọi đầu vào biên hoàn toàn nhất quán — xếp loại `NON-BUG SUGGESTION`.
    2. `F-02` (`package.json` và `tests/`): repo dùng `node --test` và chưa có automated React component test — xếp loại `CONFIRMED TEST GAP — NON-BLOCKING` (nhưng Phase 3 đã chạy 13 kịch bản browser thực tế kèm 3 ảnh chụp đã xác minh).
  - Kiểm tra lại toàn bộ `32/32` test tự động, `vite build`, 3 ảnh chụp màn hình từ Phase 3 và tính toàn vẹn Git.
- **Quyết định xử lý và kiểm lại:**
  - Vì xác nhận có **0 bug chức năng**, không tự ý refactor validation hay cài thêm framework test UI, giữ nguyên vẹn feature commit `defc275ae2e16465a7fe10f2efebfc176e4c7366` để bảo toàn tính khách quan của thí nghiệm và chỉ lập commit nộp bài `Submit homework` gồm tài liệu + bằng chứng.
