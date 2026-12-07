# Bug report — Vi Vu Việt (nmcnpm) — Cổng hành khách

Kết quả sau khi chạy suite Vitest (`npm run test`): **248/248 case pass** (43
file), trong đó 13 case `it.fails` khoá các bug dưới đây (test **cố tình viết theo
hợp đồng đúng** nên đang đỏ; khi sửa code, các case này sẽ chuyển thành pass và
cần đổi `it.fails` → `it`).

> Bổ sung đợt test mở rộng (biên/lắt léo): thêm bug **BUG-CUS-04 … 08** và nhiều
> case biên cho formatters, seat badge, store filters, API endpoints, hooks.

Nguyên tắc áp dụng (`TESTS-AGENTS.MD` §0.2): đã đọc code, kết luận **code sai**
so với hợp đồng/UI, **giữ test làm bằng chứng + regression**, không sửa code
trong phạm vi task test.

---

## BUG-CUS-01 — `validateBooking` chấp nhận ngày không tồn tại trên lịch

- **Mức**: Trung bình (dữ liệu xấu lọt qua bước validate).
- **Vị trí**: `src/app/(home)/_utils/validators.ts:56-65`.
- **Mô tả**: ngày được dựng bằng `new Date(`${draft.date}T00:00:00`)`. JS tự
  cuốn ngày không hợp lệ (ví dụ `2026-02-30` → `2026-03-02`) nên không rơi vào
  `Number.isNaN` và luôn lớn hơn hôm nay ⇒ được coi là hợp lệ.
- **Input**: `{ origin: "Hà Nội", destination: "Vinh", date: "2026-02-30" }`.
- **Thực tế**: `validateBooking(...) === null` (hợp lệ), cho tìm chuyến với
  ngày 02/03 thay vì báo lỗi.
- **Mong đợi**: `{ field: "date", message: "Ngày đi không hợp lệ. Vui lòng chọn từ hôm nay." }`.
- **Test**: `src/app/(home)/_utils/__tests__/validators.test.ts` →
  `it.fails("BUG-CUS-01 ...")`.
- **Hướng sửa gợi ý**: kiểm tra round-trip — dựng `Date` rồi so lại
  `getFullYear()/getMonth()/getDate()` với chuỗi gốc trước khi so sánh `today`.

---

## BUG-CUS-02 — Mật khẩu đăng ký không có ràng buộc độ dài tối thiểu

- **Mức**: Trung bình (mismatch giữa UI và validate; mật khẩu yếu lọt lên server).
- **Vị trí**: `src/app/dang-ky/_utils/register-validators.ts:20-30`
  (`validateRegisterField` trả `true` cho mọi `password` không rỗng).
- **Mô tả**: input mật khẩu có placeholder **"Ít nhất 8 ký tự"**
  (`src/app/dang-ky/_components/register-form.tsx`) nhưng validate chỉ kiểm tra
  `trimmed` khác rỗng.
- **Input**: `validateRegisterField("password", "1234567")` (7 ký tự).
- **Thực tế**: `true` (hợp lệ).
- **Mong đợi**: `false` khi `< 8` ký tự; `true` khi `>= 8`.
- **Test**: `src/app/dang-ky/_utils/__tests__/register-validators.test.ts` →
  `it.fails("BUG-CUS-02 ...")`.
- **Hướng sửa gợi ý**: thêm `PASSWORD_MIN_LENGTH = 8` và kiểm tra trong
  `validateRegisterField` (nhánh `field === "password"`), đồng bộ message lỗi.
- **Đối chiếu backend** (`ViVuViet-backend`,
  `.../dto/request/auth/RegisterRequest.java:28-30`): BE chỉ ràng buộc
  `@NotBlank` + `@Size(min = 6, max = 100, message = "Mật khẩu phải từ 6 đến 100 ký tự")`;
  `AuthServiceImpl.register` không kiểm tra độ phức tạp (không yêu cầu hoa/số/ký
  tự đặc biệt). Tức hợp đồng BE là **6–100 ký tự**, trong khi UI/placeholder FE
  ghi "Ít nhất 8 ký tự" ⇒ lệch ngưỡng min (FE 8 vs BE 6). Sửa FE `>= 8` là
  **nghiêm hơn BE** (vẫn khớp vì BE không chặn), nhưng để nhất quán hợp đồng cần
  chốt một hướng: giữ FE 8 (đóng bug ngay, không cần đổi BE) hoặc nâng BE lên
  `min = 8`. Ghi chú này chỉ để đồng bộ ngưỡng, **không bắt buộc sửa BE** để
  đóng bug.

---

## BUG-CUS-03 — Open-redirect qua backslash trong `?next=` (đăng nhập & đăng ký)

