# V2.2A.3e – Tiếng Việt lớp 1

## Phạm vi
- 83 bài tập một (bao gồm ôn tập và kể chuyện theo tuần và 3 bài ôn cuối tập).
- Tập hai: 45 bài đọc tự biên soạn theo chủ đề tương ứng của SGK, 8 bộ ôn chủ điểm. Không tạo riêng các tiết làm quen, luyện tập buổi chiều, đánh giá định kỳ hoặc các mục ôn cuối năm không đánh số riêng trong ngân hàng.
- Tổng 136 bộ trong CURRICULUM_LESSONS, 1.360 lượt câu (1.088 TN + 272 TL), 1.120 đề dẫn khác nhau do dùng lại câu trong các mục ôn. Hai bộ ôn cuối kỳ tuyển chọn lại, không cộng trùng vào số câu.
- Tổng ứng dụng: 952 bộ theo bài/ôn chủ điểm, 38 bộ ôn cuối kỳ bổ sung; 9.520 lượt câu theo bài và 60 câu gốc = 9.580. Tiếng Việt 1–5: 384 bộ theo bài/ôn chủ điểm, 3.840 lượt câu; 10 bộ ôn cuối kỳ.
- Tập một luyện âm, vần, thanh và ghép tiếng; câu hỏi dạng mẫu dùng từ đã biên soạn. Tập hai có 45 ngữ liệu độc lập tính trên cả học kỳ, kết hợp 4 câu hỏi đọc hiểu, 4 câu luyện đọc/viết và 2 câu trả lời ngắn.

## Nguồn tham khảo mục lục
- https://download.vn/mau-phan-phoi-chuong-trinh-bo-sach-ket-noi-tri-thuc-voi-cuoc-song-45440
- https://olm.vn/bg/tieng-viet-1-olm-90404?loai-xep-hang=1&v=v2 (đối chiếu bài 63, 66, 67)
- https://irukaedu.vn/tieng-viet-lop-1-bai-1-5-ket-noi-tri-thuc
- https://irukaedu.vn/bai-tap-doc-lop-1-ket-noi-tri-thuc
- https://teachinghub.vn/tien-ich/tap-viet/tieng-viet-1

Mục lục tham khảo không thay thế SGK, PPCT của trường. Văn bản đọc và câu hỏi là nội dung tự biên soạn, không chép nguyên văn bài đọc. Học sinh lớp 1 cần được hỗ trợ đọc yêu cầu và nhập dấu. Câu hỏi âm/vần còn có dạng nhận biết cần thiết; chưa đánh giá độ khó thực nghiệm và chưa thẩm định từng câu theo từng trang sách. Không thay thế đánh giá đọc thành tiếng, kể chuyện, viết tay. Tự luận giữ dấu tiếng Việt, không phân biệt hoa/thường; giáo viên xem xét cách diễn đạt tương đương ngoài danh sách đáp án.

## Tệp và kiểm thử
- Hai tệp cũ thay đổi: index.html (phiên bản, tải bank mới), js/lesson-core.js (V1). 1.083 tệp cũ còn lại giữ nguyên SHA-256 trong bản thử nghiệm.
- Node: tests/vietnamese1_test.js – 138 lượt JSON + encode/decode, 159 ca phân biệt dấu, kiểm tra cấu trúc cả 952 bộ + 38 review.
- Chromium: tests/vietnamese1_browser_test.py – menu, 138 lượt khởi chạy, 4 chế độ không danh sách, đua và vòng quay 2 đội, chỉnh bài và chia sẻ, vượt ải 10/10 sau trả lời sai (fetch giả lập JSON của link ngắn).
- Chromium: tests/roster_upgrade_test.py – nhập 299 HS giả lập, nhập lại không nhân đôi, Excel XLSX, xác nhận thay lớp, gọi tên, lưu dữ liệu.
- Node: tests/cloud_mock_test.js – đồng bộ mô phỏng. Không dùng Supabase thật.
- Bản vá không có danh sách học sinh thật; chưa đưa lên GitHub, chờ nghiệm thu trên thiết bị người dùng.
