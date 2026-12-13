# Đảo Tri Thức V2.1A.5 – Kho bài học KNTT

## Phạm vi
82 bộ bài x 10 câu = 820 câu (656 TN 3 phương án, 164 TL ngắn). Cả hai nhánh tự chọn 12A/12B (Tin học 4), 8A/8B và 9A/9B (Tin học 5) đều có trong kho. Không thay thế 60 câu hỏi ôn tập HK I, danh sách lớp, cấu hình Cloud hay bài tự soạn. Kho mặc định nằm trong `data/curriculum-lessons.js` và 82 JSON riêng trong `lessons/`. Giáo viên chỉnh sửa bằng cách tạo bản sao. Kho bài không được ghi vào localStorage; vì vậy không làm tăng dữ liệu Cloud của giáo viên. Bản sao tự soạn được lưu như trước. Chưa thu kết quả học sinh lên máy chủ.

Nguồn đối chiếu mục lục và một số mục tiêu/nội dung bài học (không phải bản sao SGK; câu hỏi do biên soạn mới dựa trên nội dung chủ đề):

- Tin học 3: https://www.sgkvn.com/lop-3-9/ket-noi-tri-thuc-voi-cuoc-song-3/tin-hoc-3-1077.html ; https://thivien.org/tin-hoc-3-kn/index.jsp
- Tin học 4: https://metaisach.com/tin-hoc-4-ket-noi-tri-thuc-voi-cuoc-song-52506b27 ; https://www.sgkvn.com/lop-4-7/ket-noi-tri-thuc-voi-cuoc-song-3/tin-hoc-4-1572.html
- Tin học 5: https://thivien.org/tin-hoc-5-kn/index.jsp ; https://tailieuhoctap.edu.vn/tin-hoc-lop-5-ket-noi-tri-thuc-giai-sgk-c2658/
- Công nghệ 3: https://www.sgkvn.com/lop-3-9/ket-noi-tri-thuc-voi-cuoc-song-3/phan-mot-cong-nghe-va-doi-song-1688/bai-3-su-dung-quat-dien-5660.html ; https://timdapan.com/sach-giao-khoa/cong-nghe-3/p/huong-dan-su-dung-sach
- Công nghệ 4: https://www.sgkvn.com/lop-4-7/ket-noi-tri-thuc-voi-cuoc-song-3/cong-nghe-4-1564.html
- Công nghệ 5: https://sgkvn.com/lop-5-6/ket-noi-tri-thuc-voi-cuoc-song-3/cong-nghe-5-1632.html ; https://sgkvn.com/lop-5-6/ket-noi-tri-thuc-voi-cuoc-song-3/phan-1-cong-nghe-va-doi-song-1726/bai-4-thiet-ke-san-pham-5766.html
- Kế hoạch tham khảo: https://download.vn/ke-hoach-day-hoc-mon-tin-hoc-3-sach-ket-noi-tri-thuc-62536 ; https://download.vn/ke-hoach-day-hoc-mon-tin-hoc-4-sach-ket-noi-tri-thuc-68850 ; https://download.vn/giao-an-tin-hoc-5-sach-ket-noi-tri-thuc-hoc-ki-1-85914

Học kỳ mặc định: Tin 3 bài 1–8, Tin 4 bài 1–9 (bài 9 có thể kéo dài sang HK II), Tin 5 bài 1–7, Công nghệ 3–5 bài 1–6. Đây là phân bổ tham khảo, không thay thế kế hoạch dạy học nhà trường. Có thể đổi HK khi sửa bản sao. Giáo viên cần duyệt nội dung và độ khó trước khi giao học sinh; không phải toàn bộ các trang sách đã được thẩm định trực tiếp. Một số câu TL là củng cố thuật ngữ, còn TN chủ yếu thông hiểu và tình huống vận dụng. Chưa đo độ khó bằng dữ liệu thực nghiệm.

## Chấm tự luận
TL ngắn có đáp án xác định và danh sách biến thể. Chấp nhận chữ hoa/thường, dấu tiếng Việt và khoảng trắng thừa; không chấm bằng AI và không suy luận mọi câu diễn đạt tương đương. Trả lời chưa được nhận diện sẽ hiện đáp án mẫu, sau đó bắt đầu lại từ câu 1. Giáo viên có thể thêm biến thể khi sửa bản sao. Nếu câu hỏi yêu cầu giải thích dài hoặc thực hành, nên đánh giá trực tiếp thay vì dùng chấm tự động này. Đáp án trong link công khai chỉ dùng ôn tập, không dùng cho kiểm tra bảo mật.

## Link ngắn
Sau khi triển khai đủ `lesson.html`, `js/lesson-core.js`, `js/lesson-player.js`, CSS và toàn bộ `lessons/` lên GitHub Pages, chọn bài có sẵn → Giao link → Sao chép link ngắn. Ví dụ: `lesson.html?id=lesson-c3-03`. Link localhost chỉ dùng trên máy chạy server. Bản sao chỉnh sửa cần xuất JSON và đăng tệp riêng nếu dùng link ngắn; hoặc dùng link bản chụp dài. Không đăng danh sách học sinh hay bản sao lưu lên GitHub công khai.

## Kiểm thử
`node tests/curriculum_test.js` (82 bộ: cấu trúc, 8+2, mã hóa, khớp JSON, biến thể và trộn). `python tests/curriculum_browser_test.py` (Chromium + tài nguyên nội tuyến và fetch mô phỏng: kho bài, link ngắn, sửa TL, dữ liệu cũ, học sinh chơi 8+2 và làm lại). Chưa kiểm thử GitHub Pages, Supabase hoặc giọng MC trên thiết bị thật.
