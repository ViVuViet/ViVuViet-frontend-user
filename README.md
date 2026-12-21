# Vi Vu Việt — Cổng Hành khách (`ViVuViet-frontend-user`)

Ứng dụng web dành cho hành khách trong hệ sinh thái đặt vé xe khách trực tuyến **Vi Vu Việt**, cho phép tìm kiếm chuyến xe liên tỉnh, xem sơ đồ ghế theo thời gian thực, giữ chỗ, xác nhận đặt vé, quản lý lịch sử chuyến đi (`Chuyến của tôi`) và cập nhật hồ sơ cá nhân.

---

## 1. Ngăn xếp công nghệ

- **Framework:** Next.js 16.4.5 (App Router, cấu hình `output: "export"` xuất tĩnh) & React 19 — nâng từ 16.4.3 trong v4 (F-17), xem `docs/BUILD.md`
- **Styling:** Tailwind CSS v4
- **Quản lý trạng thái & Server State:** Zustand + TanStack React Query
- **HTTP Client:** Axios (`src/api/client/base.ts`)
- **Kiểm thử & Chất lượng mã nguồn:** Vitest, Testing Library, MSW v2, TypeScript, ESLint; khung E2E `@playwright/test` tại `e2e/` (xem `e2e/README.md`)
- **Trạng thái v4 review (21/12/2026):** 82 file / 448 case Vitest xanh, 0 lỗi tsc, 0 lỗi lint, build Next 16.4.5 xanh; `npm audit --omit=dev` còn 1 moderate (`semver` qua `sharp`), 0 high/critical; BUG-01/FE-1 và BUG-09/FE-3 đã sửa (`BUGS.md`)

---

## 2. Đường dẫn Production trực tuyến

| Thành phần | Nền tảng triển khai | Đường dẫn trực tuyến |
|---|---|---|
| **Backend API** | Render Free Tier | https://vivuviet-backend-abq6.onrender.com/ |
| **Backend Swagger UI** | Render Free Tier | https://vivuviet-backend-abq6.onrender.com/swagger-ui/index.html |
| **Cổng Hành khách** (`ViVuViet-frontend-user`) | Cloudflare Pages | https://vivuviet-frontend-user.pages.dev/ |
| **Cổng Quản trị** (`ViVuViet-frontend-admin`) | Cloudflare Pages | https://vivuviet-frontend-admin.pages.dev/ |
| **Cổng Tài xế** (`ViVuViet-frontend-driver`) | Cloudflare Pages | https://vivuviet-frontend-driver.pages.dev/ |

> [!IMPORTANT]
> **Lưu ý dành cho giảng viên & người dùng thử nghiệm (Render Free Tier):**
> Hệ thống Backend được triển khai trên **Render Free Tier** (server không bật 24/7 và sẽ tự chuyển sang trạng thái ngủ khi không có request).
> Trước khi trải nghiệm, vui lòng **mở trước trang Swagger UI** tại https://vivuviet-backend-abq6.onrender.com/swagger-ui/index.html và **đợi server khởi động xong (khoảng 1–2,5 phút cho đến khi giao diện Swagger UI tải hoàn tất)** rồi mới truy cập vào 3 cổng Frontend trên Cloudflare Pages (`user`, `admin`, `driver`) để sử dụng ổn định.

---

## 3. Tài khoản mẫu để kiểm thử

Mật khẩu chung cho toàn bộ tài khoản mẫu: `Password123!`

| Vai trò | Email đăng nhập | Cổng sử dụng |
|---|---|---|
| Hành khách 1 | `customer1@vivuviet.vn` | Cổng Hành khách (`vivuviet-frontend-user.pages.dev`) |
| Hành khách 2 | `customer2@vivuviet.vn` | Cổng Hành khách (`vivuviet-frontend-user.pages.dev`) |
| Quản trị viên | `admin@vivuviet.vn` | Cổng Quản trị (`vivuviet-frontend-admin.pages.dev`) |
| Tài xế | `driver1@vivuviet.vn` | Cổng Tài xế (`vivuviet-frontend-driver.pages.dev`) |

---

## 4. Triển khai trên Cloudflare Pages

Dự án được cấu hình Next.js static export (`output: "export"`, `images: { unoptimized: true }` trong `next.config.ts`).

- **Build command:** `npm run build`
- **Build output directory:** `out`
- **Biến môi trường bắt buộc trên Cloudflare Pages:**

```env
NEXT_PUBLIC_API_BASE_URL=https://vivuviet-backend-abq6.onrender.com
```

---

## 5. Cài đặt, Chạy local & Kiểm thử

```bash
# 1. Cài đặt dependencies
npm install

# 2. Chạy môi trường phát triển local (http://localhost:3000)
#    Mặc định trỏ Backend tại http://localhost:8080 hoặc theo NEXT_PUBLIC_API_BASE_URL
npm run dev

# 3. Chạy toàn bộ bộ kiểm thử đơn vị & tích hợp (Vitest + MSW)
npm run test

# 4. Kiểm tra ESLint
npm run lint

# 5. Kiểm tra kiểu tĩnh TypeScript
npm run typecheck

# 6. Build static export ra thư mục out/
npm run build

# 7. E2E smoke Playwright (chỉ khi có môi trường BE+seed; cần cài browser trước)
#    npx playwright install chromium
#    npm run test:e2e
```

> **Bảo mật (F-18):** `next.config.ts` khai báo 3 header cơ bản (`X-Content-Type-Options`,
> `Referrer-Policy`, `X-Frame-Options`). Với `output: "export"` Next không tự áp dụng headers —
> cần khai báo tương ứng ở Cloudflare Pages. Rủi ro token lưu `localStorage` và kế hoạch chuyển
> sang httpOnly cookie được ghi trong [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md) §4.

---

## 6. Tài liệu dự án liên quan

- [Tầm nhìn sản phẩm (`docs/product-vision.md`)](./docs/product-vision.md)
- [Đặc tả kiến trúc (`docs/ARCHITECTURE.md`)](./docs/ARCHITECTURE.md)
- [Ma trận truy vết yêu cầu (`docs/REQUIREMENTS_TRACEABILITY.md`)](./docs/REQUIREMENTS_TRACEABILITY.md)
- [Kế hoạch kiểm thử (`docs/testing/test-plan.md`)](./docs/testing/test-plan.md)
- [Tổng hợp lỗi & hồi quy (`BUGS.md`)](./BUGS.md)
