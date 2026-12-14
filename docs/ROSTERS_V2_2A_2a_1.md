# V2.2A.2a.1 — Quản lý lớp linh hoạt

Bản vá cho V2.2A.2a. Không đổi key localStorage `daoTriThucV2`, ngân hàng câu hỏi hoặc Supabase.
- GitHub Pages và localhost là hai origin khác nhau. Không có danh sách online không đồng nghĩa mất danh sách cục bộ. Nhập JSON xuất từ localhost trên địa chỉ online; mỗi trình duyệt/thiết bị có vùng nhớ riêng.
- Chọn môn và khối để danh sách lớp chỉ hiện các lớp phù hợp. Chọn không cần danh sách để chơi cá nhân, đua thuyền, thi bơi hoặc trả lời trực tiếp (không quay tên). Vòng quay tên độc lập cần có tên thật để quay.
- Mục Danh sách lớp: nhập JSON riêng hoặc bản sao toàn bộ có trường rosters; hoặc tải mẫu Excel .xlsx, nhập 2 cột Lớp và Họ và tên, mỗi dòng 1 học sinh. Lưu .xlsx rồi chọn Nhập Excel. Chrome/Edge mới hỗ trợ giải nén XLSX tại máy; không gửi dữ liệu lên máy chủ. Không hỗ trợ .xls cũ.
- Khi nhập, chỉ cập nhật các lớp trong tệp. Nếu lớp có danh sách khác, có xác nhận thay danh sách. Các lớp khác không đổi. Hai học sinh trùng họ tên vẫn có thể là hai người, nên không tự xóa tên trùng. Nhập lại cùng tệp không nhân đôi danh sách.
- Không để tệp JSON hoặc Excel đã điền tên trong repo. Mẫu Excel trắng được công khai. Giữ .gitignore hiện tại; nếu *.xlsx bị loại trừ, chỉ force-add đúng mẫu trắng: `git add -f templates/MAU_DANH_SACH_HOC_SINH.xlsx`.
- Kiểm thử bằng Node.js và Chromium: 4 chế độ không có lớp, nhập JSON 14 lớp/299 học sinh giả lập và nhập lại, đọc mẫu XLSX có dữ liệu giả lập, xác nhận thay lớp, giữ lớp khác, gọi tên đúng đội, lưu localStorage, kiểm thử hồi quy Toán 1–2. Chưa nghiệm thu trên máy người dùng hoặc GitHub Pages.
