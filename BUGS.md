# Bug report — Vi Vu Việt (ViVuViet-frontend-user) — Cổng hành khách (client)

Cập nhật sau đợt **fix toàn bộ bug + rà soát chéo toàn bộ mã nguồn (code audit) + bổ sung test hồi
quy** và đợt **v4 review (21/12/2026): fix BUG-01/BUG-09, nâng Next 16.4.5**.
Baseline hiện tại: `npm run test` → **82 file / 448 case pass**
(trước v4: 77 file / 409 case), `npx tsc --noEmit` sạch, `npm run lint` 0 error
(chỉ còn 1 warning `<img>` có sẵn `src/components/ui/brand.tsx`), `npm run build` xanh
(Next 16.4.5).

### Bug review v4 (đã FIXED, có test hồi quy)

- **BUG-01 (FE-1) — FIXED — Vé hủy sau khi thu tiền vẫn hiển thị "chưa thanh toán".**
  - Fix: `toTrip` đọc `viewStatus` + tiền đã thu thật từ `tickets[].collectedAmount` /
    `paymentCollected` (API trả thu tiền theo vé); CANCELLED + collected > 0 →
    `"Đã thu … · chờ hoàn"`, CONFIRMED + collected → `"Đã thanh toán …"`,
    ẩn nút Hủy vé khi đơn đã thu tiền (`canCancel=false`) —
    `src/app/chuyen-cua-toi/_utils/to-trip.ts`, `src/api/booking/api/types.ts`.
  - Test: `chuyen-cua-toi/_utils/__tests__/to-trip-payment.test.ts` (FE-P01, 9 case),
    `chuyen-cua-toi/_components/__tests__/trip-card.view-status.test.tsx`.
- **BUG-09 (FE-3) — FIXED — Đơn quá hạn giữ chỗ vẫn "Chờ xác nhận", không báo lỗi xác nhận.**
  - Fix: ưu tiên `viewStatus` do BE suy ra; đơn EXPIRED hiện nhãn **"Hết hạn giữ chỗ"**
    và không có nút xác nhận/hủy; hook đếm ngược `useHoldCountdown` tự vô hiệu nút khi
    hết hạn trên client; `trips-store` thêm `actionErrorByBookingId` hiện lỗi xác nhận
    đúng thẻ (`role="alert"`), không optimistic CONFIRMED khi API lỗi, refetch danh sách
    khi 409, chặn double-submit bằng `confirmingId`, xóa lỗi khi bấm lại —
    `chuyen-cua-toi/_hooks/use-hold-countdown.ts`, `chuyen-cua-toi/_components/trip-card.tsx`,
    `global-states/trips-store.ts`.
  - Test: `chuyen-cua-toi/_components/__tests__/trip-card.view-status.test.tsx`,
    `chuyen-cua-toi/__tests__/trips-page.expired.test.tsx`,
    `chuyen-cua-toi/_hooks/__tests__/use-countdown.test.ts`,
    `global-states/__tests__/trips-store.confirm.test.ts`,
    `chuyen-cua-toi/_utils/__tests__/to-trip.test.ts` (block `viewStatus`),
    E2E khung: `e2e/smoke-booking.spec.ts`.
- **F-17/F-40 — FIXED — Next 16.4.3 → 16.4.5 (`npm audit --omit=dev`: 2 → 1 moderate,
  0 high/critical); bỏ `collectedBy` khỏi type vé vì response khách không trả; thêm
  security headers cơ bản (`next.config.ts`, xem `docs/BUILD.md`).**

## Trạng thái các bug

**TẤT CẢ bug BUG-CUS-01 … BUG-CUS-20 đã được FIX** và đã có **test hồi quy** (case
tên có tiền tố `BUG-CUS-xx`) để không lặp lại. Không còn bug chức năng nào đang
mở. Chi tiết nhóm cũ (01–08) giữ nguyên; nhóm mới (09–13 fix đợt đầu, 14–20 fix
sau đợt rà soát chéo toàn bộ mã nguồn (code audit)) ghi kèm bằng chứng.

### Nhóm BUG-CUS-01 … 08 (đã fix từ trước)

- BUG-CUS-01 — `validateBooking` kiểm tra round-trip ngày —
  `(home)/_utils/validators.ts`.
