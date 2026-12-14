# Biên bản kiểm tra kỹ thuật V2.3

## Nguồn kiểm tra

ZIP tổng hợp do giáo viên cung cấp: `DAO_TRI_THUC_V2_0_1_WEB_APP(1).zip`. Có hai cây mã nguồn; cây đầy đủ nằm trong `DAO_TRI_THUC_V2_0_1_WEB_APP/dao-tri-thuc/`, tiêu đề V2.2A.8, có `.git` và 1.709 tệp làm việc (không tính `.git`). Cây ngoài cùng `dao-tri-thuc/` là bản cũ, không dùng làm nền. Bản phát hành không chứa lịch sử `.git`.

## Lỗi và cách sửa

- `js/question-manager.js` chỉ liệt kê 12 bộ (6 tổ hợp Tin học/Công nghệ x 2 HK) từ `data.banks`. HK II của bộ gốc trống nếu chưa nhập, dù các bài học mới đã hiện trên trang chủ. Đây là lỗi phân tách nguồn quản lý, không phải thiếu dữ liệu HK II.
- `js/question-library.js` hiển thị nguồn `lessonList()` theo môn/lớp/học kỳ, tìm kiếm không dấu; thêm/sửa/xóa câu và khôi phục bài gốc. Chỉnh sửa ghi vào `data.lessons` theo ID của bài gốc. Không thay thế các tệp gốc. `js/lessons.js` và `js/classroom-source.js` đọc bản chỉnh sửa hợp lệ cùng một nguồn; bài ôn tập có thể chỉnh riêng. Không tự động đổi các bản ôn tuyển chọn khi sửa bài thường. Link dài chứa bản chụp mới; link ngắn đã đăng không đổi theo chỉnh sửa cục bộ.
- Giữ nguyên kho tự soạn cũ, Excel/JSON, 4 chế độ chơi, giọng đọc Việt/Anh; bổ sung bảo vệ khi không đọc được localStorage, tìm kiếm và thống kê. Khôi phục JSON cần xác nhận rõ.

## Kết quả thực thi

| Kiểm tra | Kết quả |
|---|---|
| Tổ hợp môn–khối–học kỳ của ngân hàng mới | 76/76 PASS |
| Bộ bài học và ôn cuối kỳ | 1.355 + 72 |
| Tệp JSON bài học / mã hóa–giải mã link | 1.427/1.427 PASS |
| Lượt câu theo bài + câu gốc | 13.550 + 60 = 13.610 |
| Kiểm thử JS (`tests/*_test.js`) | 17/17 bộ kiểm thử PASS |
| Tìm không dấu / cả năm / không có kết quả | PASS |
| Sửa, thêm, xóa, giữ câu gốc, phục hồi, giữ dữ liệu qua mô phỏng reload | PASS |
| Trò chơi đọc câu đã sửa / link dài đọc câu mới | PASS |
| Sửa và chạy riêng bộ ôn cuối kỳ | PASS |
| Kho tự soạn cũ, CRUD HK II | PASS |
| Trình duyệt 390px, không phát sinh lỗi JS trong ca kiểm thử | PASS |
| Dữ liệu gốc lỗi không bị ghi đè | PASS |
| Nhập JSON 299 học sinh giả lập + lặp / Excel mẫu, xử lý lớp trùng | PASS |
| 4 chế độ không danh sách, chia đội và vòng quay có danh sách giả lập | PASS |
| Tiếng Anh 102 bài/ôn, vượt ải 10/10, chọn giọng mô phỏng | PASS |
| Cloud mô phỏng | PASS |

**Không phải nghiệm thu triển khai thực:** Chromium được kiểm thử bằng HTML/CSS/JS nội tuyến, mô phỏng localStorage và địa chỉ/link. Điều hướng HTTP thật bị môi trường chặn. Không kết nối Supabase thật, không kiểm tra trình duyệt hoặc dữ liệu học sinh thực tế của giáo viên. Chưa xác nhận quyền công bố đề gốc, chưa thẩm định chuyên môn từng câu. Danh sách học sinh không nằm trong gói mã nguồn. Không bổ sung ngân hàng Âm nhạc/Mĩ thuật/GDTC. Chưa Push lên GitHub.

## Cách kiểm thử lại

Tại thư mục dự án, với Node.js và Python có Playwright/Chromium:

```bash
node tests/release_v23_test.js
python tests/question_library_v23_test.py
python tests/roster_upgrade_test.py
python tests/english_browser_test.py
python tests/english_voice_test.py
```

Các test được thực hiện với dữ liệu giả lập; không dùng hồ sơ học sinh thật.
