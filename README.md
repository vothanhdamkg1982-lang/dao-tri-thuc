# Đảo Tri Thức V2.1A – Cloud Foundation

**Bản nền thử nghiệm:** giữ nguyên trò chơi V2.0.1, bổ sung đồng bộ chủ động có kiểm tra phiên bản. Chưa kết nối dự án Supabase thực. Đọc [hướng dẫn Cloud](docs/CLOUD_SETUP.md) trước khi cấu hình.

# Nền Web App V2.0.1 (tài liệu tham chiếu)

Trường TH-THCS-THPT Lại Sơn · Tác giả: Võ Thanh Đậm

Bản tách mã nguồn từ V2.0 đã nghiệm thu. HTML/CSS/JavaScript thuần, không cần npm hoặc máy chủ cơ sở dữ liệu. Giữ nguyên 60 câu HK I, 6 ngân hàng HK II trống, 4 chế độ chơi, MC và 133 tệp MP3.

## Chạy trong VS Code

1. Giải nén ZIP, mở thư mục `dao-tri-thuc` bằng File → Open Folder.
2. Cài extension Live Server (ritwickdey.LiveServer).
3. Nhấp phải `index.html` → Open with Live Server.
4. Hoặc mở Terminal tại thư mục dự án và chạy `python -m http.server 8000`, truy cập http://localhost:8000/.

## Cấu trúc

- `index.html`: khung trang, thứ tự tải script.
- `css/style.css`: màu sắc, bố cục, hiệu ứng, responsive.
- `data/questions.js`: ngân hàng gốc.
- `data/audio-manifest.js`: ánh xạ âm thanh.
- `assets/audio/`: MP3 lời dẫn và câu hỏi/đáp án.
- `js/state.js`: dữ liệu, localStorage, kiểm tra cấu trúc.
- `js/audio.js`: giọng MC, MP3, hiệu ứng.
- `js/navigation.js`: trang chủ, điều hướng.
- `js/rosters.js`: danh sách lớp và xuất JSON.
- `js/question-manager.js`: quản lý câu hỏi.
- `js/wheel.js`: vòng quay.
- `js/game.js`: lượt chơi, đường đua, điểm, kết quả.
- `js/main.js`: kết nối nút điều khiển, bàn phím, khởi tạo.

Các script cổ điển chia sẻ trạng thái; giữ thứ tự khai báo trong index.html. Đây là bước tách file, chưa chuyển sang framework hay ES modules.

## Chuyển dữ liệu từ V2.0

Trong bản HTML cũ, dùng chức năng sao lưu toàn bộ JSON trong quản lý câu hỏi. Tại địa chỉ mới, phục hồi JSON đó. localStorage phụ thuộc địa chỉ trang, không tự chuyển từ file cũ sang localhost hay GitHub Pages. Không đưa bản sao chứa danh sách học sinh lên GitHub.

## GitHub Pages

Tạo repository `dao-tri-thuc` (Public chỉ khi được phép công khai toàn bộ ngân hàng câu hỏi và âm thanh). Không khởi tạo README nếu dùng lệnh push dưới đây. Trong terminal của thư mục dự án:

```bash
git init
git add .
git commit -m "Release V2.0.1 - Web App source"
git branch -M main
git remote add origin https://github.com/TEN_TAI_KHOAN/dao-tri-thuc.git
git push -u origin main
```

Thay TEN_TAI_KHOAN bằng tài khoản thật. Settings → Pages → Source: Deploy from a branch → main → /(root) → Save. Link do GitHub cấp sau triển khai.

**Bảo mật:** Pages là trang tĩnh; mọi câu hỏi và đáp án tích hợp đều có thể xem từ mã nguồn. Không công khai đề chưa thi, dữ liệu cá nhân hoặc bản sao JSON của lớp. Danh sách nhập trong app lưu tại trình duyệt, không tự đồng bộ. Không có chức năng học sinh nhiều máy chơi đồng thời.

## Phát triển

V2.1: nâng cấp âm thanh và animation; V2.2: Excel, chia đội và thống kê; V2.3: thêm trò chơi; V3: cân nhắc máy chủ đồng bộ.

Kiểm tra tại localhost trước khi commit và push. Giọng đọc tên và câu mới cần giọng tiếng Việt thiết bị.

## Kiểm thử

Xem [docs/KIEM_THU.md](docs/KIEM_THU.md) để biết kết quả và cách kiểm thử lại.
