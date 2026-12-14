# Feature 01 (FE User): Xác thực (JWT), Bảo vệ Route & Hồ sơ Cá nhân

- **Sprint:** Sprint 1 (Nền tảng & Quản lý danh mục)
- **Mã công việc:** `1.3` (`UC-01`, `UC-02`, `UC-03`)
- **Phụ thuộc:** Backend Feature 3 (`AuthController`, `MeController`)
- **Màn hình / Route:** `/dang-nhap`, `/dang-ky`, `/ho-so`

---

## 1. Phạm vi màn hình, Component, State & API Client

- **Pages (`src/app/`):**
  - `src/app/dang-nhap/page.tsx` + `_components/login-form.tsx`, `_utils/next-path.ts`
  - `src/app/dang-ky/page.tsx` + `_components/register-form.tsx`, `_utils/register-validators.ts`
  - `src/app/ho-so/page.tsx` + `_components/{profile-form,profile-id-card,profile-side-nav}.tsx`, `_hooks/use-profile-side-nav.ts`
- **Guards & Providers:**
  - `src/components/providers/session-sync.tsx` — đồng bộ phiên qua `GET /me` khi khởi tạo app.
  - `src/components/auth/require-auth.tsx` (`src/hooks/use-require-auth.ts`) — chặn khách vãng lai ở `/ho-so`, `/chuyen-cua-toi`, `/dat-cho-thanh-cong`.
  - `src/components/auth/guest-guard.tsx` (`src/hooks/use-guest-guard.ts`) — chuyển người đã đăng nhập khỏi `/dang-nhap`, `/dang-ky`.
- **Zustand Stores (`src/global-states/`):**
  - `session-store.ts` (`user`, `ready`, `readyWithUser`, `savedContact`, `clearSession`)
  - `login-store.ts`, `register-store.ts`, `profile-store.ts` (gắn `ownerId` tránh rò rỉ PII), `reset-stores.ts` (`resetSessionStores`)
- **API Client & Hooks (`src/api/`):**
  - `src/api/interceptor.ts` (gắn Bearer token, bóc envelope `{ code, wsResponse }`, xoay vòng Refresh Token khi `401`)
  - `src/api/auth/api/{login,register,refresh,logout,get-me,get-profile,update-profile}.ts`
  - `src/api/auth/tanstack/use-{login,register,logout,me,profile,update-profile}.ts`

---

## 2. Hợp đồng API tích hợp

| Method & Path | Mục đích | Request / Params | Response / State xử lý |
|---|---|---|---|
| `POST /auth/register` | Đăng ký tài khoản khách hàng | `{ wsRequest: { fullName, phone, email, password } }` | Tạo tài khoản, chuyển sang `/dang-nhap` hoặc thông báo trạng thái |
| `POST /auth/login` | Đăng nhập 1 API | `{ wsRequest: { identifier, password } }` | Lưu `accessToken`, `refreshToken` vào storage; cập nhật `session-store`; đọc `next` an toàn để điều hướng |
| `POST /auth/refresh` | Xoay vòng token khi `401` | `{ wsRequest: { refreshToken } }` | Cập nhật cặp token mới và retry request gốc đúng 1 lần; fail thì `clearSession()` |
| `POST /auth/logout` | Đăng xuất + thu hồi phiên | `{ wsRequest: { refreshToken } }` (+ Bearer) | Gọi `resetSessionStores()` xóa token, `savedContact`, `profile-store`, `trips-store` và `QueryClient` cache |
| `GET /me` | Khôi phục phiên khi F5 | — | Cập nhật `SessionUser` + `savedContact`, đánh dấu `ready = true` |
| `GET /me/profile` | Nạp chi tiết hồ sơ cá nhân | — | Đồng bộ form `/ho-so` theo `ownerId` hiện tại |
| `PATCH /me/profile` | Cập nhật họ tên, email, SĐT | `{ wsRequest: { fullName?, email?, phone? } }` | Cập nhật `profile-store` & `session-store`, invalidate query `["profile"]` |

---

## 3. Quy tắc nghiệp vụ & Validation phía Frontend

