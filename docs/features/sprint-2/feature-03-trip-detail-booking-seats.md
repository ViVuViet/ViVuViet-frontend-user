# Feature 03 (FE User): Chi tiết Chuyến, Sơ đồ Ghế, Giữ chỗ 5 phút & Vé Điện tử

- **Sprint:** Sprint 2 (Nghiệp vụ Đặt vé & Điều hành)
- **Mã công việc:** `2.1` (`UC-06`)
- **Phụ thuộc:** Backend Feature 6 (`CustomerBookingController`), Public Trip Detail APIs
- **Màn hình / Route:** `/chi-tiet-chuyen`, `/dat-cho-thanh-cong`

---

## 1. Phạm vi màn hình, Component, State & API Client

- **Pages (`src/app/`):**
  - `src/app/chi-tiet-chuyen/page.tsx` + `_components/{seat-map,seat-button,booking-panel,...}.tsx`
  - `src/app/chi-tiet-chuyen/_hooks/{use-seat-map,use-booking-panel}.ts`
  - `src/app/chi-tiet-chuyen/_utils/{to-seat-layout,format}.ts`
  - `src/app/dat-cho-thanh-cong/page.tsx` (bọc bởi `RequireAuth`) + `_components/{ticket-view,ticket-card}.tsx`, `_utils/format.ts`
- **Shared Components & Stores:**
  - `src/components/ui/confirm-modal.tsx` (`src/hooks/use-confirm-modal.ts`)
  - `src/global-states/booking-detail-store.ts` — quản lý ghế chọn (`MAX_SEATS = 8`), form liên hệ/đón trả, gọi API tạo giữ chỗ (`createBookingAPI`), xác nhận đặt (`confirmBookingAPI`), hủy giữ chỗ nếu đóng modal (`cancelBookingAPI`), và dọn state khi rời màn (`cancelFlow`).
- **API Client & Hooks (`src/api/`):**
  - `src/api/trip/api/{get-trip,get-trip-seats}.ts`, `src/api/trip/tanstack/use-{trip,trip-seats,trip-seats-availability}.ts`
  - `src/api/booking/api/{create-booking,confirm-booking,cancel-booking,get-my-booking}.ts`
  - `src/api/booking/tanstack/use-{create-booking,confirm-booking,my-booking}.ts`

---

## 2. Hợp đồng API tích hợp

| Method & Path | Mục đích | Request / Params | Response / State xử lý |
|---|---|---|---|
| `GET /trips/{tripId}` | Lấy thông tin chi tiết chuyến | `tripId` | Tên tuyến, giờ chạy, điểm đón/trả, giá vé (`fareAmount`), thông tin xe |
| `GET /trips/{tripId}/seats` | Lấy sơ đồ ghế & trạng thái giữ/đặt | `tripId` | Danh sách `TripSeatResponse` (`id`, `seatCode`, `rowNo`, `columnNo`, `status`); kích hoạt `pruneSeats()` loại bỏ ghế vừa mất |
| `POST /me/bookings` | Tạo đơn giữ chỗ 5 phút | `{ wsRequest: { tripId, contactName, contactPhone, contactEmail?, passengers[] } }` | Trả `BookingResponse` (`id`, `bookingCode`, `holdExpiresAt`, `quotedTotalAmount`, `tickets[]`); lưu `pendingBookingId` và mở `ConfirmModal` |
| `POST /me/bookings/{id}/confirm` | Xác nhận hoàn tất đặt vé | `bookingId` | Chuyển đơn `HOLDING → CONFIRMED`, invalidate cache ghế/đơn và điều hướng sang `/dat-cho-thanh-cong?bookingId=...` |
| `POST /me/bookings/{id}/cancel` | Hủy giữ chỗ nếu người dùng đóng modal xác nhận | `bookingId` | Giải phóng ghế đang giữ ngay lập tức |
| `GET /me/bookings/{id}` | Nạp dữ liệu vé điện tử | `bookingId` | Hiển thị `TicketView` với mã đặt chỗ `bookingCode`, mã từng vé `ticketCode`, ghế, giá, tuyến |

---

## 3. Quy tắc nghiệp vụ & Validation phía Frontend

