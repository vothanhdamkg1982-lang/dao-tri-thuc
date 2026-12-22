# RC15.8 SMART EXAM IMPORT – UAT / Final integration (draft)
## Giáo viên sử dụng
1. SMART EXAM IMPORT: nhập nhiều JSON, xem trước; học liệu 16 câu vẫn đi theo ngân hàng bài học riêng; kiểm tra trùng và phiên bản. Lưu nháp, kiểm tra câu/đáp án/ảnh rồi duyệt.
2. Quản lý danh mục SMART: thêm môn, khối 1–12, học kỳ, bộ sách, loại đề. Không đổi/xóa mục đã gắn đề.
3. Điểm từng câu: nhập đúng hướng dẫn chấm; điểm chưa biết để trống khi nhập. Thay đổi điểm đề đã duyệt tạo bản nháp mới, phải duyệt lại. Không tự suy diễn điểm 6 đề thật.
4. Lớp SMART: tạo lớp/năm học, mỗi dòng mã HS | tên; có thể sao chép tên lớp cũ không ghi ngược. Buổi kiểm tra chụp danh sách, đề, điểm tối đa theo phiên bản. Điểm danh, nhập điểm từng câu, lưu nháp, xác nhận, khóa buổi; xuất CSV. Đây là chấm thủ công do giáo viên xác nhận, không tự động chấm bài kiểm tra bảo mật.
5. Tri Adventure, giao bài tại nhà: luyện tập từ đề đã duyệt. Link chỉ sao chép sau khi xác minh JSON công bố. JSON chứa đáp án, không công khai đề bí mật. Nhận phiếu kết quả tự khai hoặc kết quả tiến độ online khi được bật; không tính thành điểm chính thức.
## Kiểm thử và phạm vi
- GitHub Actions run 51084655248 trên commit trước: Unit/DOM 22/22, Chromium 10/10.
- Commit cuối cần CI mới: unit, chromium và PostgreSQL tạm với Auth fixture (không phải Supabase Auth/PostgREST thật).
- 6 JSON riêng tư / 60 câu kiểm thử local, không commit lên GitHub. 1 điểm/câu chỉ là dữ liệu mô phỏng chấm thử, không thay đổi điểm nguồn.
- Ghép nối, sắp xếp, thực hành, đa phương tiện nâng cao là hướng mở rộng; không nhận là đã hỗ trợ trọn vẹn.
- Giới hạn an toàn hiện tại: 1000 câu/bộ, 4 MB/tệp và 30 tệp/lượt, không khóa cứng 10/16.
## Migration / rollback
- Không chạy SQL trên production. Cấu hình smartExamSync mặc định không bật. Cần kiểm tra SQL 005 trên DB cô lập, kiểm chứng Auth/RLS/proof/giới hạn lượt, link và SW trước khi xin giáo viên phê duyệt riêng.
- SQL 005 bổ sung RPC, trigger, giữ bảng và dữ liệu RC156, mở khối 1–12 chỉ namespace se-. Preflight kiểm tra schema, transaction tự rollback khi lỗi. Cần backup có kiểm chứng và đối chiếu dữ liệu trước/sau trên staging; không đụng V2, Bầu Cử Pro, Kiểm Phiếu Pro.
- IndexedDB thêm thuộc tính tùy chọn, không đổi tên DB hoặc xóa store. Trước rollback xuất bản sao toàn bộ V3 và xuất SMART JSON/CSV; không reset/xóa cache dữ liệu hay ghi snapshot cũ đè lên dữ liệu mới. Bản cũ có thể không hiển thị SMART.
- Rollback ưu tiên tắt smartExamSync và phục hồi frontend RC15.7 có kiểm tra, giữ nguyên schema cộng thêm và mọi kết quả SMART; không drop bảng, không restore đè live. Không hạ ràng buộc grade nếu đã có đề khối mới.
- PR giữ draft, không merge, không Pages deployment, không seed thật, không sửa tài khoản/secret. Chỉ phát hành sau UAT Windows của giáo viên và phê duyệt.
