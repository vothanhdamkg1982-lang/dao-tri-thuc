# V2.5.0-RC2 – PWA & Data Reliability

Bản nền: bản dựng V2.4.10 đã kiểm định RC1; mốc Git người dùng xác nhận 7545f4b, v2.4.10. RC2 không phải bản stable.

## Sao lưu
- Sao lưu có mật khẩu: AES-256-GCM, tag 128 bit, IV ngẫu nhiên 12 byte, salt ngẫu nhiên 16 byte; PBKDF2-HMAC-SHA-256 600.000 vòng. Web Crypto, không gửi mật khẩu hoặc bản sao lên mạng. Tệp `.dttbackup` chứa phong bì JSON mã hóa. Giới hạn dữ liệu rõ 20 MiB, tệp nhập mã hóa 28 MiB. Mật khẩu ít nhất 12 ký tự; nên dùng cụm mật khẩu dài, riêng biệt. Không có chức năng lấy lại mật khẩu. Không mã hóa localStorage, các báo cáo hoặc bản sao JSON cũ.
- Tại Sao lưu & phục hồi: nhập mật khẩu hai lần, nhấn Sao lưu có mật khẩu. Kiểm tra tệp tải xuống. Để phục hồi, nhập mật khẩu ô đầu tiên rồi chọn tệp .dttbackup; chỉ khi giải mã và xác thực thành công mới xem trước. Bản JSON cũ vẫn hỗ trợ. Khi phục hồi, chọn điểm khôi phục mã hóa (nhập lại hai ô mật khẩu) hoặc điểm JSON thường; kiểm tra tệp, tích xác nhận, nhấn Phục hồi. Dữ liệu chính thay thế, lịch sử/điểm danh/sao thưởng hợp nhất theo quy tắc hiện có. Không thử trên dữ liệu thật chưa sao lưu.
- Kiểm tra dữ liệu chính hiện hành trước khi tạo snapshot, giữ nguyên cơ chế chặn tab cũ trước khi phục hồi. Không bảo đảm giao dịch đồng thời tuyệt đối giữa mọi tab. Nên chỉ mở một cửa sổ khi phục hồi.

## PWA
- Cache mới 2.5.0-RC2. Thêm mô-đun secure-backup vào danh sách công khai. Trong install, tải gói cơ bản và đối chiếu SHA-256 từng tài nguyên bổ sung có trong cache V2.4.10; chỉ sao chép dữ liệu khớp. Nếu lỗi cài đặt, dọn cache mới, giữ cache cũ. Không skipWaiting; sau khi lưu công việc và đóng tất cả tab/cửa sổ cùng origin, mở lại. Gói thiếu cần tải tiếp; nếu Git trên Windows đổi CRLF, hash tệp có thể không khớp và cần tải lại. Cần giữ nguyên origin 127.0.0.1:5500 hoặc GitHub Pages; không xóa site data. Không thay đổi manifest ID hay localStorage keys. Không cache tệp sao lưu hoặc API Cloud. Dùng phiên bản cache mới cho mỗi phát hành kế tiếp.
- Cần kiểm thử cập nhật thật từ V2.4.10 trên Windows; không suy ra từ mock. Android/iOS chưa nghiệm thu.

## Kiểm thử
`node tests/secure_backup_rc2_test.cjs` và `node tests/pwa_v2410_test.cjs`.
`python tests/secure_backup_rc2_browser_test.py http://127.0.0.1:5500/` dùng profile Playwright riêng với dữ liệu giả (cần Playwright và Chromium đã cài), không dùng profile Chrome thật. `python tests/pwa_browser_v2410_test.py http://127.0.0.1:5500/` kiểm tra SW thật, không kiểm tra nâng cấp hai phiên bản. Bản audit RC1 dùng baseline cũ, sẽ báo thay đổi có chủ đích; không cập nhật baseline RC1 để che giấu thay đổi. Không chạy reset Git để sửa cảnh báo này.

Tham khảo: https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html (tham số PBKDF2); https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API/Using_Service_Workers (vòng đời SW).
