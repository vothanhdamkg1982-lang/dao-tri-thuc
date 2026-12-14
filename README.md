# ĐẢO TRI THỨC V2.3 – Professional Edition

Trường TH-THCS-THPT Lại Sơn · Tác giả: Võ Thanh Đậm · Năm học 2026–2027.

Web App HTML/CSS/JavaScript thuần, chạy trên Live Server hoặc GitHub Pages. Không cần npm, tài khoản học sinh hoặc máy chủ dữ liệu. Supabase vẫn là tùy chọn chưa cấu hình.

## Phạm vi chốt phát hành

- 10 môn / hoạt động giáo dục, 38 tổ hợp môn–khối lớp 1–5.
- 1.355 bộ bài học (13.550 lượt câu), 72 bộ ôn cuối kỳ tuyển chọn (720 lượt câu), 60 câu ngân hàng gốc. Tổng quy mô quy ước: 13.610 lượt câu, không cộng lặp các bộ ôn cuối kỳ.
- Tiếng Anh Global Success; các môn còn lại sử dụng nội dung tham khảo Kết nối tri thức với cuộc sống.
- Không bổ sung Âm nhạc, Mĩ thuật, Giáo dục thể chất theo phạm vi đã chốt.

## Điểm mới V2.3

Ngân hàng câu hỏi hiển thị đủ bài học, ôn cuối kỳ, bài giáo viên tự soạn theo môn–lớp và học kỳ (cả năm, I, II). Tìm theo tên bài, câu hỏi, đáp án có dấu/không dấu. Chọn bài để xem và sửa câu hỏi, thêm, xóa, khôi phục bài gốc, chơi trên lớp hoặc giao link. Thay đổi cục bộ ghi vào trường `lessons` của bản sao JSON hiện có, không sửa tệp ngân hàng gốc; trò chơi đọc cùng nguồn đã chỉnh sửa. Bộ ôn cuối kỳ là bộ tuyển chọn độc lập, sửa bài thường không tự thay đổi bộ ôn. Chỉnh sửa cục bộ được lưu theo origin và trình duyệt; để chuyển máy, xuất bản sao JSON rồi nhập trên máy mới. Link dài mới chứa ảnh chụp dữ liệu đã sửa; link ngắn bài gốc vẫn đọc tệp đã đăng. Muốn tạo link ngắn mới cho bản sửa, xuất JSON bằng chức năng Giao link rồi đăng tệp đó lên `lessons/` (chỉ nội dung đã được phép công khai).

Kho 12 bộ câu hỏi tự soạn / đề gốc (Tin học và Công nghệ, HK I–II) vẫn tồn tại riêng, truy cập qua nút **Bộ tự soạn / đề gốc cũ**. Không tự ý gộp câu hỏi này với các bộ bài học.

Trang chủ tìm tên bài không dấu, hiển thị thống kê danh sách lớp. Dữ liệu lưu cũ không đọc được sẽ được bảo vệ khỏi ghi đè tự động; tải bản gốc và phục hồi bằng JSON hợp lệ. Giữ chức năng nhập Excel/JSON, 4 chế độ chơi, MC, chia đội, vòng quay và bài luyện tập tại nhà.

## Cập nhật từ V2.2A.8

1. Trên bản đang chạy, xuất bản sao toàn bộ JSON và xuất riêng danh sách lớp. Lưu ngoài thư mục Git.
2. Mở đúng thư mục dự án có `index.html` và `.git`; không dùng thư mục Web App cũ trùng tên.
3. Chép toàn bộ nội dung ZIP cập nhật vào chính thư mục này, ghi đè tệp trùng. Không xóa `.git`. Không đổi địa chỉ Live Server, cổng hoặc hồ sơ trình duyệt. Bản ZIP mã nguồn sạch không có `.git`.
4. Mở `index.html` bằng Live Server (hoặc `python -m http.server 8000`), nhấn Ctrl+F5. Kiểm tra V2.3; ngân hàng → HK II → môn và lớp → bài học; sửa một câu thử, chạy trò chơi, khôi phục lại bài gốc. Đối chiếu danh sách lớp thực tế.

## GitHub Pages — dùng repository hiện tại

**Trước khi công khai:** rà soát quyền công bố 60 câu gốc từ 6 đề HK I và các MP3 tương ứng, toàn bộ nội dung luyện tập và đáp án. GitHub Pages công khai không có cơ chế giấu câu hỏi hay đáp án. Không công khai đề chưa được phép, danh sách học sinh, tệp sao lưu, khóa bí mật, hoặc dữ liệu riêng tư. Bản phát hành giữ nguyên 60 câu gốc theo yêu cầu bảo toàn dữ liệu; chưa xác nhận quyền công bố. Việc xóa tệp khỏi bản mới không tự xóa nội dung đã có trong lịch sử Git.

Mở Terminal trong **repository hiện tại**, không chạy `git init` lại. Chỉ sau khi nghiệm thu và xác nhận quyền công khai:

```powershell
git status --short
git branch --show-current
git add --pathspec-from-file=GIT_FILES_V2_3.txt
git diff --cached --stat
git diff --cached --name-only
```

Manifest chỉ bao gồm các tệp có trong gói phát hành đã kiểm tra; không dùng `git add .`. Nếu có tệp ngoài phạm vi đã được stage từ trước, xem xét bỏ stage bằng `git restore --staged -- <tên-tệp>` trước khi commit. Sau khi kiểm tra danh sách, nếu nhánh là `main` và `origin` đúng kho hiện tại:

```powershell
git commit -m "Release V2.3 - Unified Question Library"
git push origin main
```

Nếu bị từ chối push hoặc có xung đột, không force-push. Kiểm tra GitHub Actions và GitHub Pages, sau đó Ctrl+F5 trên trang online. localhost và GitHub Pages có dữ liệu riêng; nhập JSON riêng nếu cần chuyển dữ liệu. Chưa đồng bộ đám mây thật.

## Kiểm thử và giới hạn

Xem [báo cáo V2.3](docs/V2_3_NGHIEM_THU.md) và các test trong `tests/`. Mã nguồn dùng script cổ điển, giữ thứ tự tải trong `index.html`. Kiểm thử Chromium dùng các tài nguyên nội tuyến, mô phỏng localStorage/URL; môi trường kiểm thử chặn điều hướng HTTP, vì vậy nghiệm thu Live Server/GitHub Pages thật vẫn cần thực hiện. Chưa kiểm định chuyên môn toàn bộ câu hỏi, chưa kết nối Supabase thật, chưa xác nhận giọng đọc thực tế trên thiết bị của giáo viên. Không thu kết quả học sinh từ xa.
