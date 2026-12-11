# Thiết kế màn mới: Tổng quan tình hình đặt phòng

## 1. Nhu cầu & Bài toán
- **Vấn đề:** Người dùng than *"Tôi không nhìn được tình hình chung"* vì ứng dụng hiện tại chỉ có danh sách phòng (`Phòng họp`), form đặt (`Đặt phòng`), và lịch cá nhân của một người (`Lịch của tôi?owner=Nam`).
- **Đối tượng sử dụng:** Nhân viên cần đặt phòng họp và người điều phối/quản lý phòng họp (ví dụ: chị Linh).
- **Quyết định cần hỗ trợ:**
  1. Trong một ngày cụ thể (hoặc toàn bộ lịch sắp tới), **phòng nào đang bận giờ nào, phòng nào còn trống** để đặt ngay?
  2. Toàn nhóm đang có **bao nhiêu lịch hiệu lực** và **bao nhiêu lịch đã hủy** (theo dõi mức độ hủy lịch mà không làm mất thông tin)?
  3. Cần bấm **Đặt phòng này** ngay từ màn Tổng quan khi thấy phòng phù hợp.

## 2. Quy tắc nghiệp vụ & Dữ liệu
- **Không làm mất thông tin (bắt buộc):** Mọi lịch đã hủy (`cancelled_at IS NOT NULL`) vẫn giữ nguyên bản ghi trong SQLite, không xóa dòng. Màn Tổng quan phải thống kê rõ cả `activeBookings` và `cancelledBookings`, đồng thời cho phép bật tùy chọn xem cả lịch đã hủy (hiển thị nhãn `Đã hủy`) để kiểm tra đối chiếu khi cần.
- Tuân thủ toàn bộ quy ước dự án trong `AGENTS.md` (React + Vite, cổng API `5191`, màu chính `#b3121b`, ngày dạng `"Thứ Hai, 14/12"`, không dùng `confirm()`).

## 3. Hai phương án màn hình & Lý do chọn

### Phương án 1: Thẻ thống kê KPI + Danh sách lịch theo từng phòng (`overview-option-1.jpg`)
- **Bố cục:**
  - Hàng trên: 4 thẻ chỉ số (`Tổng số phòng`, `Lịch hiệu lực`, `Lịch theo ngày lọc`, `Lịch đã hủy`).
  - Thanh lọc: Chọn ngày (`input[type="date"]`), nút `Tất cả các ngày`, checkbox `Hiện cả lịch đã hủy`.
  - Nội dung chính: Mỗi phòng (`Phòng Sen`, `Phòng Trúc`, `Phòng Mai`) là một thẻ dọc liệt kê các lịch của phòng đó (giờ, tiêu đề, người đặt, ngày, trạng thái hiệu lực/đã hủy) và nút `Đặt phòng này`.

### Phương án 2: Ma trận lưới thời gian Timeline (`overview-option-2.jpg`)
- **Bố cục:** Trục dọc là khung giờ `08:00–18:00`, trục ngang là các cột phòng, vẽ khối màu theo thời lượng cuộc họp.

### Lựa chọn: **Phương án 1**
**Lý do chọn:**
1. Khớp hoàn toàn với khung giao diện `max-width: 860px` và hệ thẻ card sẵn có trong `src/styles.css`, hiển thị tốt trên cả desktop và màn hình hẹp mà không cần cuộn ngang.
2. Trả lời trực tiếp 3 câu hỏi quyết định (số lượng tổng, tình trạng từng phòng, lịch đã hủy) và nối thẳng sang màn `Đặt phòng` với phòng đã chọn sẵn.
3. Ít rủi ro lệch bố cục khi có các cuộc họp lẻ phút (ví dụ `14:00–15:30`) hoặc xem nhiều ngày cùng lúc.

## 4. Sơ đồ dữ liệu (ER Diagram)

```mermaid
erDiagram
  ROOMS ||--o{ BOOKINGS : "has"
  ROOMS {
    INTEGER id PK
    TEXT name
    INTEGER capacity
  }
  BOOKINGS {
    INTEGER id PK
    INTEGER room_id FK
    TEXT owner
    TEXT title
    TEXT date
    TEXT start_time
    TEXT end_time
    TEXT cancelled_at
  }
```

## 5. Đặc tả API mới: `GET /api/overview`
- **Endpoint:** `GET /api/overview`
- **Query params (tùy chọn):**
  - `date=YYYY-MM-DD`: Lọc danh sách lịch theo ngày cụ thể (nếu bỏ trống sẽ trả về toàn bộ lịch).
  - `includeCancelled=true`: Nếu `true`, trả thêm các lịch có `cancelled_at IS NOT NULL` (mặc định chỉ trả lịch hiệu lực trong `bookings`, nhưng `summary.cancelledBookings` luôn đếm đủ).
- **Response `200 OK`:**
```json
{
  "summary": {
    "totalRooms": 3,
    "activeBookings": 3,
    "cancelledBookings": 1,
    "filteredBookings": 2
  },
  "rooms": [
    {
      "id": 1,
      "name": "Phòng Sen",
      "capacity": 6,
      "activeCount": 1,
      "cancelledCount": 0,
      "bookings": [
        {
          "id": 1,
          "roomId": 1,
          "roomName": "Phòng Sen",
          "owner": "Nam",
          "title": "Họp nhóm tuần",
          "date": "2026-12-14",
          "startTime": "09:00",
          "endTime": "10:00",
          "cancelledAt": null
        }
      ]
    }
  ]
}
```

## 6. Luồng dữ liệu (Sequence Diagram)

```mermaid
sequenceDiagram
  actor User as Người dùng
  participant UI as Overview.jsx
  participant API as server/index.js
  participant DB as SQLite (data.db)

  User->>UI: Mở tab "Tổng quan" hoặc đổi bộ lọc (date / includeCancelled)
  UI->>API: GET /api/overview?date=...&includeCancelled=...
  API->>DB: SELECT rooms + thống kê bookings (hiệu lực & cancelled_at IS NOT NULL)
  DB-->>API: Trả về danh sách phòng & lịch
  API-->>UI: 200 OK { summary, rooms }
  UI-->>User: Hiển thị 4 thẻ KPI & lịch từng phòng
  User->>UI: Bấm "Đặt phòng này"
  UI->>UI: Chuyển sang màn BookingForm với roomId đã chọn
```
