# Code Review — Room Capacity Filtering

Thực hiện code review cho thay đổi triển khai tính năng lọc phòng theo số người trong dự án sau:

```text
D:\Doanh nghiep\AI_Driven_Software_Development\S13\CNTT2_AIDD_Session13_Ex10
```

Đặc tả nghiệp vụ:

```text
D:\Doanh nghiep\AI_Driven_Software_Development\S13\homework-session-13-bank\ex10\docs\feature-request.md
```

Baseline commit:

```text
2d43b15cdd94a576ca16a5fdb7a1fa43b6bf83df
```

Commit cần review:

```text
defc275ae2e16465a7fe10f2efebfc176e4c7366
```

## Phạm vi

Review thay đổi giữa baseline commit và feature commit.

Đọc đặc tả, Git diff, source code, tests và các dependency liên quan cần thiết để đánh giá chính xác.

Kiểm tra:

- Spec compliance.
- Business logic.
- Input validation.
- Boundary cases.
- Happy path.
- Error path.
- API contract.
- Frontend/backend integration nếu có.
- Regression risk.
- Test coverage và chất lượng assertion.
- Code quality.

Không giới hạn việc đọc ở các dòng mới thay đổi nếu cần hiểu hành vi liên quan.

## Quy tắc bắt buộc

Đây là read-only review.

- Không tạo, sửa hoặc xóa bất kỳ file nào trong repository.
- Không sửa source code.
- Không sửa test.
- Không chạy auto-fix.
- Không stage hoặc commit.
- Không checkout hoặc thay đổi Git refs.
- Không cài dependency.
- Không push.

Được phép chạy các kiểm tra không làm thay đổi repository.

Nếu cần tạo database hoặc script kiểm thử tạm, chỉ sử dụng vị trí bên ngoài repository và dọn dẹp sau khi hoàn thành.

Nếu không thể kiểm chứng một trường hợp mà vẫn bảo đảm read-only, ghi nhận giới hạn đó.

Không suy đoán rằng một hành vi là bug khi chưa có căn cứ từ đặc tả hoặc source code.

Không cố tạo finding để đạt số lượng nhất định.

## Verification

Với mỗi finding:

- Trích dẫn yêu cầu hoặc căn cứ kỹ thuật.
- Chỉ rõ file và dòng liên quan.
- Mô tả cách tái hiện.
- Nêu expected behavior.
- Nêu actual behavior.
- Ghi rõ đã tự kiểm chứng hay chưa.
- Nếu đã kiểm chứng, cung cấp kết quả thực tế.
- Nếu chưa, ghi rõ lý do.

Phân biệt bug, regression, test gap, maintainability concern và suggestion.

Không đánh đồng mọi suggestion với lỗi.

## Time measurement

Ghi nhận thời điểm bắt đầu và kết thúc review bằng đồng hồ hệ thống nếu khả dụng.

Tính tổng thời gian thực hiện, bao gồm đọc source, phân tích, kiểm chứng và tổng hợp kết quả.

Không tự ước lượng hoặc bịa thời gian nếu không đo được.

## Output format

### 1. Review metadata

- Baseline SHA.
- Reviewed commit SHA.
- Start time.
- End time.
- Elapsed time.
- Model nếu xác định được.
- Reasoning effort nếu xác định được.
- Working tree status trước review.

### 2. Findings

| ID | Severity | Category | File:line | Finding | Expected | Actual | Self-verified | Evidence |
|---|---|---|---|---|---|---|---|---|

Nếu không có finding, ghi rõ `No findings`.

### 3. Tested paths

| Scenario | Happy/Error/Boundary | Method | Expected | Actual | Result |
|---|---|---|---|---|---|

Phân biệt trường hợp đã thực sự chạy với trường hợp chỉ phân tích tĩnh.

### 4. Coverage limitations

Ghi rõ những khu vực chưa đọc hoặc chưa kiểm chứng được.

### 5. Review verdict

`APPROVED`, `CHANGES REQUESTED` hoặc `INCONCLUSIVE`.

Giải thích ngắn gọn dựa trên bằng chứng.

### 6. Read-only verification

Xác minh HEAD và working tree không thay đổi sau review.

Báo cáo mọi vi phạm read-only nếu xảy ra.

Chỉ trả báo cáo trong hội thoại. Không sửa file để xử lý finding.