1. **`BR-01` (Định danh & Mật khẩu):** `validateRegisterField` kiểm tra email hợp lệ, SĐT loại bỏ ký tự phân cách phải ≥ 9 chữ số, mật khẩu ≥ 8 ký tự tính trên giá trị thật không `trim` (`BUG-CUS-02`, `BUG-CUS-20`).
2. **`BR-02` (Chống Double-Submit):** `login-store` và `register-store` kiểm tra re-entrancy đầu hàm `submit()` và giữ `loading = true` cho đến khi điều hướng hoàn tất (`BUG-CUS-13`).
3. **`BR-03` (Quản lý phiên & Dọn PII):**
   - `interceptor.ts` xử lý `401` có `refreshToken` bằng 1 lần refresh; nếu thiếu `refreshToken` hoặc refresh fail → xóa token và gọi `clearSession()` (`BUG-CUS-17`).
   - Khi đăng xuất từ header hoặc `/ho-so`, gọi `resetSessionStores()` xóa `QueryClient.clear()`, `trips-store`, `profile-store`, `savedContact` (`BUG-CUS-09`, `BUG-CUS-14`, `BUG-CUS-15`).
4. **`BR-04` (Bảo vệ Route & An toàn `?next=`):** `readNextPath()` chỉ chấp nhận đường dẫn nội bộ bắt đầu bằng `/`, chặn `//`, `\` và ký tự điều khiển (`BUG-CUS-03`). `RequireAuth` chuyển hướng khách về `/dang-nhap?next=<path+query>` (`BUG-CUS-11`).
5. **`BR-05` (Cô lập hồ sơ):** `profile-store` kiểm tra `ownerId` khi hydrate để không hiển thị nhầm thông tin người dùng trước.

---

## 4. User Flow

### `UC-01`: Đăng ký tài khoản (`/dang-ky`)
- **Happy Path:**
  1. Khách nhập `fullName`, `phone`, `email`, `password` → `register-validators` kiểm tra hợp lệ từng trường.
  2. Gửi `POST /auth/register` → nhận kết quả thành công và điều hướng sang `/dang-nhap`.
- **Edge Cases:**
  - Mật khẩu < 8 ký tự hoặc chỉ gồm khoảng trắng không đủ chuẩn → chặn ngay ở client và hiển thị lỗi theo trường (`aria-invalid=true`).
  - Backend trả `409 Conflict` (`USER_EXITS`) → `AuthStatus` (`role="status"`, `aria-live="polite"`) hiển thị thông báo trùng SĐT/Email.

### `UC-02`: Đăng nhập, Tự làm mới phiên & Đăng xuất (`/dang-nhap`)
- **Happy Path:**
  1. Người dùng nhập SĐT/Email (`identifier`) + `password` → gửi `POST /auth/login`.
  2. Client lưu `accessToken`/`refreshToken`, nạp `user` vào `session-store` và điều hướng về `readNextPath(searchParams)`.
  3. Khi mở lại tab (`F5`), `SessionSync` gọi `GET /me` khôi phục phiên; khi token hết hạn gặp `401`, `AuthClient` âm thầm gọi `/auth/refresh` và gửi lại request.
- **Edge Cases:**
  - `?next=//evil.com` hoặc `?next=/\evil.com` → `readNextPath` chuẩn hóa về `/`.
  - Refresh token hết hạn/thu hồi hoặc `401` thiếu refresh token → tự động xóa storage, `clearSession()` và `RequireAuth` đưa về `/dang-nhap`.

### `UC-03`: Xem & cập nhật hồ sơ (`/ho-so`)
- **Happy Path:**
  1. Khách đã đăng nhập mở `/ho-so` → `useProfile` gọi `GET /me/profile` điền form.
  2. Khách sửa họ tên/email/SĐT và bấm lưu → gọi `PATCH /me/profile`, đồng bộ lại `session-store` (`savedContact`).
- **Edge Cases:**
  - Khách vãng lai truy cập `/ho-so` → `RequireAuth` chuyển sang `/dang-nhap?next=%2Fho-so`.
  - Đổi SĐT/Email trùng user khác (`409`) → giữ nguyên form đang sửa và hiện thông báo lỗi.

---

## 5. Acceptance Criteria

- [x] Đăng nhập bằng SĐT hoặc Email thành công, lưu cặp token và khôi phục phiên khi tải lại trang (`GET /me`).
- [x] Mọi request `401` tự xoay token 1 lần; refresh thất bại hoặc thiếu refresh token tự xóa sạch phiên và cache.
- [x] Đăng xuất xóa sạch `profile-store`, `trips-store`, `savedContact` và `QueryClient` cache (không lộ PII).
- [x] Route `/ho-so`, `/chuyen-cua-toi`, `/dat-cho-thanh-cong` được bảo vệ bởi `RequireAuth`; `?next=` chặn URL ngoài.
- [x] Đã phủ Vitest: `auth-endpoints.test.ts`, `interceptor.test.ts`, `interceptor.edge.test.ts`, `login-store.test.ts`, `register-store.test.ts`, `profile-store.test.ts`, `require-auth.test.tsx`, `reset-stores.test.ts`.
