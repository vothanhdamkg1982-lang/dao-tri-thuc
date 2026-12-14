# ĐẢO TRI THỨC V2.2A.2c – Toán 4 và 5
Tác giả phần mềm: Võ Thanh Đậm.

## Cài đặt cục bộ
- Bản vá yêu cầu V2.2A.2b đã nghiệm thu. Sao lưu mã nguồn và xuất JSON dữ liệu lớp trước khi cập nhật.
- Giải nén bản vá vào thư mục gốc dao-tri-thuc (nơi có index.html), chọn ghi đè. Không chép thư mục ZIP lồng vào dự án.
- Mở lại địa chỉ localhost đang dùng và Ctrl+F5. Không cần Git push tại đợt này; gộp phát hành V2.3 sau khi hoàn thiện các môn.
- Chọn Toán, lớp 4 hoặc 5, HK I/II, Theo bài hoặc Ôn cuối kỳ. Thử Bài 25 lớp 4 (tổng/hiệu), Bài 60–65 lớp 4 (phân số), Bài 38–41 lớp 5 (tỉ số/phần trăm), Bài 52 lớp 5 (thể tích), Bài 59–60 lớp 5 (chuyển động), Bài 64 lớp 5 (biểu đồ quạt).

## Nội dung
- Lớp 4: 37 + 36 = 73 bài. Lớp 5: 35 + 40 = 75 bài. 8 trắc nghiệm và 2 tự luận ngắn/bài; 4 bộ ôn cuối kỳ tuyển chọn từ câu hỏi theo bài, không tính lặp vào tổng.
- Tổng: 1.480 lượt câu theo bài (1.184 TN, 296 TL), 1.460 đề dẫn khác nhau theo so sánh văn bản chính xác. Câu hỏi được tự biên soạn bằng mẫu kiến thức và tình huống, có số liệu thay đổi kiểm soát; chưa phải thẩm định chuyên môn hoặc đo độ khó thực nghiệm.
- Mục lục đối chiếu: https://tailieumoi.vn/bai-viet/74086/giai-sgk-toan-lop-4-ket-noi-tri-thuc-giai-bai-tap-toan-lop-4-ket-noi-tri-thuc-tap-1-tap-2-hay-chi-tiet ; https://vietjack.com/toan-5-kn/index.jsp . Phân HK theo tập sách; giáo viên đối chiếu kế hoạch trường và SGK thực tế.
- Tổng thư viện theo mã nguồn: 568 bộ bài học, 5.680 lượt câu theo bài, 28 bộ ôn bổ sung; thêm 60 câu gốc = 5.740 lượt câu. Các bộ ôn có thể dùng lại câu.
- Hình SVG tự động cho một số câu về biểu đồ, hình hộp, hình lập phương, tam giác, hình thang và hình tròn. Bài thực hành bằng dụng cụ vẫn cần giáo viên tổ chức thực hành, không thể thay thế hoàn toàn bằng câu hỏi.
- Điều chỉnh giới hạn danh sách bài từ 500 lên 5.000, không thay đổi dữ liệu học sinh, định dạng lưu cục bộ, nhập Excel/JSON hay thiết lập máy chủ. Không có danh sách học sinh thật hoặc đề thi riêng trong bản vá.

## Kiểm thử đã chạy trên môi trường kiểm thử
- node tests/math45_test.js: PASS 568 bài, 28 bộ ôn; 148 bài mới, 1.184 TN, 296 TL; 152 bộ JSON/link dài encode/decode; 162 lượt câu (kể cả bộ ôn) có SVG.
- python tests/math45_arithmetic_test.py: PASS 2.116 biểu thức chính xác khác nhau trong các ứng viên sinh câu (gồm cả ứng viên không được chọn), 1.063 TN có các phương án số khác nhau về giá trị.
- python tests/math45_browser_test.py: PASS 4 lựa chọn lớp/học kỳ, 152 bộ chạy trên game engine, 4 chế độ không có roster lớp 5, chia đội/gọi tên, edit/share, chơi trang học sinh với fetch giả lập, chơi lại khi sai, hoàn thành 10/10, dữ liệu không đổi, không lỗi JS được ghi nhận.
- python tests/roster_upgrade_test.py: PASS nhập JSON 299 học sinh giả lập, nhập lại không nhân đôi, đọc mẫu XLSX và xác nhận thay lớp, giữ dữ liệu, 4 chế độ không roster, chia đội/gọi tên.
- node tests/cloud_mock_test.js: PASS mô phỏng client; không kiểm tra Supabase thật.
- Chưa kiểm thử trên máy giáo viên, GitHub Pages hoặc toàn bộ trình duyệt/thiết bị. Chưa thẩm định từng câu theo SGK và chưa xác minh độ khó thực tế. Các bài kiểm thử đếm số cũ được giữ làm lịch sử phiên bản, dùng math45_test.js cho số lượng phiên bản này.
