# V2.2A.8 — English Global Success 1–5

- Phạm vi được giáo viên xác nhận: Global Success lớp 1–5.
- 92 Unit, 920 lượt câu theo bài (736 MC, 184 TL), 10 bộ ôn cuối kỳ tái sử dụng câu trong học kỳ tương ứng. 899 đề dẫn khác nhau. 60 ngữ liệu đọc tự biên soạn cho lớp 3–5, 180 câu đọc hiểu.
- Lớp 1–2: Unit 1–8 HK I, 9–16 HK II; lớp 3–5: Unit 1–10 HK I, 11–20 HK II. Chưa có bộ riêng cho Starter/Fun time/Review giữa kỳ.
- Danh mục và từ vựng tham khảo: https://heid.vn/kham-pha-tu-vung-tieng-anh-lop-1-global-success/ ; https://heid.vn/tu-vung-tieng-anh-lop-2-global-success-chien-luoc-hoc/ ; https://admin.dorabot.io/dora/phat-am/lop-3 ; https://admin.dorabot.io/dora/phat-am/lop-4 ; https://khaitri.hious.io.vn/tieng-anh-pho-thong/lop-5 ; https://viobuddy.com/blog/tieng-anh-lop-5-global-success-tu-vung-mau-cau . Chỉ tham chiếu danh mục/chủ đề, không sao chép bài đọc SGK. Xem ENGLISH_MAPPING.txt và các tệp EDITORIAL để duyệt nội dung.
- Thay đổi 4 tệp cũ: index.html, js/lesson-core.js, js/audio.js, js/lesson-player.js. Giữ nguyên 1.600 tệp cũ trong cây mã nguồn dùng kiểm thử.
- Mã E1–E5; tự luận dùng NFC, không bỏ dấu nháy, chuẩn hóa nháy cong/nháy thẳng, bỏ qua hoa/thường, khoảng trắng thừa và dấu câu cuối. Sắp xếp câu có gợi ý từ đầu tiên. Chỉ công nhận các đáp án đã liệt kê khi tự học; giáo viên xác nhận cách trả lời phù hợp khi chơi trên lớp.
- Giọng đọc English dùng SpeechSynthesis nếu thiết bị có voice en; ưu tiên en-GB cục bộ. Không có voice tiếng Anh thì hiện thông báo, không đọc tiếng Anh bằng voice tiếng Việt. Một số câu song ngữ/chính tả chỉ đọc lời dẫn tiếng Anh. Không phải bài kiểm tra nghe độc lập, không đánh giá phát âm. Kiểm tra chọn voice bằng mô phỏng, chưa nghe thử trên máy Windows của giáo viên.
- Câu hỏi ưu tiên thông hiểu/vận dụng nhưng có câu nhận biết phù hợp lớp nhỏ; phương án nhiễu chính tả và câu củng cố đôi khi dễ. Chưa thẩm định từng trang, chưa đo độ khó. Một số phản hồi chỉ nêu đáp án mẫu.

## Kiểm thử đã thực hiện
- node tests/english_test.js: 1.355 bộ, 72 ôn tập, 102 vòng JSON/link, 204 đáp án tự luận có biến thể/kiểm tra chính tả, 180 câu đọc hiểu.
- python tests/english_browser_test.py: đủ 10 lựa chọn khối/học kỳ, 102 lần khởi chạy, 4 chế độ không danh sách, chia đội, gọi tên, giao link, vượt ải với fetch giả lập.
- python tests/english_voice_test.py: mô phỏng danh sách voice và phát âm, chọn đúng ngôn ngữ ở hai giao diện, cảnh báo thiếu voice, hồi quy tiếng Việt.
- python tests/roster_upgrade_test.py: JSON 299 học sinh giả lập, Excel mẫu, nhập trùng, giữ ngân hàng.
- node tests/experience_test.js và node tests/cloud_mock_test.js: hồi quy dữ liệu HĐTN và đồng bộ mô phỏng.
- Chưa triển khai GitHub Pages, chưa kiểm thử trên máy giáo viên hoặc kết nối cloud thực tế.
