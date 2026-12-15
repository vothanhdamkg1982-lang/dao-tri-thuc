# ĐẢO TRI THỨC V2.5.0-RC1 — Comprehensive System Audit

Ngày rà soát: 15/12/2026. Mốc phát hành do giáo viên xác nhận: `v2.4.10`, commit `7545f4b` (ảnh Terminal). Bản phân tích dựng lại từ ZIP gốc DAO_TRI_THUC_V2_0_1_WEB_APP(2) và các gói vá V2.4.5, V2.4.5.1, V2.4.5.2, V2.4.6, V2.4.6.1, V2.4.7, V2.4.8, V2.4.9, V2.4.10. Không tải được tag từ GitHub trong môi trường chạy (DNS không phân giải); cần đối chiếu tag thật trên máy giáo viên.

## Quyết định RC1

RC1 là cổng kiểm tra phát hành, không sửa tệp vận hành. Giữ nguyên số phiên bản V2.4.10 trên màn hình, cache PWA hiện có, dữ liệu trình duyệt, CSS, banner và toàn bộ cơ sở dữ liệu. Không thêm thư viện runtime, dịch vụ, khóa API hoặc chi phí. Không thay đổi GitHub hay Supabase. Chưa đổi tên cache Service Worker; chuyển việc thử cập nhật thật sang RC2.

## Kết quả đã chạy lại

| Nhóm | Kết quả | Phạm vi |
|---|---|---|
| Rà soát tĩnh mới | 14/14 PASS | 1.640 tệp nền, SHA-256, tài nguyên, cấu hình, cú pháp và mẫu Excel |
| Node.js | 18/18 script PASS | Bao gồm 16 nhóm nội dung/giáo trình, Cloud mock, 14 phép kiểm SW mock |
| Chromium nhúng mã nguồn | 6/6 script, 86 dòng PASS | 18 thưởng, 18 chuyên cần, 17 điểm danh, 14 bảo mật/hiệu năng, 10 sao lưu/giao diện, 9 lịch sử/trò chơi |
| Thử âm tính công cụ RC1 | PASS | Phát hiện CSS bị sửa, icon bị mất, tệp lạ, khóa bí mật giả; không in giá trị bí mật |
| PWA trình duyệt với máy chủ thật | BLOCKED | Chromium trả ERR_BLOCKED_BY_ADMINISTRATOR khi truy cập localhost; không ghi PASS |
| Tag Git thật, RLS thật, Android/iOS, TV | CHƯA XÁC MINH | Cần kiểm tra riêng |

Các số đếm trên là các đơn vị khác nhau; không cộng gộp chúng thành một tổng số phép kiểm. Log gốc đã lược bỏ traceback môi trường, giữ kết quả thực tế trong TEST_RESULT_V2_5_0_RC1.txt.

## Kết quả bảo toàn và kiểm kê

- 1.640 tệp nền được băm SHA-256, CRLF được chuẩn hóa thành LF khi băm tệp văn bản; không bỏ qua thay đổi nội dung khác. Baseline lấy từ bản dựng lại, không phải chứng thực từ GitHub. 46 tệp JavaScript vận hành/data/SW đều qua `node --check`.
- 1.355 bài học, 72 bộ ôn, 1.427 JSON bài luyện tập, 13.610 lượt câu hỏi mặc định (không gồm bộ ôn), 38 tổ hợp môn/khối. Bộ test release_v23 kiểm tra cấu trúc, so khớp JSON và round-trip link, không thẩm định sư phạm từng câu.
- PWA: 70 tài nguyên cơ bản, 1.560 bổ sung (1.427 JSON, 133 MP3), 67 tham chiếu tài nguyên trong HTML có tệp và có mặt trong gói cơ bản. Tất cả 1.427 JSON đọc được.
- Mẫu Excel danh sách học sinh: sheet dữ liệu không có hàng đã điền. Cấu hình Cloud mặc định trống. Quét mẫu bí mật phổ biến không phát hiện kết quả; chỉ là quét hạn chế, không chứng nhận kho công khai an toàn. Không in giá trị khóa ra log.
- SQL có dấu hiệu bật RLS, giới hạn quyền và điều kiện chủ sở hữu. Chưa truy vấn hoặc kiểm tra policy trên dự án Supabase đang vận hành.
- 14 lớp/299 học sinh là số liệu thiết bị theo ảnh trước đó, không có trong bộ dữ liệu mô phỏng; cần kiểm tra lại trên thiết bị. Không nhập, sửa hoặc lấy dữ liệu cá nhân thật vào bài test.

