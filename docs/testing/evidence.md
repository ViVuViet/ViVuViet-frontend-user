# Bằng Chứng Kiểm Thử — FE User (`ViVuViet-frontend-user`)

> **Ngày kiểm chứng:** 21/12/2026 (cập nhật V4; mốc trước đó: 14/12/2026)  
> **Phân hệ:** Cổng Hành khách (`ViVuViet-frontend-user`)  
> **Ngăn xếp kiểm thử:** Next.js 16.4.5 · React 19.3.0 · Vitest 3.2.7 · jsdom · React Testing Library · MSW (`TZ=Asia/Ho_Chi_Minh`)

---

## 1. Tổng hợp kết quả Quality Gate tự động

| Kiểm tra | Lệnh thực thi | Kết quả | Chi tiết |
|---|---|---|---|
| **Automated Tests (Vitest + RTL + MSW)** | `TZ=Asia/Ho_Chi_Minh npx vitest run` | **PASS (100%)** | **82/82 files** · **449/449 cases passed** (`0` fail, `0` skipped) |
| **Route Typegen + TypeScript** | `npx next typegen && npx tsc --noEmit` | **PASS** | `0` lỗi kiểu tĩnh (exit code `0`) |
| **ESLint** | `npm run lint` | **PASS** | `0` errors (`eslint` exit code `0`) |
| **Production Static Build** | `npm run build` | **PASS** | Next.js 16.4.5 xuất sạch `11/11` static routes (`out/`) |
| **E2E Playwright (Full-Stack)** | `npm run test:e2e` | **PARTIAL (`4/5` PASS)** | `4/5` luồng PASS; luồng 2 tự skip kèm chú thích do seed chưa có đơn `CANCELLED` đã thu tiền |
| **Hồi quy (Regression)** | Đối chiếu `BUGS.md` & `docs/testing/test-plan.md` | **PASS** | Đã khóa bằng test cho toàn bộ `BUG-CUS-01..20` và `BUG-01/FE-1`, `BUG-09/FE-3` (V4) |

- **Lưu ý ESLint:** `0 errors`, chỉ có `1 warning` `@next/next/no-img-element` tại `src/components/ui/brand.tsx`.

---

## 2. Phân rã bằng chứng kiểm thử theo 3 tầng

Số liệu đối chiếu khớp 100% với [`docs/testing/test-plan.md`](./test-plan.md) và [`docs/testing/execution-report.md`](./execution-report.md):

| Tầng kiểm thử | Số file | Số case | Phạm vi bao phủ |
|---|---:|---:|---|
| **Functional Test** | 41 | 248 | Logic thuần, validators, formatters, mappers, Zustand stores, `api/types`, pure hooks (không MSW) |
| **UI Test** | 23 | 108 | Component React thuần (`render` với React Testing Library, không MSW) |
| **Integration Test** | 18 | 93 | Tích hợp MSW/HTTP, Axios interceptors (`401` refresh & retry), session/auth hooks và component kết nối API |
| **Tổng cộng** | **82** | **449** | **100% Pass (0 fail, 0 skip)** |

---

## 3. Log thực thi thực tế từ terminal

### 3.1. Kết quả `npx next typegen` & `npx tsc --noEmit`

```text
$ npx next typegen
Generating route types...
✓ Types generated successfully

$ npx tsc --noEmit
(0 errors — exit code 0)
```

### 3.2. Kết quả `npm run lint`

```text
$ npm run lint
> vivuviet-frontend-user@0.1.0 lint
> eslint


<workspace>/ViVuViet-frontend-user/src/components/ui/brand.tsx
  27:9  warning  Using `<img>` could result in slower LCP and higher bandwidth. Consider using `<Image />` from `next/image` or a custom image loader to automatically optimize images. This may incur additional usage or cost from your provider. See: https://nextjs.org/docs/messages/no-img-element  @next/next/no-img-element

✖ 1 problem (0 errors, 1 warning)
```

### 3.3. Kết quả `TZ=Asia/Ho_Chi_Minh npx vitest run` (82 files / 449 cases)

