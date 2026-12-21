import { expect, test, type Page } from "@playwright/test";
import {
  ensureBookableTripFixture,
  loginViaUi,
  missingEnvHint,
  roleEnv,
  roleUrl,
} from "./fixtures";
const USER_ENV = roleEnv("user");

const ORIGIN = process.env.E2E_ORIGIN ?? "Hà Nội";
const DESTINATION = process.env.E2E_DESTINATION ?? "Hải Phòng";

async function pickArea(page: Page, label: string, name: string): Promise<void> {
  const input = page.getByLabel(label, { exact: true });
  await input.click();
  await input.fill(name);

  const option = page.getByRole("option", { name }).first();
  await expect(option).toBeVisible();
  await option.click();
  await expect(input).toHaveValue(name);
}

test.describe.configure({ mode: "serial" });

test.describe("Luồng 1 — khách đặt vé và xem chuyến của tôi", () => {
  test.skip(!USER_ENV, missingEnvHint("user"));

  test("đăng nhập → tìm chuyến → đặt vé → thấy đơn trong Chuyến của tôi", async ({
    page,
    request,
  }) => {
    await ensureBookableTripFixture(request, ORIGIN, DESTINATION);

    await loginViaUi(page, "user");

    await page.goto(roleUrl("user", "/"));
    await pickArea(page, "Điểm đi", ORIGIN);
    await pickArea(page, "Điểm đến", DESTINATION);
    await page.getByRole("button", { name: "Tìm chuyến xe" }).first().click();

    await page.waitForURL(/ket-qua-tim-chuyen/);
    await expect(
      page.getByRole("heading", { level: 1, name: "Chuyến đi phù hợp với bạn" }),
    ).toBeVisible();

    const rideList = page.locator("#rideList");
    await expect(rideList).toBeVisible();
    const firstRide = rideList.getByRole("article").first();
    await expect(firstRide).toBeVisible();
    await firstRide.getByRole("link", { name: "Chọn chuyến" }).click();

    await page.waitForURL(/chi-tiet-chuyen\?trip=/);

    const seat = page.locator("#chon-ghe button[aria-pressed]").first();
    await expect(seat).toBeVisible();
    await seat.click();
    await expect(seat).toHaveAttribute("aria-pressed", "true");

    await page.getByLabel("Họ và tên").fill("Phạm Thu Hà");
    await page.getByLabel("SĐT nhận vé").fill("0903000001");
    await page.getByLabel("Điểm đón").fill("Bến xe Giáp Bát, Hà Nội");
    await page.getByLabel("Điểm trả").fill("Bến xe Thượng Lý, Hải Phòng");
    await page.getByRole("checkbox", { name: /điều khoản đặt chỗ/ }).check();
    await page.locator("#detailSubmit").click();

    const confirmDialog = page.getByRole("dialog");
    await expect(confirmDialog).toBeVisible();
    await confirmDialog
      .getByRole("button", { name: "Xác nhận đặt chuyến" })
      .click();

    await page.waitForURL(/dat-cho-thanh-cong\?booking=/, { timeout: 20_000 });
    await expect(
      page.getByRole("heading", { level: 1, name: "Đặt chỗ thành công!" }),
    ).toBeVisible();

    const ticketCard = page.locator("#ve-dien-tu");
    const bookingCode = (await ticketCard.locator("strong").first().textContent())?.trim();
    expect(bookingCode).toBeTruthy();

    await page.goto(roleUrl("user", "/chuyen-cua-toi"));
    await expect(
      page.getByRole("heading", { level: 1, name: "Chuyến của tôi" }),
    ).toBeVisible();

    const bookedCard = page
      .getByRole("article")
      .filter({ hasText: `Mã đặt chỗ ${bookingCode}` })
      .first();
    await expect(bookedCard).toBeVisible();
    await expect(bookedCard.getByText("Đã xác nhận")).toBeVisible();
  });
});

test.describe("Luồng 2 — vé đã hủy sau khi thu tiền hiển thị 'chờ hoàn'", () => {
  test.skip(!USER_ENV, missingEnvHint("user"));

  test("thẻ vé đã hủy có ghi chú đã thu · chờ hoàn", async ({ page }) => {
    await loginViaUi(page, "user");
    await page.goto(roleUrl("user", "/chuyen-cua-toi"));

    const canceledTab = page.getByRole("tab", { name: /Đã hủy/ });
    await canceledTab.click();

    const panel = page.locator("#panel-da-huy");
    await expect(panel).toBeVisible();

    const emptyState = panel.getByRole("heading", {
      name: "Chưa có chuyến nào đã hủy",
    });
    const card = panel.getByRole("article").first();
    await expect(emptyState.or(card)).toBeVisible();

    test.skip(
      await emptyState.isVisible(),
      "Thiếu fixture: seed không có đơn CANCELLED đã thu tiền của customer1 — tab Đã hủy rỗng",
    );

    await expect(
      card.getByText(/Đã thu .* · chờ hoàn/),
    ).toBeVisible();
    await expect(card.getByText("chưa thanh toán")).toHaveCount(0);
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
    await page.getByLabel("Mật khẩu", { exact: true }).fill("mat-khau-sai-e2e");
    await page.getByRole("button", { name: "Đăng nhập" }).click();

    const status = page.locator("form [role='status']");
    await expect(status).toContainText(/sai|không đúng|thất bại|lỗi/i, {
      timeout: 15_000,
    });
    await expect(status).not.toContainText("Đang xử lý");
    await expect(page).toHaveURL(/\/dang-nhap/);
    expect(
      await page.evaluate(() => localStorage.getItem("vivuviet_access_token")),
    ).toBeNull();
  });
});
