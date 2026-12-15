# Báo cáo kiểm định RC4 — 15/12/2026

Nguồn: bản ZIP gốc và các bản vá đến RC3 được dựng lại trong thư mục thử riêng. Không truy xuất trực tiếp commit trên GitHub, không truy cập hồ sơ trình duyệt thật của giáo viên. RC4 chỉ thay đổi tài liệu và test; baseline lập riêng, không ghi đè baseline RC1.

## Kết quả chạy mới

| Nhóm | Kết quả |
|---|---|
| Kiểm định tĩnh | 14 hạng mục PASS; 1.643/1.643 tệp runtime khớp baseline tự lập, 48/48 tệp JS đúng cú pháp |
| Node.js | 18 bộ exit=0 trong lần chạy audit; bộ secure_backup_rc2_test.cjs chạy riêng exit=0 (10/10 PASS) |
| Chromium nhúng | 6/7 bộ hoàn thành; 81 dòng PASS thuộc 6 bộ |
| Bảo mật/hiệu năng Chromium | 9 dòng PASS, timeout ở 45 giây; chưa nghiệm thu cả bộ |
| PWA thật/backup UI thật | Chưa chạy mới trong RC4 |
| Git tag thực tế / lịch sử / RLS thật | Chưa kiểm định trực tiếp; cần kiểm tra máy giáo viên |

Lần chạy audit tổng hợp bị dừng sau khi hoàn thành 18 bộ Node; không có dòng SUMMARY cuối. Bộ crypto được chạy lại riêng thành công. Không gộp các số liệu khác cấp độ thành tổng PASS. Baseline tự lập chứng minh bản vá RC4 không đổi runtime tái dựng, không chứng minh bản trên máy thật giống hệt hoặc không có lỗ hổng.

## Hồi quy Chromium

| Bộ | Exit | PASS đã ghi | Thời gian |
|---|---:|---:|---:|
| `history_v244_test.py` | 0 | 9 | 33.7s |
| `security_performance_v247_test.py` | TIMEOUT | 9 | 45.1s |
| `attendance_v2461_test.py` | 0 | 17 | 18.0s |
| `classroom_analytics_v248_test.py` | 0 | 18 | 13.6s |
| `rewards_v249_test.py` | 0 | 18 | 19.9s |
| `data_center_v246_regression.py` | 0 | 10 | 14.3s |
| `presentation_rc3_test.py` | 0 | 9 | 26.5s |

Các bộ chạy bằng Chromium, mã nhúng, dữ liệu giả và bộ nhớ mô phỏng; không suy ra Service Worker thật hoặc bảo mật production. Các thay đổi test trong gói chỉ dùng UTF-8 và đường dẫn Chromium/ảnh tạm tương thích Windows; lần chạy trên đây bắt đầu trước khi thay đổi test, nên cần chạy lại bản portable trên máy thật.

## Lệnh kiểm tra trên máy giáo viên

```powershell
python tools/audit_rc4.py --regression
```

Nếu đã cài Playwright và Chromium trong môi trường thử riêng, chạy thêm:

```powershell
python tools/audit_rc4.py --regression --browser
```

Không cần Playwright để sử dụng ứng dụng. Nếu cần cài miễn phí: tạo môi trường ảo ngoài repo, cài `playwright` và `openpyxl`, rồi chạy `python -m playwright install chromium` trong môi trường đó. Bộ browser được chạy lần lượt với timeout 180 giây mỗi bộ. Không dùng profile Chrome thật. Cần Node.js cho các bộ JS.

Audit RC4 kiểm tra inventory, SHA-256 chuẩn hóa CRLF, 73 tệp core và 1560 pack, HTML/manifest, JSON, mẫu khóa bí mật, tên file có khả năng riêng tư, mẫu Excel trống, dấu hiệu RLS trong SQL và cú pháp JS. Quét mẫu không thay cho rà soát nội dung, lịch sử Git hoặc kiểm thử RLS thật. Nếu báo CHANGED/MISSING/EXTRA: không sửa baseline/reset; đối chiếu bản vá và tệp trên máy. Thay đổi runtime từ tag v2.4.10 là dự kiến vì RC2/RC3; cần review diff.

## Cổng chưa đóng

- Hoàn tất bộ security_performance_v247_test.py; chạy PWA thật và secure backup UI thật trên profile mẫu. Kiểm tra cập nhật, offline, sai/đúng mật khẩu, điểm khôi phục, JSON cũ.
- Kiểm tra 14 lớp, 299 học sinh và lịch sử trên máy giáo viên; đối chiếu sao lưu thật ở chế độ chỉ đọc. Không đưa dữ liệu thật vào test tự động.
- TV cuối lớp, câu dài, 4 chế độ; Android/iPhone nếu đưa vào phạm vi.
- Review quyền học liệu, lịch sử Git và dữ liệu riêng; RLS nếu dùng Cloud. Kiểm thử GitHub Pages sau phát hành.
- RC3 chưa có điều chỉnh âm lượng riêng hoặc nhắc sao lưu định kỳ. Không ghi là đã có. Các mục không thuộc phạm vi phải được ghi rõ trước khi công bố Stable.
