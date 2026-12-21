import { defineConfig } from "@playwright/test";

/*
 * Cấu hình Playwright smoke cho FE-User (F-MISS-02 / FE-P03).
 *
 * - baseURL lấy từ env `E2E_USER_BASE_URL` (mặc định local 3000);
 *   các luồng admin/driver dùng `E2E_ADMIN_BASE_URL`/`E2E_DRIVER_BASE_URL`
 *   khi mở URL tuyệt đối (xem `fixtures.ts`).
 * - `webServer` chỉ bật khi chạy local bằng cách đặt `E2E_WEB_SERVER=1`
 *   (dựng app đã build `npm run start`); khi chạy với môi trường thật
 *   (Cloudflare Pages/BE staging) không cần webServer.
 * - retries = 0: smoke phải ổn định, không che giấu lỗi do retry.
 */
const USER_BASE_URL = process.env.E2E_USER_BASE_URL ?? "http://localhost:3000";

export default defineConfig({
  testDir: ".",
  timeout: 30_000,
  expect: { timeout: 10_000 },
  retries: 0,
  workers: 1,
  fullyParallel: false,
  reporter: [["list"]],
  outputDir: "test-results",
  use: {
    baseURL: USER_BASE_URL,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  webServer:
    process.env.E2E_WEB_SERVER === "1"
      ? {
          command: "npm run start",
          url: USER_BASE_URL,
          reuseExistingServer: true,
          timeout: 60_000,
        }
      : undefined,
  projects: [
    {
      name: "smoke",
      testIgnore: /node_modules/,
    },
  ],
});