- **Mức**: Cao (bảo mật — redirect ra ngoài tên miền).
- **Vị trí**: `src/app/dang-nhap/_utils/next-path.ts:6` và
  `src/app/dang-ky/_utils/next-path.ts:6`.
- **Mô tả**: chỉ chặn `//` (`next.startsWith("//")`) mà không chặn `/\`. Với URL
  đặc biệt, trình duyệt/`URL` coi `\` như `/` ⇒ `/\evil.com` được hiểu là
  `//evil.com` (protocol-relative), trỏ ra `evil.com`.
- **Input**: `?next=/%5Cevil.com` (giải mã `/\evil.com`).
- **Thực tế**: `readNextPath()` trả `"/\evil.com"` → `router.push` có thể
  điều hướng ra ngoài.
- **Mong đợi**: trả `"/"` (chặn), giống `safeRedirectPath` của repo tài xế
  (`nmcnpm-taixe/locdz/src/lib/auth/paths.ts` đã chặn `/\`).
- **Test**: `src/app/dang-nhap/_utils/__tests__/next-path.test.ts` và
  `src/app/dang-ky/_utils/__tests__/register-validators.test.ts` →
  `it.fails("BUG-CUS-03 ...")`.
- **Hướng sửa gợi ý**: thêm `!next.startsWith("/\\")` (và chặn `\` ở giữa) hoặc
  tái dùng logic `safeRedirectPath`.

---

## BUG-CUS-04 — `formatTime`/`formatTimeRange` trả `"NaN:NaN"` với số không hợp lệ

- **Mức**: Thấp–Trung bình (hiển thị rác khi đầu vào là `NaN`).
- **Vị trí**: `src/app/ket-qua-tim-chuyen/_utils/format.ts:5-10` (`formatTime`)
  và `:23-28` (`formatTimeRange`).
- **Mô tả**: `formatTime` dùng `Math.max(0, Math.min(totalMinutes, 1440)) % 1440`
  nhưng `Math.min(NaN, 1440)` = `NaN` ⇒ mọi bước sau đều `NaN` ⇒
  `"NaN:NaN"`. `formatTimeRange` gọi lại hàm này nên cũng lộ `"NaN:NaN"`.
- **Input**: `formatTime(Number.NaN)`, `formatTimeRange(Number.NaN, 720)`.
- **Thực tế**: `"NaN:NaN"`, `"NaN:NaN – 12:00"`.
- **Mong đợi**: coi số không hợp lệ như `0` ⇒ `"00:00"`, `"00:00 – 12:00"`.
- **Test**: `src/app/ket-qua-tim-chuyen/_utils/__tests__/format.edge.test.ts` →
  `it.fails("BUG-CUS-04 ...")`.
- **Hướng sửa gợi ý**: `const safe = Number.isFinite(totalMinutes) ? totalMinutes : 0;`
  trước khi kẹp biên.

---

## BUG-CUS-05 — Formatter ngày chấp nhận ngày không tồn tại (tự cuộn)

- **Mức**: Trung bình (nhãn ngày sai lệch 2 ngày, cùng gốc với BUG-CUS-01).
- **Vị trí**: `src/app/ket-qua-tim-chuyen/_utils/format.ts:12-21`
  (`formatDateLabel`, dựng `new Date(`${isoDate}T00:00:00`)`).
- **Mô tả**: chuỗi ngày không tồn tại (`2026-02-30`) được JS tự cuộn thành
  `2026-03-02` thay vì bị coi là không hợp lệ, nên nhãn hiển thị `02/03` thay vì
  rỗng/không hợp lệ.
- **Input**: `formatDateLabel("2026-02-30")`.
- **Thực tế**: `"T2, 02/03/2026"`.
- **Mong đợi**: `""` (ngày không hợp lệ).
- **Test**: `src/app/ket-qua-tim-chuyen/_utils/__tests__/format.edge.test.ts` →
  `it.fails("BUG-CUS-05 ...")`.
- **Hướng sửa gợi ý**: kiểm tra round-trip `getFullYear()/getMonth()/getDate()`
  khớp chuỗi trước khi định dạng (dùng chung với fix BUG-CUS-01).

---

## BUG-CUS-06 — `formatPrice`/`formatVnd` trả `"NaNđ"`/`"∞đ"` (đã nâng từ "ghi nhận")

- **Mức**: Thấp (chỉ lộ với dữ liệu số bất thường).
- **Vị trí**: `src/app/ket-qua-tim-chuyen/_utils/format.ts:1-3` (`formatPrice`),
  `src/app/chi-tiet-chuyen/_utils/format.ts:3-5` (`formatVnd`),
  `src/app/dat-cho-thanh-cong/_utils/format.ts:3-5` (`formatVnd`).
- **Mô tả**: `(NaN).toLocaleString("vi-VN")` = `"NaN"`, `(Infinity)` = `"∞"` ⇒
  hiển thị `"NaNđ"`/`"∞đ"`. Trước đây mục này chỉ được ghi nhận rủi ro thấp; nay
  khoá bằng test hồi quy.
- **Input**: `formatPrice(Number.NaN)`, `formatPrice(Number.POSITIVE_INFINITY)`.
- **Thực tế**: `"NaNđ"`, `"∞đ"`.
- **Mong đợi**: giá trị an toàn (`"0đ"` hoặc `"—"`).
- **Test**: `src/app/ket-qua-tim-chuyen/_utils/__tests__/format.edge.test.ts` →
  `it.fails("BUG-CUS-06 ...")`.
- **Hướng sửa gợi ý**: `const safe = Number.isFinite(value) ? value : 0;` trước
  khi `toLocaleString`.

---

## BUG-CUS-07 — Badge ghế hiển thị `"Còn NaN ghế"` khi số ghế không hợp lệ

- **Mức**: Trung bình (badge sai/khó hiểu khi API trả số ghế không hợp lệ).
- **Vị trí**: `src/app/ket-qua-tim-chuyen/_utils/to-ride.ts:75-93`
  (`withSeatAvailability`) và `src/app/chi-tiet-chuyen/_utils/format.ts:54-66`
  (`seatBadge`).
- **Mô tả**: với `availableSeats = NaN`, `NaN <= 0` và `NaN <= 2` đều `false` nên
  rơi vào nhánh `Còn ${availableSeats} ghế` ⇒ `"Còn NaN ghế"`.
- **Input**: `withSeatAvailability(ride, Number.NaN)`, `seatBadge("OPEN", NaN)`.
- **Thực tế**: badge `"Còn NaN ghế"`.
- **Mong đợi**: coi như chưa có dữ liệu ⇒ rơi về badge theo trạng thái bán
  (`"Đang mở bán"`).
- **Test**: `src/app/ket-qua-tim-chuyen/_utils/__tests__/to-ride.edge.test.ts` và
  `src/app/chi-tiet-chuyen/_utils/__tests__/format.test.ts` →
  `it.fails("BUG-CUS-07 ...")`.
- **Hướng sửa gợi ý**: `if (availableSeats === null || !Number.isFinite(availableSeats) || salesStatus !== "OPEN")`.

---

## BUG-CUS-08 — `search-filters-store` lưu `NaN` cho khung giờ

- **Mức**: Thấp (chỉ lộ khi truyền số không hợp lệ; UI hiện truyền số hợp lệ).
- **Vị trí**: `src/global-states/search-filters-store.ts:29-43`
  (`setTimeFrom`/`setTimeTo`).
- **Mô tả**: `Math.max(0, Math.min(NaN, MAX_TIME))` = `NaN`; điều kiện
  `hi - lo < MIN_GAP` là `false` với `NaN` nên `NaN` được lưu vào state, khiến
  `filterRides` lọc sai (mọi so sánh với `NaN` là `false`).
- **Input**: `setTimeFrom(Number.NaN)`, `setTimeTo(Number.NaN)`.
- **Thực tế**: `timeFrom = NaN` / `timeTo = NaN`.
- **Mong đợi**: `NaN` được kẹp về biên mặc định (`0` cho `timeFrom`,
  `MAX_TIME` cho `timeTo`).
- **Test**: `src/global-states/__tests__/search-filters-store.edge.test.ts` →
  `it.fails("BUG-CUS-08 ...")`.
- **Hướng sửa gợi ý**: `const safe = Number.isFinite(value) ? value : <biên>;`
  trước khi kẹp.

---

## Ghi nhận thêm (chưa coi là bug, rủi ro thấp)

- `formatPrice`/`formatVnd` không chặn `NaN`/`Infinity` → có thể ra `"NaNđ"` —
  nay đã nâng thành **BUG-CUS-06** (khoá bằng `it.fails`).
- `search-filters-store.goToPage` không kẹp biên (nhận `0`/số âm) — UI hiện chỉ
  truyền giá trị hợp lệ.
- `toSeatLayout` khi API trả ghế trùng toạ độ thì bản ghi sau ghi đè bản ghi
  trước (im lặng) — nên đảm bảo backend trả toạ độ duy nhất.
- `validateRegisterField("phone", ...)` chỉ yêu cầu `>= 9` chữ số và cho phép ký
  tự lạ (đã bỏ hết non-digit) — có thể lỏng hơn kỳ vọng 10 số di động VN.
- Refresh 401 có guard `_retry` + gộp `refreshPromise` (đã test IT-04/05/06/07): OK.