1. **`BR-07` (Dựng sơ đồ ghế an toàn):** `toSeatLayout()` dựng lưới theo `(rowNo, columnNo)`; bỏ qua mã ghế cột 0 (như `A00` — `BUG-CUS-18`) và xử lý an toàn ghế thiếu tọa độ. Khi dữ liệu ghế refetch về, `pruneSeats(availableSeatIds)` tự loại ghế không còn trống khỏi `selectedSeats`.
2. **`BR-08` (Giới hạn 8 ghế & thông tin bắt buộc):**
   - `toggleSeat()` không cho chọn vượt `MAX_SEATS = 8`, hiện thông báo nếu quá giới hạn.
   - `submit()` kiểm tra đã chọn ≥ 1 ghế, đủ `name`, `phone` (chuẩn hóa ≥ 9 số), `pickup`, `dropoff` và tick `agree`; hiển thị danh sách `issues` có anchor để cuộn tới ô thiếu.
3. **`BR-09` & `BR-11` (Giữ chỗ & Xử lý `409 Conflict`):**
   - Nếu người dùng chưa đăng nhập khi bấm đặt vé → `submit()` trả `{ ok: false, needsAuth: true }` để điều hướng sang `/dang-nhap?next=...` (giữ được ngữ cảnh quay lại).
   - Khi `POST /me/bookings` hoặc `POST .../confirm` gặp `409` (ghế đã bị người khác đặt hoặc hết hạn giữ chỗ 5 phút) → hiển thị `confirmError` / `status` và refetch sơ đồ ghế.
4. **Điền sẵn liên hệ & dọn PII (`BUG-CUS-10`):** `hydrateSavedContact()` chỉ điền tên/SĐT từ `session-store` nếu ô đang trống; rời màn `/chi-tiet-chuyen` gọi `cancelFlow()` xóa sạch lựa chọn ghế và form.

---

## 4. User Flow

### `UC-06`: Chọn ghế, Giữ chỗ 5 phút & Nhận Vé Điện tử
- **Happy Path:**
  1. Khách mở `/chi-tiet-chuyen?tripId=...` → xem thông tin chuyến và sơ đồ ghế từ `GET /trips/{id}/seats`.
  2. Khách chọn 1–8 ghế trống, nhập tên, SĐT, điểm đón, điểm trả, đồng ý điều khoản và bấm **Đặt vé**.
  3. Nếu đã đăng nhập, client gọi `POST /me/bookings` giữ ghế 5 phút và mở `ConfirmModal` tóm tắt đơn hàng + tổng tiền server tính (`quotedTotalAmount`).
  4. Khách bấm **Xác nhận đặt vé** trong `ConfirmModal` → gọi `POST /me/bookings/{id}/confirm`, xóa store đặt chỗ và chuyển sang `/dat-cho-thanh-cong?bookingId=...` hiển thị `TicketView`.
- **Edge Cases:**
  - Khách vãng lai bấm đặt vé → chuyển sang `/dang-nhap?next=/chi-tiet-chuyen?...`.
  - Chọn > 8 ghế hoặc bỏ trống thông tin bắt buộc → chặn submit và báo lỗi chi tiết kèm link cuộn tới mục thiếu.
  - Ghế vừa bị khách khác giữ/đặt trước khi xác nhận (`409`) → thông báo lỗi, tự động refetch `GET /trips/{id}/seats` và bỏ ghế đã mất.
  - Khách bấm hủy trong `ConfirmModal` → gọi `cancelConfirm()` hủy giữ chỗ `HOLDING` để trả lại ghế ngay.

---

## 5. Acceptance Criteria

- [x] Sơ đồ ghế render đúng trạng thái trống/đang giữ/đã đặt và bỏ qua ghế cột 0 không hợp lệ.
- [x] Giới hạn tối đa 8 ghế/đơn; tự động loại ghế không còn trống khi sơ đồ cập nhật.
- [x] Luồng 2 bước (Giữ chỗ `POST /me/bookings` → Xác nhận trong `ConfirmModal` `POST .../confirm`) hoạt động chính xác, không cho double-submit khi đang `confirming`.
- [x] Rời khỏi `/chi-tiet-chuyen` xóa sạch thông tin nhập liệu và ghế đã chọn (`cancelFlow`).
- [x] Đã phủ Vitest: `seat-map.test.tsx`, `seat-button.test.tsx`, `booking-panel.test.tsx`, `to-seat-layout.test.ts`, `to-seat-layout.edge.test.ts`, `booking-detail-store.test.ts`, `ticket-view.test.tsx`, `ticket-card.test.tsx`.
