# V2.2A.5 — Lịch sử và Địa lí 4–5

## Phạm vi và nguồn đối chiếu (14/12/2026)
- SGK lớp 4 bản chỉnh sửa: https://sgk.olm.vn/thu-vien-so/doc-sach/shs-lich-su-va-dia-li-4.4502889829 — mục lục 27 bài, chia HK I bài 1–14, HK II bài 15–27.
- SGV lớp 5: https://sgk.olm.vn/thu-vien-so/doc-sach/sgv-lich-su-va-dia-li-5.4502896326 — mục lục 28 bài, mục tiêu và ôn tập HK I (bài 1–11), HK II (12–28).
- NXB Giáo dục Việt Nam, hướng dẫn dùng SGK 2026–2027: https://dangbo.nxbgd.vn/bai-viet/nha-xuat-ban-giao-duc-viet-nam-thong-bao-ve-viec-su-dung-sach-giao-khoa-nam-hoc-2026-2027
- Thông tư 17/2025/TT-BGDĐT ngày 12/9/2025, Phụ lục I, sửa chương trình Lịch sử và Địa lí tiểu học: tên vùng Trung du và miền núi phía Bắc; gộp nội dung Duyên hải miền Trung và Tây Nguyên thành Bắc Trung Bộ và Nam Trung Bộ; vẫn học Lễ hội Cồng chiêng Tây Nguyên. https://congbaocdn.chinhphu.vn/CongBaoCP/VanBan/2025/9/46255/59050-1-20251409-141017-2025-tt-bgddt.pdf
- Nghị quyết 202/2025/QH15 về sắp xếp cấp tỉnh: https://cms.baochinhphu.vn/nghi-quyet-cua-quoc-hoi-ve-sap-xep-don-vi-hanh-chinh-cap-tinh-102250612191145158.htm — 34 đơn vị cấp tỉnh, 28 tỉnh và 6 thành phố; Kiên Giang và An Giang sắp xếp thành An Giang.
- Địa phương Lại Sơn, đặc khu Kiên Hải: https://kienhai.angiang.gov.vn/kien-hai-chuc-le-hoi-nghinh-ong-lai-son-dac-khu-kien-hai-tinh-an-giang-nam-2025 (tham khảo thêm trang tin chính thức dưới đây).
  https://kienhai.angiang.gov.vn/hop-ban-chuc-le-hoi-nghinh-ong-lai-son-dac-khu-kien-hai-nam-2025
- ASEAN: https://www.mfa.go.th/en/content/timor-leste-declaration-on-admission-asean47-en?cate=5d5bcb4e15e39c306000683c&menu=5d5bd3dc15e39c306002ab1c — Timor-Leste trở thành thành viên thứ 11 ngày 26/10/2025.

Các câu hỏi được tự biên soạn theo danh mục và yêu cầu kiến thức. Không sao chép nguyên văn bài đọc SGK. Chưa đối chiếu từng trang của cả hai SGK chỉnh sửa 2026, chưa thẩm định độ khó thực nghiệm; một số câu nhận biết mốc thời gian, địa danh, thuật ngữ và phương án nhiễu còn đơn giản. Giáo viên cần duyệt trước khi giao bài. Phân chia học kỳ theo mục lục ôn tập, đối chiếu kế hoạch trường. Bài địa phương sử dụng ví dụ Lại Sơn – Kiên Hải – An Giang. Các bài lịch sử giữ tên gọi theo thời kì. Câu hỏi không yêu cầu học thuộc số liệu dân số dễ thay đổi; số liệu giả định được ghi rõ. Không kèm bản đồ, ảnh di tích hoặc MP3 mới; có câu luyện đọc thông tin bằng lời. Giải thích mặc định là đáp án, các câu trọng tâm có diễn giải thêm.

## Số liệu
- L4: 14 + 13 = 27 bộ; L5: 11 + 17 = 28 bộ.
- 51 bài kiến thức riêng (510 lượt câu), 4 bài ôn tập tái sử dụng (40 lượt), 4 bộ ôn cuối kỳ tuyển chọn (40 lượt không tính vào tổng).
- 550 lượt theo bài, 440 MC và 110 TL; 508 đề dẫn khác nhau.
- Tổng app: 1096 bộ bài (10960 lượt) + 60 câu gốc = 11020 lượt; 48 bộ ôn cuối kỳ bổ sung không tính trùng.

## Tệp và kiểm thử
Chỉ ghi đè hai tệp cũ: `index.html`, `js/lesson-core.js`. Đăng ký bank L4/L5, chấm tự luận phân biệt dấu tiếng Việt. Thêm `data/lsdl-lessons.js`, 59 JSON trong `lessons/`, tài liệu biên soạn/mapping/audit, hai script kiểm thử. Các tệp dữ liệu, quản lý lớp và game cũ giữ nguyên (1334/1336 tệp bản nền không đổi theo SHA-256).

Đã chạy trên bản nền V2.2A.4 ghép bản vá:
- `node tests/lsdl_test.js`: validate toàn bộ danh mục 1096 bài + 48 bộ ôn; 59 JSON/share round trips, 269 lượt biến thể đáp án, xác minh nguồn câu ôn tập; 440 MC, 110 TL.
- `python tests/lsdl_browser_test.py`: Chromium/Playwright, 4 lựa chọn khối-học kỳ, khởi chạy 59 bộ, 4 chế độ không danh sách, đua 2 đội và vòng quay, sửa bản sao và giao link, trang học sinh dùng fixture JSON, sai chơi lại, đạt 100%, dữ liệu mô phỏng không đổi, không lỗi JS.
- `python tests/roster_upgrade_test.py`: nhập JSON 299 tên giả lập và nhập lại, Excel mẫu, lớp trùng, lớp mới, không danh sách, lưu localStorage.
- `python tests/tnxh_browser_test.py`: hồi quy TNXH lớp 1–3, 6 lựa chọn khối-học kỳ và chế độ chơi/giao bài.
- `node tests/cloud_mock_test.js`: đồng bộ mô phỏng; không có Supabase thật.

Chưa kiểm tra thiết bị của giáo viên, chưa Push GitHub, chưa kiểm thử link công khai. Không kèm tên học sinh thật. Không thay đổi cơ chế lưu danh sách. Kiểm thử kỹ thuật không phải thẩm định nội dung.
