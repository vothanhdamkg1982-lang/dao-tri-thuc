# Đường Đua Tri Thức V3.0 RC15 – TRI ADVENTURE (thử nghiệm)
Xem [hướng dẫn RC15](docs/RC15-TRI-ADVENTURE.md). Các ghi chú RC13 dưới đây vẫn mô tả cơ chế lưu trữ được giữ nguyên.

# Đường Đua Tri Thức V3.0 RC13 – bản chính thức song song
Tác giả: Võ Thanh Đậm. Đây là phiên bản phát triển từ RC12 TEST.3 đã nghiệm thu, nằm trong thư mục `v3/` của kho chính dao-tri-thuc. Không thay đổi V2, link học sinh V2 hay các học liệu V2 đã công bố.

- Mở /dao-tri-thuc/v3/ trên đúng địa chỉ, trình duyệt và hồ sơ người dùng. RC13 tự chuyển dữ liệu từ khóa localStorage daoTriThucV3 vào kho IndexedDB trên cùng địa chỉ và hồ sơ trình duyệt, giữ nguyên bản RC12 cũ; ảnh nhúng được lưu riêng và khử trùng lặp. Không xóa dữ liệu trang web; sao lưu JSON định kỳ vì IndexedDB vẫn phụ thuộc dung lượng thiết bị; chỉ khi chưa có dữ liệu V3, sao chép danh sách lớp hợp lệ từ daoTriThucV2. Không sửa/xóa dữ liệu V2, không sao chép ngân hàng câu hỏi hoặc lịch sử V2 vào V3. Nếu đã làm ở bản TEST, sao lưu V3 ở TEST rồi phục hồi qua giao diện V3 chính thức sau khi đã sao lưu V3 hiện có. Phục hồi thay thế bản V3 hiện tại, không tự gộp. Không đăng bản sao dữ liệu riêng lên GitHub.
- Chọn số câu, mức độ, câu trực tiếp hoặc chọn tự động, dễ tới khó hoặc ngẫu nhiên; tương tác cả lớp không lặp câu, cá nhân/đội có cơ chế sai làm lại.
- Ngân hàng JSON V3 giữ nguyên cấu trúc; cho phép ảnh nhúng ở câu, phương án, đáp án. Bài cũ chưa có ảnh có thể bổ sung; duyệt lại sau khi sửa.
- Bài giao V3: tải JSON học liệu đã duyệt, công bố trong v3/published/, kiểm tra công bố rồi sao chép link. Link V2 vẫn ở đường dẫn gốc; không di chuyển/xóa. Mục Cài đặt địa chỉ công bố phải là đường dẫn V3 (hoặc để trống khi mở đúng trang V3).
- Dữ liệu giáo viên lưu cục bộ; chưa có tài khoản, kiểm soát truy cập nhiều người dùng hay đồng bộ máy. Không dùng link công khai làm kỳ thi bảo mật, không tải dữ liệu học sinh/đề thi/bản sao lên repository công khai. Ảnh lớn có thể đạt giới hạn localStorage; sao lưu thường xuyên.
- Bản V3 chỉ hỗ trợ ngân hàng câu hỏi và quy trình đề Tin học/Công nghệ lớp 3–5; những chức năng V2 khác vẫn có tại địa chỉ V2. Danh mục không thay thế thẩm định chuyên môn.
- Service Worker và manifest có phạm vi v3/ riêng; không xóa cache V2. Không dùng Clear site data khi chưa sao lưu.
- Kiểm thử tự động trong môi trường giả lập, không chứa học liệu thật hay dữ liệu học sinh. Xem workflow RC13 V3 release QA.

