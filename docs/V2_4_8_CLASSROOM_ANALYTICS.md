# V2.4.8 – Smart Classroom Analytics

## Sử dụng
1. Quản lý lớp học → chọn lớp, điểm danh và lưu nếu chưa thực hiện.
2. Nhấn Thống kê chuyên cần ở đầu khu vực điểm danh. Ban đầu báo cáo chọn lớp đang mở; dùng Tất cả lớp để xem chung.
3. Chọn hôm nay, tuần này (thứ Hai đến hôm nay), tháng này (ngày 1 đến hôm nay), toàn bộ, hoặc nhập khoảng ngày của học kỳ theo lịch thực tế của trường.
4. Tìm họ tên có dấu/không dấu. Mọi chỉ số, bảng, biểu đồ và xuất báo cáo áp dụng bộ lọc hiện hành. Có thể điều chỉnh ngưỡng nhắc theo dõi từ 1 đến 365 ngày (mặc định 3 ngày vắng).
5. Xuất Excel 5 trang tính: Tổng quan, Theo lớp, Theo ngày, Theo học sinh, Chi tiết vắng. In báo cáo/PDF chỉ gồm bảng tổng hợp theo lớp/ngày/học sinh, không in danh sách chi tiết vắng; dùng Excel khi cần toàn bộ chi tiết. Biểu đồ màn hình hiển thị tối đa 30 ngày có dữ liệu gần nhất; bảng ngày đầy đủ.
6. Tệp Excel/PDF có thể chứa tên học sinh, lưu riêng ngoài Git; không công khai hoặc đồng bộ.

## Quy tắc tính
- Mỗi học sinh trong một bản ghi lớp-ngày là một lượt ghi nhận. Tỷ lệ = tổng lượt có mặt / tổng lượt ghi nhận. Hai ngày có sĩ số khác nhau được tính theo tổng lượt, không trung bình tỷ lệ. Không có dữ liệu thì tỷ lệ hiển thị dấu —.
- Chỉ dùng bản ghi đã lưu. Không tính ngày chưa điểm danh; không suy ra chuyên cần toàn học kỳ nếu chỉ có một số ngày.
- Giữ danh sách lịch sử tại thời điểm lưu, không thay bằng danh sách lớp hiện tại. Tên được nhóm theo lớp và họ tên chính xác, không có mã học sinh ổn định. Nếu phát hiện trùng tên trong cùng lớp-ngày ở bất kỳ bản ghi lưu trữ nào, đánh dấu nhóm tên trùng và không phát cảnh báo cá nhân. Đổi tên hoặc chuyển lớp tạo nhóm riêng. Không thể phân biệt hai người cùng tên nếu không có dữ liệu xác định.
- Ngưỡng nhắc là công cụ theo dõi của giáo viên, không phải kết luận vi phạm. Không phân biệt tiết học hay buổi học vì dữ liệu gốc theo ngày.

## Bảo mật và tương thích
Không thay khóa localStorage, không ghi dữ liệu từ trang thống kê, không gửi yêu cầu mạng mới, không thêm thư viện vào ứng dụng, không chỉnh SQL/Supabase. Sao lưu hợp nhất hiện có đã chứa lịch sử điểm danh. Báo cáo xuất ra không mã hóa. Không sửa CSS cũ, banner, menu, dữ liệu bài học. Bộ tạo XLSX cũ vẫn có giao diện hàm build(rows,teams); mở rộng buildSheets cho báo cáo chuyên cần.

## Kiểm thử
Chạy `python tests/classroom_analytics_v248_test.py` trong môi trường đã cài Playwright/Chromium và openpyxl (chỉ cần cho kiểm thử). Kết quả tự động dùng mã nguồn nhúng, bộ nhớ mô phỏng và dữ liệu giả; không phải nghiệm thu dữ liệu thật/Windows/GitHub Pages. Kiểm thử cũ security_performance_v247_test.py được chạy bằng bản sao tạm chỉ sửa kiểm tra chuỗi phiên bản thành V2.4.8, không sửa logic kiểm tra.