```text
$ TZ=Asia/Ho_Chi_Minh npx vitest run
 RUN  v3.2.7 <workspace>/ViVuViet-frontend-user
 ✓ src/global-states/__tests__/login-store.test.ts (6 tests) 1640ms
   ✓ login-store — validate + gọi API đăng nhập > đăng nhập thành công lưu token, nạp hồ sơ và gọi callback chuyển hướng  762ms
   ✓ login-store — validate + gọi API đăng nhập > chặn double-submit trong lúc chờ chuyển hướng  731ms
 ✓ src/components/ui/__tests__/date-picker.test.tsx (6 tests) 1014ms
 ✓ src/app/chuyen-cua-toi/_components/__tests__/trips-page.test.tsx (3 tests) 1287ms
   ✓ TripsPage — tab 'Đang đi' > hiển thị danh sách chuyến đang di chuyển khi count > 0 (hồi quy: panel từng luôn rỗng)  686ms
   ✓ TripsPage — tab 'Đang đi' > lọc không khớp trong tab 'Đang đi' hiển thị empty state của bộ lọc  440ms
 ✓ src/app/ho-so/_components/__tests__/profile-form.test.tsx (6 tests) 1967ms
   ✓ ProfileForm — trạng thái và ràng buộc > nút Lưu bị khoá khi chưa có thay đổi, mở khoá sau khi sửa  611ms
   ✓ ProfileForm — trạng thái và ràng buộc > gửi dữ liệu sai: hiển thị lỗi và focus ô lỗi đầu tiên  453ms
   ✓ ProfileForm — trạng thái và ràng buộc > lưu thành công: hiển thị thông báo, đồng bộ saved và khoá lại nút Lưu  674ms
 ✓ src/global-states/__tests__/register-store.test.ts (7 tests) 3099ms
   ✓ register-store > đăng ký thành công gửi dữ liệu đã trim rồi chuyển hướng sau khoảng chờ  1045ms
   ✓ register-store > cancelFlow huỷ khoảng chờ chuyển hướng  970ms
   ✓ register-store > chặn double-submit trong lúc chờ chuyển hướng  1049ms
 ✓ src/app/dang-nhap/_components/__tests__/login-form.test.tsx (5 tests) 2300ms
   ✓ LoginForm — hiển thị và validate > hiển thị hai ô nhập và nút đăng nhập  383ms
   ✓ LoginForm — đăng nhập thành công > lưu token, đặt phiên và chuyển hướng sau khi đăng nhập  1272ms
   ✓ LoginForm — đăng nhập thành công > đăng nhập thất bại: hiển thị thông điệp lỗi từ API  369ms
 ✓ src/app/dang-ky/_components/__tests__/register-form.test.tsx (4 tests) 2850ms
   ✓ RegisterForm — hiển thị và validate > hiển thị đủ 5 ô nhập và nút tạo tài khoản  400ms
   ✓ RegisterForm — hiển thị và validate > mật khẩu xác nhận không khớp: báo lỗi riêng và focus ô xác nhận  566ms
   ✓ RegisterForm — đăng ký thành công > gọi API đăng ký và hiển thị thông báo thành công  1753ms
 ✓ src/app/(home)/_components/__tests__/booking-form.test.tsx (4 tests) 1174ms
   ✓ BookingForm — thao tác trên form > nút đổi chiều hoán đổi điểm đi và điểm đến  685ms
 ✓ src/components/ui/__tests__/site-header.test.tsx (5 tests) 1580ms
   ✓ SiteHeader — khách chưa đăng nhập > hiển thị link đăng nhập  395ms
   ✓ SiteHeader — người đã đăng nhập > đóng hộp thoại đăng xuất bằng 'Ở lại'  364ms
   ✓ SiteHeader — người đã đăng nhập > xác nhận đăng xuất xoá PII hồ sơ, liên hệ đã lưu và đặt chỗ của phiên  332ms
 ✓ src/app/ho-so/_components/__tests__/profile-side-nav.test.tsx (4 tests) 1221ms
   ✓ ProfileSideNav > đánh dấu mục Hồ sơ cá nhân là trang hiện tại và có link chuyến của tôi  393ms
   ✓ ProfileSideNav > mở và đóng hộp thoại đăng xuất bằng nút 'Ở lại'  362ms
 ✓ src/components/ui/__tests__/confirm-modal.test.tsx (7 tests) 833ms
   ✓ ConfirmModal — UI hộp thoại xác nhận > render portal với aria-labelledby/describedby và nội dung  301ms
 ✓ src/app/chi-tiet-chuyen/_components/__tests__/booking-panel.test.tsx (9 tests) 1240ms
   ✓ BookingPanel — hiển thị > hiển thị 4 trường thông tin người đi, ô đồng ý điều khoản và nút đặt chỗ  518ms
 ✓ src/app/chuyen-cua-toi/_components/__tests__/cancel-modal.test.tsx (9 tests) 1320ms
   ✓ CancelModal — hiển thị > hiển thị mã đặt chỗ và tuyến của chuyến mục tiêu  353ms
 ✓ src/app/ket-qua-tim-chuyen/_components/__tests__/search-results.test.tsx (4 tests) 1405ms
   ✓ SearchResults — trạng thái danh sách > tải thành công: hiển thị danh sách chuyến và câu trạng thái  772ms
 ✓ src/app/chuyen-cua-toi/_components/__tests__/trip-card.test.tsx (8 tests) 1294ms
   ✓ TripCard — nội dung theo trạng thái > chuyến đã xác nhận hiển thị badge, mã đặt chỗ và giá đã định dạng  498ms
 ✓ src/app/chuyen-cua-toi/_components/__tests__/trip-tabs.test.tsx (6 tests) 1273ms
   ✓ TripTabs — hiển thị > render đủ 4 tab với số lượng tương ứng, kể cả 0  523ms
 ✓ src/app/(home)/_components/__tests__/faq-section.test.tsx (3 tests) 1494ms
   ✓ FaqSection — accordion > mở sẵn câu hỏi đầu tiên, các câu khác đóng  775ms
   ✓ FaqSection — accordion > bấm câu hỏi khác thì mở câu đó và đóng câu đang mở  547ms
 ✓ src/components/auth/__tests__/auth-shared.test.tsx (6 tests) 972ms
   ✓ AuthPasswordField > ẩn mật khẩu mặc định và hiện khi bấm toggle  569ms
 ✓ src/app/chi-tiet-chuyen/_components/__tests__/seat-map.test.tsx (3 tests) 1291ms
   ✓ SeatMapPanel — trạng thái > không có ghế: báo chuyến chưa có sơ đồ ghế  331ms
   ✓ SeatMapPanel — trạng thái > lỗi tải: hiển thị thông báo và nút thử lại  651ms
 ✓ src/app/dat-cho-thanh-cong/_components/__tests__/ticket-view.test.tsx (5 tests) 710ms
   ✓ TicketView — vé điện tử > hiển thị tuyến, mã đặt chỗ, ghế, hãng và số tiền  477ms
 ✓ src/app/chuyen-cua-toi/_components/__tests__/trip-filters.test.tsx (6 tests) 909ms
   ✓ TripFilters — hiển thị > dựng option tuyến đã sắp xếp và không trùng, kèm 'Tất cả tuyến'  465ms
 ✓ src/app/ket-qua-tim-chuyen/_components/__tests__/results-filter-bar.test.tsx (3 tests) 574ms
   ✓ ResultsFilterBar — sắp xếp và đặt lại > đổi kiểu sắp xếp cập nhật store và đưa về trang 1  449ms
 ✓ src/components/auth/__tests__/auth-field.test.tsx (6 tests) 762ms
   ✓ AuthField — UI ô nhập dùng chung màn auth > gõ chữ gọi onChange với giá trị mới  616ms
 ✓ src/app/chi-tiet-chuyen/_components/__tests__/seat-button.test.tsx (3 tests) 874ms
   ✓ SeatButton — ghế còn trống > ghế chưa chọn có aria-pressed=false và bấm sẽ thêm vào lựa chọn  621ms
 ✓ src/app/dat-cho-thanh-cong/_components/__tests__/ticket-card.test.tsx (3 tests) 892ms
   ✓ TicketCard — các trạng thái > chưa có ?booking= thì mời mở danh sách chuyến  463ms
   ✓ TicketCard — các trạng thái > tải thành công thì hiển thị vé điện tử của đúng đặt chỗ  333ms
 ✓ src/api/__tests__/interceptor.test.ts (8 tests) 393ms
 ✓ src/app/ket-qua-tim-chuyen/_components/__tests__/empty-state.test.tsx (2 tests) 523ms
   ✓ EmptyState — không có chuyến phù hợp > hiển thị tiêu đề, gợi ý và hai hành động  402ms
 ✓ src/app/ket-qua-tim-chuyen/_components/__tests__/ride-card.test.tsx (4 tests) 701ms
   ✓ RideCard — hiển thị thông tin chuyến > nút 'Chọn chuyến' trỏ tới chi tiết đúng trip id (đã encode)  493ms
 ✓ src/app/ket-qua-tim-chuyen/_components/__tests__/search-summary.test.tsx (3 tests) 561ms
   ✓ SearchSummary — tóm tắt tìm kiếm > không có tham số thì dùng tuyến mặc định và ẩn ngày  527ms
 ✓ src/app/ket-qua-tim-chuyen/_components/__tests__/page-button.test.tsx (3 tests) 669ms
   ✓ PageButton > gọi onClick khi bấm  528ms
 ✓ src/components/providers/__tests__/session-sync.test.tsx (2 tests) 388ms
 ✓ src/app/chuyen-cua-toi/_components/__tests__/trips-states.test.tsx (2 tests) 584ms
   ✓ TripsErrorState > hiển thị thông báo lỗi và nút thử lại gọi onRetry  559ms
 ✓ src/api/auth/api/__tests__/auth-endpoints.test.ts (9 tests) 355ms
 ✓ src/api/__tests__/interceptor.edge.test.ts (6 tests) 251ms
 ✓ src/app/ket-qua-tim-chuyen/_components/__tests__/dual-range.test.tsx (5 tests) 208ms
 ✓ src/api/booking/api/__tests__/bookings-endpoints.test.ts (6 tests) 425ms
 ✓ src/global-states/__tests__/profile-store.edge.test.ts (7 tests) 149ms
 ✓ src/global-states/__tests__/booking-detail-store.test.ts (12 tests) 141ms
 ✓ src/app/ho-so/_components/__tests__/profile-id-card.test.tsx (2 tests) 137ms
 ✓ src/app/chi-tiet-chuyen/_hooks/__tests__/use-seat-map.test.tsx (4 tests) 75ms
 ✓ src/app/(home)/_hooks/__tests__/use-area-field.test.tsx (7 tests) 144ms
 ✓ src/components/auth/__tests__/require-auth.test.tsx (3 tests) 214ms
 ✓ src/hooks/__tests__/use-require-auth.test.tsx (4 tests) 118ms
 ✓ src/components/auth/__tests__/guest-guard.test.tsx (3 tests) 148ms
 ✓ src/hooks/__tests__/use-popover-position.test.tsx (4 tests) 72ms
 ✓ src/hooks/__tests__/use-guest-guard.test.tsx (4 tests) 110ms
 ✓ src/global-states/__tests__/profile-store.test.ts (12 tests) 30ms
 ✓ src/app/chi-tiet-chuyen/_utils/__tests__/format.test.ts (7 tests) 78ms
 ✓ src/app/ket-qua-tim-chuyen/_utils/__tests__/format.edge.test.ts (9 tests) 57ms
 ✓ src/app/dat-cho-thanh-cong/_utils/__tests__/format.test.ts (3 tests) 55ms
 ✓ src/app/(home)/_hooks/__tests__/use-faq.test.tsx (3 tests) 54ms
 ✓ src/app/ket-qua-tim-chuyen/_utils/__tests__/format.test.ts (4 tests) 56ms
 ✓ src/app/chuyen-cua-toi/_data/__tests__/trips.test.ts (2 tests) 53ms
 ✓ src/app/(home)/_hooks/__tests__/use-current-dates.test.tsx (2 tests) 54ms
 ✓ src/app/dang-ky/_utils/__tests__/register-validators.test.ts (10 tests) 43ms
 ✓ src/app/dang-nhap/_utils/__tests__/next-path.test.ts (4 tests) 38ms
 ✓ src/global-states/__tests__/trips-store.test.ts (7 tests) 32ms
 ✓ src/hooks/__tests__/use-password-visibility.test.tsx (1 test) 50ms
 ✓ src/global-states/__tests__/booking-form-store.test.ts (8 tests) 38ms
 ✓ src/app/(home)/_utils/__tests__/validators.test.ts (9 tests) 30ms
 ✓ src/global-states/__tests__/booking-detail-store.edge.test.ts (8 tests) 55ms
 ✓ src/app/chuyen-cua-toi/_utils/__tests__/to-trip.test.ts (13 tests) 22ms
 ✓ src/global-states/__tests__/session-store.test.ts (9 tests) 25ms
 ✓ src/config/storage/__tests__/storage.test.ts (7 tests) 23ms
 ✓ src/app/ket-qua-tim-chuyen/_utils/__tests__/search-params.edge.test.ts (6 tests) 22ms
 ✓ src/app/chi-tiet-chuyen/_utils/__tests__/to-seat-layout.test.ts (6 tests) 23ms
 ✓ src/global-states/__tests__/search-filters-store.test.ts (6 tests) 22ms
 ✓ src/app/ket-qua-tim-chuyen/_utils/__tests__/search-params.test.ts (4 tests) 21ms
 ✓ src/app/ket-qua-tim-chuyen/_utils/__tests__/to-ride.edge.test.ts (6 tests) 23ms
 ✓ src/app/ket-qua-tim-chuyen/_utils/__tests__/to-ride.test.ts (6 tests) 22ms
 ✓ src/global-states/__tests__/reset-stores.test.ts (1 test) 20ms
 ✓ src/api/__tests__/types.test.ts (5 tests) 20ms
 ✓ src/app/chuyen-cua-toi/_utils/__tests__/to-trip.edge.test.ts (6 tests) 20ms
 ✓ src/app/(home)/_utils/__tests__/validators.edge.test.ts (5 tests) 23ms
 ✓ src/app/chi-tiet-chuyen/_utils/__tests__/to-seat-layout.edge.test.ts (5 tests) 19ms
 ✓ src/global-states/__tests__/search-filters-store.edge.test.ts (6 tests) 19ms
 ✓ src/app/chuyen-cua-toi/_utils/__tests__/company-initials.test.ts (3 tests) 15ms
 ✓ src/app/chuyen-cua-toi/_utils/__tests__/to-trip-payment.test.ts (9 tests) 50ms
 ✓ src/app/chuyen-cua-toi/_components/__tests__/trip-card.view-status.test.tsx (9 tests) 807ms
 ✓ src/app/chuyen-cua-toi/__tests__/trips-page.expired.test.tsx (3 tests) 1092ms
 ✓ src/app/chuyen-cua-toi/_hooks/__tests__/use-countdown.test.ts (8 tests) 88ms
 ✓ src/global-states/__tests__/trips-store.confirm.test.ts (6 tests) 18ms
 Test Files  82 passed (82)
      Tests  449 passed (449)
```

