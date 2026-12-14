# V2.4.3 – Professional Game & Presentation System

- Giao diện sân khấu chung: ôn cá nhân, đua thuyền, thi bơi, vòng quay học sinh. Thanh trạng thái có chế độ, môn/lớp/học kỳ, số câu, điểm, chữ lớn và nút TV.
- Nút Aa thay đổi cỡ chữ trong phiên hiện tại, giữ lựa chọn qua các câu. Nút TV gọi điều khiển toàn màn hình hiện có; nếu trình duyệt không hỗ trợ, dùng F11.
- Đường đua phân biệt màu nước, đội đang trả lời có viền nổi bật; đáp án đúng/sai có màu và ký hiệu. Giữ cách tính điểm, vòng quay, MC và thời gian hiện có.
- Câu dài có thể cuộn trong khung câu hỏi; không cắt ngữ liệu. Kết quả có tỷ lệ đúng và số câu cần ôn.
- Kiểm thử: 17 bộ JavaScript; 4 chế độ MC/TL, điểm và kết quả, chữ lớn, nút TV (gọi handler mô phỏng), kiểm tra kích thước 1920×1080, 1366×768, 1280×720, 1024×768, 390×844, 320×720, 844×390 cho các chế độ không cần vòng quay; kiểm thử vòng quay 1366×768, và thi bơi có vòng quay 390×844. Không lỗi JS trong bài kiểm tra mới và ca điện thoại riêng. Bộ stage cũ đạt các ca máy tính nhưng một lần chạy bị giới hạn thời gian trước ca điện thoại; ca điện thoại chạy riêng đạt.
- Chưa thử TV/máy chiếu thật, fullscreen thật, Live Server/GitHub Pages. Browser test dùng Chromium, tài nguyên nội tuyến và danh sách giả lập.
- Không đổi dữ liệu học sinh, ngân hàng câu hỏi, cấu hình Supabase hay giao link. Chưa Push.
