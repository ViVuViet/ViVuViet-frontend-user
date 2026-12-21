import { expect, test } from "@playwright/test";

import { missingEnvHint, roleEnv, roleUrl } from "./fixtures";

/*
 * Smoke luồng 3 — admin xem doanh thu (FE-P03 / F-MISS-02):
 * đăng nhập admin → trang doanh thu → thẻ "Doanh thu thực thu" hiển thị
 * giá trị và phụ đề số vé đã thu (BUG-04/FE-7 đã sửa ở FE-Admin).
 */

const ADMIN_ENV = roleEnv("admin");

test.describe.configure({ mode: "serial" });

test.describe("Luồng 3 — admin doanh thu", () => {
  test.skip(!ADMIN_ENV, missingEnvHint("admin"));

  test("đăng nhập admin → trang doanh thu hiển thị thẻ thực thu", async ({
    page,
  }) => {
    await page.goto(roleUrl("admin", "/dang-nhap"));
    await page.getByLabel("Số điện thoại hoặc email").fill(ADMIN_ENV!.email);
    await page.getByLabel("Mật khẩu").fill(ADMIN_ENV!.password);
    await page.getByRole("button", { name: "Đăng nhập" }).click();

    await page.goto(roleUrl("admin", "/doanh-thu"));

    await expect(
      page.getByText(/Doanh thu thực thu/).first(),
    ).toBeVisible();
    await expect(page.getByText(/Vé đã thu/).first()).toBeVisible();

    /* Giá trị trên thẻ là số tiền định dạng Việt Nam (vd 1.220.000đ). */
    const value = page
      .locator("strong")
      .filter({ hasText: /đ$/ })
      .first();
    await expect(value).toBeVisible();
  });
});
