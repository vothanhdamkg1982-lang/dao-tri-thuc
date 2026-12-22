# RC15.8 SMART EXAM IMPORT — nhánh thử nghiệm, chưa phát hành

Base: main RC15.7 release 7ab9b517d3cdce9512c4e2ee877c35cedc014b23. Không sửa V2, Supabase, cấu hình tài khoản, các JSON published hoặc dự án khác.

## Sử dụng
1. Sao lưu V3 trước khi thử, dùng máy/profile trình duyệt thử nghiệm riêng (origin/IndexedDB khác bản sản xuất).
2. Menu Smart Exam Import. Chọn tối đa 30 tệp JSON, mỗi tệp tối đa 4 MB. Nhập V3 bài học 16 câu, V3 bài giao RC15.7 hoặc smartExamVersion=1. Bài học vẫn đi vào ngân hàng 16 câu dưới dạng nháp; bộ đề vào smartExamBank độc lập.
3. Xem trước, kiểm tra từng câu. Nếu mã đề tồn tại và nội dung thay đổi, chọn tạo phiên bản; không ghi đè bản cũ. Trùng nội dung bỏ qua, xung đột phạm vi chặn cả lượt. Không tự nhận trạng thái duyệt từ JSON.
4. Mở kho đề, lọc danh mục theo môn, khối, học kỳ, bộ sách, loại đề. Danh mục được rút ra động từ bản nhập; phạm vi môn học là chuỗi, lớp 1–12. Bộ sách và loại đề có thể cung cấp trong JSON hoặc mặc định khi nhập bài giao cũ. Chưa có CRUD danh mục độc lập.
5. Xem / duyệt; giáo viên phải xác nhận. Ảnh bắt buộc phải hợp lệ và giải mã được; đáp án không tự sinh. Đề có 1–1000 câu (giới hạn bảo vệ bộ nhớ, không phải mặc định 10/16), NB–TH–VD.
6. Tri Adventure: chọn số câu, mức độ, tên tay đua cá nhân/đội, đường đua liên hoàn hoặc tàu hỏa. Luồng đề mới độc lập với điểm danh/đánh giá T/H/C của bài học, sử dụng chung engine/track, MC và đánh giá đáp án. Sai làm lại trong luyện tập, tiến độ hoàn thành vào lịch sử. Luồng cũ giữ nguyên.
7. Bài giao ôn tập: tải tệp JSON có mã riêng theo đề/phiên bản, không tự công bố. Chỉ sau khi GV cho phép phát hành, đặt tệp vào v3/published/ đúng tên và kiểm tra link. Tuyệt đối không công bố đề kiểm tra bí mật. Bài giao SMART không gửi dữ liệu đến backend hiện hành vì phạm vi SQL cũ chưa nghiệm thu mở rộng. Học sinh tải JSON lượt hoàn thành, GV nhập vào lịch sử dưới nhãn tự khai; không phải kết quả chính thức, không có proof máy chủ. Link cũ tiếp tục dùng cơ chế RC15.7.
8. Hỗ trợ MCQ 2–26, essay, fill, boolean 2 lựa chọn, multi với tập correctOptionIds. Điền khuyết dựa trên đáp án và biến thể đã duyệt; tự luận chưa so khớp đưa trạng thái chưa rõ. Ghép nối, sắp xếp, thực hành, audio/video chưa khai báo hỗ trợ. Trường points chỉ lưu/hiển thị điểm cung cấp, không tự quy đổi điểm kiểm tra/kết quả luyện tập. Nếu thiếu điểm, hiển thị chưa xác định. Ảnh PNG/JPEG dùng validator cũ; không tự lấy ảnh mạng.

## Migration / rollback
Không đổi tên DB, version DB, store state/media, cơ chế revision lock hay legacy migration; chỉ thêm trường tùy chọn smartExamBank vào payload. Store.validate/Store.change kiểm tra trường này; bản cũ không có trường mới vẫn được chấp nhận. Không thêm bài giao SMART vào mảng assignments cũ; tạo JSON xuất riêng. Cache SW đổi tên theo phiên bản, giữ logic chuyển cache bài published cũ và fallback khi quota; không đụng V2.
Trước khi nghiệm thu/phát hành: tải backup V3, kiểm hash, thử restore trên profile riêng, kiểm đối chiếu dữ liệu và link. Không xóa cache/IndexedDB. Rollback production nếu cần: revert commit release trong GitHub (không force); trước rollback xuất riêng tất cả đề SMART + sao lưu V3 để tránh mất khả năng truy cập trong UI cũ. Không phục hồi backup đè dữ liệu thật nếu chưa đối chiếu. RC15.7 không có UI/validator SMART, không nên dùng song song hai bản trên cùng origin/profile.

## Kiểm thử
- Node Unit/DOM 22/22 sau cập nhật harness nạp module mới và kỳ vọng tên cache mới; test trước đó giữ assertion nghiệp vụ.
- Fixture riêng của GV (không commit): 6/6 đề Word đã chuẩn hóa = 60 câu, 8 TN/2 TL mỗi bộ, nhập nháp, duyệt, bài giao, hoàn tất 10/10.
- Kiểm thử 1/10/16/37/1000 câu, 5 loại, lớp 12/môn mở rộng, duplicate, version/approval, negative test; legacy giữ 16.
- Storage transaction stub: lưu nháp/duyệt/mở lại, từ chối mutation sai, giữ snapshot V2 (không phải IndexedDB Chromium thực).
- Chromium BLOCKED cục bộ vì binary /usr/lib/chromium/chromium không tồn tại. Bổ sung rc158-browser.test.cjs cho CI/Windows, chưa tuyên bố PASS.
- Không thử live Supabase/API, không đăng đề thật, không merge/phát hành.
- Cần nghiệm thu thêm: CRUD danh mục riêng nếu yêu cầu; điểm danh/thi đua tương tác cả lớp theo đề mới, backend phạm vi toàn cấp, tính điểm kiểm tra, các dạng câu mở rộng và UI thực tế. Chỉ coi đây là candidate nhánh thử nghiệm, không phải FINAL.

Chạy: cd v3 && npm test. Tùy chọn RC158_PRIVATE_FIXTURES=<thư mục 6 JSON riêng> npm test (không đưa file vào repo). Windows cài dependency theo package.json, playwright install chromium nếu cần; npm run test:browser với kết nối backend bị tắt trong runner. Kiểm tra thủ công bằng browser sạch.
