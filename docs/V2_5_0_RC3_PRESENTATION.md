# RC3 — Professional UX & Presentation (bản thử nghiệm)

Nền: V2.5.0-RC2. Ưu tiên trình chiếu trong lớp. Không sửa luật chơi, dữ liệu, khóa localStorage, giao diện trang chủ hay cấu hình Supabase.

- Khi chia đội, chọn lớp và số đội như cũ. Nhấn **Trình chiếu danh sách đội**. Xem tất cả hoặc chọn từng đội, dùng nút Toàn màn hình nếu cần. Đóng để trở lại; danh sách đã chia không đổi. Chỉ trình chiếu trong lớp, không chia sẻ ảnh có họ tên thật.
- Khi chơi, chế độ **Aa Chữ TV** mặc định bật. Nhấn nút để quay lại chữ chuẩn; nhấn **TV** để bật/tắt toàn màn hình. Câu hỏi có khung riêng, đáp án rộng hết vùng chơi. Nội dung dài vẫn cuộn được, không cắt chữ. Chữ lớn ở tên học sinh được gọi. TV Full HD: câu hỏi tối đa 68 px, đáp án 52 px, từng đội 64 px (CSS pixels; độ phân giải, mức zoom và khoảng cách xem ảnh hưởng thực tế).
- PWA đổi cache sang 2.5.0-RC3, tái sử dụng gói RC2 hoặc V2.4.10 khi SHA-256 khớp. Không ép reload, không xóa localStorage. Gói bổ sung vẫn 1560 tài nguyên.

## Kiểm thử
- `python tests/presentation_rc3_test.py`: Chromium, nguồn HTML/CSS/JS nhúng và localStorage giả lập, dữ liệu mẫu. 9 nhóm PASS: khởi động, danh sách tất cả/từng đội, đóng giữ nguyên đội, 4 chế độ MC/TL, kích thước 6 viewport/chuyển chữ chuẩn, dữ liệu gốc không đổi và không lỗi JS. Câu mẫu ngắn vừa khung ở 1920x1080, 1366x768, 1280x720; ở màn nhỏ hoặc văn bản dài có cuộn.
- `node tests/pwa_v2410_test.cjs`: 17/17 PASS, mô phỏng Service Worker, chuyển pack RC2 -> RC3.
- `node tests/secure_backup_rc2_test.cjs`: 10/10 PASS.
- Các bộ hồi quy chuyên cần, khen thưởng, dữ liệu, lịch sử chạy đồng thời bị timeout, không tính PASS toàn bộ. Cần chạy riêng trên máy thật. Không nghiệm thu Service Worker thật hay TV thực tế tại môi trường này.
- Các thay đổi ở tests cũ chỉ cập nhật kỳ vọng phiên bản, PWA test đổi cache nguồn RC2.
- RC3 này chưa bổ sung chỉnh âm lượng/MC, nhắc sao lưu định kỳ hoặc thiết kế lại giấy khen.

## Nghiệm thu
Sao lưu JSON hoặc .dttbackup ngoài dự án và giữ bản mã nguồn RC2. Chép bản vá, bật máy chủ đúng origin cũ. Trong PWA bấm Kiểm tra cập nhật, đóng mọi tab/cửa sổ Đảo Tri Thức rồi mở lại. Kiểm tra bộ nhớ đệm RC3, số lượng tài nguyên, dữ liệu lớp và lịch sử. Không xóa dữ liệu trang web. Thử hai/bốn đội, câu ngắn/dài, tự luận, gọi tên, trả lời đúng/sai, sao thưởng, sao lưu. Tắt máy chủ và thử mở lại ngoại tuyến. Chưa push GitHub trước khi nghiệm thu.
