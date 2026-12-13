# Đảo Tri Thức V2.1A – Cloud Foundation

## Trạng thái
Bản thử nghiệm chuẩn bị kết nối, không có URL/key thật, chưa triển khai cơ sở dữ liệu. Không chạy SQL vào dự án hiện hữu nếu chưa chọn dự án đích. V2.0.1 vẫn dùng bình thường; sao lưu JSON trước khi thay phiên bản.

## Thiết lập sau khi có dự án đích
1. Trong Supabase SQL Editor của dự án đã được chọn, chạy `supabase/01_workspace_setup.sql` một lần. Không chạy lặp khi bảng đã tồn tại. Chạy `supabase/02_precheck.sql` để kiểm tra cấu trúc. Sau đó kiểm thử RLS với hai tài khoản và anon trên máy chủ thật.
2. Trong Authentication, quản trị viên tạo tài khoản giáo viên bằng email/mật khẩu; không bật đăng ký công khai nếu không cần. Dùng tài khoản thử nghiệm trước khi lưu dữ liệu học sinh thật.
3. Điền Project URL và **publishable key** vào `data/cloud-config.js`. Không dùng service_role, secret key hay mật khẩu trong repo. Không gửi thông tin đăng nhập qua chat.
4. Mở thư mục `dao-tri-thuc` trong VS Code, chạy Live Server. Nút ☁ Đồng bộ ở thanh trên.
5. Đăng nhập trên máy A, nhấn Đẩy dữ liệu để tạo bản đầu tiên (chỉ sau khi xem nội dung và xác nhận quyền lưu danh sách). Máy B đăng nhập cùng tài khoản, tải bản Cloud. Sao lưu JSON trước khi tải thay thế dữ liệu. Nếu máy B sửa và đẩy, máy A cần tải bản mới. Nếu hai máy cùng sửa một phiên bản, lần đẩy sau bị chặn; xuất JSON để giữ thay đổi, tải bản Cloud mới và đối chiếu thủ công. Chưa có hợp nhất từng câu tự động.
6. Khi đăng xuất, token chỉ giữ trong RAM và được bỏ. Dữ liệu học sinh đã tải vẫn nằm trong localStorage; không dùng danh sách thật trên máy dùng chung nếu chưa có phương án bảo vệ và xóa dữ liệu cục bộ. Tắt đăng ký công khai; mỗi tài khoản giáo viên chỉ truy cập bản của chính mình, chưa chia sẻ giữa tài khoản.

## Giới hạn
- Đồng bộ chủ động, chưa Realtime, chưa tự đồng bộ nền, chưa phòng chơi nhiều thiết bị.
- Một bản JSON cho mỗi tài khoản, có giới hạn 4 MB; kiểm tra cấu trúc phía client và cấu trúc tổng quát phía SQL. Sẽ chuẩn hóa bảng câu hỏi/lớp/kết quả khi mở rộng.
- Lưu cục bộ tương thích V2.0.1 nếu cùng origin. Nếu khác origin, chuyển bản sao JSON.
- Chưa có nhập XLSX/Word và MP3 tùy chỉnh; các chức năng này thuộc giai đoạn tiếp theo.
- 60 câu HK I và 133 MP3 tích hợp có thể đọc từ mã nguồn; không đăng repo công khai trước khi được phép công bố. Không commit danh sách lớp hoặc bản sao dữ liệu thật.
- Kiểm thử `node tests/cloud_mock_test.js` và smoke test Chromium đã chạy với mock/fixture. Chưa xác minh SQL/RLS trên Supabase thực; chưa xác nhận HTTP/Live Server hoặc hai máy thật.
