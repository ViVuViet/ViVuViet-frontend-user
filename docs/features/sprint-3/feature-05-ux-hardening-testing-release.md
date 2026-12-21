# Feature 05 (FE User): Hoàn thiện UX, Khóa lỗi Hồi quy & Kiểm thử Release

- **Sprint:** Sprint 3 (Tính năng nâng cao, Tối ưu & Đóng gói)
- **Mã công việc:** `3.3` (Tích hợp & Kiểm thử toàn trình FE User)
- **Phụ thuộc:** Feature 01..04, Backend Sprint 3 (`11-sprint3-integration-release.md`)
- **Phạm vi:** Toàn bộ 8 màn hình `ViVuViet-frontend-user` & `82` file kiểm thử Vitest

---

## 1. Phạm vi kiểm thử, Công cụ & Baseline

- **Test Stack:** Vitest v3.2 + `jsdom` + `@testing-library/react` + `@testing-library/user-event` + `msw` v2 (`TZ=Asia/Ho_Chi_Minh`).
- **Kết quả kiểm chứng (`BUGS.md`, Checklist):**
  - **82 file test / 449 test cases Vitest** pass 100% (tăng từ mốc 14/12/2026: 77 file / 409 cases), không còn `it.fails` hay bug chức năng mở; đã khóa hồi quy cả `BUG-01/FE-1` và `BUG-09/FE-3`.
  - Kiểm tra kiểu tĩnh `npx tsc --noEmit` và lint `npm run lint` sạch.
- **Tài liệu liên quan:** [docs/testing/test-plan.md](../../testing/test-plan.md), [BUGS.md](../../../BUGS.md).

---

## 2. Tổng hợp các lỗi hồi quy đã xử lý & khóa bằng Test (`BUG-CUS-01` .. `BUG-CUS-20`)

| Nhóm Bug | Nội dung khắc phục trọng tâm | Vị trí & Regression Test |
|---|---|---|
| **BUG-CUS-01..08** | Kiểm tra ngày lịch hợp lệ (`2026-02-30`), mật khẩu ≥ 8 ký tự, chặn Open Redirect `?\` ở `readNextPath`, kẹp `NaN`/`Infinity` khi format giá/giờ/số ghế và thanh trượt lọc giờ. | `(home)/_utils/validators.ts`, `dang-ky/_utils/register-validators.ts`, `dang-nhap/_utils/next-path.ts`, `search-filters-store.ts` |
| **BUG-CUS-09..13** | Reset `profile-store` gắn `ownerId` khi logout; `cancelFlow()` dọn form đặt chỗ khi rời màn; thêm `RequireAuth` cho 3 route riêng tư; chặn `NaN` ở `formatTripPrice`; chống double-submit ở login/register. | `profile-store.ts`, `booking-detail-store.ts`, `components/auth/require-auth.tsx`, `login-store.ts`, `register-store.ts` |
| **BUG-CUS-14..20** | Xóa `QueryClient` cache & `trips-store` trong `resetSessionStores()`; reset bộ lọc khi tìm chuyến mới; `interceptor` dọn phiên khi `401` thiếu refresh token; loại ghế cột 0 (`A00`) ở `toSeatLayout`; kẹp `goToPage ≥ 1`; đo độ dài mật khẩu không trim. | `reset-stores.ts`, `booking-form-store.ts`, `api/interceptor.ts`, `to-seat-layout.ts`, `search-filters-store.ts`, `register-validators.ts` |

---

## 3. Hợp đồng cấu hình môi trường & Đóng gói triển khai

| Biến môi trường / Lệnh | Mục đích | Ghi chú triển khai |
|---|---|---|
| `NEXT_PUBLIC_API_BASE_URL` | Base URL của Backend REST API | `src/api/client/base.ts` đọc biến này (mặc định trỏ `http://localhost:8080` khi dev local) |
| `npm run test` | Chạy toàn bộ Vitest suite (`TZ=Asia/Ho_Chi_Minh`) | Không cần BE thật nhờ MSW intercept HTTP |
| `npm run typecheck` / `npm run lint` | Kiểm tra TypeScript và ESLint Next.js 16 | Chạy trước khi merge PR vào `main` |
| `npm run build` | Build production bundle Next.js 16 (`next build`) | Phục vụ triển khai Cloudflare Pages (static export) |

---

## 4. User Flow & Tích hợp liên phân hệ (E2E)

### Luồng liên thông Khách hàng ↔ Quản trị ↔ Tài xế
- **Happy Path:**
  1. Admin tạo & mở bán chuyến trên `ViVuViet-frontend-admin`.
  2. Khách tìm chuyến trên `/(home)` → `/ket-qua-tim-chuyen`, chọn ghế trên `/chi-tiet-chuyen`, giữ chỗ 5 phút và xác nhận vé (`/dat-cho-thanh-cong`).
  3. Tài xế nhận lệnh và đón/trả khách trên `ViVuViet-frontend-driver`; khách theo dõi trạng thái vé cập nhật đồng bộ tại `/chuyen-cua-toi`.
- **Edge Cases:**
  - Nếu Admin hủy chuyến hoặc hết giờ cutoff → chuyến biến mất khỏi `/trips` công khai và đơn trong `/chuyen-cua-toi` chuyển trạng thái hủy kèm lý do.

---

## 5. Acceptance Criteria

- [x] Toàn bộ 20 lỗi `BUG-CUS-01..20` đã được sửa và khóa bằng test hồi quy.
- [x] Không còn rò rỉ dữ liệu người dùng (PII, cache React Query, Zustand store) giữa các phiên đăng nhập trên cùng trình duyệt.
- [x] Bộ kiểm thử Vitest (82 file / 449 cases) và `next build` (Next 16.4.5) sẵn sàng cho bàn giao Increment cuối.
