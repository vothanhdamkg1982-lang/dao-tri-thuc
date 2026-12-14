# V2.2A.3d — Tiếng Việt lớp 5 Kết nối tri thức với cuộc sống

## Phạm vi
- 32 bài HK I, 30 bài HK II, 620 lượt câu hỏi theo bài. Mỗi bài gồm 4 trắc nghiệm đọc hiểu/ngữ nghĩa, 4 trắc nghiệm luyện từ và câu/viết, 1 tự luận ngắn đọc hiểu, 1 tự luận ngắn luyện tiếng Việt.
- 62 ngữ liệu tự biên soạn (không phải nguyên văn SGK), 31 nhóm luyện tập dùng chung cho hai bài cùng tuần; 465 đề dẫn khác nhau trong 620 lượt. 2 bộ ôn cuối kỳ tuyển chọn (không cộng trùng vào tổng).
- Đối chiếu tên bài và tiến trình luyện từ/câu, viết từ mục lục tham khảo: https://www.vietjack.com/tieng-viet-5-kn/index.jsp ; https://www.findu.vn/tieng-viet-5-kn/ . Danh mục chi tiết trong TV5_MAPPING.txt. Chưa đối chiếu từng trang sách và chưa thẩm định độ khó thực nghiệm; có một số câu củng cố kiến thức nhận biết. Các ngữ liệu đọc là bài luyện mở rộng theo chủ đề, không thay thế đọc văn bản SGK. Tự luận ngắn so khớp đáp án có dấu tiếng Việt, không phân biệt hoa/thường; câu hỏi cần phân biệt viết hoa được đặt ở dạng trắc nghiệm.
- Tổng tích lũy: 816 bộ bài học / 8.160 lượt câu theo bài, 36 bộ ôn bổ sung và 60 câu gốc (8.220 lượt câu không tính các bộ ôn tuyển chọn).

## Kiểm thử thực hiện trên bản tái dựng V2.2A.3c từ các gói ZIP
- `node tests/vietnamese5_test.js`: 64 bộ qua validateList, JSON khớp dữ liệu JS, encode/decode; 496 MC, 124 TL, 62 ngữ liệu, 122 kiểm tra phân biệt dấu, 6 câu trắc nghiệm có phương án phân biệt hoa/thường.
- `python tests/vietnamese5_browser_test.py`: Chromium; cả hai HK, mở đủ 64 bộ bằng game engine, 4 chế độ không danh sách, chia đội/gọi tên, sửa và tạo link, trang vượt ải mô phỏng fetch JSON, chơi lại khi sai và hoàn thành 10/10; dữ liệu mô phỏng giữ nguyên, không có lỗi JS được ghi nhận.
- `python tests/roster_upgrade_test.py`: nhập JSON 299 học sinh giả lập, nhập XLSX từ mẫu, xác nhận lớp trùng, chơi khi không có danh sách và vòng quay lớp mới.
- `node tests/cloud_mock_test.js`: đồng bộ mô phỏng và xử lý xung đột phiên bản PASS. Không kết nối Supabase thật.
- `node tests/vietnamese4_test.js`: kiểm tra ngân hàng lớp 4 và các môn trước (không nạp V5) PASS.

## Triển khai
Bản vá gia tăng V2.2A.3c. Hai tệp hiện có được sửa: index.html và js/lesson-core.js. Các dữ liệu, cơ chế lưu danh sách, Excel/JSON, cấu hình cloud được giữ nguyên. Chưa push/deploy GitHub và chưa nghiệm thu trên máy giáo viên.
