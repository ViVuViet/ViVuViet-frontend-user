import { expect, test } from "@playwright/test";

import { missingEnvHint, roleEnv, roleUrl } from "./fixtures";

/*
 * Smoke luồng 4 — tài xế điều hành (FE-P03 / F-MISS-02):
 * đăng nhập tài xế → lịch chạy → chi tiết chuyến → nút hành trình/thu tiền
 * hiển thị đúng (phủ tương tác của FE-Driver).
 */

const DRIVER_ENV = roleEnv("driver");

test.describe.configure({ mode: "serial" });

test.describe("Luồng 4 — tài xế điều hành chuyến", () => {
  test.skip(!DRIVER_ENV, missingEnvHint("driver"));

  test("đăng nhập tài xế → lịch chạy → mở chi tiết chuyến thấy nút hành động", async ({
    page,
  }) => {
    await page.goto(roleUrl("driver", "/dang-nhap"));
    await page.getByLabel("Số điện thoại hoặc email").fill(DRIVER_ENV!.email);
    await page.getByLabel("Mật khẩu", { exact: true }).fill(DRIVER_ENV!.password);
    await page.getByRole("button", { name: "Đăng nhập" }).click();

    /* Màn điều chính của tài xế sau đăng nhập là lịch chạy/diều hành. */
    await page.waitForLoadState("domcontentloaded");
    await expect(
      page.getByText(/Lịch chạy|Điều hành|Chuyến của tôi/).first(),
    ).toBeVisible();

    /* Mở chuyến đầu trong lịch: chi tiết phải có nút hành động theo lệnh phân công
     * (nhận lệnh → chuẩn bị → đã tới / bắt đầu chuyến / vào điều hành) và báo sự cố. */
    const tripCard = page.locator('a[href*="/chuyen?tripId="]').first();
    await tripCard.click();
    await page.waitForURL(/\/chuyen\?tripId=/);
    await expect(
      page
        .getByRole("button", {
          name: /Tôi đã nhận lệnh|Đã chuẩn bị|Đã tới|Bắt đầu chuyến|Vào điều hành/,
        })
        .first(),
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Báo sự cố" }).first(),
    ).toBeVisible();
  });
});