- BUG-CUS-02 — `validateRegisterField` buộc mật khẩu ≥ 8 ký tự
  (`PASSWORD_MIN_LENGTH`) — `dang-ky/_utils/register-validators.ts`.
- BUG-CUS-03 — `readNextPath` chặn `\` và ký tự điều khiển —
  `dang-nhap/_utils/next-path.ts`.
- BUG-CUS-04 — `formatTime`/`formatTimeRange` kẹp `NaN` để tránh `'NaN:NaN'` —
  `ket-qua-tim-chuyen/_utils/format.ts`.
- BUG-CUS-05 — `formatDateLabel` từ chối ngày không tồn tại (vd. `2026-02-30`) —
  `ket-qua-tim-chuyen/_utils/format.ts`.
- BUG-CUS-06 — `formatPrice`/`formatVnd` kẹp `NaN`/`Infinity` — các
  `_utils/format.ts`.
- BUG-CUS-07 — `withSeatAvailability`/`seatBadge` bỏ qua số ghế không hữu hạn —
  `ket-qua-tim-chuyen/_utils/to-ride.ts`, `chi-tiet-chuyen/_utils/format.ts`.
- BUG-CUS-08 — `search-filters-store` kẹp `NaN` cho `setTimeFrom/setTimeTo` —
  `global-states/search-filters-store.ts`.

### Nhóm BUG-CUS-09 … 13 (fix đợt đầu)

- **BUG-CUS-09 — Hồ sơ không reset khi đăng xuất ⇒ lộ PII người dùng trước.**
  - Fix: thêm `reset()` + `ownerId` (guard hydrate theo **danh tính tài khoản**,
    không chỉ `savedAt > 0`) trong `global-states/profile-store.ts`; gọi
    `resetSessionStores()` trong `hooks/use-site-header.ts` và
    `ho-so/_hooks/use-profile-side-nav.ts`.
  - Test: `global-states/__tests__/profile-store.test.ts` (reset / đổi tài khoản),
    `ho-so/_components/__tests__/profile-side-nav.test.tsx`,
    `components/ui/__tests__/site-header.test.tsx`.

- **BUG-CUS-10 — Store chi tiết đặt chỗ giữ tên/SĐT/địa chỉ sau khi rời màn.**
  - Fix: `booking-detail-store.cancelFlow()` xoá `values`/`selectedSeats`/`agree`
    (được gọi khi unmount ở `chi-tiet-chuyen/_hooks/use-booking-panel.ts`).
  - Test: `global-states/__tests__/booking-detail-store.test.ts`.

- **BUG-CUS-11 — Thiếu guard xác thực cho route chỉ dành cho CUSTOMER.**
  - Fix: thêm `hooks/use-require-auth.ts` + `components/auth/require-auth.tsx`
    (`RequireAuth`), bọc 3 route `/chuyen-cua-toi`, `/ho-so`,
    `/dat-cho-thanh-cong`; guest bị `replace` sang
    `/dang-nhap?next=<path+query hiện tại>`.
  - Test: `hooks/__tests__/use-require-auth.test.tsx`,
    `components/auth/__tests__/require-auth.test.tsx`.

- **BUG-CUS-12 — `formatTripPrice` không chặn `null`/`undefined`/`NaN`.**
  - Fix: kẹp `Number.isFinite(price) ? price : 0` —
    `chuyen-cua-toi/_data/trips.ts`.
  - Test: `chuyen-cua-toi/_data/__tests__/trips.test.ts`.

- **BUG-CUS-13 — Nút submit auth bật lại trong khoảng chờ chuyển hướng ⇒
  double-submit.**
  - Fix: giữ `loading = true` tới khi điều hướng xong + guard re-entrancy ở đầu
    `submit()` — `global-states/login-store.ts`, `global-states/register-store.ts`.
  - Test: `global-states/__tests__/login-store.test.ts`,
    `global-states/__tests__/register-store.test.ts`.

### Nhóm BUG-CUS-14 … 20 (sau đợt rà soát chéo toàn bộ mã nguồn (code audit), đã fix)

- **BUG-CUS-14 — Cache react-query không xoá khi đăng xuất ⇒ lộ PII hồ sơ.**
  - Fix: `resetSessionStores()` gọi `getQueryClient().clear()` —
    `global-states/reset-stores.ts`.
  - Test: `global-states/__tests__/reset-stores.test.ts`.

- **BUG-CUS-15 — `trips-store` không reset khi đăng xuất ⇒ loé danh sách chuyến
  người trước.**
  - Fix: thêm `reset()` cho `global-states/trips-store.ts` và gọi trong
    `resetSessionStores()`.
  - Test: `global-states/__tests__/trips-store.test.ts`,
    `global-states/__tests__/reset-stores.test.ts`.

- **BUG-CUS-16 — Bộ lọc tìm chuyến không reset khi tìm chuyến mới.**
  - Fix: `booking-form-store.startSearch()` gọi
    `useSearchFiltersStore.getState().resetFilters()` sau khi validate hợp lệ —
    `global-states/booking-form-store.ts`.
  - Test: `global-states/__tests__/booking-form-store.test.ts`.

- **BUG-CUS-17 — 401 khi thiếu refresh token không dọn phiên ⇒ kẹt "đã đăng
  nhập" với token chết.**
  - Fix: nhánh 401 của AuthClient (không tự refresh được) xoá 2 token +
    `clearSession()` — `api/interceptor.ts`.
  - Test: `api/__tests__/interceptor.test.ts`.

- **BUG-CUS-18 — `toSeatLayout` bỏ/nhầm ghế mã cột 0 (`A00`) vào ô lối đi.**
  - Fix: `seatPosition` chỉ nhận cột ≥ 1, mã cột 0 bị bỏ qua —
    `chi-tiet-chuyen/_utils/to-seat-layout.ts`.
  - Test: `chi-tiet-chuyen/_utils/__tests__/to-seat-layout.test.ts`.

- **BUG-CUS-19 — `goToPage` không kẹp biên (nhận 0/số âm); test cũ "khoá" hành vi
  sai.**
  - Fix: kẹp về số nguyên ≥ 1 — `global-states/search-filters-store.ts`; cập nhật
    lại test để kỳ vọng đúng hành vi kẹp.
  - Test: `global-states/__tests__/search-filters-store.edge.test.ts`.

- **BUG-CUS-20 — Bất nhất "trim" giữa validate mật khẩu và giá trị gửi lên.**
  - Fix: đo độ dài mật khẩu trên giá trị **thật** (không trim) để khớp với giá
    trị submit — `dang-ky/_utils/register-validators.ts`.
  - Test: `dang-ky/_utils/__tests__/register-validators.test.ts`.

## Ghi nhận thêm (rủi ro thấp — không coi là bug, không chặn release)

- `CancelModal` (`chuyen-cua-toi/_components/cancel-modal.tsx`): nút "Xác nhận hủy"
  khi đang xử lý chỉ gắn `aria-busy` + class `.is-loading` (`pointer-events:none`)
  chứ không `disabled`; store đã chặn double-submit (`cancelProcessing`) nên an
  toàn. Nên thống nhất thêm `disabled`.
- `toSeatLayout` khi API trả ghế trùng toạ độ thì bản ghi sau ghi đè bản ghi trước
  (im lặng) — nên đảm bảo backend trả toạ độ duy nhất.
- `validateRegisterField("phone", ...)` chỉ yêu cầu ≥ 9 chữ số và bỏ mọi ký tự
  không phải số — có thể lỏng hơn kỳ vọng 10 số di động VN.
- `api/client/base.ts` đọc `NEXT_PUBLIC_API_BASE_URL ?? API_BASE_URL` (API root,
  không `/api/v1`) — khác quy ước cũ có tiền tố `/api/v1` nhưng là chủ ý theo kế hoạch
  deploy.
- `session-sync.tsx`: `/me` lỗi **không phải** 401/INVALID_TOKEN (mạng/500) không
  xoá token → user bị coi là guest nhưng còn token; guard sẽ đẩy sang login. Chấp
  nhận được, nên thống nhất xử lý.
- `booking-detail-store.submit()` trả `{ ok: true }` khi đang `submitting`
  (double-click vẫn bị chặn đúng, chỉ nhập nhằng ngữ nghĩa).
- `use-booking-panel.ts` dưới React StrictMode (dev) có thể mất prefill tên/SĐT do
  cleanup `cancelFlow` chạy giữa 2 lần mount — **chỉ ảnh hưởng dev, không phải
  production**.
- `ket-qua-tim-chuyen/_components/search-summary.tsx` dùng `formatDateLabel` khi
  `date` query sai có thể hiện nhãn ngày trống (rất thấp).
