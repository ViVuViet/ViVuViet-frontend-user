# Feature 02 (FE User): Trang chủ, Danh mục Khu vực & Tìm kiếm Chuyến xe

- **Sprint:** Sprint 1 (Nền tảng & Quản lý danh mục)
- **Mã công việc:** `1.4` (`UC-04`, `UC-05`)
- **Phụ thuộc:** Backend Feature 4 (`AreaController`, `PublicTripController`)
- **Màn hình / Route:** `/(home)`, `/ket-qua-tim-chuyen`

---

## 1. Phạm vi màn hình, Component, State & API Client

- **Pages (`src/app/`):**
  - `src/app/(home)/page.tsx` + `_components/{hero-section,booking-form,popular-routes,faq-section,...}.tsx`
  - `src/app/(home)/_hooks/{use-area-field,use-current-dates,use-faq}.ts`, `_utils/validators.ts`
  - `src/app/ket-qua-tim-chuyen/page.tsx` + `_components/{search-summary,results-filter-bar,dual-range,ride-card,search-results,empty-state,page-button}.tsx`
  - `src/app/ket-qua-tim-chuyen/_utils/{format,search-params,to-ride}.ts`
- **Zustand Stores (`src/global-states/`):**
  - `booking-form-store.ts` — lưu điểm đi, điểm đến, ngày đi, ngày về (khứ hồi), kiểm tra `validateBooking` và reset bộ lọc kết quả khi bắt đầu tìm mới (`BUG-CUS-16`).
  - `search-filters-store.ts` — khoảng giờ đi (`timeFrom`, `timeTo`), hãng xe, loại xe, sắp xếp, phân trang (`goToPage` kẹp biên `≥ 1`, `BUG-CUS-19`).
- **API Client & Hooks (`src/api/`):**
  - `src/api/area/api/get-areas.ts`, `src/api/area/tanstack/use-areas.ts` (`NoAuthClient`)
  - `src/api/trip/api/search-trips.ts`, `src/api/trip/tanstack/use-search-trips.ts` (`NoAuthClient`)

---

## 2. Hợp đồng API tích hợp

| Method & Path | Mục đích | Request / Query | Response / State xử lý |
|---|---|---|---|
| `GET /areas` | Lấy danh sách tỉnh/thành phố hoạt động | — (public) | Nạp autocomplete cho ô Điểm đi / Điểm đến; `findArea` ưu tiên khớp cấp `city` |
| `GET /trips` | Tìm kiếm chuyến xe mở bán công khai | `originAreaId`, `destinationAreaId`, `departureDate`, `page`, `size` | Trả `PageResponse<PublicTripResponse>` gồm tuyến, giờ xuất bến/dự kiến, giá vé, số ghế trống (`availableSeats`), hãng xe |

---

## 3. Quy tắc nghiệp vụ & Validation phía Frontend

1. **`BR-06` (Kiểm tra điều kiện tìm kiếm):**
   - Bắt buộc chọn điểm đi và điểm đến; không cho phép điểm đi trùng điểm đến (so sánh chuẩn hóa khoảng trắng và chữ hoa/thường).
   - Ngày đi phải đúng định dạng `YYYY-MM-DD`, tồn tại trên lịch (chặn ngày giả như `2026-02-30` — `BUG-CUS-01`) và không nhỏ hơn ngày hiện tại theo `Asia/Ho_Chi_Minh`. Nếu có ngày về thì phải `>= ngày đi`.
2. **Làm sạch bộ lọc giữa các lần tìm (`BUG-CUS-16`):** Khi `booking-form-store.startSearch()` hợp lệ, tự động gọi `useSearchFiltersStore.getState().resetFilters()` để kết quả tìm kiếm mới không bị kẹt filter cũ.
3. **Chặn giá trị số bất thường (`BUG-CUS-04..08`, `BUG-CUS-19`):**
   - `setTimeFrom` / `setTimeTo` kẹp `NaN` và biên `[0, 1440]`.
   - `goToPage` ép về số nguyên `≥ 1`.
   - `formatPrice`, `formatTime`, `formatTimeRange`, `withSeatAvailability` kiểm tra `Number.isFinite` trước khi hiển thị.

---

## 4. User Flow

### `UC-04`: Tìm chuyến từ Trang chủ (`/(home)`)
- **Happy Path:**
  1. Người dùng mở trang chủ, `useAreas` gọi `GET /areas` nạp danh sách điểm đón/trả.
  2. Người dùng chọn Điểm đi, Điểm đến (có nút hoán đổi), chọn Ngày đi bằng `DatePicker` và bấm **Tìm chuyến**.
  3. `validateBooking` hợp lệ → reset `search-filters-store`, chuyển hướng sang `/ket-qua-tim-chuyen?origin=...&destination=...&date=...`.
- **Edge Cases:**
  - Để trống điểm đi/đến hoặc chọn điểm đi trùng điểm đến → hiển thị thông báo lỗi gắn vào đúng trường (`field`).
  - Chọn ngày quá khứ hoặc ngày không hợp lệ (`2026-02-30`) → chặn điều hướng, báo lỗi ở trường `date`.

### `UC-05`: Lọc, Sắp xếp & Chọn chuyến (`/ket-qua-tim-chuyen`)
- **Happy Path:**
  1. Trang đọc query params, ánh xạ `originAreaId`/`destinationAreaId` qua danh mục `/areas` và gọi `GET /trips`.
  2. Hiển thị danh sách `RideCard` kèm tên nhà xe, giờ chạy, thời gian hành trình, giá vé, số ghế còn trống.
  3. Người dùng kéo thanh `DualRange` lọc khung giờ, lọc nhà xe hoặc sắp xếp theo giá/giờ khởi hành, sau đó bấm **Chọn chỗ** để sang `/chi-tiet-chuyen?tripId=...`.
- **Edge Cases:**
  - Không có chuyến khớp điều kiện hoặc bị lọc rỗng → hiển thị `EmptyState` với nút đặt lại bộ lọc.
  - Query params thiếu hoặc không khớp khu vực → xử lý an toàn, không crash UI.

---

## 5. Acceptance Criteria

- [x] Trang chủ tải danh sách khu vực từ `GET /areas` và cho phép hoán đổi điểm đi/đến nhanh.
- [x] Chặn tìm kiếm khi điểm đi = điểm đến, ngày quá khứ hoặc ngày không tồn tại (`2026-02-30`).
- [x] Tìm chuyến mới tự động reset bộ lọc và trang hiện tại về 1.
- [x] Bộ lọc khung giờ, sắp xếp và phân trang hoạt động chính xác, không hiển thị `NaN`/`Infinity`.
- [x] Đã phủ Vitest: `booking-form.test.tsx`, `validators.test.ts`, `validators.edge.test.ts`, `search-results.test.tsx`, `results-filter-bar.test.tsx`, `search-filters-store.edge.test.ts`, `ride-card.test.tsx`.
