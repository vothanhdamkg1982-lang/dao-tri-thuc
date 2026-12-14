# V2.2A.7 – Hoạt động trải nghiệm 1, 4, 5

## Phạm vi
- 35 tuần mỗi khối, chỉ hoạt động giáo dục theo chủ đề (tiết 2), không thêm tiết sinh hoạt dưới cờ hoặc sinh hoạt lớp.
- Mỗi tuần 4 tình huống tự biên soạn: 4 câu chọn hành vi, 4 câu giải thích lí do; 2 câu trả lời ngắn. Tổng 840 TN + 210 TL = 1.050 lượt câu. Các cặp câu dùng chung tình huống có thể gợi ý nhau, phục vụ luyện tập.
- 6 bộ ôn cuối kỳ tuyển chọn từ cùng khối và học kỳ, không cộng trùng vào tổng câu. 18 tuần HK I, 17 tuần HK II theo quy ước của app; giáo viên đối chiếu PPCT trường.
- HĐTN lớp 2 và 3 giữ nguyên, toàn cấp có 175 bộ tuần và 10 bộ ôn cuối kỳ riêng.
- Toàn ứng dụng có 1.263 bộ bài học/ôn chủ điểm, 12.630 lượt câu theo bài, 62 bộ ôn cuối kỳ bổ sung; cộng 60 câu gốc = 12.690 lượt (không tính trùng bộ ôn cuối kỳ).
- H1, H4, H5 phân biệt dấu tiếng Việt khi chấm TL; H2, H3 giữ cách chấm trước đây.

## Nguồn đối chiếu danh mục (truy cập 14/12/2026)
- Lớp 1: https://hoatieu.vn/mau-phan-phoi-chuong-trinh-hoat-dong-trai-nghiem-lop-1-bo-sach-ket-noi-tri-thuc-voi-cuoc-song-203063 (mẫu KHDH/PPCT 35 tuần).
- Lớp 4: https://download.vn/ke-hoach-day-hoc-mon-hoat-dong-trai-nghiem-4-sach-ket-noi-tri-thuc-68342 (bảng hoạt động giáo dục theo chủ đề, 35 tuần).
- Lớp 5: https://download.vn/ke-hoach-day-hoc-mon-hoat-dong-trai-nghiem-5-sach-ket-noi-tri-thuc-76106 (mẫu 3 PPCT, cột hoạt động giáo dục theo chủ đề).
Tên hoạt động được giữ theo danh mục tham khảo, rút gọn dấu câu ở một số tiêu đề. Tuần 2–4, 6–8... lớp 1 là các tiết nối tiếp của cùng bài; đánh số phần (1),(2),(3) để tránh nhầm với tiết 2 trong tuần. Mỗi trường có thể điều chỉnh tiến độ. Không khẳng định đã đọc từng trang SGK hoặc đo độ khó thực nghiệm. Câu hỏi tình huống được tự biên soạn; một số phương án nhiễu dễ loại, có câu nhận biết nền. Hoạt động trải nghiệm cần đánh giá qua thực hành, sản phẩm, quan sát; trò chơi không thay thế.

## Kiểm thử thực tế
- `node tests/experience_test.js`: 105 bài + 6 review; 840 TN, 210 TL; 1.050 đề dẫn riêng; 111 lượt kiểm tra JSON và encode/decode; 522 biến thể TL (bao gồm bộ ôn); nguồn câu ôn đúng khối/học kỳ; kiểm tra dấu tiếng Việt.
- `python tests/experience_browser_test.py`: Chromium, 6 lựa chọn HK và bộ ôn, khởi chạy toàn bộ 111 bộ, 4 chế độ không danh sách, đua 2 đội và vòng quay theo danh sách giả lập, sửa/giao link, học sinh sai chơi lại và 10/10; không lỗi JS trong ca thử.
- `python tests/roster_upgrade_test.py`: 299 học sinh giả lập, nhập lại không nhân đôi; Excel mẫu XLSX, xác nhận lớp trùng; lớp mới; lưu cục bộ.
- `node tests/cloud_mock_test.js`: đồng bộ mô phỏng, không kết nối Supabase thật.
- Đối chiếu bản nền V2.2A.6: 1.482 tệp giữ nguyên theo byte, 2 tệp thay đổi (index.html, js/lesson-core.js). Không có dữ liệu học sinh thật trong bản vá.
- Chưa triển khai GitHub, chưa kiểm thử dữ liệu thật trên máy giáo viên.
