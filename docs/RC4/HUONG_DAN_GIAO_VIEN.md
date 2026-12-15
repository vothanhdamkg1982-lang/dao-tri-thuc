# Hướng dẫn sử dụng dành cho giáo viên

**Đảo Tri Thức — RC3, hồ sơ RC4**

## 1. Trước tiết dạy

1. Mở ứng dụng đã cài hoặc địa chỉ đã dùng trước đó. Không chuyển localhost sang GitHub Pages để tìm dữ liệu cũ: mỗi địa chỉ và hồ sơ trình duyệt có vùng lưu riêng.
2. Trong Tổng quan, kiểm tra số câu, bài học, lớp, học sinh. Vào **Cài đặt & ngoại tuyến**, xác nhận gói cơ bản đủ và gói bổ sung 1560/1560 nếu cần bài luyện tập/âm thanh khi mất mạng.
3. Vào **Quản lý lớp học**, chọn lớp. Nhập danh sách bằng mẫu Excel trống hoặc dữ liệu hợp lệ theo giao diện; không đăng danh sách lên GitHub. Sao lưu trước khi sửa nhiều dữ liệu.
4. Vào **Điểm danh & lịch sử vắng**, chọn ngày và lớp. Mặc định cả lớp có mặt; gõ tên có dấu/không dấu hoặc STT, đánh dấu vắng có phép/không phép, kiểm tra danh sách vắng rồi **Lưu điểm danh**. Nếu chưa lưu ngày hiện tại, trò chơi có thể lấy cả danh sách lớp. Điểm danh theo ngày, chưa tách từng tiết.

## 2. Chia đội và trình chiếu

- Tổng quan/Tổ chức trò chơi → chọn chế độ (ôn cá nhân, đua thuyền, thi bơi, vòng quay học sinh), số đội, lớp, thời gian, giọng MC. Chọn đúng lớp đã điểm danh hôm nay; nếu cả lớp vắng thì không tổ chức với lớp đó.
- Kiểm tra danh sách phân đội, chọn **Trình chiếu danh sách đội**. Chọn tất cả hoặc riêng từng đội; chọn Toàn màn hình nếu cần. Đóng màn trình chiếu không chia lại đội.
- Học sinh ngồi cuối lớp cần nhìn rõ. Kiểm tra TV thực tế; nếu tên dài, cuộn hoặc trình chiếu từng đội. Không chụp/đăng ảnh có tên thật.

![Danh sách đội — dữ liệu mẫu](evidence/RC3_CHIA_DOI.png)

## 3. Tổ chức trò chơi

1. Chọn môn, khối, học kỳ, bài học hoặc ôn cuối kỳ; tìm theo tên bài. Nhấn **Bắt đầu chơi**.
2. Chế độ **Aa Chữ TV** mặc định bật. Nút **TV** bật/tắt toàn màn hình; **Aa Chữ chuẩn** trở về chữ thường. Full HD: tối đa 68 px câu hỏi, 52 px đáp án, 64 px tên khi xem từng đội. Đây là CSS pixel, phụ thuộc độ phân giải/zoom; câu dài vẫn cuộn được.
3. Trắc nghiệm: chọn đáp án sau khi học sinh trả lời. Tự luận: nhập nội dung thử nếu cần, hiện đáp án mẫu và xác nhận đúng/sai. Kiểm tra kết quả rồi chuyển câu tiếp. Giọng đọc phụ thuộc thiết bị; thử trước giờ học.
4. Hoàn thành lượt mới lưu lịch sử và sao tự động. Nếu thoát giữa chừng, không coi là lượt hoàn thành. Sao theo lượt và sao đội tách riêng.

![Câu hỏi trình chiếu — dữ liệu mẫu](evidence/RC3_CAU_HOI.png)

## 4. Sau tiết dạy

- **Lịch sử & báo cáo**: lọc lớp/môn/thời gian; xem chi tiết, xuất XLSX hoặc in PDF. Không dùng kết quả trò chơi như điểm kiểm tra chính thức.
- **Trung tâm khen thưởng**: xem sao, huy hiệu, lịch sử; khen cá nhân do giáo viên xác nhận riêng, không trình chiếu danh sách cá nhân. Giấy khen chỉ có tính khích lệ, không phải giấy khen hành chính.
- **Quản lý lớp học → Thống kê chuyên cần**: chọn lớp và thời gian, xem tỷ lệ có mặt trên các ngày đã lưu. Xuất Excel 5 trang tính hoặc in PDF; học sinh trùng tên cần đối chiếu riêng.
- **Ngân hàng câu hỏi**: kiểm tra chuyên môn câu hỏi trước khi sử dụng. Sửa bài cục bộ, không thay đổi tệp học liệu mặc định; bộ ôn cuối kỳ không tự cập nhật theo bài thường.
- **Bài học & giao link**: chọn bài và tạo link. Để học sinh ở nhà mở được, sử dụng địa chỉ công khai HTTPS phù hợp, không dùng 127.0.0.1 của giáo viên. Chỉ giao học liệu được phép công khai; link dài có thể chứa nội dung bài.
- Cuối tuần hoặc sau thay đổi lớn: **Sao lưu & phục hồi → Sao lưu có mật khẩu**. Giữ tệp riêng và mật khẩu riêng. Xem [hướng dẫn PWA và phục hồi](PWA_SAO_LUU.md).

## 5. Khi có lỗi

Lưu công việc, không xóa dữ liệu trang web, không reset Git; ghi phiên bản, chế độ, bước tái hiện và ảnh đã che tên. Nếu mất dữ liệu hiển thị, kiểm tra đúng origin/hồ sơ trình duyệt trước khi phục hồi. Nếu nghi ngờ file lỗi, dừng ghi và giữ bản sao gốc.
