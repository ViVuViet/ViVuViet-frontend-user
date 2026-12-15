# Test plan — Vi Vu Việt (ViVuViet-frontend-user) — Cổng hành khách

> Theo quy ước kỹ thuật và kiểm thử của nhóm (`docs/ARCHITECTURE.md`). Đã triển khai và chạy **Vitest** (unit/functional +
> integration + UI component). E2E Playwright: xem §12 (chưa chạy trong môi
> trường này).

## 1. Mục tiêu & phạm vi

- **In-scope**: logic thuần (validators, format, map dữ liệu, pure hooks), Zustand store,
  lớp API (envelope/refresh 401), component UI auth/modal/booking, luồng tích hợp MSW.
- **Out-of-scope**: `design/` (tài liệu tĩnh), trang Next render thật (E2E),
  backend `../ViVuViet-backend`.
- Kết quả thực thi hiện tại (`npm run test`): **77 file test / 409 case pass 100%** (0 fail, 0 `it.fails`).

### 1.1. Phân loại ca kiểm thử theo 3 tầng (Functional / UI / Integration)

| Tầng kiểm thử | Số file | Số case | Tiêu chí phân loại |
|---|---:|---:|---|
| **Functional** | 38 | 220 | Logic thuần: validators, mappers (`to-ride`, `to-seat-layout`, `to-trip`), formatters, storage, Zustand stores thuần, `api/types`, pure hooks không dùng MSW |
| **UI** | 22 | 99 | Component React thuần (`render` với RTL, không MSW): trạng thái UI, tương tác người dùng, a11y/role/keyboard (`AuthField`, `ConfirmModal`, `DatePicker`, `BookingForm`, `BookingPanel`, `TripCard`, …) |
| **Integration** | 17 | 90 | Kiểm thử tích hợp với MSW/HTTP: Axios `interceptor` (401 refresh & retry), `auth-endpoints`, `bookings-endpoints`, `login-store`/`register-store` + API, `SessionSync`, luồng component kết nối API (`SeatMap`, `CancelModal`, `TripsPage`, `LoginForm`, `RegisterForm`, `ProfileForm`, `SearchResults`, `SiteHeader`, …) |
| **Tổng cộng** | **77** | **409** | Pass 100% (Vitest + jsdom + RTL + MSW) |

## 2. Tham chiếu

- `docs/ARCHITECTURE.md` (cấu trúc phân tầng, store, API, route).
- Quy ước kỹ thuật và kiểm thử của nhóm (chiến lược bug-first, phân tầng Functional/UI/Integration, bản đồ hồi quy tại `BUGS.md`).
- Kiểu dữ liệu: `src/api/{trip,booking,area,auth}/**`.
- Route: `(home)`, `ket-qua-tim-chuyen`, `chi-tiet-chuyen`, `chuyen-cua-toi`,
  `dat-cho-thanh-cong`, `dang-nhap`, `dang-ky`, `ho-so`.

## 3. Rủi ro & ưu tiên

| Rủi ro | Mức | Vì sao dễ vỡ |
|---|---|---|
| Validate ngày/điểm đi–đến | Cao | Ảnh hưởng tìm chuyến; biên ngày/giờ |
| Giữ ghế & double-submit | Cao | Đặt trùng ghế, treo ghế |
| Refresh token 401 | Cao | Vòng lặp refresh, mất phiên |
| Sơ đồ ghế từ toạ độ API | Trung bình | Lưới lệch, ghế thiếu toạ độ |
| Map trạng thái đơn/chuyến | Trung bình | Hiển thị sai tab "chuyến của tôi" |
| Định dạng VND/giờ | Thấp | Khác biệt locale/timezone |

## 4. Môi trường

- Vitest + jsdom + RTL + MSW; `TZ=Asia/Ho_Chi_Minh`, giờ pin trong test.
- Không cần backend: MSW chặn HTTP ở `http://localhost:8080`.
- Lệnh: `npm run test`, `npm run lint`, `npx tsc --noEmit`.

## 5. Chiến lược

