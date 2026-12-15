# V2.5.0 – Quy trình nghiệm thu và phát hành

Tác giả: Võ Thanh Đậm · Trường TH-THCS-THPT Lại Sơn. Bản chuẩn bị phát hành, chưa phải chứng nhận bảo mật.

## Bằng chứng RC4 trên Windows
Ảnh Terminal do giáo viên cung cấp: SUMMARY PASS=42 FAIL=0 SKIP=0 REVIEW=2. Bảy bộ Chromium có exit=0 và 95 dòng PASS (18+18+17+14+10+9+9). Đây là số liệu RC4, không tự động gán cho Stable.

## Thay đổi Stable
- Chỉ 3 tệp runtime thay đổi: index.html, lesson.html, sw.js. Giữ nguyên manifest id, start_url, scope; giữ mọi khóa lưu trữ, nghiệp vụ, CSS, dữ liệu, SQL và 1.633 tài nguyên PWA. Cache mới 2.5.0, kiểm tra SHA-256 khi tái sử dụng gói RC3 (hoặc RC2/V2.4.10).
- Cập nhật kiểm thử phiên bản, baseline và tài liệu. Không ghi vào dữ liệu trình duyệt thật.

## Kiểm tra trên Windows
1. Xuất tệp .dttbackup và giữ mật khẩu ở nơi riêng; sao lưu mã nguồn ngoài repo. Chạy `python tools/audit_rc4.py --regression --browser` trước khi chép bản vá nếu muốn đối chiếu RC4.
2. Chép patch vào đúng thư mục dao-tri-thuc. Chạy `python tools/audit_stable.py --regression --browser`. Không reset Git nếu lệch SHA.
3. Bật lại máy chủ cũ tại http://127.0.0.1:5500/ (không đổi origin). Kiểm tra cập nhật, đóng tất cả tab/cửa sổ cùng origin, mở lại. Xác nhận nhãn V2.5.0, cache 2.5.0, 1560/1560 và dữ liệu lớp/điểm danh/sao thưởng.
4. Có thể chạy `python tests/pwa_browser_v2410_test.py http://127.0.0.1:5500/` khi server hoạt động. Test dùng profile mới, không dùng dữ liệu thật. Thử offline thực tế bằng đóng ứng dụng, dừng server rồi mở lại; không xóa dữ liệu trang web.
5. Thử xuất mã hóa, mật khẩu sai/đúng và phục hồi bằng lớp mẫu trong profile riêng. Kiểm tra TV, Android/iOS theo thiết bị có sẵn.

## Cổng công khai còn lại
- Đối chiếu Git diff với baseline, kiểm tra tên và nội dung toàn bộ tệp chuẩn bị stage. `tools/stable_release_files.txt` là danh sách ứng viên tổng hợp RC1–Stable, không phải bảo đảm an toàn; không dùng git add .
- Rà soát lịch sử Git và khóa bí mật; nếu đã lộ, thu hồi/đổi khóa trước, xử lý lịch sử riêng. Không đưa tên học sinh, bản sao, token, thông tin riêng hay ảnh chứa tên thật lên GitHub.
- Xác nhận quyền công khai câu hỏi, âm thanh, hình ảnh, tài nguyên. Nếu chưa có quyền, không phát hành công khai các tệp đó.
- Supabase tùy chọn: chưa kiểm định RLS trên hệ thống thật. Không bật đồng bộ dữ liệu thật nếu chưa kiểm tra quyền truy cập; không đổi cấu trúc SQL.
- Sau nghiệm thu mới commit, push main, tag v2.5.0, kiểm thử GitHub Pages; không ghi đè tag cũ. Localhost và Pages có vùng dữ liệu riêng.

Các cổng này cần giáo viên xác nhận, không được chuyển thành PASS tự động.

## Kết quả mới của bản ứng viên Stable
Kiểm định tĩnh và Node trên bản dựng: 35 PASS, 0 FAIL, 2 SKIP, 1 REVIEW; 18 phép kiểm PWA mô phỏng đạt. Chromium chạy lại chưa hoàn tất, truy cập localhost bị chặn. Chạy lại trên Windows trước phát hành.
