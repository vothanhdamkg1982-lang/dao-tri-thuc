# Kiểm thử V2.0.1

- Đối chiếu nguồn V2.0: 60/60 câu nguyên vẹn, 133/133 MP3 giống dữ liệu nhị phân gốc.
- Node.js --check: tất cả tệp JS hợp lệ.
- Chromium (fixture nội tuyến, mô phỏng localStorage): 6 ngân hàng HK I đều đạt 10/10; đua thuyền, bơi, vòng quay, danh sách lớp, CRUD học kỳ II, phục hồi bộ nhớ mô phỏng, responsive, MP3 dự phòng: PASS.
- Chưa kiểm thử trực tiếp qua HTTP vì môi trường chặn điều hướng localhost; chưa triển khai GitHub Pages.

## Chạy smoke test thật

Dùng hồ sơ trình duyệt thử nghiệm. Test xóa localStorage của ngữ cảnh trình duyệt test, không dùng trên phiên đang chứa dữ liệu thật.

Cài `pip install playwright`, `python -m playwright install chromium`. Chạy `python -m http.server 8000` tại thư mục dự án trong terminal thứ nhất, sau đó `python tests/smoke_test.py` tại terminal thứ hai. Có thể chỉnh biến môi trường DAO_TEST_URL nếu dùng Live Server.
