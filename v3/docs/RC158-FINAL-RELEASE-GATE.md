# RC15.8 SMART EXAM IMPORT – Final release gate
Ngày 22/12/2026 – phát hành frontend độc lập, theo phê duyệt của giáo viên.
- Commit chức năng 7bebc0ca9fe547fe3532d1c1eb029d05733adb9f: GitHub Actions run 51087005042, Unit/DOM 24/24, Chromium 10/10, PostgreSQL 15 cô lập PASS (migration, phạm vi khối, RLS, proof, đóng link, dữ liệu cũ). Không phải Supabase Auth/PostgREST runtime.
- 6 đề thật / 60 câu: kiểm thử local, không đưa vào kho GitHub. Điểm giả định chỉ dùng để mô phỏng.
- Thay đổi cuối: bỏ nhãn "thử nghiệm" ở tiêu đề/chân trang, không đổi nghiệp vụ. CI phải đạt trên head mới trước merge.
- Phạm vi phát hành: ngân hàng SMART độc lập, nhập/duyệt, luyện tập, tạo link, thu phiếu tự khai, lớp/điểm danh/chấm thủ công/CSV; đồng bộ SMART online mặc định tắt. Không chạy 005_smart_exam_sync.sql trên production, không chỉnh cấu hình hoặc Auth/RLS thật. Kết quả luyện tập RC15.7 vẫn theo cơ chế cũ.
- Dữ liệu: không commit đề thật, không sửa published JSON, V2, ngân hàng cũ, tài khoản. Cùng tên IndexedDB, cấu trúc mở rộng tùy chọn; SW giữ cache published và cách ly V2 đã được kiểm thử bằng Chromium fixture.
- Rollback: commit main trước phát hành 7ab9b517d3cdce9512c4e2ee877c35cedc014b23. Nếu cần, xuất backup V3/SMART JSON/CSV, phục hồi frontend qua revert merge có kiểm soát, không clear IndexedDB, không drop schema, không restore đè tài khoản/kết quả. Không tự rollback dữ liệu; không xóa cache published.
- UAT Windows thực trên hồ sơ giáo viên và Supabase SMART thật chưa thực hiện. Nếu muốn bật đồng bộ SMART cần một đợt staging và phê duyệt riêng. Ghép nối, sắp xếp, thực hành và đa phương tiện nâng cao là lộ trình mở rộng.
