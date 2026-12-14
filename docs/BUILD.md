# Bằng chứng Build Production — Cổng Hành khách (`ViVuViet-frontend-user`)

- **Framework:** Next.js `16.4.3` (`output: "export"`, React `19.3.0`, TypeScript, Tailwind CSS)
- **Lệnh build:** `npm run build` (hoặc `npx next build --webpack` trong môi trường dùng proxy nội bộ cho Google Fonts)
- **Thư mục xuất tĩnh (Cloudflare Pages):** `out/` (gồm 8 route trang + `/_not-found` prerender tĩnh)
- **Biến môi trường cấu hình lúc build:** `NEXT_PUBLIC_API_BASE_URL` (xem [.env.example](../.env.example), trỏ tới `https://vivuviet-backend-abq6.onrender.com` ở production)
- **Trạng thái kiểm chứng:** Exit code `0` — biên dịch thành công, kiểm tra kiểu TypeScript sạch, sinh đủ các trang tĩnh tại `out/`.

## Kết quả chạy lệnh terminal thực tế

```text
> npx next build --webpack

▲ Next.js 16.4.3 (webpack)
✓ Running next.config.ts took 50ms

  Creating an optimized production build ...
✓ Compiled successfully in 19.7s
  Running TypeScript ...
  Finished TypeScript in 8.0s ...
  Collecting page data using 7 workers ...
  Generating static pages using 7 workers (0/11) ...
  Generating static pages using 7 workers (2/11)
  Generating static pages using 7 workers (5/11)
  Generating static pages using 7 workers (8/11)
✓ Generating static pages using 7 workers (11/11) in 581ms
  Finalizing page optimization ...
  Collecting build traces ...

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
