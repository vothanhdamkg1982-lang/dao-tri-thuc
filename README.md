# ĐẢO TRI THỨC V2.5.0 – Professional Stable Edition (ứng viên phát hành)

Bản V2.5.0 được chuẩn bị từ RC4, giữ nguyên giao diện, nghiệp vụ và dữ liệu RC3; đổi nhãn và cache PWA, ưu tiên tái sử dụng gói RC3 đã kiểm tra SHA-256. Chưa phát hành GitHub; cần hoàn tất các cổng thủ công trong [hướng dẫn phát hành Stable](docs/V2_5_0_STABLE_RELEASE.md). Xem [hồ sơ RC4](docs/RC4/INDEX.md) và [lịch sử phiên bản](CHANGELOG.md).


Trường TH-THCS-THPT Lại Sơn · Tác giả: Võ Thanh Đậm · Năm học 2026–2027.

Web App HTML/CSS/JavaScript thuần, chạy trên Live Server hoặc GitHub Pages. Không cần npm, tài khoản học sinh hoặc máy chủ dữ liệu. Supabase vẫn là tùy chọn chưa cấu hình.

## Phiên bản V2.4.10 – PWA

- Mở **Cài đặt & ngoại tuyến** ở menu hệ thống. HTTPS (GitHub Pages) hoặc localhost/127.0.0.1 mới hỗ trợ Service Worker; HTTP IP LAN thông thường không hỗ trợ.
- Gói cơ bản V2.5.0 gồm 73 tài nguyên (V2.4.10 có 70); gói bổ sung 1.560 tài nguyên (~9,8 MB), gồm 1.427 JSON bài luyện tập và 133 MP3 được sử dụng. Tải trước khi mất mạng; nếu gián đoạn, thử lại để tải phần còn thiếu.
- Cài đặt trên Chrome/Edge Windows/Android hoặc Safari → Chia sẻ → Thêm vào màn hình chính trên iPhone/iPad (tùy trình duyệt và phiên bản hệ điều hành).
- Cache chỉ dành cho tài nguyên tĩnh được liệt kê; không lưu dữ liệu cá nhân, token, kết quả API hay bản sao JSON. Không xóa localStorage khi cập nhật/xóa gói bổ sung.
- Không tự kích hoạt bản mới giữa lượt chơi. Khi có cập nhật, lưu công việc, đóng mọi tab/cửa sổ Đảo Tri Thức cùng phạm vi rồi mở lại. Từ RC2, gói bổ sung được tái sử dụng nếu SHA-256 khớp; tải lại phần còn thiếu khi cần.
- Xem `docs/V2_4_10_PWA.md` về kiểm thử, giới hạn và hoàn tác.

## Phiên bản V2.4.9 – Sao thưởng và huy hiệu

- Sao thưởng tạm tính khi chơi; chỉ ghi thưởng lượt đã hoàn thành và lưu lịch sử thành công. Cùng mã lượt không cộng hai lần.
- Vinh danh lớp/lượt chơi và từng đội; các đội có tỷ lệ đúng cao nhất và ít nhất một câu đúng được thưởng thắng (đồng hạng đều thưởng).
- Mở Lịch sử & báo cáo → Trung tâm khen thưởng để xem lịch sử, cấp độ, quy tắc sao, khen thưởng cá nhân riêng và in giấy khen khích lệ.
- Chỉ giáo viên xác nhận khen thưởng cá nhân; loại học sinh vắng và tên trùng trong lớp. Dữ liệu cục bộ, không đồng bộ Supabase. Sao không thay đổi điểm trò chơi.
- Bản sao toàn bộ bao gồm sao thưởng; phục hồi hợp nhất theo mã, giữ quy tắc thưởng hiện tại. Tệp cũ không xóa sao đã có.
- Xem `docs/V2_4_9_REWARDS.md` để biết quy tắc, giới hạn và kiểm thử.

## Phiên bản V2.4.8 – Thống kê chuyên cần

- Mở Quản lý lớp học → Thống kê chuyên cần. Thống kê chỉ đọc lịch sử điểm danh đã lưu, không tính ngày chưa điểm danh.
- Lọc lớp, ngày/tuần/tháng, khoảng ngày học kỳ tùy chọn và họ tên không dấu. Nhắc theo dõi theo ngưỡng ngày vắng do giáo viên chọn.
- Xuất Excel 5 trang tính; in PDF tổng hợp theo lớp, ngày, học sinh. Không đồng bộ các báo cáo hoặc dữ liệu điểm danh lên Cloud.
- Dữ liệu dựa trên danh sách tại ngày điểm danh. Tên giống nhau trong cùng lớp được gộp nhóm và cảnh báo khi phát hiện trùng; không có mã học sinh ổn định để theo dõi chuyển lớp/đổi tên.
- Xem `docs/V2_4_8_CLASSROOM_ANALYTICS.md`. Bản vá giữ nguyên cơ chế sao lưu, bảo mật V2.4.7 và giao diện trang chủ.

## Phiên bản V2.4.7

- Chặn ghi đè dữ liệu chính khi bản lưu đã thay đổi ở tab khác (kiểm tra trước khi ghi; không phải khóa giao dịch đa tab).
- Tái sử dụng chỉ mục bài học và bộ ôn tích hợp, giữ nguyên dữ liệu.
- Giới hạn tệp nhập câu hỏi và danh sách TXT/CSV; hạn chế gửi referrer.
- Chặn đẩy Cloud nếu dữ liệu cục bộ lỗi hoặc đã thay đổi ở tab khác trước khi gửi.
- Không đổi giao diện, khóa lưu trữ, schema hoặc cấu hình Supabase.
- Xem `docs/V2_4_7_SECURITY_PERFORMANCE.md` trước khi nâng cấp.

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
