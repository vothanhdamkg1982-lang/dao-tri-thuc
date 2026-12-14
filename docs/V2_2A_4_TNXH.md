# Đảo Tri Thức V2.2A.4 — Tự nhiên và Xã hội 1–3

Bản vá tăng thêm dữ liệu theo bộ sách Kết nối tri thức với cuộc sống. Không chứa danh sách học sinh thật hoặc đề kiểm tra chính thức. Không thay đổi Supabase, lưu trữ danh sách, cơ chế nhập Excel/JSON. Cần V2.2A.3e đầy đủ.

## Danh mục và phân kỳ

| Khối | HK I | HK II | Tổng bài (gồm ôn chủ đề) | Câu theo bài |
|---|---:|---:|---:|---:|
| 1 | 14 | 14 | 28 | 280 |
| 2 | 17 | 14 | 31 | 310 |
| 3 | 14 | 16 | 30 | 300 |
| Tổng | 45 | 44 | 89 | 890 |

Mỗi bài 8 TN, 2 TL ngắn. 71 bài có 710 lượt biên soạn (709 đề dẫn khác nhau); 18 bài ôn chủ đề dùng lại 180 lượt câu từ bài trước, có thể xuyên học kỳ nếu chủ đề bắt đầu ở học kỳ I và kết thúc ở học kỳ II. 6 bộ ôn cuối kỳ dùng lại câu trong đúng học kỳ, không tính thêm vào tổng. Các câu hỏi tự viết, không trích nguyên văn câu hỏi SGK. Học kỳ tham khảo; cần đối chiếu kế hoạch nhà trường.

## Nguồn đối chiếu danh mục/PPCT

- Lớp 1: https://www.sgkvn.com/lop-1-1/ket-noi-tri-thuc-voi-cuoc-song-3/tu-nhien-va-xa-hoi-1-43.html
- Lớp 1 PPCT: https://vndoc.com/phan-phoi-chuong-trinh-mon-tu-nhien-xa-hoi-lop-1-sach-ket-noi-tri-thuc-voi-cuoc-song-204366
- Lớp 2: https://thivien.org/tu-nhien-xa-hoi-2-kn/index.jsp
- Lớp 2 PPCT: https://hoatieu.vn/phan-phoi-chuong-trinh-tu-nhien-xa-hoi-lop-2-sach-ket-noi-tri-thuc-voi-cuoc-song-208643
- Lớp 3: https://thivien.org/tu-nhien-va-xa-hoi-3-kn/index.jsp
- Lớp 3 PPCT: https://hoatieu.vn/ke-hoach-day-hoc-mon-tu-nhien-xa-hoi-lop-3-ket-noi-tri-thuc-voi-cuoc-song-214888
- Đầu số báo cháy: https://pccc-congan.hochiminhcity.gov.vn/w/khi-gap-su-co-khan-cap-nguoi-dan-can-bao-2612080921

Tệp TNXH_MAPPING.txt ghi tên và mã bài; TNXH1/2/3_EDITORIAL.txt chứa nội dung biên soạn (dòng MC: đề dẫn | đáp án | hai nhiễu | giải thích tùy chọn; dòng ! là tự luận, @ là lấy câu ôn). TNXH_AUDIT.json ghi nguồn đề dẫn theo bài. Các tệp này chỉ dùng giáo viên rà soát; dữ liệu câu hỏi luyện tập vốn công khai trên app. Không phải đề thi bảo mật.

## Tích hợp

- `data/tnxh-lessons.js`: đăng ký N1/N2/N3; `lessons/`: 95 JSON tương ứng để mở liên kết ngắn.
- `index.html`, `js/lesson-core.js`: đăng ký môn mới. Với N1–N3, so sánh tự luận có dấu (Unicode NFC, bỏ khác biệt hoa/thường và dấu câu cuối), chấp nhận biến thể đã khai báo; các môn cũ giữ chính sách cũ.
- Tổng: 1.041 bộ bài/ôn chủ điểm, 10.410 lượt câu theo bài + 60 câu gốc = 10.470 lượt câu; 44 bộ ôn cuối kỳ bổ sung.

## Kiểm thử đã chạy trên bản nền hợp nhất

- `node tests/tnxh_test.js`: PASS, toàn bộ 1.041 bộ và 44 ôn hợp lệ; 712 TN, 178 TL theo bài mới; 95 vòng JSON và encode/decode; 397 lượt kiểm tra đáp án chấp nhận (gồm ôn cuối kỳ); truy xuất nguồn câu ôn, kiểm tra phân biệt nam/năm.
- `python tests/tnxh_browser_test.py`: PASS, Chromium. 6 lựa chọn lớp/HK, 95 bộ mới khởi chạy, 4 chế độ không danh sách, đua thuyền có gọi tên, sửa bản sao, giao link ngắn, học sinh trả lời sai và chơi lại, đúng toàn bộ. Dùng dữ liệu giả lập, fetch tệp ngắn mô phỏng.
- `python tests/roster_upgrade_test.py`: PASS, JSON 299 học sinh giả lập 14 lớp; nhập lại không nhân đôi; Excel .xlsx, xác nhận lớp trùng, bảo toàn ngân hàng lưu trữ; gọi tên lớp mới.
- `node tests/vietnamese1_test.js`: PASS trên mốc dữ liệu của bản Tiếng Việt lớp 1; kiểm tra chấm có dấu và liên kết cũ.
- `node tests/cloud_mock_test.js`: PASS (mô phỏng, không phải kết nối Supabase thật).
- Đối chiếu byte toàn bộ 1.231 tệp của bản nền: 1.229 giữ nguyên; hai tệp thay đổi như mô tả.

## Giới hạn và duyệt chuyên môn

Đã đối chiếu mục lục và kế hoạch dạy học tham khảo, không thẩm định từng trang SGK. Câu hỏi ưu tiên thông hiểu, vận dụng nhưng vẫn có câu nhận biết khái niệm cần thiết, nhất là lớp 1 và tự luận ngắn. Chưa đo độ khó thực nghiệm; một số phương án nhiễu dễ phân biệt. Không tự nhận đã kiểm định chuyên môn. Giáo viên cần duyệt trước khi giao chính thức. Không thay thế hoạt động thực hành, quan sát thực tế, đánh giá nói/viết. Chưa triển khai GitHub hoặc kết nối Supabase thật. Câu hỏi mới dùng giọng đọc tiếng Việt của thiết bị nếu có, không bổ sung MP3.
