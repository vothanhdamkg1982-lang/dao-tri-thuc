# V2.4.7 – Professional Security & Performance System

Bản vá trên nền V2.4.6.1 đã nghiệm thu. Không cài thư viện mới vào ứng dụng, không thay đổi CSS, ảnh, cấu trúc dữ liệu, ngân hàng câu hỏi, khóa localStorage hoặc SQL Supabase. Không phát sinh dịch vụ trả phí.

## Thay đổi
- Kiểm tra bản dữ liệu chính trong localStorage trước khi lưu hoặc phục hồi toàn bộ. Nếu tab khác đã thay đổi bản lưu, dừng thao tác và yêu cầu mở lại. Bản sao dữ liệu đang giữ trong RAM vẫn có thể được xuất riêng để đối chiếu; không tự động tải lại hoặc xóa dữ liệu.
- Điểm danh: nếu bản ghi cùng lớp/ngày thay đổi sau khi mở màn hình điểm danh, từ chối ghi đè. Đồng thời kiểm tra bản danh sách chính trước khi lưu điểm danh.
- Đồng bộ tùy chọn: không cho đẩy bản dữ liệu cục bộ lỗi hoặc đã cũ ở thời điểm kiểm tra. Giữ nguyên API, xác thực và cơ chế revision phía máy chủ.
- Giới hạn nhập TXT/CSV danh sách 2 MiB và JSON câu hỏi 20 MiB trước khi đọc. Giữ nguyên giới hạn nhập khác; xử lý lỗi đọc TXT/CSV và không điền kết quả nếu đã rời màn hình.
- Tái sử dụng danh mục bài tích hợp và chỉ mục Set mã bài/bộ ôn; bản sửa cục bộ vẫn ưu tiên. Không thay đổi nội dung hoặc thứ tự bài. Gắn phiên bản cho các script sửa đổi để hạn chế dùng cache cũ.
- Thêm meta referrer no-referrer ở trang giáo viên và trang học sinh; bổ sung mẫu tên dữ liệu riêng vào .gitignore. Đây không phải CSP hoặc cơ chế kiểm soát truy cập. Gitignore không loại bỏ tệp đã được theo dõi và không phải bộ dò dữ liệu cá nhân.

## Cài đặt
1. Tại đúng địa chỉ localhost đang dùng, xuất bản sao toàn bộ JSON và lưu riêng an toàn. Giữ bản nguồn V2.4.6.1 (commit hiện tại hoặc bản ZIP).
2. Đóng các tab ứng dụng khác, giữ hoặc khởi động máy chủ cổng 5500. Giải nén ZIP vào thư mục gốc dao-tri-thuc, hợp nhất thư mục và ghi đè đúng các tệp trùng tên.
3. Mở http://127.0.0.1:5500/ và Ctrl+F5. Kiểm tra V2.4.7, 13.610 lượt câu hỏi, 1.355 bộ bài học, lớp/học sinh và lịch sử theo dữ liệu thực trước cập nhật.
4. Dùng lớp thử không có tên thật để kiểm tra hai tab, điểm danh, trò chơi, báo cáo, phục hồi. Không thử xóa dữ liệu thật. Khi gặp cảnh báo tab cũ, nếu có thay đổi chưa lưu cần giữ bản xuất JSON riêng, rồi tải lại và nhập lại thay đổi cần thiết.
5. Chỉ commit/push sau khi nghiệm thu. Dùng git status --short, git diff --stat, git diff --check. Kiểm tra nội dung tệp mới, không đăng JSON sao lưu hay danh sách lớp. Không thay đổi cloud-config.js hoặc SQL khi chưa kiểm tra môi trường thật.

## Giới hạn kiểm thử
- Chromium mã nguồn nhúng, dữ liệu mô phỏng; môi trường chặn truy cập địa chỉ web thử. Kiểm tra hai tab mô phỏng bằng sao chép trạng thái localStorage giữa hai trang, không phải kiểm thử giao dịch song song thật. Kiểm tra trước khi ghi không phải khóa nguyên tử; vẫn nên dùng một tab giáo viên để sửa dữ liệu. Lịch sử trò chơi có cơ chế hợp nhất cũ, chưa có khóa ghi đa tab.
- Microbenchmark chỉ đo lọc bộ ôn trong bộ nhớ; không chứng minh tốc độ tải toàn trang/mạng. Không đổi tải tài nguyên ban đầu, không triển khai PWA/cache offline mới.
- Cloud mock không chứng minh RLS hay JWT trên Supabase thật; cấu hình nguồn hiện để trống. Nếu sau này bật cloud, cần chạy precheck hiện có và kiểm tra quyền thực tế trên đúng dự án, không chạy lại script tạo bảng trên dữ liệu thật.
- Không phải kiểm toán bảo mật toàn diện. Chưa kiểm thử GitHub Pages, Windows, iPhone, TV/máy chiếu thật; không tuyên bố bảo vệ trước mọi XSS, mã độc hoặc truy cập vật lý. JSON sao lưu vẫn không mã hóa.
- Không đưa danh sách học sinh/điểm danh vào mã nguồn công khai. Kiểm tra lịch sử Git riêng nếu trước đây từng commit dữ liệu nhạy cảm.

## Tự kiểm thử (tùy chọn)
Python + Playwright/Chromium, Node.js và openpyxl dùng cho kiểm thử, không phải phụ thuộc runtime. Các bài test cũ có thể cần cập nhật bộ nạp tài nguyên có query phiên bản. Các test đã chạy trong đợt này xem TEST_RESULT_V2_4_7.txt.
