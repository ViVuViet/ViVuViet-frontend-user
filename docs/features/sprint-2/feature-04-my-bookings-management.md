# Feature 04 (FE User): Quản lý Chuyến của Tôi & Hủy Đặt chỗ

- **Sprint:** Sprint 2 (Nghiệp vụ Đặt vé & Điều hành)
- **Mã công việc:** `2.1` (`UC-07`)
- **Phụ thuộc:** Backend Feature 6 (`CustomerBookingController`)
- **Màn hình / Route:** `/chuyen-cua-toi` (bọc bởi `RequireAuth`)

---

## 1. Phạm vi màn hình, Component, State & API Client

- **Page & Components (`src/app/chuyen-cua-toi/`):**
  - `src/app/chuyen-cua-toi/page.tsx`
  - `_components/{trip-tabs,trip-filters,trip-card,cancel-modal,trips-states}.tsx`
  - `_utils/{to-trip,company-initials}.ts`, `_data/trips.ts`
- **Zustand Store:**
  - `src/global-states/trips-store.ts` — quản lý tab đang chọn, từ khóa tìm kiếm, lọc khoảng ngày, phân trang danh sách chuyến đã hoàn thành (`loadMoreCompleted` theo lô), trạng thái modal hủy (`cancelProcessing`) và hàm `reset()` khi đăng xuất (`BUG-CUS-15`).
- **API Client & Hooks (`src/api/booking/`):**
  - `api/{get-my-bookings,get-all-my-bookings,confirm-booking,cancel-booking}.ts`
  - `tanstack/use-{my-bookings,confirm-booking,cancel-booking}.ts`

---

## 2. Hợp đồng API tích hợp

| Method & Path | Mục đích | Request / Query | Response / State xử lý |
|---|---|---|---|
| `GET /me/bookings` | Tải lịch sử đặt vé của khách | `status?`, `routeId?`, `q?`, `page`, `size` | `PageResponse<BookingResponse>` được `toTrip()` ánh xạ sang ViewModel thẻ chuyến đi |
| `POST /me/bookings/{id}/confirm` | Xác nhận nhanh đơn đang `HOLDING` còn hạn | `bookingId` | Cập nhật trạng thái sang `CONFIRMED` và làm mới danh sách |
| `POST /me/bookings/{id}/cancel` | Hủy đơn đặt vé | `bookingId` | Chuyển đơn sang `CANCELLED`, giải phóng ghế trên Backend và invalidate danh sách |

---

## 3. Quy tắc nghiệp vụ & Validation phía Frontend

1. **`BR-12` (Ánh xạ trạng thái & Hủy vé):**
   - `toTrip()` chuẩn hóa các trạng thái `HOLDING`, `CONFIRMED`, `EXPIRED`, `CANCELLED` và trạng thái chuyến (`SCHEDULED`, `IN_PROGRESS`, `COMPLETED`, `CANCELLED`) để phân tab chính xác.
   - Chỉ hiển thị thao tác **Hủy vé** với đơn đủ điều kiện; khi xác nhận hủy trong `CancelModal`, khóa double-submit qua `cancelProcessing` trong `trips-store`.
2. **An toàn hiển thị tiền tệ (`BUG-CUS-12`):** `formatTripPrice()` kiểm tra `Number.isFinite(price) ? price : 0` để không hiển thị `NaN ₫`.
3. **Bảo mật & Cô lập dữ liệu (`BUG-CUS-11`, `BUG-CUS-15`):**
   - Route `/chuyen-cua-toi` bắt buộc đi qua `RequireAuth`.
   - Khi đăng xuất, `resetSessionStores()` gọi `useTripsStore.getState().reset()` để người dùng tiếp theo không thấy thoáng qua lịch sử chuyến của người trước.

---

## 4. User Flow

### `UC-07`: Xem lịch sử đặt vé & Hủy đơn (`/chuyen-cua-toi`)
- **Happy Path:**
  1. Khách đã đăng nhập mở `/chuyen-cua-toi` → tải danh sách đơn qua `GET /me/bookings`.
  2. Khách chuyển đổi các tab trạng thái (`TripTabs`), lọc theo ngày hoặc tìm mã đơn/tuyến (`TripFilters`).
  3. Khách bấm **Hủy vé** trên một `TripCard` → mở `CancelModal` → bấm xác nhận gọi `POST /me/bookings/{id}/cancel`, đóng modal và cập nhật trạng thái đơn sang đã hủy.
- **Edge Cases:**
  - Khách chưa đăng nhập → `RequireAuth` chuyển sang `/dang-nhap?next=%2Fchuyen-cua-toi`.
  - Đơn `HOLDING` đã quá 5 phút hoặc đơn đã `EXPIRED` khi bấm xác nhận/hủy → Backend trả `409`, FE hiển thị thông báo lỗi và làm mới danh sách.
  - Không có đơn nào khớp bộ lọc → hiển thị `TripsStates` (empty/error/loading state rõ ràng).

---

## 5. Acceptance Criteria

- [x] Phân loại chính xác các đơn `HOLDING`, `CONFIRMED`, `EXPIRED`, `CANCELLED` qua `toTrip()`.
- [x] Hủy đơn trong `CancelModal` chặn double-submit và tự động đồng bộ lại danh sách sau khi hủy thành công.
- [x] Phân trang "Xem thêm" với danh sách đã đi (`loadMoreCompleted`) hoạt động đúng biên tổng số lượng.
- [x] Đã phủ Vitest: `trips-page.test.tsx`, `trip-tabs.test.tsx`, `trip-filters.test.tsx`, `trip-card.test.tsx`, `cancel-modal.test.tsx`, `trips-states.test.tsx`, `to-trip.test.ts`, `to-trip.edge.test.ts`, `bookings-endpoints.test.ts`.
