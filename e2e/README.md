# E2E smoke — FE-User (F-MISS-02 / FE-P03)

Bộ smoke Playwright phủ 5 luồng chính của đồ án. Các test **tự skip** khi thiếu
biến môi trường `E2E_*` — không có secret nào được hardcode trong repo.

## Biến môi trường

| Biến | Ý nghĩa |
|---|---|
| `E2E_USER_EMAIL` / `E2E_USER_PASSWORD` | Tài khoản khách hàng demo |
| `E2E_ADMIN_EMAIL` / `E2E_ADMIN_PASSWORD` | Tài khoản admin demo |
| `E2E_DRIVER_EMAIL` / `E2E_DRIVER_PASSWORD` | Tài khoản tài xế demo |
| `E2E_USER_BASE_URL` | FE-User (mặc định `http://localhost:3000`) |
| `E2E_ADMIN_BASE_URL` | FE-Admin (URL tuyệt đối, dùng trong `smoke-admin-revenue.spec.ts`) |
| `E2E_DRIVER_BASE_URL` | FE-Driver (URL tuyệt đối, dùng trong `smoke-driver-trip.spec.ts`) |
| `E2E_WEB_SERVER=1` | Bật `webServer` chạy `npm run start` cục bộ (chỉ dùng khi chạy local với app đã build) |
| `E2E_ORIGIN` / `E2E_DESTINATION` | (Tuỳ chọn) tuyến tìm chuyến trong luồng 1, mặc định "Hà Nội" → "Vinh" |

Ví dụ file `.env.e2e` (không commit):

```text
E2E_USER_EMAIL=0900000000
E2E_USER_PASSWORD=matkhau-demo
E2E_USER_BASE_URL=http://localhost:3000
E2E_ADMIN_BASE_URL=http://localhost:3001
E2E_DRIVER_BASE_URL=http://localhost:3002
```

## Chạy

```bash
# Cài browser Playwright (chỉ máy dev chạy e2e; CI không bắt buộc)
npx playwright install chromium

# Chạy toàn bộ smoke
npm run test:e2e
```

`npm run test:e2e` = `playwright test --config e2e/playwright.config.ts` với
`retries: 0`, `workers: 1`, timeout 30s/step.

## 5 luồng smoke

| # | Luồng | File |
|---|---|---|
| 1 | Khách đăng nhập → tìm chuyến → đặt vé → "Chuyến của tôi" | `smoke-booking.spec.ts` |
| 2 | Khách xem vé đã hủy đã thu tiền → "đã thu … chờ hoàn" | `smoke-booking.spec.ts` |
| 3 | Admin đăng nhập → doanh thu → thẻ thực thu + vé đã thu | `smoke-admin-revenue.spec.ts` |
| 4 | Tài xế đăng nhập → lịch chạy → chi tiết chuyến + nút hành động | `smoke-driver-trip.spec.ts` |
| 5 | Đăng nhập sai → thông báo lỗi (BE 401/429) | `smoke-booking.spec.ts` |

## Chính sách PARTIAL

- Chạy đầy đủ 5 luồng cần **BE + DB + seed** và cả 3 FE. Khi chỉ có môi trường
  UI tĩnh (không BE), kết quả là **E2E_PARTIAL** — RTM/report ghi PARTIAL,
  không tuyên bố full-stack.
- Evidence (trace/screenshot lỗi) lưu trong `e2e/test-results/` (đã gitignore).
- v4 (R2) chỉ **bổ sung khung test**; việc chạy thật thuộc R3. Không tải
  browser Playwright khi `npm install` (dùng
  `PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1`) để CI nhẹ.
