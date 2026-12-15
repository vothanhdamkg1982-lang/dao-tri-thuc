# Kiến trúc kỹ thuật và quản trị dữ liệu

Ứng dụng tĩnh HTML/CSS/JavaScript. `index.html`: giáo viên; `lesson.html`: luyện tập qua link. `data/`, `lessons/`, `assets/` chứa học liệu và hình/âm thanh; `css/` chứa giao diện; `js/` chứa nghiệp vụ. Không cần npm để chạy. PWA dùng `manifest.webmanifest`, `sw.js`, `pwa-files.js` và `js/pwa.js`.

| Mô-đun | Tệp | Chức năng |
|---|---|---|
| Workspace | js/state.js | Đọc/kiểm tra/lưu dữ liệu, phát hiện tab cũ |
| Trò chơi và trình chiếu | js/game.js, js/presentation-rc3.js, css/presentation-rc3.css | 4 chế độ, chữ TV, phân đội |
| Điểm danh | js/attendance.js, js/rosters.js, js/wheel.js | Chọn có mặt, lịch sử theo lớp-ngày |
| Thống kê | js/classroom-analytics.js, js/report-xlsx.js | Tỷ lệ, báo cáo XLSX và in |
| Lịch sử | js/history.js | 3000 lượt chơi, không lưu tên học sinh tự động |
| Khen thưởng | js/rewards.js | 3000 bản ghi, chống trùng, cá nhân xác nhận riêng |
| Sao lưu | js/data-center.js, js/secure-backup.js | Snapshot, xác thực, xem trước, điểm khôi phục |
| Cloud tùy chọn | js/cloud.js, data/cloud-config.js, supabase/ | Đồng bộ workspace có cấu hình; cần rà soát quyền trước khi dùng |

## Vùng dữ liệu

- `daoTriThucV2`: workspace gồm ngân hàng tự soạn, roster, bài riêng/chỉnh sửa.
- `daoTriThucHistoryV1`: lượt chơi hoàn thành.
- `dttAttendanceV1`: bản ghi lớp-ngày và danh sách tại thời điểm lưu.
- `dttRewardsV1`: sao thưởng và quy tắc.
- `dttLessonPublicBase`: địa chỉ giao bài; `dttCloudBaseV21A`: metadata đồng bộ.

Luồng: học liệu + workspace → thiết lập/điểm danh → trò chơi → lịch sử và sao → báo cáo. Sao lưu hợp nhất lấy dữ liệu chính, lịch sử, điểm danh, sao thưởng và địa chỉ giao bài; không tự xuất token. CacheStorage chứa tài nguyên tĩnh, tách khỏi localStorage. Dữ liệu theo origin và profile. Khi bật Cloud cần kiểm tra dữ liệu workspace có chứa danh sách học sinh hay không; không coi Cloud là mặc định an toàn. Không thay đổi schema trong RC4.

## Giới hạn

Không có định danh học sinh ổn định xuyên chuyển lớp/đổi tên, chưa có phân quyền giáo viên riêng. Kiểm tra tab cũ trước khi ghi không phải giao dịch đồng thời tuyệt đối. Dữ liệu trên máy không được mã hóa bởi tính năng backup. Học liệu phải được thẩm định nội dung và quyền công khai. RC4 không phải chứng nhận bảo mật; rà soát RLS thật, Git history, thiết bị thật và khôi phục vẫn là cổng nghiệm thu.
