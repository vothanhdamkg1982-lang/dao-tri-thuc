# V2.4.4 — Professional History, Statistics & Reporting System

- Bản nền V2.4.3. Không đổi ngân hàng, danh sách lớp, game scoring, thuật toán chọn câu, Supabase.
- Bốn chế độ tự lưu khi giáo viên bấm **Xem kết quả** ở câu cuối. Thoát giữa chừng không tạo bản ghi. Ôn câu chưa đạt tạo lượt riêng; không ghi trùng nếu mở lại cùng kết quả.
- Lịch sử chỉ gồm mã lượt, thời gian bắt đầu/kết thúc (ISO UTC, hiển thị giờ thiết bị), mã môn/khối, HK, lớp, bài, chế độ, tổng đúng/sai và điểm đội. Không ghi tên HS, câu trả lời hay nội dung câu hỏi. Không thu kết quả từ link học ở nhà, không đồng bộ nhiều thiết bị. Không dùng thay đánh giá chính thức.
- Bộ lọc tên lớp, môn/khối, học kỳ, chế độ, khoảng ngày theo giờ máy và tên bài không dấu. Tỷ lệ đúng = tổng đúng / tổng lượt trả lời, có tính cả lượt ôn lại trong bộ lọc. Đội chưa có lượt hiển thị —.
- Xuất Excel .xlsx hai trang tính, xuất đúng bộ lọc; văn bản dạng inline string, không công thức/macro. In/PDF dùng cửa sổ in trình duyệt.
- Sao lưu lịch sử JSON **riêng** với sao lưu danh sách và ngân hàng. Nhập hợp nhất theo mã lượt, từ chối bản ghi sai hoặc trùng mã khác nội dung; nếu lưu trữ cũ bị lỗi, tải bản gốc trước và xác nhận thay thế. Xóa từng lượt hoặc toàn bộ có xác nhận. Không xóa danh sách HS.
- localStorage `daoTriThucHistoryV1`, tối đa 3.000 lượt, cũng phụ thuộc dung lượng trình duyệt. Không tự loại bỏ dữ liệu cũ. Nếu lưu thất bại, tải JSON lượt chưa lưu ngay trước khi đóng tab. Dùng một tab giáo viên để hạn chế xung đột ghi đồng thời.
- Kiểm thử: 17 bộ Node hiện có, 1.427 JSON, 76 lựa chọn môn/khối/HK; Chromium mô phỏng lưu trữ với dữ liệu giả lập: bốn chế độ, lọc, tỷ lệ, Excel đọc lại bằng openpyxl, sao lưu và khôi phục, bản ghi sai, xóa, lưu lỗi, thoát giữa chừng, 5 độ rộng, chế độ in và nút in mô phỏng. Chưa kiểm tra máy Windows, hộp thoại in thực tế hoặc GitHub Pages.
