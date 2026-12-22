# RC15.4 – Báo cáo ôn tập tại nhà

Trạng thái: thử nghiệm, chưa merge. RC15.3 MC đã được giáo viên xác nhận.
- Học sinh khai họ tên và lớp đúng khối; hỗ trợ link đã giao, không thay ID/version.
- Một runId = một lượt bắt đầu. Sai làm lại từ đầu tăng attempts/wrong, không tạo lượt mới. Hoàn thành riêng NB/TH/VD không được tính hoàn thành cả bài. Tải lại trang giữ runId của phiên.
- Giáo viên xem tổng theo họ tên/lớp tự khai, cập nhật từ Supabase, xuất CSV chi tiết. Học sinh không gửi đáp án.
- Chỉ dùng Supabase RIÊNG cho Đường Đua Tri Thức. Không chạy SQL trên dự án Bầu Cử Pro. Chạy v3/supabase/001_homework_results.sql sau khi xác minh dự án. Tạo tài khoản giáo viên bằng Dashboard; tắt đăng ký tài khoản công khai; cấp quyền theo email/UUID trong dtt_teachers (Auth login không đủ). Không đưa mật khẩu, service_role, secret key lên GitHub.
- Đã cấu hình Project URL và publishable key dự án riêng trong results-config.js trên nhánh thử nghiệm; không dùng secret key. Với URL/key trống, chương trình vẫn ôn tập, chỉ xuất phiếu và không gửi tự động.
- Sau đăng nhập, mở Bài học và giao link → Mở bài giao → Bật nhận kết quả cho bài giao. Sau đó học sinh dùng link hiện hành; xem thống kê bằng Cập nhật kết quả.
- Dữ liệu chờ gửi có hạn 7 ngày khi lỗi mạng, tối đa 200 lượt trên trình duyệt; dùng phiếu kết quả nếu không gửi được. Không có bảo đảm khi thiết bị xóa dữ liệu trình duyệt.
- Nhận dạng tự khai, API ghi công khai theo mã bài giao; không chống được gian lận có chủ ý hoặc spam ở cấp Internet. Không sử dụng làm điểm thi chính thức. Cần kiểm tra quyền RLS và tải tại dự án thật trước triển khai.
- Không đăng dữ liệu học sinh lên GitHub. UAT builder và trình chạy Chromium luôn vô hiệu hóa cấu hình Supabase cho bài giả lập.

- Điểm tiến độ 0–10 do cơ sở dữ liệu tính theo position/questions; không phải điểm kiểm tra. Thời gian do thiết bị khai báo, tính từ bắt đầu đến hiện tại/hoàn thành và bao gồm nghỉ; không dùng để xếp loại chính thức.
