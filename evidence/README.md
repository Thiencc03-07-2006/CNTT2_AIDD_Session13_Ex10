# Evidence Index — Ex10

Thư mục này lưu giữ nguyên văn bằng chứng thí nghiệm **Self-review (Review A) vs Fresh-context Review (Review B)** cho bài tập Ex10 và kết quả kiểm chứng độc lập.

| Tệp | Mô tả | Nguồn gốc / Thời điểm |
|---|---|---|
| [review-prompt.md](review-prompt.md) | Prompt review chung nguyên văn dùng cho cả Review A và Review B | Do người dùng cung cấp nguyên văn |
| [review-a.md](review-a.md) | Báo cáo nguyên văn của lượt **Review A (Self-review)** | Do người dùng cung cấp nguyên văn (`2026-12-30T10:06:25.811` → `10:06:38.905+07:00`) |
| [review-b.md](review-b.md) | Báo cáo nguyên văn của lượt **Review B (Fresh-context Review)** | Do người dùng cung cấp nguyên văn (`2026-12-30T10:08:47` → `10:09:21+07:00`) |
| [finding-verification.txt](finding-verification.txt) | Kết quả kiểm chứng độc lập cho F-01, F-02, tính toàn vẹn thí nghiệm và code diff | Independent Verification Engineer (Phase 5–6) |
| [feature-diff.txt](feature-diff.txt) | `git diff` đầy đủ giữa baseline `2d43b15cdd94a576ca16a5fdb7a1fa43b6bf83df` và feature commit `defc275ae2e16465a7fe10f2efebfc176e4c7366` | Xuất từ Git trong Phase 12 |
| [final-tests.txt](final-tests.txt) | Kết quả chạy `npm test` (`node --test`, 32/32 PASS) | Xuất trong Phase 12 audit |
| [build-results.txt](build-results.txt) | Kết quả chạy `npm run build` (`vite build`) | Xuất trong Phase 12 audit |
| [git-history.txt](git-history.txt) | Lịch sử commit, `git status --short`, `git diff --check`, `git fsck --full` trước khi tạo commit nộp bài | Xuất trong Phase 12 audit |
| [screenshots/ui-02-filter-8.png](screenshots/ui-02-filter-8.png) | Ảnh chụp màn `Phòng họp` khi lọc `8` người (chỉ hiện Phòng Trúc và Phòng Mai) | **Phase 3 (Implementation)** — KHÔNG phải từ Review A/B |
| [screenshots/ui-06-error-negative.png](screenshots/ui-06-error-negative.png) | Ảnh chụp màn `Phòng họp` khi nhập `-1` (hiển thị lỗi tiếng Việt, không trắng màn hình) | **Phase 3 (Implementation)** — KHÔNG phải từ Review A/B |
| [screenshots/ui-13-mobile.png](screenshots/ui-13-mobile.png) | Ảnh chụp màn `Phòng họp` ở viewport mobile `375x812` | **Phase 3 (Implementation)** — KHÔNG phải từ Review A/B |

> **Lưu ý quan trọng:** Các ảnh chụp trong `screenshots/` được tạo và kiểm tra trong **Phase 3 (triển khai tính năng)** trước thời điểm đóng băng commit `defc275ae2e16465a7fe10f2efebfc176e4c7366`. Cả Review A và Review B đều không chạy trình duyệt trong quá trình review read-only.