- Tầng thuần (validators/utils) và store: ưu tiên boundary + error + dữ liệu xấu.
- API: MSW cho envelope, 401 refresh, refresh fail, no-refresh-token, đồng thời.
- UI: RTL cho `AuthField`, `AuthStatus`, `ConfirmModal` (role/label/aria/Escape).
- **KHÔNG test**: `design/`, code không thuộc `src/`.

## 6. Test scenario

| ID | Scenario | Actor | Ưu tiên | Loại case |
|---|---|---|---|---|
| SC-01 | Tìm chuyến với điểm đi/đến/ngày hợp lệ | Guest | P0 | Functional |
| SC-02 | Chặn tìm chuyến khi điểm đi = điểm đến | Guest | P1 | Functional |
| SC-03 | Chặn ngày quá khứ/ngày không hợp lệ | Guest | P1 | Functional |
| SC-04 | Đăng nhập thành công → lưu token, nạp hồ sơ | CUSTOMER | P0 | Integration |
| SC-05 | Đăng nhập sai/sai mật khẩu hiển thị message backend | CUSTOMER | P1 | Integration |
| SC-06 | Đăng ký: email/SĐT/mật khẩu biên | Guest | P1 | Functional |
| SC-07 | Phiên hết hạn 401 → refresh & retry 1 lần | CUSTOMER | P0 | Integration |
| SC-08 | Refresh chết → xoá phiên, ném INVALID_TOKEN | CUSTOMER | P0 | Integration |
| SC-09 | Giữ ghế: validate form, MAX_SEATS, needsAuth | CUSTOMER | P0 | Functional+Integration |
| SC-10 | Ghế vừa bị người khác đặt → prune khỏi lựa chọn | CUSTOMER | P1 | Functional |
| SC-11 | Lọc/sắp xếp kết quả tìm chuyến | Guest | P1 | Functional |
| SC-12 | Hủy/xác nhận đơn ở "chuyến của tôi" | CUSTOMER | P1 | Functional |

## 7. Functional test case (trích; đầy đủ trong `*.test.ts`)

| ID | Bước | Dữ liệu | Kết quả mong đợi | Truy vết |
|---|---|---|---|---|
| TC-01 | `validateBooking({origin:'  ',...})` | khoảng trắng | `{field:'origin',message:'Vui lòng nhập điểm đi.'}` | `(home)/_utils/__tests__/validators.test.ts` |
| TC-02 | điểm đi = điểm đến khác hoa thường | `" Hà Nội "`/`"hà nội"` | lỗi `destination` | validators.test.ts |
| TC-03 | ngày hôm qua | `2026-01-14` | lỗi `date` | validators.test.ts |
| TC-04 | ngày không tồn tại `2026-02-30` | — | Đã fix (`BUG-CUS-01`): trả về lỗi ngày không hợp lệ | validators.test.ts |
| TC-05 | `validateRegisterField('email',...)` | `a@b`, `a b@c.com` | `false` | register-validators.test.ts |
| TC-06 | mật khẩu `1234567` | 7 ký tự | Đã fix (`BUG-CUS-02`): trả về `false` (< 8 ký tự) | register-validators.test.ts |
| TC-07 | `readNextPath` với `?next=//evil.com` | — | `/` | next-path.test.ts |
| TC-08 | `readNextPath` với `?next=/\evil.com` | — | Đã fix (`BUG-CUS-03`): fallback về `/` | next-path.test.ts |
| TC-09 | `findArea` trùng tên nhiều cấp | fixture `AREAS` | ưu tiên `city` | search-params.test.ts |
| TC-10 | `formatTimeRange(0,1440)` | — | `"Cả ngày"` | ket-qua/format.test.ts |
| TC-11 | `toSeatLayout` ghế thiếu toạ độ | `seatCode:'C02'` | suy ra hàng 3 cột 2 | to-seat-layout.test.ts |
| TC-12 | `toTrip` đơn hủy | `status:'CANCELLED'` | `status:'canceled'`, có alert | to-trip.test.ts |
| TC-13 | `filterRides` biên giờ | `timeFrom=300,timeTo=600` | gồm cả hai biên | search-filters-store.test.ts |
| TC-14 | `loadMoreCompleted` | 12 chuyến done | tăng theo lô 5, dừng ở 12 | trips-store.test.ts |

