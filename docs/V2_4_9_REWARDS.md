# V2.4.9 — Gamification & Reward System

Nền: V2.4.8 đã nghiệm thu, dựng từ ZIP gốc và các bản vá 2.4.5–2.4.8. Không chỉnh sửa dữ liệu tích hợp, CSS cũ, banner, menu, cấu hình Supabase hoặc mã SQL. Không cài thêm thư viện để vận hành.

## Quy tắc

- Mặc định: mỗi câu đúng +1, đạt mốc 3 đúng liên tiếp +2, mốc 5 +5 (mỗi mốc một lần trong mỗi chuỗi), hoàn thành +3. Trả lời sai chỉ ngắt chuỗi, không trừ sao. Giáo viên có thể chọn 0–20 cho mỗi quy tắc; áp dụng từ lượt chơi mới.
- Sao tập thể tính theo thứ tự toàn bộ câu hỏi trong một lượt. Sao đội tính riêng theo thứ tự câu hỏi đội đó thực hiện, không cộng vào tổng sao tập thể. Trong chế độ nhiều đội, mọi đội có tỷ lệ đúng cao nhất, có ít nhất một câu đúng, được +5 mặc định. Đội chưa trả lời không được thưởng.
- Chỉ lưu khi toàn bộ câu hỏi đã được trả lời và lịch sử trò chơi đã lưu; cùng mã lượt không được cộng lại. Lượt ôn lại là lượt mới và được đánh dấu riêng. Không hồi tố sao cho lịch sử trước V2.4.9. Điểm trò chơi không đổi.
- Huy hiệu: Hoàn thành hành trình, Chính xác (chuỗi >=5), Ngôi sao tri thức (đúng tất cả), Kiên trì học tập (lượt ôn lại), đội đua/thi bơi xuất sắc, Giáo viên khen thưởng. Mốc cấp độ 0/50/150/300/500 sao. Không tự suy luận tốc độ, mức tiến bộ hay thái độ từ dữ liệu không đủ.
- Khen thưởng cá nhân chỉ thực hiện khi giáo viên chọn lớp, tìm tên và xác nhận; số sao 1–20, có lời khen. Chặn tên trùng và học sinh đã đánh dấu vắng hôm nay. Nếu chưa điểm danh, danh sách đủ được dùng như ở bản cũ. Tổng hợp cá nhân theo lớp và họ tên lúc thưởng, không tự ghép khi đổi tên/chuyển lớp. Không có mã học sinh ổn định; không dùng làm hồ sơ đánh giá chính thức.
- Trung tâm khen thưởng: Lịch sử & báo cáo → Trung tâm khen thưởng. Mặc định hiển thị lượt chơi, chỉ chọn cá nhân khi không trình chiếu. Giấy khen khích lệ in/lưu PDF, không phải giấy khen chính thức. Danh sách lịch sử hiển thị 200 bản ghi mới nhất theo bộ lọc; dữ liệu đầy đủ nằm trong sao lưu.

## Dữ liệu và giới hạn

`dttRewardsV1` là khóa localStorage riêng, giới hạn 3.000 bản ghi, không đưa vào Cloud workspace. Bản sao DTT_FULL version 1 có thêm `rewards`. Khi phục hồi, hợp nhất theo mã, từ chối xung đột, giữ quy tắc sao thưởng hiện tại trên thiết bị đích. Bản sao cũ thiếu rewards không xóa dữ liệu mới. Không có cơ chế xóa sao trong UI bản này. Nếu lỗi ghi, lịch sử trò chơi vẫn độc lập và có nút thử lưu lại trên màn tổng kết. Thao tác hai tab đồng thời không có khóa giao dịch tuyệt đối; chỉ dùng một tab giáo viên khi ghi. Không có tài khoản/khóa truy cập giáo viên riêng; không mở trang khen cá nhân trên TV hoặc máy công cộng. JSON chưa mã hóa, có thể chứa tên thật; lưu ngoài GitHub. Không dùng như hệ thống chống gian lận hoặc điểm số chính thức.

## Nghiệm thu

Sao lưu JSON toàn bộ và mã nguồn V2.4.8; dùng cùng trình duyệt/cổng localhost. Chơi 5 câu đúng liên tiếp: 5+2+5+3=15 sao mặc định. Kiểm tra sao tạm tính 12 trước kết thúc, 15 sau khi hoàn thành. Thử câu sai, đồng hạng đội, chơi lại, lọc lịch sử, thay quy tắc, khen mẫu, in giấy khen, xuất JSON và xem trước phục hồi. Kiểm tra 14 lớp/299 học sinh và lịch sử thật không mất. Chỉ sử dụng lớp giả lập hoặc dữ liệu thử riêng, không tạo bản ghi vắng/thưởng giả trên hồ sơ thật. Chưa push GitHub trước nghiệm thu.

Kiểm thử trong Chromium bằng mã nguồn nhúng và bộ nhớ mô phỏng, không phải Windows/TV thật. Xem TEST_RESULT_V2_4_9.txt. Không cần cài Playwright để chạy ứng dụng, chỉ cần nếu chạy test tự động.
