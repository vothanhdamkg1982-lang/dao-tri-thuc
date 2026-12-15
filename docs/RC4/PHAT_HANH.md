# Quy trình phát hành và bảo toàn dữ liệu

RC4 không tự push, không tạo tag Stable. Giữ `.git` và mốc v2.4.10. Sao lưu JSON/mã hóa ngoài repo. Chạy `python tools/audit_rc4.py --regression`; nếu có Playwright chạy thêm `--browser` (có thể dùng môi trường ảo riêng và cài Chromium miễn phí). Không dùng profile Chrome thật.

Trước khi phát hành: xem biên bản T01–T17. Xử lý FAIL; SKIP/REVIEW phải có quyết định phạm vi và minh chứng phù hợp. Kiểm tra quyền học liệu, danh sách staged và cả lịch sử Git; `.gitignore` không loại tệp đã tracked. Không commit backup `.dttbackup`, JSON riêng, danh sách, Excel báo cáo, log có tên/token. Không sửa lịch sử Git khi chưa có kế hoạch an toàn.

Xem thay đổi bằng `git --no-pager status --short`, `git --no-pager diff --stat`, `git ls-files --others --exclude-standard`. Chuẩn bị danh sách chính xác từ RC1–RC4 trên máy thật trước khi stage; không `git add .`. Kiểm tra `git diff --cached --check`, review staged content tại máy. Sau khi nghiệm thu và người dùng đồng ý mới commit/push/tag đúng phiên bản. Kiểm tra GitHub Pages và PWA sau deploy. Tag phục hồi mã nguồn không chứa dữ liệu trình duyệt.

Không xóa cache hay reset Git để khớp baseline. RC1 baseline dùng cho V2.4.10, RC4 baseline dùng runtime RC3; khác biệt hợp lệ giữa hai mốc là dự kiến. Nếu baseline RC4 lệch trên máy thật, kiểm tra nguyên nhân trước khi phát hành. RC4 giữ nhãn ứng dụng RC3. Chỉ đổi nhãn/cache sang Stable sau khi qua các cổng.