## Rủi ro cần theo dõi

| Mã | Ưu tiên | Vấn đề | Xử lý |
|---|---|---|---|
| RC1-01 | Cao | File JSON sao lưu chưa mã hóa; dữ liệu cục bộ không được bảo vệ khỏi người dùng cùng profile trình duyệt | Sao lưu ngoài repo, hạn chế truy cập máy/tệp; rà soát thiết kế bảo mật ở RC2 |
| RC1-02 | Cao | Chưa thử cập nhật Service Worker giữa các phiên bản, cache đầy/thiếu tài nguyên, cập nhật khi đang chơi trên máy thật | Kiểm thử RC2 trên profile thử nghiệm, có bản sao JSON, không Clear site data |
| RC1-03 | Cao | Git history và quyền công khai nội dung câu hỏi chưa xác minh; .gitignore không bảo vệ tệp đã track | Kiểm tra staged diff, lịch sử Git và quyền sử dụng học liệu trước khi push |
| RC1-04 | Trung bình | Chống ghi đè hai tab bằng kiểm tra trước khi lưu không phải giao dịch nguyên tử | Kiểm thử tình huống cạnh tranh thực tế ở RC2; tránh mở nhiều tab cùng chỉnh dữ liệu |
| RC1-05 | Trung bình | Học sinh trùng tên/đổi tên/chuyển lớp chưa có mã định danh ổn định | Không tự ghép lịch sử; lập kế hoạch migration riêng nếu cần |
| RC1-06 | Trung bình | Cache PWA có giới hạn và có thể bị trình duyệt thu hồi | Giữ bản sao mã nguồn và JSON độc lập; kiểm tra gói ngoại tuyến định kỳ |
| RC1-07 | Chờ xác minh | 90 mục Problems/Spell Checker trong ảnh VS Code, chưa có danh sách lỗi | Không khẳng định là lỗi chính tả; mở Problems, lọc Errors, ghi nhận tệp/dòng |
| RC1-08 | Chờ xác minh | Cấu hình RLS thực tế, Pages, thiết bị di động và TV | Kiểm thử riêng; không thay đổi Supabase trong RC1 |

## Cách chạy

Sao lưu dữ liệu JSON ra ngoài dự án, giải nén gói kiểm tra vào thư mục gốc. Chạy PowerShell: `python tools/audit_rc1.py --regression`. Node có sẵn sẽ được dùng để kiểm tra cú pháp và chạy 18 script; nếu không có Node thì báo SKIP. Không cần internet hay Live Server để chạy lệnh này. Tùy chọn `--browser` chạy sáu bộ test Chromium với profile và dữ liệu giả; cần Python Playwright/Chromium sẵn có, không bắt buộc cài thêm. Không dùng profile Chrome thật. Công cụ không ghi vào vùng lưu trữ trình duyệt, không gửi dữ liệu lên mạng, không chạy SQL. Báo FAIL khi phát hiện sai khác, SKIP khi thiếu điều kiện, REVIEW khi cần thẩm định. Mã thoát 0 không đồng nghĩa được phép công khai dữ liệu nếu còn REVIEW.

Đối chiếu riêng Git: `git rev-list -n 1 v2.4.10`, `git status --short`, `git diff --stat v2.4.10`. Kiểm tra tag khớp 7545f4b. Nếu SHA khác, không ghi đè hoặc reset, gửi danh sách CHANGED/MISSING/EXTRA để xử lý. Kết quả mẫu thử là PASS=32 FAIL=0 SKIP=2 REVIEW=1 (chưa có Git cục bộ, browser chạy riêng). Trên máy có Git có thể khác số lượng.

## Điều kiện chuyển RC2

1. Chạy công cụ trên mã nguồn thật và đối chiếu tag, không có FAIL chưa giải thích.
2. Kiểm tra ứng dụng thật vẫn có 13.610 lượt câu hỏi, 1.355 bài học, 14 lớp, 299 học sinh và lịch sử cũ.
3. Sao lưu toàn bộ JSON và xác nhận đã lưu được tệp, không đưa lên GitHub.
4. Ghi lại cảnh báo VS Code và các hạng mục chưa kiểm thử.
5. Chưa commit/push RC1 trước khi xác nhận. Không công khai báo cáo có họ tên học sinh hay nội dung bí mật.

RC2 tập trung PWA & Data Reliability; RC3 tập trung UX/trình chiếu; RC4 tài liệu, minh chứng; V2.5.0 Stable chỉ phát hành khi các cổng bắt buộc đạt.