## 8. UI test case

| ID | Element / màn | Trạng thái cần phủ | Hành động | Kết quả mong đợi | A11y/Responsive |
|---|---|---|---|---|---|
| UI-01 | `AuthField` | default/lỗi/required | gõ chữ, kiểm tra `aria-invalid` | onChange gọi theo ký tự, label gắn input | `getByLabelText`, required |
| UI-02 | `AuthStatus` | null / error | render | ẩn khi null; `role=status`, `aria-live=polite` | — |
| UI-03 | `ConfirmModal` | focus/loading/error | xác nhận, hủy, X, Escape, click nền | gọi callback; loading khoá hết; error `role=alert` | `role=dialog`, aria-modal, khoá scroll nền |
| UI-04 | Form đăng nhập/đăng ký | default/loading/error | — | (E2E Playwright — §12) | 320/768/1280 |
| UI-05 | Form đặt xe, sơ đồ ghế, kết quả tìm | — | — | (E2E Playwright — §12) | — |

## 9. Integration test case

| ID | Đường đi | Giả lập | Kết quả mong đợi |
|---|---|---|---|
| IT-01 | `noAuthApi.get('/areas')` | MSW `{code:0,wsResponse}` | unwrap `wsResponse` |
| IT-02 | business error code≠0 | MSW envelope code 5 | reject `ApiError(code,message)` |
| IT-03 | body không có `code` | MSW raw | trả nguyên raw |
| IT-04 | 401 lần đầu → refresh OK | MSW 401→200 | retry đúng 1 lần, lưu token mới |
| IT-05 | refresh fail | MSW 401+401 | xoá token, `clearSession()`, `ApiError(INVALID_TOKEN,401)` |
| IT-06 | thiếu refresh token | MSW 401 | không gọi refresh, vẫn `ApiError` |
| IT-07 | 2 request 401 đồng thời | MSW delay | chỉ 1 lần gọi `/auth/refresh` |
| IT-08 | `login` + `/me` | MSW 200 | lưu token, set session user, chuyển hướng |
| IT-09 | `/me` lỗi mạng | MSW 500 | giữ phiên tạm với tên từ identifier |
| IT-10 | `submit` giữ ghế | MSW + mock create | mở modal xác nhận, payload đúng |

## 10. Test data

- Fixtures: `src/test/fixtures/{areas,trips,bookings}.ts` (AREAS có tên trùng cấp;
  `makeTrip/makeSeat/makeBooking/makeTicket`).
- Ma trận biên: chuỗi rỗng/khoảng trắng/unicode/XSS-like; số `0/-1/NaN/Infinity`;
  ngày hôm qua/hôm nay/tương lai/`"abc"`/`"2026-02-30"`; danh sách
  `undefined/null/[]/trùng`; token thiếu/hết hạn/refresh chết.
- Thời gian: `TZ=Asia/Ho_Chi_Minh` + `vi.setSystemTime("2026-01-15T02:00:00+07:00")`.

## 11. Entry/exit criteria

- **Entry**: đã cài devDeps test, `npm run lint` + `npx tsc --noEmit` xanh.
- **Exit**: 409/409 case pass (77 file); toàn bộ `BUG-CUS-01..20` đã được xử lý và khóa hồi quy trong `BUGS.md`; không `.skip`, không `it.fails`, không nới assertion.

## 12. Lệch đã biết / rủi ro còn lại

- **BUG-CUS-01..20**: đã sửa và khóa bằng test hồi quy toàn bộ (xem `BUGS.md`).
- E2E Playwright chưa chạy (chưa cài browser trong môi trường này); các UI case
  cấp trang được liệt kê ở §8 và nên bổ sung `tests/e2e/*.spec.ts` khi có backend+seed.
- Các hạn chế trước đây (`formatPrice(NaN)`, `goToPage`, `toSeatLayout`) đã được khắc phục ở `BUG-CUS-04..06`, `BUG-CUS-18`, `BUG-CUS-19`; các ghi nhận rủi ro thấp còn lại xem `BUGS.md`.
