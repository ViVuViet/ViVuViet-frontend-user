# Bằng chứng Build Production — Cổng Hành khách (`ViVuViet-frontend-user`)

- **Framework:** Next.js `16.4.5` (`output: "export"`, React `19.3.0`, TypeScript, Tailwind CSS) — nâng từ `16.4.3` trong v4 (F-17)
- **Lệnh build:** `npm run build` (hoặc `npx next build --webpack` trong môi trường dùng proxy nội bộ cho Google Fonts)
- **Thư mục xuất tĩnh (Cloudflare Pages):** `out/` (gồm 8 route trang + `/_not-found` prerender tĩnh)
- **Biến môi trường cấu hình lúc build:** `NEXT_PUBLIC_API_BASE_URL` (xem [.env.example](../.env.example), trỏ tới `https://vivuviet-backend-abq6.onrender.com` ở production)
- **Trạng thái kiểm chứng:** Exit code `0` — biên dịch thành công, kiểm tra kiểu TypeScript sạch, sinh đủ các trang tĩnh tại `out/`.
- **Tool kiểm thử E2E:** `@playwright/test` `1.66.1` (devDependency; cấu hình tại `e2e/playwright.config.ts`, chạy bằng `npm run test:e2e` — chỉ khi có môi trường BE/seed, xem `e2e/README.md`)

## Kiểm toán phụ thuộc (npm audit)

Chạy `npm audit --omit=dev` (chỉ phụ thuộc production):

| Thời điểm | Kết quả |
|---|---|
| Trước nâng cấp (Next `16.4.3`) | **2 moderate** — `semver` ReDoS (GHSA-rfgr-cjwv-66j6) qua chuỗi `sharp → semver` |
| Sau nâng cấp (Next `16.4.5`) | **1 moderate** — còn `semver` `7.0.0–7.8.5` transitive của `sharp` (`node_modules/sharp/node_modules/semver`) |

- Không còn bất kỳ cảnh báo **high/critical** nào.
- Moderate còn lại nằm trong chuỗi phụ thuộc transitive của `sharp` (tối ưu ảnh dùng lúc build), có bản vá khả dụng qua `npm audit fix`; v4 **không** ép nâng trong phạm vi này để tránh đổi lock ngoài ngân sách, đã ghi nhận và sẽ xử lý ở lần bảo trì phụ thuộc kế tiếp.

## Security headers (F-18)

`next.config.ts` cấu hình 3 header bảo mật cơ bản: `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: DENY`.

- Khi chạy `next start` (không export) header được áp dụng trực tiếp.
- Với **`output: "export"`** (deploy tĩnh Cloudflare Pages), Next cảnh báo `headers` không được áp dụng lúc export — cần khai báo bộ 3 header tương ứng ở hosting (ví dụ file `_headers` của Cloudflare Pages). CSP mức cơ bản **không** bật trong v4 vì Next cần inline script cho hydration; rủi ro còn lại và kế hoạch chuyển token sang httpOnly cookie được ghi trong `docs/ARCHITECTURE.md`.

## Kết quả chạy lệnh terminal thực tế

```text
> npx next build --webpack

▲ Next.js 16.4.5
✓ Running next.config.ts took 50ms

  Creating an optimized production build ...
✓ Compiled successfully
  Running TypeScript ...
  Finished TypeScript ...
  Collecting page data using 7 workers ...
  Generating static pages using 7 workers (11/11) in 528ms
  Finalizing page optimization ...
⚠ rewrites, redirects, and headers are not applied when exporting your application, detected (headers)

Route (app)
┌ ○ /
├ ○ /_not-found
├ ○ /chi-tiet-chuyen
├ ○ /chuyen-cua-toi
├ ○ /dang-ky
├ ○ /dang-nhap
├ ○ /dat-cho-thanh-cong
├ ○ /ho-so
└ ○ /ket-qua-tim-chuyen


○  (Static)  prerendered as static content
```

- **Production URL (Cloudflare Pages):** https://vivuviet-frontend-user.pages.dev/
