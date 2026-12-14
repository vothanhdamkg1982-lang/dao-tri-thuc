# V2.2A.3c – Tiếng Việt lớp 4

- 32 bài học kỳ I, 30 bài học kỳ II, 62 ngữ liệu tự biên soạn; mỗi bài 8 trắc nghiệm, 2 tự luận ngắn.
- 620 lượt câu theo bài, 556 đề dẫn khác nhau (một số câu củng cố dùng lại trong hai bài cùng tuần, hoặc có cùng đề dẫn nhưng phương án khác). Hai bộ ôn cuối kỳ tuyển từ ngân hàng, không tính thêm 20 câu vào tổng.
- Tổng tích lũy: 754 bộ bài học, 7540 câu theo bài + 60 câu gốc = 7600 câu; 34 bộ ôn bổ sung.
- Thêm V4 vào bộ kiểm tra và đăng ký ngân hàng; giữ nguyên bộ chấm có dấu của Tiếng Việt. Câu hỏi dấu câu dạng tự luận yêu cầu viết tên dấu.
- Chỉ thay đổi hai tệp cũ: index.html, js/lesson-core.js. Không sửa dữ liệu lớp, nhập Excel, Supabase hay ngân hàng cũ.

## Đối chiếu nội dung
- https://www.vietjack.com/tieng-viet-4-kn/tieng-viet-lop-4-tap-1.jsp
- https://www.vietjack.com/tieng-viet-4-kn/tieng-viet-lop-4-tap-2.jsp
- Đối chiếu danh mục và các mục Luyện từ và câu, Viết. Ngữ liệu mới, không sao chép bài đọc SGK. Một số câu củng cố ở mức nhận biết; chưa có thẩm định từng trang SGK hoặc độ khó thực nghiệm.

## Kiểm thử thực hiện
- Node.js: 754 bài, 34 bộ ôn, 620 câu mới, 64 vòng đọc/ghi JSON và mã chia sẻ, 116 ca đối chiếu dấu, 15 câu phân biệt chữ hoa/chữ thường.
- Chromium: chọn đúng hai học kỳ, mở 64 bộ, 4 chế độ không danh sách, chia đội/gọi tên, sửa và giao link, vượt ải sai thì làm lại, hoàn thành 10/10. Dữ liệu mô phỏng không đổi.
- Kiểm tra hồi quy nhập JSON 299 học sinh giả lập, Excel XLSX, xác nhận lớp trùng, lưu cục bộ, gọi tên.
- Cloud mock test PASS. Không kiểm tra Supabase thật hay GitHub Pages thật.
