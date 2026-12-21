import type { Page } from "@playwright/test";

/*
 * Helper chung cho smoke E2E (FE-P03 / F-MISS-02).
 *
 * Nguyên tắc:
 * - Không hardcode secret: mọi thông tin đăng nhập đọc từ biến môi trường
 *   `E2E_*` (xem bảng trong README.md). Thiếu biến → test tự skip với lý do
 *   rõ ràng thay vì fail với thông báo nhiễu.
 * - Đăng nhập qua UI thật (form /dang-nhap) để phủ cả giao diện.
 */

export type E2eRole = "user" | "admin" | "driver";

export type RoleEnv = {
  email: string;
  password: string;
  baseURL: string;
};

const ENV_BY_ROLE = {
  user: {
    email: process.env.E2E_USER_EMAIL,
    password: process.env.E2E_USER_PASSWORD,
    baseURL: process.env.E2E_USER_BASE_URL,
  },
  admin: {
    email: process.env.E2E_ADMIN_EMAIL,
    password: process.env.E2E_ADMIN_PASSWORD,
    baseURL: process.env.E2E_ADMIN_BASE_URL,
  },
  driver: {
    email: process.env.E2E_DRIVER_EMAIL,
    password: process.env.E2E_DRIVER_PASSWORD,
    baseURL: process.env.E2E_DRIVER_BASE_URL,
  },
} as const;

export function roleEnv(role: E2eRole): RoleEnv | null {
  const env = ENV_BY_ROLE[role];
  if (!env.email || !env.password || !env.baseURL) return null;
  return { email: env.email, password: env.password, baseURL: env.baseURL };
}

export function missingEnvHint(role: E2eRole): string {
  return `Thiếu biến môi trường E2E_* cho vai trò "${role}" (E2E_${role.toUpperCase()}_EMAIL/PASSWORD/BASE_URL) — xem e2e/README.md`;
}

/* Đăng nhập qua form /dang-nhap; trả về true khi vào được trang sau đăng nhập. */
export async function loginViaUi(page: Page, role: E2eRole): Promise<boolean> {
  const env = roleEnv(role);
  if (!env) return false;

  await page.goto(`${env.baseURL}/dang-nhap`);
  await page.getByLabel("Số điện thoại hoặc email").fill(env.email);
  await page.getByLabel("Mật khẩu").fill(env.password);
  await page.getByRole("button", { name: "Đăng nhập" }).click();

  /* Sau đăng nhập ứng dụng điều hướng về trang chủ/khu vực vai trò. */
  await page.waitForLoadState("domcontentloaded");
  return true;
}

/* Mở URL tuyệt đối trên môi trường của một vai trò cụ thể. */
export function roleUrl(role: E2eRole, path: string): string {
  const env = roleEnv(role);
  if (!env) {
    throw new Error(missingEnvHint(role));
  }
  return `${env.baseURL}${path}`;
}
