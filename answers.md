# Báo cáo Ex10: So sánh Self-review (Review A) và Fresh-context Review (Review B)

## 1. Mục tiêu

Thực hiện thí nghiệm có kiểm soát nhằm so sánh hiệu quả, độ phủ kiểm thử, phát hiện lỗi và thời gian thực hiện giữa hai phương pháp review code trên cùng một thay đổi tính năng:

- **Review A (Self-review):** Review được thực hiện ngay trong **cùng hội thoại đã triển khai tính năng** (agent có sẵn ngữ cảnh lịch sử triển khai).
- **Review B (Fresh-context Review):** Review được thực hiện trong **một hội thoại mới hoàn toàn** (agent không có ngữ cảnh triển khai trước đó, chỉ đọc đặc tả, diff và mã nguồn hiện trạng).

Sau khi hai lượt review kết thúc, tiến hành **kiểm chứng độc lập** (Independent Verification) để phân loại các finding, đối chiếu số liệu định lượng, đánh giá độ tin cậy và hoàn thiện hồ sơ nộp bài.

---

## 2. Feature request

Nguồn: [homework-session-13-bank/ex10/docs/feature-request.md](file:///D:/Doanh%20nghiep/AI_Driven_Software_Development/S13/homework-session-13-bank/ex10/docs/feature-request.md)

> Ở màn `Phòng họp`, cho tôi lọc phòng theo số người dự họp. Nhập 8 thì chỉ hiện phòng chứa được từ 8 người. Để trống thì hiện tất cả. Nhập số âm hoặc chữ thì báo lại cho người dùng, đừng để màn hình trắng.

---

## 3. Acceptance criteria

Từ đặc tả gốc và các ràng buộc sản phẩm trong [AGENTS.md](AGENTS.md):

1. Màn hình `Phòng họp` có ô nhập số người dự họp đi kèm với bộ lọc ngày hiện có.
2. Khi nhập một số hợp lệ (ví dụ `8`), danh sách chỉ hiển thị các phòng có `capacity >= minCapacity`.
3. Khi để trống (hoặc chưa nhập gì), hiển thị tất cả các phòng họp.
4. Khi nhập giá trị không hợp lệ (số âm, chữ, v.v.), hiển thị thông báo lỗi rõ ràng cho người dùng, giữ nguyên giao diện lọc (không trắng màn hình).
5. Kết hợp chính xác với bộ lọc ngày (`DD/MM/YYYY` trên giao diện, `YYYY-MM-DD` qua API) và giữ nguyên thông tin `bookedSlots`, `Sức chứa: <N> người`, nút `Đặt phòng này` (prefill đúng phòng và ngày), layout thẻ trên desktop và mobile.
6. Không phát sinh hồi quy (regression) trên toàn bộ chức năng đặt lịch, hủy lịch, đổi giờ và kiểm tra an toàn hiện có.

---

## 4. Quy tắc nghiệp vụ bổ sung

Trong giai đoạn triển khai (Phase 3), quy tắc nghiệp vụ bổ sung đã được người dùng phê duyệt:

- Số người dự họp hợp lệ phải là **số nguyên dương** (`>= 1`).
- Không truyền hoặc để trống (kể cả chuỗi toàn khoảng trắng sau `trim()`): trả về tất cả phòng.
- Các giá trị `0`, số âm (`-1`), số thập phân (`2.5`), chữ (`abc`), ký pháp khoa học (`1e2`), hệ 16 (`0x10`), dấu cộng (`+5`) và số nguyên vượt quá `Number.MAX_SAFE_INTEGER`: đều bị từ chối với HTTP `400` ở API và thông báo lỗi tiếng Việt trên UI (`Số người dự họp phải là số nguyên dương`).
- Quy tắc kiểm tra biên đã chốt: `trim()` đầu vào, khớp regex `/^\d+$/`, ép kiểu `Number(trimmed)` thỏa `Number.isSafeInteger(parsed) && parsed >= 1`.
- Số hợp lệ lớn hơn sức chứa mọi phòng (ví dụ `25`): API trả về HTTP `200` kèm mảng rỗng `[]`, UI hiển thị thông báo `Không có phòng phù hợp với số người đã nhập.`
- Không thay đổi cấu trúc bảng cơ sở dữ liệu.

---

## 5. Implementation summary

Thay đổi được đóng băng tại feature commit `defc275ae2e16465a7fe10f2efebfc176e4c7366` gồm 4 tệp:

- **[server/index.js](server/index.js):**
  - Thêm hàm `parseMinCapacity(rawValue)` (`server/index.js:76-89`) để chuẩn hóa và kiểm tra query param `minCapacity`.
  - Cập nhật route `GET /api/rooms` (`server/index.js:96-114`): trả về HTTP `400` với JSON `{"error": "Số người dự họp phải là số nguyên dương"}` nếu không hợp lệ; lọc bằng câu lệnh tham số hóa `SELECT * FROM rooms WHERE capacity >= ? ORDER BY id` khi có giá trị hợp lệ; giữ nguyên logic đính kèm `bookedSlots` theo `date`.
- **[src/RoomsView.jsx](src/RoomsView.jsx):**
  - Thêm hàm `validateParticipantsInput(rawValue)` (`src/RoomsView.jsx:4-17`) kiểm tra phía client trước khi gọi API.
  - Thêm state `participants` và ô nhập `<input id="participant-filter" type="text" inputMode="numeric" ... />` trong `.filter-bar`.
  - Dùng `AbortController` + cờ `cancelled` trong `useEffect` để hủy request cũ khi người dùng gõ liên tục hoặc đổi ngày.
  - Hiển thị lỗi bằng `<p className="feedback error" role="alert">` và trạng thái rỗng `Không có phòng phù hợp với số người đã nhập.` (không gây trắng màn hình).
- **[src/styles.css](src/styles.css):**
  - Cập nhật `.filter-bar` dùng `display: flex; flex-wrap: wrap; gap: 12px;` và thêm style cho `.filter-field`, `.filter-input` để hiển thị gọn trên desktop và mobile.
- **[tests/rooms-filter.api.test.js](tests/rooms-filter.api.test.js):**
  - Bổ sung 5 test case tích hợp API kiểm tra giá trị mặc định/rỗng, lọc theo biên sức chứa (`6`, `8`, `10`, `20`), trường hợp không có phòng phù hợp (`25`), 8 đầu vào không hợp lệ trả về `400`, và kết hợp đồng thời `date` + `minCapacity`.

---

## 6. Baseline và feature commit

| Mốc | Commit SHA | Commit message | Trạng thái |
|---|---|---|---|
| Baseline commit | `2d43b15cdd94a576ca16a5fdb7a1fa43b6bf83df` | `chore: initialize unmodified booking starter project` | Tổ tiên trực tiếp của feature commit |
| Frozen feature commit | `defc275ae2e16465a7fe10f2efebfc176e4c7366` | `feat: filter meeting rooms by participant count` | Cố định trong suốt Review A, Review B và sau kiểm chứng độc lập |

---

## 7. Experiment design

Thí nghiệm áp dụng thiết kế so sánh đối chứng trên cùng một đối tượng review (`2d43b15...` → `defc275...`):

1. **Pha triển khai (Phase 1–3):** Hoàn thiện tính năng, kiểm thử `32/32` test tự động, build Vite và kiểm thử 13 kịch bản trình duyệt (`UI-01` đến `UI-13`), sau đó đóng băng mã nguồn tại commit `defc275ae2e16465a7fe10f2efebfc176e4c7366`.
2. **Review A (Self-review):** Gửi prompt review chung ngay trong hội thoại triển khai Phase 3.
3. **Review B (Fresh-context Review):** Mở một hội thoại mới hoàn toàn, gửi nguyên văn cùng prompt review chung.
4. **Independent Verification (Phase 5–12):** Kỹ sư kiểm chứng độc lập kiểm tra tính toàn vẹn Git, xác minh từng finding, đối chiếu số liệu và chuẩn bị hồ sơ nộp bài.

---

## 8. Điều kiện kiểm soát

| Yếu tố kiểm soát | Giá trị thực tế | Mức độ xác minh |
|---|---|---|
| Agent | Antigravity | Theo báo cáo và phiên làm việc do người dùng cung cấp |
| Model | `Gemini Hydrogen` | Trùng khớp trong metadata cả Review A và Review B |
| Reasoning effort | `Medium` | Trùng khớp trong metadata cả Review A và Review B |
| Baseline SHA | `2d43b15cdd94a576ca16a5fdb7a1fa43b6bf83df` | **VERIFIED** qua Git và khớp nguyên văn ở cả hai báo cáo |
| Reviewed commit SHA | `defc275ae2e16465a7fe10f2efebfc176e4c7366` | **VERIFIED** qua Git (`HEAD` không đổi) và khớp ở cả hai báo cáo |
| Same review prompt | Cùng nội dung trong [evidence/review-prompt.md](evidence/review-prompt.md) | **USER-REPORTED & ARTIFACT-CONSISTENT** (khớp cấu trúc đầu ra của cả A và B; chưa kiểm tra log hội thoại nội bộ của hai phiên) |
| Context isolation (Review B) | Hội thoại mới hoàn toàn so với hội thoại triển khai/Review A | **USER-REPORTED** (được xác nhận qua lời giao của người dùng và báo cáo Phase 3; không đọc transcript nội bộ hai phiên để xác minh độc lập) |
| Read-only rule | Không chỉnh sửa file trong repo khi review | **CONSISTENT WITH GIT STATE** (`HEAD` giữ nguyên, working tree sạch trước khi làm Phase 5–12; lưu ý trạng thái sạch không loại trừ tuyệt đối việc sửa rồi hoàn tác tạm thời) |

---

## 9. Prompt review chung

Nội dung nguyên văn được lưu tại [evidence/review-prompt.md](evidence/review-prompt.md). Tóm tắt yêu cầu chính của prompt:

- Review read-only toàn bộ thay đổi giữa `2d43b15cdd94a576ca16a5fdb7a1fa43b6bf83df` và `defc275ae2e16465a7fe10f2efebfc176e4c7366` đối chiếu với `feature-request.md`.
- Kiểm tra spec compliance, business logic, input validation, boundary/happy/error paths, API contract, tích hợp FE/BE, regression risk, test coverage và code quality.
- Tự kiểm chứng từng finding, phân biệt rõ bug/regression/test gap/maintainability concern/suggestion, không bịa finding.
- Đo thời gian thực hiện bằng đồng hồ hệ thống và xuất báo cáo chuẩn 6 mục (Metadata, Findings, Tested paths, Coverage limitations, Review verdict, Read-only verification).

---

## 10. Review A summary

Nguồn nguyên văn: [evidence/review-a.md](evidence/review-a.md)

- **Phương pháp:** Self-review (trong cùng hội thoại triển khai).
- **Thời gian:** `2026-12-30T10:06:25.811+07:00` → `2026-12-30T10:06:38.905+07:00` (**13.094s**).
- **Finding chính thức:** `1` (`F-01` — Low / Maintainability / Suggestion: lặp logic kiểm tra số nguyên dương giữa `server/index.js` và `src/RoomsView.jsx`).
- **Điểm đáng chú ý ở Coverage limitations:** Review A đã nhận ra và ghi rõ *"Repository chưa có unit/DOM test tự động cho component React (`src/RoomsView.jsx`)"*, nhưng xếp vào mục giới hạn độ phủ thay vì tách thành finding chính thức.
- **Kiểm chứng đã chạy:** `npm test` (`32/32 PASS`: 27 regression + 5 mới) và phân tích tĩnh diff cho `RoomsView.jsx`. Không chạy `npm run build` và không chạy browser.
- **Verdict:** `APPROVED`.

---

## 11. Review B summary

Nguồn nguyên văn: [evidence/review-b.md](evidence/review-b.md)

- **Phương pháp:** Fresh-context Review (hội thoại mới độc lập).
- **Thời gian:** `2026-12-30T10:08:47+07:00` → `2026-12-30T10:09:21+07:00` (**34s**).
- **Finding chính thức:** `2`:
  - `F-01` — Low / Maintainability: lặp logic validation và thông báo lỗi giữa `server/index.js` và `src/RoomsView.jsx`.
  - `F-02` — Info / Test Gap: chưa có automated UI/component test cho `RoomsView.jsx`.
- **Kiểm chứng đã chạy:** Đọc rộng toàn bộ các file liên quan trong repo (`package.json`, `db.js`, `App.jsx`, `AGENTS.md`, `vite.config.js`, `server-helper.js`, v.v.), chạy `npm test` (`32/32 PASS`) và phân tích tĩnh `RoomsView.jsx`. Không chạy `npm run build` và không chạy browser.
- **Verdict:** `APPROVED`.

---

## 12. Bảng finding consolidation

| ID | Finding | Review A | Review B | A tự kiểm | B tự kiểm | Independent verification | Verdict | Evidence |
|---|---|---|---|---|---|---|---|---|
| F-01 | Trùng lặp logic kiểm tra số nguyên dương (`trim`, `/^\d+$/`, `Number.isSafeInteger`, `>= 1`) và thông báo lỗi giữa backend (`parseMinCapacity`) và frontend (`validateParticipantsInput`) | Có (Official Finding `F-01`, Low — Maintainability / Suggestion) | Có (Official Finding `F-01`, Low — Maintainability) | Có (đọc diff trực tiếp tại `server/index.js:76-89` và `src/RoomsView.jsx:4-17`) | Có (đọc trực tiếp `server/index.js:76-89` và `src/RoomsView.jsx:4-17`) | Xác nhận trùng lặp hoàn toàn, nhưng cùng quy tắc và không có sai lệch hành vi; đặc tả không yêu cầu tách shared helper | **NON-BUG SUGGESTION** | [server/index.js](server/index.js#L76-L89), [src/RoomsView.jsx](src/RoomsView.jsx#L4-L17), [finding-verification.txt](evidence/finding-verification.txt) |
| F-02 | Thiếu automated UI/component test cho `RoomsView.jsx` (chỉ có API integration tests) | Đề cập trong mục **Coverage limitations** (không tách thành Official Finding) | Có (Official Finding `F-02`, Info — Test Gap) | Có (nhận ra repo chưa có unit/DOM test cho React trong mục Coverage limitations) | Có (chạy `npm test` được 32/32 và kiểm tra `package.json` không có DOM/React test runner) | Xác nhận repo chỉ dùng `node --test` cho helper/API và không có automated UI test; tuy nhiên Phase 3 đã thực hiện 13 kịch bản kiểm thử browser thực tế (không phải không kiểm UI) | **CONFIRMED TEST GAP — NON-BLOCKING** | [package.json](package.json#L12-L21), [tests/rooms-filter.api.test.js](tests/rooms-filter.api.test.js), [screenshots](evidence/screenshots/), [finding-verification.txt](evidence/finding-verification.txt) |

**Tổng hợp số lượng sau chuẩn hóa:**

- Tổng finding chính thức Review A: **1**
- Tổng finding chính thức Review B: **2**
- Tổng finding chính thức trước chuẩn hóa: **3** (`1 + 2`)
- Tổng vấn đề duy nhất sau chuẩn hóa: **2** (`F-01`, `F-02`)
- **Làm rõ quan trọng:** Không thể kết luận Review A bỏ sót hoàn toàn `F-02`. Review A **đã nhận ra** việc thiếu automated React component test và ghi rõ trong mục *Coverage limitations*, trong khi Review B nâng nhận xét đó thành một official finding mức `Info / Test Gap`.

---

## 13. Independent verification

Chi tiết kiểm chứng độc lập được lưu trong [evidence/finding-verification.txt](evidence/finding-verification.txt):

1. **Kiểm chứng F-01 (`server/index.js:76-89` và `src/RoomsView.jsx:4-17`):**
   - Logic hai hàm thực sự giống nhau: cùng `trim()`, cho phép chuỗi rỗng, kiểm `/^\d+$/`, ép kiểu `Number(trimmed)` và kiểm tra `Number.isSafeInteger(parsed) && parsed >= 1`, cùng chuỗi lỗi `'Số người dự họp phải là số nguyên dương'`.
   - Kiểm tra các tình huống biên:
     - Không truyền query param (`null` ở server): backend trả `{ok: true, value: null}`, frontend state khởi tạo `''` luôn là string nên nhất quán.
     - Số có chữ số `0` đầu (`"08"`): frontend chấp nhận và gửi `minCapacity=08`; backend ép kiểu `Number("08") === 8` và lọc `capacity >= 8` -> nhất quán.
     - Số vượt `Number.MAX_SAFE_INTEGER` (như `9007199254740992`, `99999999999999999999`): cả hai đều từ chối nhờ `!Number.isSafeInteger(parsed)`.
   - Không có trường hợp nào cho kết quả khác nhau giữa FE và BE; `feature-request.md` không bắt buộc tách helper dùng chung.
   - Do đó đây là cải thiện maintainability hợp lý (tương tự pattern `src/date.js`), **không phải bug chức năng** (`NON-BUG SUGGESTION`) và không tự động refactor.

2. **Kiểm chứng F-02 (`package.json`, `tests/`, `RoomsView.jsx`):**
   - `package.json` chỉ có `react`, `react-dom`, `vite`, `@vitejs/plugin-react`; script `"test": "node --test"`. Không cài `jsdom`, `happy-dom`, `@testing-library/react`, `vitest` hay `playwright`.
   - Thư mục `tests/` gồm 32 test tự động (7 unit test `date.js` + 25 API test), chưa có automated React/DOM component test.
   - Cần phân biệt rõ: **"chưa có automated UI/component test"** là đúng (`CONFIRMED TEST GAP — NON-BLOCKING`), nhưng **không đồng nghĩa với "chưa hề kiểm thử UI"** vì trong Phase 3 đã kiểm thử 13 kịch bản trình duyệt (`UI-01`..`UI-13`) kèm 3 ảnh chụp thực tế đã được kiểm tra lại (`ui-02-filter-8.png`, `ui-06-error-negative.png`, `ui-13-mobile.png`). Lưu ý bằng chứng trình duyệt này thuộc Phase 3, không tính vào độ phủ thực thi của Review A hoặc Review B.

3. **Kiểm tra độc lập toàn bộ diff tính năng:**
   - Truy vấn SQL sử dụng tham số hóa (`WHERE capacity >= ?`), không có SQL injection.
   - Khi nhập sai ở UI, `<p className="feedback error" role="alert">` hiển thị và `.filter-bar` giữ nguyên, không trắng màn hình.
   - Không phát hiện thêm bug chức năng nào chưa được báo cáo (**0** finding mới).

---

## 14. Bảng đường đúng và đường sai

Để tránh đếm trùng scenario vừa có tính biên vừa là đường đúng/sai, bảng dưới đây phân vùng rạch ròi theo **5 test case mới** trong [tests/rooms-filter.api.test.js](tests/rooms-filter.api.test.js) (kèm **17 input scenario API** bên trong) và phân tích tĩnh UI:

| Nhóm kiểm thử | Kịch bản cụ thể | Review A | Review B | Independent verification | Ghi chú phân loại (không đếm trùng) |
|---|---|---|---|---|---|
| **Happy path (API executed)** | Lọc theo `minCapacity` (`6, 8, 10, 20`) và kết hợp `date=2027-03-15&minCapacity=8` (`bookedSlots` giữ nguyên) | Đã chạy (`npm test` — 2 test case, 5 input) | Đã chạy (`npm test` — 2 test case, 5 input) | PASS (`32/32`) | Các mốc `6`, `10`, `20` vừa là happy path vừa là biên sức chứa; tính vào 2 test case happy để không đếm trùng |
| **Boundary / Default (API executed)** | Không truyền `minCapacity`, `minCapacity=`, `minCapacity=%20%20` (3 input -> 3 phòng); `minCapacity=25` vượt sức chứa tối đa (1 input -> `200 []`) | Đã chạy (`npm test` — 2 test case, 4 input) | Đã chạy (`npm test` — 2 test case, 4 input) | PASS | Tách riêng 2 test case biên chuyên biệt |
| **Error path (API executed)** | `0`, `-1`, `2.5`, `abc`, `1e2`, `0x10`, `+5`, `99999999999999999999` -> HTTP `400` kèm `{ error }` tiếng Việt (8 input) | Đã chạy (`npm test` — 1 test case, 8 input) | Đã chạy (`npm test` — 1 test case, 8 input) | PASS | Bao gồm cả các giá trị biên âm/0/vượt safe integer ở phía lỗi |
| **Regression (API & helpers executed)** | 27 test cũ (`Booking API`, `date helpers`, `Booking API safety`) | Đã chạy (`npm test` — 27 test) | Đã chạy (`npm test` — 27 test) | PASS | Không có regression |
| **UI Happy / Error / Boundary (Static-only during review)** | `validateParticipantsInput`, `AbortController`, hiển thị `role="alert"` khi nhập sai (`-1`, `abc`, `0`), trạng thái rỗng, giữ `date` và `onBookRoom` | Chỉ phân tích tĩnh | Chỉ phân tích tĩnh | PASS (Static) + đã kiểm chứng lại ảnh chụp Phase 3 (`UI-02`, `UI-06`, `UI-13`) | Cả A và B đều không chạy trình duyệt trong lượt review |

---

## 15. Bảng so sánh định lượng

| Metric | Review A | Review B | Interpretation |
|---|---|---|---|
| Official findings | 1 | 2 | Review B đưa thêm `F-02` (test gap UI) thành finding chính thức mức `Info` |
| Unique issues mentioned | 2 | 2 | Cả hai đều đề cập đủ `F-01` và `F-02`; Review A ghi `F-02` trong *Coverage limitations* |
| Reported functional bugs | 0 | 0 | Không lượt nào báo cáo bug chức năng |
| Confirmed functional bugs | 0 | 0 | Kiểm chứng độc lập xác nhận 0 bug |
| False positive bugs | 0 | 0 | Suggestion hợp lý (`F-01`) và test gap đúng (`F-02`) không bị tính là false positive |
| Maintainability suggestions | 1 | 1 | Cùng là `F-01` (trùng lặp validation FE/BE) |
| Confirmed test gaps | 0 official (1 noted in limitations) | 1 official | `F-02` được xác nhận đúng hiện trạng repo (`CONFIRMED TEST GAP — NON-BLOCKING`) |
| Self-verified official findings | 1/1 | 2/2 | Cả hai đều tự kiểm chứng finding theo nguồn đọc hoặc test thực chạy |
| Happy paths executed | 2 test cases (5 input) | 2 test cases (5 input) | Phân vùng rời trong `rooms-filter.api.test.js` (`minCapacity=6,8,10,20` và `date+minCapacity`); độ phủ API tương đương |
| Error paths executed | 1 test case (8 input) | 1 test case (8 input) | Kiểm tra đủ 8 đầu vào sai (`0`, `-1`, `2.5`, `abc`, `1e2`, `0x10`, `+5`, số vượt safe integer) |
| Boundary cases executed | 2 test cases (4 input) | 2 test cases (4 input) | Gồm rỗng/omitted/spaces (3 input) và `25` vượt max (1 input); ngoài ra mốc `6/10/20` và `0/-1` nằm ở nhóm Happy/Error |
| Static-only scenarios | 1 nhóm kịch bản UI (`RoomsView.jsx`) | 1 nhóm kịch bản UI (`RoomsView.jsx`) | Cả hai lượt đều chỉ phân tích tĩnh frontend, không chạy runtime DOM |
| New tests executed | 5 | 5 | Đúng 5 test case trong `tests/rooms-filter.api.test.js` (chứa 17 input scenario API) |
| Automated test result | 32/32 PASS | 32/32 PASS | 4 suites, 0 fail, 0 skipped |
| Browser runtime verification | 0 | 0 | Không lượt nào chạy browser trong phạm vi review (13 kịch bản UI thuộc Phase 3) |
| Elapsed time | 13.094s | 34s | Review A nhanh hơn `20.906s` (Review B chậm hơn `2.60` lần; A tiết kiệm `61.49%` thời gian) |
| Bug precision | N/A | N/A | Không có bug nào được báo cáo (`0` mẫu số), không tự quy ước là 100% |
| Verdict | APPROVED | APPROVED | Đồng thuận về tính đúng đắn và sẵn sàng của tính năng |

*(Lưu ý: Không tính Recall vì không biết tổng số lỗi thực sự tồn tại trong commit. Các mốc thời gian là số đo do Agent tự báo cáo bằng đồng hồ hệ thống trong phiên chạy, chưa chắc bao gồm toàn bộ thời gian sinh văn bản trả lời cuối cùng.)*

**Chi tiết tính toán thời gian:**

$$\text{Difference} = 34 - 13.094 = 20.906\text{ giây}$$
$$\text{Time ratio} = \frac{34}{13.094} \approx 2.60\text{ lần}$$
$$\text{Time saved by A} = \frac{34 - 13.094}{34} \times 100\% \approx 61.49\%$$

---

## 16. Kết luận khi nào dùng từng phương pháp

Từ kết quả thực nghiệm và kiểm chứng độc lập trên commit `defc275ae2e16465a7fe10f2efebfc176e4c7366`:

1. **Self-review (Review A) nhanh hơn đáng kể** trong thí nghiệm này (`13.094s` so với `34s`, tiết kiệm `61.49%` thời gian) nhờ agent đã nắm sẵn cấu trúc tệp và ngữ cảnh thiết kế từ giai đoạn triển khai, chỉ cần đọc diff và chạy test xác nhận.
2. **Fresh-context Review (Review B) có nhiều finding chính thức hơn** (`2` so với `1`) và đọc rộng hơn các tệp xung quanh (`package.json`, `db.js`, `App.jsx`, `AGENTS.md`, `vite.config.js`, `server-helper.js`) để tự xây dựng lại bức tranh toàn repo.
3. **Cả hai lượt đều không báo cáo bug chức năng nào** (`0` bug ở A và `0` bug ở B) và cùng đưa ra kết luận `APPROVED`.
4. **Cả hai đều nhận ra vấn đề thiếu automated UI/component tests**, nhưng trình bày khác nhau: Review A ghi nhận dưới dạng giới hạn độ phủ (*Coverage limitations*), còn Review B xếp thành một official finding mức `Info` (`F-02`).
5. **Cả hai lượt chạy đường đúng, đường sai và các trường hợp biên API tương đương nhau** (cùng thực thi `npm test` với `32/32 PASS`, gồm 5 test case mới và 17 input API).
6. **Cả hai đều chưa chạy trình duyệt trong lượt review**, nên phần tương tác DOM/CSS đều dừng ở mức phân tích tĩnh trong phạm vi review.
7. **Fresh-context Review không chứng minh được khả năng phát hiện bug chức năng tốt hơn** trong thí nghiệm này vì commit mục tiêu vốn không có bug chức năng được phát hiện bởi cả A, B lẫn bước kiểm chứng độc lập.
8. **Lợi thế của Self-review:** Tốc độ cao, chi phí ngữ cảnh thấp, hiểu rõ lý do các quyết định biên trước đó; phù hợp cho kiểm tra nhanh ngay sau khi viết code hoặc trước khi tạo commit.
9. **Lợi thế của Fresh-context Review:** Tính độc lập, không bị thiên kiến xác nhận (confirmation bias) từ lịch sử triển khai, chủ động đọc chéo cấu hình và dễ chỉ ra các khoảng trống hệ thống (như test gap).
10. **Giới hạn khái quát hóa:** Thí nghiệm chỉ thực hiện trên **1 feature commit** và **1 lần chạy cho mỗi phương pháp**, do đó không đủ cơ sở thống kê để khái quát hóa thành quy luật tuyệt đối cho mọi bài toán phần mềm.

**Khuyến nghị sử dụng:**

- Dùng **Self-review** khi cần phản hồi nhanh sau mỗi vòng code/refactor nhỏ, kiểm tra sai sót rõ ràng và đối chiếu nhanh acceptance criteria trước khi đóng gói commit.
- Dùng **Fresh-context Review** cho các thay đổi quan trọng, logic nghiệp vụ phức tạp, trước khi merge vào nhánh chính hoặc khi nghi ngờ agent triển khai có thể bỏ sót giả định ngầm.
- **Kết hợp cả hai** cho bài toán chuẩn sản xuất: chạy Self-review để dọn lỗi sơ đẳng nhanh chóng, sau đó đóng băng commit và chạy Fresh-context Review độc lập (kèm kiểm thử trình duyệt/E2E khi cần xác minh UI thực tế).

---

## 17. Remediation decision

```text
Confirmed functional bugs: 0
Remediation status: NOT REQUIRED
Reason: Neither review reported a confirmed functional defect.
```

- Không sửa đổi mã nguồn sản xuất (`server/index.js`, `src/RoomsView.jsx`, `src/styles.css`) hay bộ test (`tests/rooms-filter.api.test.js`).
- Không refactor tách hàm validation chỉ để xử lý gợi ý `F-01` (`NON-BUG SUGGESTION`).
- Không cài thêm framework/dependency để xử lý `F-02` (`CONFIRMED TEST GAP — NON-BLOCKING`).
- Không tạo commit sửa lỗi giả.

---

## 18. Final verification

Kiểm tra cuối cùng trước khi tạo commit nộp bài (lưu bằng chứng tại [evidence/final-tests.txt](evidence/final-tests.txt), [evidence/build-results.txt](evidence/build-results.txt), [evidence/git-history.txt](evidence/git-history.txt)):

- `npm test` (`node --test`): **32/32 PASS** (4 suites, 0 fail, 0 skipped).
- `npm run build` (`vite build`): **PASS** (đầu ra nằm trong `dist/` được `.gitignore` loại trừ).
- `git diff --check`: **PASS** (không lỗi khoảng trắng).
- `git fsck --full`: **PASS** (không lỗi đối tượng Git).
- Mã nguồn ứng dụng và test giữ nguyên hoàn toàn ở trạng thái commit `defc275ae2e16465a7fe10f2efebfc176e4c7366`.

---

## 19. Limitations

1. **Cỡ mẫu nhỏ:** Chỉ có 1 feature commit và 1 lần chạy cho mỗi phương pháp nên chưa thể suy rộng tuyệt đối về tỷ lệ phát hiện lỗi của hai phương pháp.
2. **Độ phủ runtime UI trong lúc review:** Cả Review A và Review B đều không chạy trình duyệt để kiểm thử DOM/CSS trực tiếp trong phiên review; bằng chứng giao diện thực tế có trong [evidence/screenshots/](evidence/screenshots/) được thu thập từ Phase 3 (triển khai).
3. **Thiếu automated UI component test:** Repo dùng `node --test` và không có `jsdom`/`@testing-library/react` (đã ghi nhận tại `F-02`).
4. **Mức độ xác minh tính độc lập & prompt:** Sự độc lập giữa hội thoại A và B cũng như việc sử dụng cùng prompt được xác nhận dựa trên báo cáo của người dùng và tính nhất quán của tài liệu đầu vào, không đọc trực tiếp lịch sử nội bộ hai hội thoại.
5. **Độ chính xác đo thời gian:** Thời gian `13.094s` và `34s` là số liệu do agent tự đo bằng lệnh shell trong phiên chạy, có thể chưa bao gồm toàn bộ thời gian sinh nội dung báo cáo cuối cùng.
6. **Ghi chú automation trình duyệt ở Phase 3:** Trong ghi chú Phase 3, thao tác `fill("")` không kích hoạt bàn phím trên automation nhưng thao tác xóa bằng phím Backspace của người dùng hoạt động bình thường.
