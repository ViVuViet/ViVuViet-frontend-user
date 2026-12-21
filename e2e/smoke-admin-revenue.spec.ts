import { expect, test } from "@playwright/test";

import { missingEnvHint, roleEnv, roleUrl } from "./fixtures";

/*
 * Smoke luồng 3 — admin xem doanh thu (FE-P03 / F-MISS-02):
 * đăng nhập admin → trang doanh thu → thẻ "Doanh thu thực thu" hiển thị
 * giá trị và phụ đề số vé đã thu (BUG-04/FE-7 đã sửa ở FE-Admin).
 */

const ADMIN_ENV = roleEnv("admin");

type RevenueOverviewEnvelope = {
  wsResponse?: {
    report?: {
      analytics?: {
        collectedRevenue?: number;
        collectedTickets?: number;
      };
    };
  };
};

test.describe.configure({ mode: "serial" });

test.describe("Luồng 3 — admin doanh thu", () => {
  test.skip(!ADMIN_ENV, missingEnvHint("admin"));

  test("đăng nhập admin → trang doanh thu hiển thị thẻ thực thu", async ({
    page,
  }) => {
    /* FE-Admin đặt màn đăng nhập ở route gốc "/", đăng nhập xong về /tong-quan. */
    await page.goto(roleUrl("admin", "/"));
    await page.getByLabel("Số điện thoại hoặc email").fill(ADMIN_ENV!.email);
    await page.getByLabel("Mật khẩu", { exact: true }).fill(ADMIN_ENV!.password);
    await Promise.all([
      page.waitForResponse(
        (r) => r.url().includes("/auth/login") && r.ok(),
        { timeout: 15_000 },
      ),
      page.getByRole("button", { name: "Đăng nhập" }).click(),
    ]);
    await page.waitForURL(/\/tong-quan/, { timeout: 15_000 });

    /* Bắt response báo cáo doanh thu để đối chiếu thẻ với analytics thật của API. */
    const overviewResponse = page.waitForResponse(
      (r) => r.url().includes("/reports/revenue/overview") && r.ok(),
      { timeout: 20_000 },
    );
    await page.goto(roleUrl("admin", "/doanh-thu"));

    const body = (await (await overviewResponse).json()) as RevenueOverviewEnvelope;
    const analytics = body.wsResponse?.report?.analytics;
    const collectedRevenue = analytics?.collectedRevenue;
    const collectedTickets = analytics?.collectedTickets;
    expect(collectedRevenue).toEqual(expect.any(Number));
    expect(collectedTickets).toEqual(expect.any(Number));

    const kpi = page.getByRole("region", { name: "Chỉ số kỳ" });
    await expect(kpi).toBeVisible();

    /* Thẻ "Doanh thu thực thu": giá trị tiền định dạng Việt Nam khớp
     * analytics.collectedRevenue, phụ đề đúng số vé đã thu. */
    const incomeCard = kpi
      .locator("article")
      .filter({ hasText: "Doanh thu thực thu" })
      .first();
    await expect(incomeCard).toBeVisible();

    const expectedValue = `${collectedRevenue!.toLocaleString("vi-VN")}đ`;
    await expect(
      incomeCard.getByText(expectedValue, { exact: true }),
    ).toBeVisible();
    await expect(
      incomeCard.getByText(`${collectedTickets} vé đã thu`, { exact: false }),
    ).toBeVisible();

    /* Thẻ "Vé đã thu" (phụ đề riêng "Đã ghi nhận thực thu") hiển thị đúng số vé. */
    const ticketsCard = kpi
      .locator("article")
      .filter({ hasText: "Đã ghi nhận thực thu" })
      .first();
    await expect(ticketsCard).toBeVisible();
    await expect(
      ticketsCard.getByText(String(collectedTickets), { exact: true }),
    ).toBeVisible();
  });
});
