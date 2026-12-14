# ĐẢO TRI THỨC V2.4.6.1 – Professional Educational Platform

Trường TH-THCS-THPT Lại Sơn · Tác giả: Võ Thanh Đậm · Năm học 2026–2027.

Web App HTML/CSS/JavaScript thuần, chạy trên Live Server hoặc GitHub Pages. Không cần npm, tài khoản học sinh hoặc máy chủ dữ liệu. Supabase vẫn là tùy chọn chưa cấu hình.

## Phiên bản V2.4.6.1 – Quick Attendance Search

- Điểm danh theo lớp và ngày: mặc định có mặt; tìm học sinh theo tên có dấu/không dấu hoặc STT để đánh dấu vắng có phép hoặc không phép.
- Chỉ học sinh có mặt được đưa vào danh sách chia đội và gọi tên khi sử dụng lớp đã điểm danh trong ngày. Lưu lịch sử vắng trên thiết bị.
- Giao diện menu dọc, banner động có thể bật/tắt, lời chào theo thời gian và thẻ chức năng màu sắc thân thiện.
- Trung tâm sao lưu JSON hợp nhất dữ liệu chính, lịch sử trò chơi và điểm danh; kiểm tra tệp và xem trước khi phục hồi. Bản sao JSON không mã hóa: lưu riêng, không công khai.
- Báo cáo trò chơi hỗ trợ Excel và in/PDF. Không thu thập kết quả học sinh từ xa.
- Dữ liệu trình duyệt gắn với địa chỉ (origin) và hồ sơ trình duyệt. Không tự đồng bộ danh sách học sinh, lịch sử điểm danh hay lịch sử trò chơi lên GitHub.

## V2.4.2 — Professional Interface System
- Chuẩn hóa kiểu chữ, màu sắc, nút thao tác, biểu mẫu, thẻ câu hỏi, thông báo và đường dẫn phân hệ.
- Quản lý lớp: vùng chọn lớp riêng, đánh dấu lớp đang xem, vùng chỉnh sửa và nhóm nhập/xuất.
- Đồng bộ nhận diện trang học sinh, giữ nguyên logic trò chơi, chấm câu, lưu trữ và giao link.
- Đây là giai đoạn nâng cấp giao diện từ V2.4.1.
- Chi tiết: [V2.4.2](docs/V2_4_2_INTERFACE.md).

## V2.4.1 — Dashboard & Sidebar Navigation

- Thanh thương hiệu, logo SVG cục bộ, menu dọc có trạng thái đang chọn; trên màn hình nhỏ dùng menu mở/đóng.
- Dashboard đếm số câu, bộ bài, lớp và học sinh từ dữ liệu hiện có (không cộng lặp bộ ôn cuối kỳ).
- Hai bước thiết lập trò chơi và chọn nội dung; truy cập nhanh các phân hệ sẵn có. Khi chơi, tự ẩn menu để giữ sân khấu trình chiếu.
- Không thay đổi khóa localStorage `daoTriThucV2`, dữ liệu ngân hàng, tệp bài học, thuật toán trò chơi, giao link hoặc cấu hình Supabase.
- Chép bản vá vào đúng thư mục V2.3 hiện tại, giữ `.git`, địa chỉ Live Server và trình duyệt. Xuất sao lưu JSON trước khi chép; Ctrl+F5 rồi nghiệm thu.
- Bảo toàn dữ liệu khi cập nhật qua các bản vá.
- Chi tiết nghiệm thu và giới hạn: [V2.4.1](docs/V2_4_1_DASHBOARD.md). Các mục V2.3 bên dưới là lịch sử phát hành.

## Phạm vi chốt phát hành

- 10 môn / hoạt động giáo dục, 38 tổ hợp môn–khối lớp 1–5.
- 1.355 bộ bài học (13.550 lượt câu), 72 bộ ôn cuối kỳ tuyển chọn (720 lượt câu), 60 câu ngân hàng gốc. Tổng quy mô quy ước: 13.610 lượt câu, không cộng lặp các bộ ôn cuối kỳ.
- Tiếng Anh Global Success; các môn còn lại sử dụng nội dung tham khảo Kết nối tri thức với cuộc sống.
- Không bổ sung Âm nhạc, Mĩ thuật, Giáo dục thể chất theo phạm vi đã chốt.

## Điểm mới V2.3

Ngân hàng câu hỏi hiển thị đủ bài học, ôn cuối kỳ, bài giáo viên tự soạn theo môn–lớp và học kỳ (cả năm, I, II). Tìm theo tên bài, câu hỏi, đáp án có dấu/không dấu. Chọn bài để xem và sửa câu hỏi, thêm, xóa, khôi phục bài gốc, chơi trên lớp hoặc giao link. Thay đổi cục bộ ghi vào trường `lessons` của bản sao JSON hiện có, không sửa tệp ngân hàng gốc; trò chơi đọc cùng nguồn đã chỉnh sửa. Bộ ôn cuối kỳ là bộ tuyển chọn độc lập, sửa bài thường không tự thay đổi bộ ôn. Chỉnh sửa cục bộ được lưu theo origin và trình duyệt; để chuyển máy, xuất bản sao JSON rồi nhập trên máy mới. Link dài mới chứa ảnh chụp dữ liệu đã sửa; link ngắn bài gốc vẫn đọc tệp đã đăng. Muốn tạo link ngắn mới cho bản sửa, xuất JSON bằng chức năng Giao link rồi đăng tệp đó lên `lessons/` (chỉ nội dung đã được phép công khai).

