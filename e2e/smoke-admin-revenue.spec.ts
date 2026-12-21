import { expect, test } from "@playwright/test";
import { missingEnvHint, roleEnv, roleUrl } from "./fixtures";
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
