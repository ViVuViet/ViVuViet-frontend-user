# Đặc Tả Yêu Cầu, Quy Tắc Nghiệp Vụ & Ma Trận Truy Xuất 2 Chiều (ViVuViet Frontend User)

Tài liệu này ánh xạ toàn bộ yêu cầu của **Cổng Hành Khách (`ViVuViet-frontend-user`)** theo cấu trúc định danh chuẩn của hệ thống: **`FN → UC → US → AC / BR → FE Route / Store / API → TC`**, đồng bộ 1-1 với tài liệu Backend.

- Kiến trúc Frontend: [ARCHITECTURE.md](ARCHITECTURE.md)
- Danh mục đặc tả tính năng theo Sprint: [features/README.md](features/README.md)
- Product Vision & Product Backlog: [product-vision.md](product-vision.md), [product-backlog.md](product-backlog.md)
- User Stories gốc: [user-stories/user-stories.md](user-stories/user-stories.md)
- Kế hoạch kiểm thử & Báo cáo lỗi: [testing/test-plan.md](testing/test-plan.md), [../BUGS.md](../BUGS.md)

---

## 1. Quy ước mã định danh

| Cấp độ | Định dạng | Ý nghĩa |
|---|---|---|
| **Chức năng (`FN`)** | `FN-01`, `FN-02` | Nhóm chức năng Xác thực/Hồ sơ & Tìm kiếm/Đặt vé hành khách |
| **Use Case (`UC`)** | `UC-01` .. `UC-07` | Ca sử dụng khớp 1-1 với Backend Use Case Diagram |
| **User Story (`US`)** | `US-XX.Y` | Câu chuyện người dùng theo từng UC |
| **Acceptance Criteria (`AC`)** | `AC-XX.Y.Z` | Tiêu chí chấp nhận `[Happy Path]` / `[Edge Case]` |
| **Business Rule (`BR`)** | `BR-01` .. `BR-12` | Quy tắc nghiệp vụ phía Client đồng bộ với Backend |
| **Test Case (`TC`)** | `src/**/__tests__/*.test.ts(x)` | Vitest unit, integration (MSW) và RTL UI tests |

---

## 2. Quy tắc nghiệp vụ Frontend (`BR-01` .. `BR-12`)