Kho 12 bộ câu hỏi tự soạn / đề gốc (Tin học và Công nghệ, HK I–II) vẫn tồn tại riêng, truy cập qua nút **Bộ tự soạn / đề gốc cũ**. Không tự ý gộp câu hỏi này với các bộ bài học.

Trang chủ tìm tên bài không dấu, hiển thị thống kê danh sách lớp. Dữ liệu lưu cũ không đọc được sẽ được bảo vệ khỏi ghi đè tự động; tải bản gốc và phục hồi bằng JSON hợp lệ. Giữ chức năng nhập Excel/JSON, 4 chế độ chơi, MC, chia đội, vòng quay và bài luyện tập tại nhà.

## Chạy và cập nhật cục bộ

1. Sao lưu JSON toàn bộ dữ liệu và giữ riêng ngoài thư mục Git.
2. Mở thư mục có `index.html` và `.git`; không xóa `.git` khi cập nhật.
3. Chạy `python -m http.server 5500 --bind 127.0.0.1` tại thư mục dự án (hoặc Live Server cùng địa chỉ và cổng đang dùng).
4. Truy cập `http://127.0.0.1:5500/`, nhấn Ctrl+F5 và kiểm tra phiên bản, lớp học, ngân hàng câu hỏi, lịch sử, điểm danh và sao lưu.

## GitHub Pages — dùng repository hiện tại

**Trước khi công khai:** rà soát quyền công bố 60 câu gốc từ 6 đề HK I và các MP3 tương ứng, toàn bộ nội dung luyện tập và đáp án. GitHub Pages công khai không có cơ chế giấu câu hỏi hay đáp án. Không công khai đề chưa được phép, danh sách học sinh, tệp sao lưu, khóa bí mật, hoặc dữ liệu riêng tư. Bản phát hành giữ nguyên 60 câu gốc theo yêu cầu bảo toàn dữ liệu; chưa xác nhận quyền công bố. Việc xóa tệp khỏi bản mới không tự xóa nội dung đã có trong lịch sử Git.

Mở Terminal trong repository hiện tại, không chạy `git init` lại. Chỉ stage những tệp phát hành đã rà soát, không dùng `git add .` khi dự án có dữ liệu riêng. Kiểm tra `git diff --cached --name-status` và nội dung thay đổi trước khi commit. Sau khi xác nhận quyền công bố và nhánh `main`, có thể commit và push:

```powershell
git commit -m "Release V2.4.6.1 - Quick Attendance and Data Center"
git push origin main
```

Nếu bị từ chối push hoặc có xung đột, không force-push. Kiểm tra GitHub Actions và GitHub Pages, sau đó Ctrl+F5 trên trang online. localhost và GitHub Pages có dữ liệu riêng; nhập JSON riêng nếu cần chuyển dữ liệu. Chưa đồng bộ đám mây thật.

## Kiểm thử và giới hạn

Xem [báo cáo V2.3](docs/V2_3_NGHIEM_THU.md) và các test trong `tests/`. Mã nguồn dùng script cổ điển, giữ thứ tự tải trong `index.html`. Kiểm thử Chromium dùng các tài nguyên nội tuyến, mô phỏng localStorage/URL; môi trường kiểm thử chặn điều hướng HTTP, vì vậy nghiệm thu Live Server/GitHub Pages thật vẫn cần thực hiện. Chưa kiểm định chuyên môn toàn bộ câu hỏi, chưa kết nối Supabase thật, chưa xác nhận giọng đọc thực tế trên thiết bị của giáo viên. Không thu kết quả học sinh từ xa.

## V2.4.3 – Sân khấu trình chiếu
- Bốn chế độ dùng cùng giao diện sân khấu, có chế độ chữ lớn và nút TV. Không thay đổi thuật toán tính điểm hay dữ liệu.
- Chạy cục bộ: `npx live-server --host=127.0.0.1 --port=5500` hoặc `python -m http.server 5500 --bind 127.0.0.1`. Giữ nguyên origin đã dùng để giữ dữ liệu trình duyệt.
- Chi tiết: [V2.4.3](docs/V2_4_3_PRESENTATION.md).

## V2.4.4 – Lịch sử và báo cáo
- Lưu tổng hợp lượt chơi hoàn thành trên thiết bị, không lưu tên học sinh.
- Lọc, biểu đồ, Excel hai trang tính, in/PDF và sao lưu lịch sử JSON riêng.
- Chi tiết: [V2.4.4](docs/V2_4_4_REPORTS.md).