---

## 4. Liên kết triển khai & tài liệu liên quan

- **Cổng Production (Cloudflare Pages):** https://vivuviet-frontend-user.pages.dev/
- **Backend Swagger UI (Render — mở trước 1–2,5 phút nếu server sleep):** https://vivuviet-backend-abq6.onrender.com/swagger-ui/index.html
- **Kế hoạch & ma trận ca kiểm thử 3 tầng:** [`docs/testing/test-plan.md`](./test-plan.md)
- **Báo cáo lỗi & Regression Tests:** [`BUGS.md`](../../BUGS.md)

---

## 5. Bằng chứng kiểm chứng V4 (21/12/2026) — BUG-01/FE-1, BUG-09/FE-3, F-17, F-40

Chạy trên các nhánh đã hợp nhất (`--no-ff`) vào `main`:

| Kiểm tra | Lệnh | Kết quả |
|---|---|---|
| Unit/Integration/UI | `TZ=Asia/Ho_Chi_Minh npx vitest run` | **PASS** — `82/82` files · `449/449` cases (`0` fail, `0` skip) |
| TypeScript | `npx tsc --noEmit` | **PASS** — `0` lỗi (kể cả `e2e/*.ts`) |
| ESLint | `npm run lint` | **PASS** — `0` error, `1` warning có sẵn (`brand.tsx`) |
| Build | `npm run build` (Next 16.4.5) | **PASS** — `11/11` static routes (`out/`) |
| Audit | `npm audit --omit=dev` | Trước: `2` moderate · Sau: `1` moderate (`semver` qua `sharp`), `0` high/critical |
| E2E Playwright | `npm run test:e2e` | **PARTIAL (`4/5` PASS)** — luồng `1, 3, 4, 5` PASS; luồng `2` tự skip kèm chú thích do seed chưa có đơn `CANCELLED` đã thu tiền |

6 file test mới/cập nhật trong đợt V4:

```text
 ✓ src/app/chuyen-cua-toi/_utils/__tests__/to-trip-payment.test.ts (9 tests)
 ✓ src/app/chuyen-cua-toi/_utils/__tests__/to-trip.test.ts (13 tests — thêm 5 case viewStatus/cancel)
 ✓ src/app/chuyen-cua-toi/_components/__tests__/trip-card.view-status.test.tsx (9 tests)
 ✓ src/app/chuyen-cua-toi/__tests__/trips-page.expired.test.tsx (3 tests)
 ✓ src/app/chuyen-cua-toi/_hooks/__tests__/use-countdown.test.ts (8 tests)
 ✓ src/global-states/__tests__/trips-store.confirm.test.ts (6 tests)
 Test Files  82 passed (82)
      Tests  449 passed (449)
```
