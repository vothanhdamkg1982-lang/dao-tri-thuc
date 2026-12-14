# V2.4.1 — Professional Dashboard & Sidebar Navigation

## Nâng cấp từ V2.3
1. Xuất sao lưu JSON toàn bộ và danh sách lớp, lưu ngoài Git.
2. Giải nén bản vá vào đúng thư mục dao-tri-thuc đang chạy V2.3, ghi đè tệp trùng. Giữ nguyên .git và địa chỉ truy cập (origin).
3. Mở Live Server, Ctrl+F5. Tiêu đề V2.4.1. Menu trái có Tổng quan, Tổ chức trò chơi, Ngân hàng câu hỏi, Bài học & giao link, Quản lý lớp học, Vòng quay học sinh, Cài đặt trò chơi, Sao lưu & phục hồi, Đồng bộ tùy chọn.
4. Đối chiếu số lớp và học sinh thực tế; chọn HK II; thử sửa/khôi phục một câu, chơi, giao link; thử menu điện thoại và toàn màn hình. Giữ V2.3 online cho tới khi nghiệm thu tổng thể.

## Kỹ thuật
- Dashboard đọc danh sách bài hiệu lực, không đếm lặp bộ ôn cuối kỳ. Số liệu có thể thay đổi nếu giáo viên chỉnh sửa hoặc thêm bài/câu.
- CSS riêng css/dashboard.css, logic điều hướng js/dashboard.js, logo assets/brand.svg. Không dùng CDN hoặc thư viện mới.
- Dùng lại các chức năng hiện có, không thêm lịch sử/báo cáo trong giai đoạn này. Sidebar ẩn khi chơi. lesson.html (trang học sinh) giữ nguyên.
- Sao lưu & phục hồi mở ngân hàng câu hỏi, sử dụng nút JSON có sẵn. Đồng bộ tùy chọn giữ nguyên Supabase chưa cấu hình.

## Kiểm thử đã thực hiện
- Node: 17 bộ kiểm thử JS, gồm cấu trúc 1.355 bài + 72 ôn, 1.427 JSON/encode/decode, 38 tổ hợp môn-khối, 76 lựa chọn học kỳ.
- Chromium: dashboard, menu desktop, mobile drawer (Escape), các kích thước 1440, 1024, 768, 390, 320 px; 299 học sinh và 14 lớp giả lập; dữ liệu lưu trữ không đổi qua điều hướng và reload mô phỏng.
- Hồi quy: ngân hàng HK I/II 76/76, thêm/sửa/xóa/khôi phục và giao link; nhập Excel/JSON, bốn chế độ không danh sách, chia đội/vòng quay; sân khấu trình chiếu trên desktop/mobile và chấm tự luận.
- Giới hạn: môi trường trình duyệt chặn điều hướng HTTP (ERR_BLOCKED_BY_ADMINISTRATOR). Kiểm thử sử dụng HTML/CSS/JS/logo nội tuyến, localStorage giả lập. Chưa kiểm tra Live Server/GitHub Pages thật, Windows/TV của giáo viên, độ tương thích các trình duyệt cũ. Kiểm thử chuyên môn ngân hàng không thuộc phạm vi UI.
- Bản vá không chứa danh sách học sinh thật, không thay đổi data/ hoặc lessons/. Không Push tự động. Khi phát hành, rà soát quyền công bố đề gốc/âm thanh và tệp đã stage trước khi commit.
