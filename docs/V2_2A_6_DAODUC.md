# V2.2A.6 – Đạo đức lớp 1, 2, 4, 5 (KNTT)

## Phạm vi
- Lớp 1: 30 bài (15 HK I, 15 HK II); lớp 2: 15 bài (8/7); lớp 4: 9 bài (5/4); lớp 5: 8 bài (5/3). Phân theo kế hoạch tham khảo; bài 5 lớp 4, 5 có thể trải qua hai kỳ, đặt vào kỳ bắt đầu. Lớp 2 có kế hoạch khác đặt bài 9 ở cuối HK I. Giáo viên đối chiếu kế hoạch trường, sử dụng bản sao chỉnh sửa khi cần; ôn kỳ tuyển chọn trong kỳ gán, không phải đề đánh giá chính thức.
- 248 tình huống riêng, mỗi tình huống 1 câu chọn hành vi và 1 câu chọn lí do; 124 câu trả lời ngắn (tổng 620 đề dẫn, 496 TN/124 TL). 8 bộ ôn chọn 8 TN hành vi + 2 TL từ bài cùng kỳ; không cộng trùng vào tổng.
- 1.158 bộ bài học, 56 bộ ôn bổ sung; 11.580 lượt câu theo bài (11.640 nếu tính 60 câu gốc đã thống kê trước đây). Không đồng nghĩa 11.640 câu độc lập duy nhất.
- Không thay dữ liệu học sinh, D3 hoặc Supabase. Bộ chấm tại trang học sinh phân biệt dấu đối với D1/D2/D4/D5; D3 và môn cũ không đổi. Tự luận nhận các biến thể đã khai báo, không hiểu tự do mọi cách diễn đạt.

## Nguồn đối chiếu danh mục và kế hoạch (truy cập 14/12/2026)
- https://download.vn/ke-hoach-day-hoc-mon-dao-duc-1-sach-ket-noi-tri-thuc-62403
- https://thivien.org/dao-duc-2-kn/index.jsp
- https://lop2.vn/ke-hoach-bai-day-dao-duc-2-tuan-18-bai-8-bao-quan-do-dung-gia-dinh-tiet-2-nam-hoc-2026-2027-tich-hop-nang-luc-so-va-ai-9145/
- https://www.vietjack.com/dao-duc-4-kn/index.jsp
- https://download.vn/ke-hoach-day-hoc-mon-dao-duc-4-sach-ket-noi-tri-thuc-68356
- https://download.vn/ke-hoach-day-hoc-mon-dao-duc-5-sach-ket-noi-tri-thuc-76107

Các tình huống là nội dung tự biên soạn, không chép bài SGK. Tài liệu nguồn dùng để đối chiếu mục lục và kế hoạch tham khảo; chưa đối chiếu từng trang SGK. Một số câu củng cố ở mức nhận biết và phương án nhiễu dễ loại bỏ. Các câu hỏi chọn hành vi/lí do cùng tình huống là bài luyện tập liên kết, có thể gợi ý lẫn nhau khi xáo câu; không dùng làm đề kiểm tra độc lập. Giáo viên thẩm định độ khó và cách ứng xử trước sử dụng. Trò chơi không thay thế quan sát hành vi và phẩm chất thực tế.

## Kiểm thử thực hiện
- `node tests/ethics_test.js`: cấu trúc ngân hàng, 70 lượt encode/decode và đối chiếu file JSON, 436 lượt biến thể đáp án (gồm bộ ôn), nguồn câu ôn, bảo toàn D3.
- `python tests/ethics_browser_test.py`: 8 lựa chọn lớp/kỳ, cả 70 bộ khởi chạy engine, 4 chế độ không danh sách, chia đội và quay gọi tên, chỉnh sửa bản sao/giao link; thử trang học sinh với fixture fetch, trả lời sai chơi lại và hoàn thành 10/10. Chromium/Playwright.
- `python tests/roster_upgrade_test.py`: 299 học sinh giả lập 14 lớp, nhập lại không nhân đôi, nhập XLSX xử lí lớp trùng, lưu dữ liệu.
- `node tests/cloud_mock_test.js`: đồng bộ giả lập, không kiểm thử Supabase thật.
- `node tests/lsdl_test.js`: hồi quy ngân hàng trước (không tải module mới trong test cũ).
- Bản vá chỉ ghi đè index.html và js/lesson-core.js, thêm các tệp ngân hàng, hướng dẫn và kiểm thử. Chưa triển khai GitHub, chưa nghiệm thu trên máy giáo viên.
