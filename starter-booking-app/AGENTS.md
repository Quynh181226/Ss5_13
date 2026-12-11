# Quy ước dự án đặt phòng họp

## Nền tảng & Cấu hình
- Dùng React và Vite (frontend chạy cổng `5190`).
- Cổng API backend là `5191` (`vite.config.js` proxy `/api` sang `http://localhost:5191`).
- Các màn hình chính: `Tổng quan` (mặc định hoặc tab đầu), `Phòng họp`, `Đặt phòng`, `Lịch của tôi`.

## Giao diện (Frontend)
- Màu chính: `#b3121b` (`--primary` trong `src/styles.css`).
- Ngày hiển thị theo dạng `"Thứ Hai, 14/12"`.
- Không dùng hộp `confirm()` của trình duyệt; dùng xác nhận trực tiếp trên giao diện.

## API & Dữ liệu (Backend)
- **Không làm mất thông tin:** Hủy lịch không xóa dòng trong DB, chỉ ghi thời điểm vào cột `cancelled_at`; màn `Tổng quan` (`GET /api/overview`) luôn thống kê cả số lịch hiệu lực lẫn số lịch đã hủy (`cancelled_at IS NOT NULL`) và hỗ trợ xem lại lịch đã hủy.
- Đặt hoặc đổi giờ bị trùng lịch cùng phòng phải trả về HTTP `409`.
- Không được xóa phòng đã từng có lịch đặt (kể cả lịch đã hủy).

## Tài liệu thiết kế
- Thiết kế màn `Tổng quan` nằm tại `docs/design/overview-design.md` (kèm ảnh mockup, sơ đồ ER, API `GET /api/overview` và luồng dữ liệu Mermaid).
