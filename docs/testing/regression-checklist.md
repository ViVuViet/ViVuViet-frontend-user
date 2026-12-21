# Regression Checklist (Chốt trước Release v1.0) — FE Cổng Hành khách (`ViVuViet-frontend-user`)

- **Ngày kiểm chứng:** 21/12/2026 (cập nhật V4; mốc trước đó: 14/12/2026)
- **Phạm vi:** 8 màn hình (`/(home)`, `/ket-qua-tim-chuyen`, `/chi-tiet-chuyen`, `/dat-cho-thanh-cong`, `/chuyen-cua-toi`, `/dang-nhap`, `/dang-ky`, `/ho-so`) & toàn bộ `src/`
- **Cổng Production (Cloudflare Pages):** https://vivuviet-frontend-user.pages.dev/

---

## 1. Cổng kiểm tra Regression trước Release

- [x] **Vitest Suite:** `TZ=Asia/Ho_Chi_Minh npx vitest run` (`npm test -- --run`) chạy sạch **82/82 files · 449/449 cases pass (0 fail, 0 `.skip`, 0 `it.fails`)** theo báo cáo [`execution-report.md`](./execution-report.md).
- [x] **Static Analysis & TypeScript:** `npx next typegen && npx tsc --noEmit` đạt `0` lỗi kiểu tĩnh; `npm run lint` đạt `0` errors (1 warning `@next/next/no-img-element` tại `src/components/ui/brand.tsx`).
- [x] **Production Static Export Build:** `npx next build --webpack` xuất sạch thư mục tĩnh `out/` (`11/11` routes) phục vụ Cloudflare Pages ([`docs/BUILD.md`](../BUILD.md)).
- [x] **Auth, Session & PII Isolation:** Guard `RequireAuth` bảo vệ `/chuyen-cua-toi`, `/ho-so`, `/dat-cho-thanh-cong`; đăng xuất hoặc 401 xóa sạch token, `profile-store`, `trips-store`, `savedContact` và `QueryClient` cache; `readNextPath` chặn open-redirect (`//`, `/\`, ký tự điều khiển).
- [x] **Search, Seat Layout & Booking Integrity:** Validate ngày/tuyến tìm chuyến, tính giá vé (`NaN`/`Infinity` clamped), sơ đồ ghế (`A00` cột 0 bị loại), kẹp `goToPage >= 1`, chặn double-submit khi đăng nhập/đăng ký/đặt vé.
- [x] **API Contract & Deployment Env:** `.env.example` cấu hình `NEXT_PUBLIC_API_BASE_URL` trỏ `https://vivuviet-backend-abq6.onrender.com`, không chứa hardcode lỗi thời.

---

## 2. Truy vết Bug -> Regression Test (`BUG-CUS-01` .. `BUG-CUS-20`)

| Mã Bug | Nội dung lỗi đã khắc phục | Vị trí mã nguồn | File Regression Test đang khóa xanh | Trạng thái |
|---|---|---|---|---|
| `BUG-CUS-01` | `validateBooking` kiểm tra ngày round-trip không hợp lệ | `src/app/(home)/_utils/validators.ts` | `src/app/(home)/_utils/__tests__/validators.test.ts` | **FIXED & LOCKED** |
| `BUG-CUS-02` | `validateRegisterField` buộc mật khẩu `>= 8` ký tự (`PASSWORD_MIN_LENGTH`) | `src/app/dang-ky/_utils/register-validators.ts` | `src/app/dang-ky/_utils/__tests__/register-validators.test.ts` | **FIXED & LOCKED** |
| `BUG-CUS-03` | `readNextPath` chặn `\` và ký tự điều khiển (open-redirect) | `src/app/dang-nhap/_utils/next-path.ts` | `src/app/dang-nhap/_utils/__tests__/next-path.test.ts` | **FIXED & LOCKED** |
| `BUG-CUS-04/05/06` | `formatTime`, `formatTimeRange`, `formatDateLabel`, `formatPrice` kẹp `NaN`/`Infinity` | `src/app/*/_utils/format.ts` | `src/app/ket-qua-tim-chuyen/_utils/__tests__/format.edge.test.ts`, `src/app/chi-tiet-chuyen/_utils/__tests__/format.test.ts` | **FIXED & LOCKED** |
| `BUG-CUS-07` | `withSeatAvailability`/`seatBadge` bỏ qua số ghế không hữu hạn | `src/app/ket-qua-tim-chuyen/_utils/to-ride.ts`, `src/app/chi-tiet-chuyen/_utils/format.ts` | `src/app/ket-qua-tim-chuyen/_utils/__tests__/to-ride.edge.test.ts`, `src/app/chi-tiet-chuyen/_utils/__tests__/format.test.ts` | **FIXED & LOCKED** |
| `BUG-CUS-08` | `search-filters-store` kẹp `NaN` cho `setTimeFrom`/`setTimeTo` | `src/global-states/search-filters-store.ts` | `src/global-states/__tests__/search-filters-store.test.ts` | **FIXED & LOCKED** |
| `BUG-CUS-09` | Reset hồ sơ khi đăng xuất & kiểm tra `ownerId` tránh lộ PII | `src/global-states/profile-store.ts`, `src/hooks/use-site-header.ts` | `src/global-states/__tests__/profile-store.test.ts`, `src/ho-so` -> `profile-side-nav.test.tsx`, `site-header.test.tsx` | **FIXED & LOCKED** |
| `BUG-CUS-10` | `booking-detail-store.cancelFlow()` xóa PII/ghế đã chọn khi rời màn | `src/global-states/booking-detail-store.ts` | `src/global-states/__tests__/booking-detail-store.test.ts` | **FIXED & LOCKED** |
| `BUG-CUS-11` | `RequireAuth` guard route riêng cho `CUSTOMER` | `src/hooks/use-require-auth.ts`, `src/components/auth/require-auth.tsx` | `src/hooks/__tests__/use-require-auth.test.tsx`, `src/components/auth/__tests__/require-auth.test.tsx` | **FIXED & LOCKED** |
| `BUG-CUS-12` | `formatTripPrice` kẹp `null`/`undefined`/`NaN` về `0` | `src/app/chuyen-cua-toi/_data/trips.ts` | `src/app/chuyen-cua-toi/_data/__tests__/trips.test.ts` | **FIXED & LOCKED** |
| `BUG-CUS-13` | Chặn double-submit ở `login-store` & `register-store` | `src/global-states/login-store.ts`, `src/global-states/register-store.ts` | `src/global-states/__tests__/login-store.test.ts`, `src/global-states/__tests__/register-store.test.ts` | **FIXED & LOCKED** |
| `BUG-CUS-14` | `resetSessionStores()` gọi `getQueryClient().clear()` khi đăng xuất | `src/global-states/reset-stores.ts` | `src/global-states/__tests__/reset-stores.test.ts` | **FIXED & LOCKED** |
| `BUG-CUS-15` | `trips-store.reset()` dọn danh sách chuyến khi đổi phiên | `src/global-states/trips-store.ts` | `src/global-states/__tests__/trips-store.test.ts`, `src/global-states/__tests__/reset-stores.test.ts` | **FIXED & LOCKED** |
| `BUG-CUS-16` | Reset bộ lọc tìm chuyến khi bắt đầu lượt tìm kiếm mới | `src/global-states/booking-form-store.ts` | `src/global-states/__tests__/booking-form-store.test.ts` | **FIXED & LOCKED** |
| `BUG-CUS-17` | 401 không có refresh token lập tức dọn phiên & clear 2 token | `src/api/interceptor.ts` | `src/api/__tests__/interceptor.test.ts` | **FIXED & LOCKED** |
| `BUG-CUS-18` | `toSeatLayout` bỏ qua ghế mã cột `0` (`A00`) không xếp nhầm lối đi | `src/app/chi-tiet-chuyen/_utils/to-seat-layout.ts` | `src/app/chi-tiet-chuyen/_utils/__tests__/to-seat-layout.test.ts` | **FIXED & LOCKED** |
| `BUG-CUS-19` | `goToPage` kẹp biên về số nguyên `>= 1` | `src/global-states/search-filters-store.ts` | `src/global-states/__tests__/search-filters-store.edge.test.ts` | **FIXED & LOCKED** |
| `BUG-CUS-20` | Validate độ dài mật khẩu trên giá trị gốc (không trim lệch payload) | `src/app/dang-ky/_utils/register-validators.ts` | `src/app/dang-ky/_utils/__tests__/register-validators.test.ts` | **FIXED & LOCKED** |
| `BUG-01` (FE-1, v4) | Ghi chú thanh toán đọc từ API: vé hủy đã thu → "Đã thu … · chờ hoàn"; đã xác nhận đã thu → "Đã thanh toán …"; ẩn Hủy vé khi đã thu | `src/app/chuyen-cua-toi/_utils/to-trip.ts`, `src/api/booking/api/types.ts` | `chuyen-cua-toi/_utils/__tests__/to-trip-payment.test.ts`, `chuyen-cua-toi/_utils/__tests__/to-trip.test.ts`, `chuyen-cua-toi/_components/__tests__/trip-card.view-status.test.tsx` | **FIXED & LOCKED** |
| `BUG-09` (FE-3, v4) | viewStatus ưu tiên; EXPIRED → "Hết hạn giữ chỗ" không nút; countdown giữ chỗ tự khóa nút; actionError theo thẻ `role=alert`; không optimistic CONFIRMED, refetch 409, chặn double-submit | `src/app/chuyen-cua-toi/_hooks/use-hold-countdown.ts`, `_components/trip-card.tsx`, `src/global-states/trips-store.ts` | `chuyen-cua-toi/_components/__tests__/trip-card.view-status.test.tsx`, `chuyen-cua-toi/__tests__/trips-page.expired.test.tsx`, `chuyen-cua-toi/_hooks/__tests__/use-countdown.test.ts`, `global-states/__tests__/trips-store.confirm.test.ts`, `chuyen-cua-toi/_utils/__tests__/to-trip.test.ts` | **FIXED & LOCKED** |
| `F-17/F-40` (v4) | Next 16.4.5 (audit 1 moderate còn lại), bỏ `collectedBy` khỏi type vé, security headers cơ bản | `package.json`, `next.config.ts`, `src/api/booking/api/types.ts` | `npx tsc --noEmit`, `npm run build`, `npm audit --omit=dev` | **DONE** |

---

## 3. Kịch bản hồi quy luồng chính (Core User Flows)

- [x] **Tìm chuyến & Lọc kết quả:** Chọn điểm đi/đến/ngày hợp lệ -> `/ket-qua-tim-chuyen` -> lọc khung giờ, nhà xe, sắp xếp giá/giờ khởi hành, chuyển trang `>= 1`.
- [x] **Xem sơ đồ ghế & Đặt vé:** Chọn chuyến -> `/chi-tiet-chuyen` -> chọn ghế trống -> điền thông tin hành khách -> tạo đặt chỗ -> chuyển `/dat-cho-thanh-cong` hiển thị vé điện tử.
- [x] **Quản lý Chuyến của tôi & Hủy vé:** Xem danh sách vé theo 4 tab (bao gồm `Đang đi`), lọc theo tuyến, mở `CancelModal` xác nhận hủy vé an toàn không double-submit.
- [x] **Hết hạn giữ chỗ & lỗi xác nhận (v4):** Đơn `viewStatus=EXPIRED` hiện "Hết hạn giữ chỗ" và không còn nút Xác nhận/Hủy; đơn HOLDING quá `holdExpiresAt` tự khóa nút theo đồng hồ; confirm 409 hiện `role="alert"` đúng thẻ và không đổi sang CONFIRMED.
- [x] **Vé đã hủy đã thu tiền (v4):** Thẻ hiện "Đã thu … · chờ hoàn", không hiện "chưa thanh toán".
- [x] **Đăng nhập / Đăng ký / Hồ sơ & Refresh Token 401:** Refresh token tự động khi 401 (khử trùng 1 lần gọi `/auth/refresh` khi nhiều request song song), xóa phiên hoàn toàn khi refresh thất bại hoặc đăng xuất.

---

## 4. Liên kết tài liệu liên quan

- **Báo cáo lỗi chi tiết:** [`BUGS.md`](../../BUGS.md)
- **Báo cáo thực thi kiểm thử:** [`docs/testing/execution-report.md`](./execution-report.md)
- **Bằng chứng log terminal:** [`docs/testing/evidence.md`](./evidence.md)
- **Kế hoạch kiểm thử:** [`docs/testing/test-plan.md`](./test-plan.md)
