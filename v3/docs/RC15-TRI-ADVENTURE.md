# RC15 – TRI ADVENTURE (bản thử nghiệm)
Nền: main a55d6278579cc0266a02d50998cd66d68954258b; package và giao diện V3 RC14 (commit gần nhất ghi RC8.3 Smart Share).
- Chọn Tri Adventure, bài đã duyệt, lớp và điểm danh.
- Hình thức tự đổi: NB marathon, TH xe đạp, VD máy bay; chọn phạm vi mức độ để chơi riêng. Thứ tự dễ đến khó tạo ba chặng; ngẫu nhiên đổi theo câu.
- Tàu hỏa siêu tốc dùng một phương tiện với câu hỏi đủ cả ba mức. Chọn phạm vi và số câu; nếu thiếu mức, yêu cầu chọn lại.
- Cá nhân/đội và cơ chế chọn người trả lời, ghi minh chứng, đồng hồ GV, MC, đối chiếu tự luận, cùng cơ chế câu hỏi cũ. Trong luyện tập riêng, các tay đua cùng mức hiện tại tham gia một lượt; thứ tự luân phiên vẫn được duy trì.
- Xếp hạng phiên chơi theo số câu đúng khác nhau (không cộng các lượt trả lời lặp lại), đồng hạng nếu bằng điểm; không thay thế điểm đánh giá chính thức.
- Link lesson.html?a=... giữ nguyên; học sinh chọn hành trình hoặc riêng một mức (nếu có). Phiên liên hoàn dùng khóa sessionStorage cũ; các lựa chọn khác có khóa riêng. Không đồng bộ kết quả giữa máy.
- Minh họa Canvas gốc 2D, nền CSS, nhạc WebAudio theo chặng; MC phụ thuộc giọng Việt trên máy/trình duyệt. Đồng hồ luyện tập ở nhà chỉ nhắc thời gian, không tự đánh sai.
- Không đổi kho IndexedDB, schema, core, dữ liệu đã công bố, V2. Không merge main khi chưa phê duyệt.
- QA: 18/18 bộ unit/DOM đạt, có kiểm tra hình vẽ Canvas độc lập, 60 làn mỗi loại, chuyển mức, tàu hỏa, điểm và đồng hạng. Chromium 0/6 vì môi trường thiếu /usr/lib/chromium/chromium, không phải bằng chứng lỗi hay đạt của ứng dụng. Cần chạy browser QA và thử thiết bị giáo viên trước merge.
