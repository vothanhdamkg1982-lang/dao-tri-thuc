# ĐẢO TRI THỨC V2.2A.2b – Toán lớp 3

Bản vá cho V2.2A.2a.1. Giải nén vào thư mục dự án hiện có, không tạo thư mục lồng. Sao lưu JSON trước khi cập nhật. Không chứa danh sách học sinh, mẫu Excel đã điền, hoặc đề kiểm tra bí mật. Không đổi key localStorage, mã quản lý lớp, Excel/JSON, Supabase, các tệp ngân hàng cũ.

## Phạm vi
- 81 bài (44 tập 1, 37 tập 2), 810 lượt câu theo bài: 648 TN, 162 TL; 2 bộ ôn cuối kỳ tuyển chọn lại 20 câu (không cộng trùng). 763 văn bản câu hỏi khác nhau, một số câu được dùng lại ở bài luyện tập/ôn tập. Nhiều bài dùng mẫu sinh số liệu có kiểm soát, giáo viên thẩm định độ khó trước khi giao. Học kỳ theo ranh giới tập sách, đối chiếu PPCT thực tế.
- Tổng 420 bộ bài, 4200 lượt câu theo bài + 60 câu gốc = 4260. Tổng 24 bộ ôn tập bổ sung trong SEMESTER_REVIEWS, trước đó 22; các bộ gốc được tính riêng. Không đếm hai lần 20 câu ôn mới.
- SVG cho một số câu về trung điểm, hình tròn, hình chữ nhật/vuông, ô vuông đơn vị, một phần mấy, đồng hồ, bảng số liệu. Không cần mạng cho hình minh họa. Có lời giải và một số biến thể đáp án tự luận.
- Nguồn danh mục tham khảo: https://tailieumoi.vn/bai-viet/21980/giai-sgk-toan-lop-3-ket-noi-tri-thuc-giai-toan-lop-3-giai-bai-tap-toan-lop-3-tap-1-tap-2-hay-nhat-hoc-tot-toan-lop-3-toan-lop-3-kntt ; Bài 75 đối chiếu https://www.vietjack.com/toan-3-kn/bai-75-thuc-hanh-va-trai-nghiem-thu-thap-phan-loai-ghi-chep-so-lieu-doc-bang-so-lieu.jsp . Không sao chép bài tập. Chưa đối chiếu từng trang SGK hoặc thẩm định chuyên môn bởi giáo viên.

## Kiểm thử trên bản ghép V2.2A.2a.1
- node tests/math3_test.js: PASS, 83 bộ JSON khớp JS và encode/decode; 810 câu đúng cấu trúc; 51 lượt câu có SVG (gồm review).
- python tests/math3_arithmetic_test.py: PASS 579 đẳng thức trong lời giải, kiểm tra một số dạng tính trực tiếp. Không thay thế thẩm định đáp án bằng người.
- python tests/math3_browser_test.py: PASS HK1/HK2, mở 83 bộ, bốn chế độ không lớp, thi đua có lớp, chỉnh sửa bản sao/giao link, chơi lại khi sai và hoàn thành 10/10, không đổi dữ liệu mô phỏng.
- python tests/roster_upgrade_test.py: PASS JSON giả lập 299 học sinh, nhập Excel, xác nhận lớp trùng, không cần danh sách, vòng quay tên, lưu trữ.
- node tests/math_test.js: PASS kiểm thử Toán 1–2 độc lập.
- node tests/cloud_mock_test.js: PASS kiểm thử đồng bộ mô phỏng. Chưa kết nối Supabase thật.
- Chưa triển khai lên GitHub và chưa nghiệm thu trên máy giáo viên.

## Cập nhật
1. Sao lưu mã nguồn và xuất JSON từ app, lưu ngoài repo.
2. Giải nén bản vá vào thư mục dao-tri-thuc đang chạy V2.2A.2a.1, ghi đè các tệp trùng.
3. Ctrl+F5, chọn Toán / lớp 3 / HK I hoặc II. Xác nhận phiên bản V2.2A.2b; thử Bài 28, Bài 52, Bài 73, ôn cuối kỳ, danh sách lớp và giao link.
4. Sau nghiệm thu: git add -- index.html data/math3-lessons.js js/lesson-core.js js/math-visual.js 'lessons/lesson-m3-*.json' 'lessons/lesson-review-m3-*.json' docs/TOAN_V2_2A_2b.md tests/math3_test.js tests/math3_browser_test.py tests/math3_arithmetic_test.py ; git diff --cached --name-only ; kiểm tra chỉ có tệp công khai; git commit -m "Release V2.2A.2b - Toan lop 3" ; git push.
