# Nhật ký giao việc

## 1. Lời giao đã dùng

| Lần | Lời giao (chép nguyên văn) | Agent trả về gì | Bạn kiểm thế nào |
|---|---|---|---|
| 1 | Tự định nghĩa nhu cầu cho vấn đề "Tôi không nhìn được tình hình chung", phác 2 phương án màn hình, chọn 1 và ghi lý do; đưa vào `docs/design/` (ảnh, sơ đồ dữ liệu, API, luồng dữ liệu Mermaid) và `AGENTS.md`. | Agent đã tạo `docs/design/overview-design.md`, `docs/design/README.md`, 2 ảnh mockup `overview-option-1.png`, `overview-option-2.png` và cập nhật `AGENTS.md` với quy tắc không làm mất thông tin (`cancelled_at`). | Kiểm tra từng mục trong `docs/design/overview-design.md` và `AGENTS.md` có đủ nhu cầu, 2 phương án, lý do chọn, ER diagram, API `GET /api/overview`, sequence diagram. |
| 2 | Dựng màn `Tổng quan` chạy được dựa trên `docs/design/` và `AGENTS.md`: thêm API `GET /api/overview` trong `server/index.js` và màn `src/Overview.jsx`, gắn vào điều hướng `src/main.jsx`. | Agent đã cài đặt `GET /api/overview` (hỗ trợ lọc `date` và `includeCancelled`), dựng `Overview.jsx` (4 thẻ KPI, bộ lọc ngày, tùy chọn xem lịch đã hủy, nút Đặt phòng này) và cập nhật `main.jsx`, `styles.css`. | Chạy `npm run build` kiểm tra biên dịch sạch, khởi chạy `npm run server` gọi thử `GET /api/overview` và kiểm tra giao diện trên trình duyệt. |

## 2. Một chỗ agent làm lệch hoặc làm thiếu

- Lệch gì: Không phát hiện sai lệch về quy tắc dữ liệu (`cancelled_at` được giữ nguyên và thống kê đầy đủ) hay giao diện (`#b3121b`, ngày `"Thứ Hai, 14/12"`). Phần ảnh chụp màn hình kiểm tra thực tế trên trình duyệt và hội thoại mới cần người dùng bổ sung vào `evidence/`.
- Phát hiện bằng cách nào: Rà soát lại tệp nguồn và danh mục hồ sơ nộp bài trong `[TenLop]_AIDD_Session05_Ex13/evidence/`.
- Đã xử lý và kiểm lại ra sao: Đã tạo hướng dẫn kiểm tra và chụp ảnh tại `[TenLop]_AIDD_Session05_Ex13/evidence/README.md`.
