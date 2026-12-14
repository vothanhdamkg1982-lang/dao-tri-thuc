# V2.4.2 — Professional Interface System

Tác giả phần mềm: Võ Thanh Đậm. Bản vá giao diện trên V2.4.1.

## Cập nhật
- Sao lưu JSON toàn bộ dữ liệu ở ngoài thư mục Git. Giải nén bản vá vào đúng thư mục `dao-tri-thuc` (có `.git`) của V2.4.1, ghi đè tệp trùng. Không xóa `.git`, không đổi địa chỉ Live Server/hồ sơ trình duyệt. Ctrl+F5.
- Không cần npm, CDN hay cài thêm phần mềm để chạy. Chưa Push, giữ V2.3 trực tuyến.
- Các bộ lọc và nút cũ giữ nguyên ID và hành vi; giao diện được áp dụng tại `css/interface.css` và `js/interface.js`. Không đổi cấu trúc dữ liệu.
- Quản lý lớp chia vùng chọn lớp, biên tập và nhập/xuất, thêm trạng thái lớp đã chọn. Ngân hàng có nhóm công cụ và thẻ câu hỏi, đường dẫn phân hệ; cùng hệ giao diện cho bài học, soạn câu, chia sẻ, vòng quay, đồng bộ tùy chọn. Trang học sinh có logo và tiêu đề nhất quán.
- Giữ hộp thoại xác nhận gốc, không đổi cơ chế trò chơi hay sân khấu trình chiếu. Không thêm lịch sử hoặc báo cáo ở phiên bản này. Đồng bộ thật chưa bật.

## Nghiệm thu
1. Mở từng mục sidebar, kiểm tra tên phiên bản, trạng thái menu, biểu mẫu và nút.
2. Lọc HK II, tìm câu, sửa thử rồi khôi phục bài gốc; kiểm tra câu trong trò chơi.
3. Chọn lớp, kiểm tra số lượng và tên; xuất JSON, không ghi đè danh sách thật khi thử nhập.
4. Tạo link, mở trên điện thoại, kiểm tra màu nút và logo.
5. Kiểm tra màn hình nhỏ, mở/đóng menu và không tràn ngang; thử bốn chế độ, kiểm tra sân khấu tự ẩn sidebar.

## Kiểm thử
- 17 bộ Node.js hiện có PASS; kiểm tra 1.427 tệp bài học/ôn và vòng mã hóa link, 1.355 bài, 72 ôn, 13.610 lượt câu mặc định không tính lại ôn.
- `tests/interface_v242_test.py`: 9 màn hình × 5 độ rộng (320,390,768,1024,1440), trạng thái lớp, màu nút, không tràn ngang, lưu trữ không đổi.
- Hồi quy dashboard, thư viện câu hỏi (76 tổ hợp), nhập JSON 299 học sinh giả lập, Excel, sân khấu trò chơi, giao link và phục hồi dữ liệu lỗi.
- Kiểm thử Chromium dùng HTML/CSS/JS nội tuyến, địa chỉ link và storage mô phỏng. Không xác nhận trình chiếu thật, Windows, GitHub Pages hoặc Supabase thật. Không sử dụng danh sách học sinh thật.
- Nếu phát hành sau nghiệm thu, danh sách staging mới là `GIT_FILES_V2_4_2.txt`; kiểm tra quyền công khai 60 câu đề gốc và âm thanh, không dùng `git add .`. Không dùng manifest phiên bản cũ để staging bản mới.
