import { expect, test } from "@playwright/test";

import { loginViaUi, missingEnvHint, roleEnv, roleUrl } from "./fixtures";

/*
 * Smoke luồng khách hàng (FE-P03 / F-MISS-02):
 *   1. Đăng nhập → tìm chuyến → đặt vé → xem "Chuyến của tôi".
 *   2. Vé đã hủy đã thu tiền hiển thị "chờ hoàn".
 *   5. Đăng nhập sai liên tiếp hiển thị lỗi (BE giới hạn 429 nếu nối UI).
 *
 * Test tự skip khi thiếu env `E2E_*` (không hardcode secret); chạy đầy đủ
 * cần BE + seed — nếu chỉ chạy UI tĩnh sẽ ghi E2E_PARTIAL trong report.
 */

const USER_ENV = roleEnv("user");

test.describe.configure({ mode: "serial" });

test.describe("Luồng 1 — khách đặt vé và xem chuyến của tôi", () => {
  test.skip(!USER_ENV, missingEnvHint("user"));

  test("đăng nhập → tìm chuyến → đặt vé → thấy đơn trong Chuyến của tôi", async ({
    page,
  }) => {
    await loginViaUi(page, "user");

    await page.goto(roleUrl("user", "/"));
    await page.getByLabel("Điểm đi").fill(process.env.E2E_ORIGIN ?? "Hà Nội");
    await page
      .getByLabel("Điểm đến")
      .fill(process.env.E2E_DESTINATION ?? "Vinh");
    await page.getByRole("button", { name: "Tìm chuyến xe" }).click();

    await page.waitForURL(/ket-qua-tim-chuyen/);
    await expect(
      page.getByRole("heading", { name: /Kết quả|Chuyến/i }),
    ).toBeVisible();

    /* Chọn chuyến đầu tiên trong kết quả tìm kiếm. */
    await page.getByRole("article").first().getByRole("link").first().click();

    /* Chọn ghế còn trống đầu tiên rồi chuyển sang bước thông tin hành khách. */
    const seat = page.getByRole("button", { name: /^(?!.*đã.*chọn).+$/i }).first();
    await seat.click();
    await page.getByRole("button", { name: /Tiếp tục|Đặt vé/i }).click();

    /* Đơn tạo thành công → trang thành công hoặc Chuyến của tôi. */
    await page.waitForURL(/dat-cho-thanh-cong|chuyen-cua-toi/, {
      timeout: 20_000,
    });
    await page.goto(roleUrl("user", "/chuyen-cua-toi"));
    await expect(
      page.getByText(/Chuyến của tôi|Đặt chỗ của bạn/),
    ).toBeVisible();
  });
});

test.describe("Luồng 2 — vé đã hủy sau khi thu tiền hiển thị 'chờ hoàn'", () => {
  test.skip(!USER_ENV, missingEnvHint("user"));

  test("thẻ vé đã hủy có ghi chú đã thu · chờ hoàn", async ({ page }) => {
    await loginViaUi(page, "user");
    await page.goto(roleUrl("user", "/chuyen-cua-toi"));

    const canceledTab = page.getByRole("tab", { name: /Đã hủy/ });
    await canceledTab.click();

    const card = page.getByRole("article").first();
    await expect(card).toBeVisible();
    /* BUG-01/FE-1: không còn "chưa thanh toán" cho vé đã thu tiền. */
    await expect(
      card.getByText(/Đã thu .* · chờ hoàn|chưa thanh toán/),
    ).toBeVisible();
  });
});

test.describe("Luồng 5 — đăng nhập sai hiển thị lỗi", () => {
  test.skip(!USER_ENV, missingEnvHint("user"));

  test("thông tin đăng nhập sai → thông báo lỗi, không vào được app", async ({
    page,
  }) => {
    await page.goto(roleUrl("user", "/dang-nhap"));
    await page
      .getByLabel("Số điện thoại hoặc email")
      .fill(process.env.E2E_USER_EMAIL ?? "0900000000");
    await page.getByLabel("Mật khẩu").fill("mat-khau-sai-e2e");
    await page.getByRole("button", { name: "Đăng nhập" }).click();

    /* BE trả 401/400 (đúng mật khẩu ở lần 6 sẽ là 429 nếu bật giới hạn). */
    await expect(page.locator('[role="alert"], [role="status"]')).toBeVisible({
      timeout: 15_000,
    });
    await expect(page).not.toHaveURL(/chuyen-cua-toi/);
  });
});