| Mã BR | Tên quy tắc | Thực thi tại `ViVuViet-frontend-user` | Vị trí mã nguồn |
|---|---|---|---|
| **BR-01** | Chuẩn hóa & hợp lệ định danh | Kiểm tra định dạng email, SĐT bỏ khoảng trắng/dấu gạch (≥ 9 chữ số), mật khẩu ≥ 8 ký tự không trim (`BUG-CUS-02`, `BUG-CUS-20`). | `src/app/dang-ky/_utils/register-validators.ts`, `src/global-states/booking-detail-store.ts` |
| **BR-02** | Đăng nhập 1 API & chặn Double-Submit | Gửi `identifier` + `password` tới `POST /auth/login`; giữ `loading = true` tới khi điều hướng xong và chặn re-entrancy (`BUG-CUS-13`). | `src/global-states/login-store.ts`, `src/global-states/register-store.ts` |
| **BR-03** | Refresh Token Rotation & Dọn phiên 401 | `AuthClient` tự gọi `/auth/refresh` khi gặp `401` (nếu có refresh token); nếu refresh fail hoặc thiếu refresh token → xóa storage + `clearSession()` (`BUG-CUS-17`); logout gọi `resetSessionStores()` xóa `QueryClient` cache + PII (`BUG-CUS-09`, `BUG-CUS-14`, `BUG-CUS-15`). | `src/api/interceptor.ts`, `src/global-states/reset-stores.ts`, `src/global-states/session-store.ts` |
| **BR-04** | Bảo vệ Route & Chống Open Redirect | `RequireAuth` chuyển khách vãng lai về `/dang-nhap?next=...`; `readNextPath` từ chối đường dẫn ngoài hoặc có `\` / ký tự điều khiển (`BUG-CUS-03`, `BUG-CUS-11`). | `src/components/auth/require-auth.tsx`, `src/app/dang-nhap/_utils/next-path.ts` |
| **BR-05** | Cập nhật hồ sơ & cô lập PII theo tài khoản | `profile-store` gắn `ownerId`, tự reset khi đổi tài khoản hoặc đăng xuất (`BUG-CUS-09`). | `src/global-states/profile-store.ts`, `src/api/auth/api/update-profile.ts` |
| **BR-06** | Tìm kiếm chuyến công khai & làm sạch bộ lọc | Bắt buộc có điểm đi ≠ điểm đến, ngày hợp lệ không ở quá khứ (`BUG-CUS-01`); reset bộ lọc tìm chuyến mới khi bấm tìm (`BUG-CUS-16`), kẹp biên `goToPage ≥ 1` (`BUG-CUS-19`). | `src/app/(home)/_utils/validators.ts`, `src/global-states/booking-form-store.ts`, `src/global-states/search-filters-store.ts` |
| **BR-07** | Đồng bộ ghế trống & loại bỏ ghế không hợp lệ | `toSeatLayout` dựng lưới ghế theo tọa độ `(row, col ≥ 1)`, bỏ qua ghế cột 0 (`BUG-CUS-18`); `pruneSeats()` tự bỏ ghế vừa bị đặt khỏi lựa chọn khi refetch. | `src/app/chi-tiet-chuyen/_utils/to-seat-layout.ts`, `src/global-states/booking-detail-store.ts` |
| **BR-08** | Giới hạn 1–8 ghế & thông tin bắt buộc | Chặn chọn quá `MAX_SEATS = 8`; kiểm tra đủ liên hệ, điểm đón, điểm trả, đồng ý điều khoản trước khi mở modal xác nhận. | `src/global-states/booking-detail-store.ts` |
| **BR-09** | Xử lý xung đột giữ ghế `409 Conflict` | Khi `POST /me/bookings` trả `ApiError`, hiển thị thông báo lỗi từ Backend và làm mới sơ đồ ghế để người dùng chọn lại ghế trống. | `src/global-states/booking-detail-store.ts`, `src/app/chi-tiet-chuyen/_hooks/use-booking-panel.ts` |
| **BR-10** | Hiển thị giá server-side & kẹp `NaN` | Tạm tính tổng tiền theo đơn giá `fareAmount` của chuyến; chặn `NaN`/`Infinity` khi format giá/giờ/số ghế (`BUG-CUS-04..07`, `BUG-CUS-12`). | `src/app/chi-tiet-chuyen/_utils/format.ts`, `src/app/chuyen-cua-toi/_data/trips.ts` |
| **BR-11** | Xác nhận giữ chỗ 5 phút | `createBookingAPI` tạo đơn `HOLDING` → mở `ConfirmModal` hiển thị mã/chi tiết để khách gọi `confirmBookingAPI(id)` chuyển `CONFIRMED` và điều hướng sang `/dat-cho-thanh-cong`. | `src/api/booking/api/confirm-booking.ts`, `src/global-states/booking-detail-store.ts` |
| **BR-12** | Hủy đơn & dọn state đặt chỗ khi rời trang | `cancelBookingAPI` hủy đơn ở `/chuyen-cua-toi` kèm cập nhật cache; `cancelFlow()` xóa sạch form đặt chỗ khi unmount `/chi-tiet-chuyen` (`BUG-CUS-10`). | `src/api/booking/api/cancel-booking.ts`, `src/app/chuyen-cua-toi/_components/cancel-modal.tsx` |

---

## 3. Ma trận truy xuất 2 chiều (`FN → UC → US → Route/API/Store → Vitest`)

| FN | UC | US | Mô tả ngắn | Màn hình / API / Store | Bộ kiểm thử Vitest (`src/**/__tests__/`) |
|---|---|---|---|---|---|
| **FN-01** | `UC-01` | `US-01.1` | Đăng ký tài khoản mới & validate | `/dang-ky`, `register-store.ts`, `registerAPI` | `dang-ky/_components/__tests__/register-form.test.tsx`, `register-validators.test.ts`, `register-store.test.ts` |
| **FN-01** | `UC-02` | `US-02.1`, `US-02.2` | Đăng nhập, khôi phục `/me`, Refresh 401, Logout & Guard | `/dang-nhap`, `login-store.ts`, `session-store.ts`, `interceptor.ts`, `RequireAuth` | `interceptor.test.ts`, `interceptor.edge.test.ts`, `auth-endpoints.test.ts`, `login-store.test.ts`, `require-auth.test.tsx`, `reset-stores.test.ts` |
| **FN-01** | `UC-03` | `US-03.1` | Xem & cập nhật hồ sơ cá nhân | `/ho-so`, `profile-store.ts`, `getProfileAPI`, `updateProfileAPI` | `ho-so/_components/__tests__/profile-form.test.tsx`, `profile-side-nav.test.tsx`, `profile-store.test.ts` |
| **FN-02** | `UC-04` | `US-04.1` | Tìm kiếm tuyến/chuyến công khai theo khu vực & ngày | `/(home)`, `booking-form-store.ts`, `getAreasAPI` | `(home)/_components/__tests__/booking-form.test.tsx`, `validators.test.ts`, `validators.edge.test.ts`, `booking-form-store.test.ts` |
| **FN-02** | `UC-05` | `US-05.1` | Lọc giờ/hãng, sắp xếp & phân trang kết quả | `/ket-qua-tim-chuyen`, `search-filters-store.ts`, `searchTripsAPI` | `ket-qua-tim-chuyen/_components/__tests__/search-results.test.tsx`, `results-filter-bar.test.tsx`, `search-filters-store.edge.test.ts` |
| **FN-02** | `UC-06` | `US-06.1`, `US-06.2` | Xem sơ đồ ghế, giữ chỗ 5 phút, xác nhận & vé điện tử | `/chi-tiet-chuyen`, `/dat-cho-thanh-cong`, `booking-detail-store.ts`, `createBookingAPI`, `confirmBookingAPI` | `chi-tiet-chuyen/_components/__tests__/seat-map.test.tsx`, `booking-panel.test.tsx`, `to-seat-layout.test.ts`, `booking-detail-store.test.ts`, `ticket-view.test.tsx` |
| **FN-02** | `UC-07` | `US-07.1` | Quản lý danh sách chuyến đã đặt & hủy vé | `/chuyen-cua-toi`, `trips-store.ts`, `getMyBookingsAPI`, `cancelBookingAPI` | `chuyen-cua-toi/_components/__tests__/trips-page.test.tsx`, `cancel-modal.test.tsx`, `to-trip.test.ts`, `bookings-endpoints.test.ts` |
