import type { APIRequestContext, Page } from "@playwright/test";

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

/*
 * Đăng nhập qua form /dang-nhap; trả về true khi ứng dụng đã điều hướng khỏi
 * màn đăng nhập (login-store chờ 600ms rồi `router.push` về trang chủ).
 */
export async function loginViaUi(page: Page, role: E2eRole): Promise<boolean> {
  const env = roleEnv(role);
  if (!env) return false;

  await page.goto(`${env.baseURL}/dang-nhap`);
  await page.getByLabel("Số điện thoại hoặc email").fill(env.email);
  await page.getByLabel("Mật khẩu", { exact: true }).fill(env.password);
  await page.getByRole("button", { name: "Đăng nhập" }).click();

  /* Sau đăng nhập ứng dụng điều hướng về trang chủ/khu vực vai trò. */
  await page.waitForURL((url) => !url.pathname.startsWith("/dang-nhap"), {
    timeout: 15_000,
  });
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

/* ------------------------------------------------------------------------- *
 * Fixture chuyến mở bán cho ngày mai (Luồng 1)
 *
 * Seed demo tạo chuyến tương đối theo thời điểm seed (`now.plusDays(1)`), nên
 * vài ngày sau khi seed thì ngày mai không còn chuyến SCHEDULED/OPEN nào để
 * tìm và đặt. Helper kiểm tra API công khai `/trips` trước; chỉ khi trống mới
 * dùng API quản trị thật (tạo chuyến nháp → phân công xe/tài xế → mở bán) để
 * chuẩn bị một chuyến có thật trong DB, không mock/không sửa code app.
 * ------------------------------------------------------------------------- */

export const API_BASE_URL =
  process.env.E2E_API_BASE_URL ?? "http://localhost:8080";

type ApiEnvelope<T> = { code: number; message: string; wsResponse: T };

type AreaItem = { id: string; name: string; type: string };
type TripCard = { id: string; tripCode: string };
type AdminMe = {
  companies?: { companyId: string }[];
  authorities?: string[];
};
type CompanyRoute = {
  id: string;
  code: string;
  originAreaName: string;
  destinationAreaName: string;
  status: string;
};
type CompanyVehicle = {
  id: string;
  status: string;
  hasSeatLayout?: boolean;
  passengerCapacity?: number;
};
type CompanyDriver = {
  driverId: string;
  status: string;
  fullName?: string;
};

/* Ngày mai theo giờ máy (yyyy-MM-dd) — khớp ngày mặc định của form tìm chuyến. */
function tomorrowDate(): string {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

async function callApi<T>(
  request: APIRequestContext,
  method: "GET" | "POST" | "PUT",
  path: string,
  token?: string,
  data?: unknown,
): Promise<{ status: number; body: ApiEnvelope<T> | null }> {
  const response = await request.fetch(`${API_BASE_URL}${path}`, {
    method,
    failOnStatusCode: false,
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    data,
  });
  const body = (await response.json().catch(() => null)) as ApiEnvelope<T> | null;
  return { status: response.status(), body };
}

type FixtureTrip = { tripId: string; tripCode: string };

async function createOpenTrip(
  request: APIRequestContext,
  originName: string,
  destinationName: string,
  departureDate: string,
): Promise<FixtureTrip> {
  const admin = roleEnv("admin");
  if (!admin) {
    throw new Error(missingEnvHint("admin"));
  }

  const login = await callApi<{ accessToken: string }>(request, "POST", "/auth/login", undefined, {
    wsRequest: { identifier: admin.email, password: admin.password },
  });
  const token = login.body?.wsResponse?.accessToken;
  if (login.status !== 200 || !token) {
    throw new Error(`E2E fixture: đăng nhập admin thất bại (HTTP ${login.status})`);
  }

  const me = await callApi<AdminMe>(request, "GET", "/me", token);
  const authority = (me.body?.wsResponse?.authorities ?? []).find((item) =>
    item.startsWith("COMPANY_ADMIN:"),
  );
  const companyId =
    me.body?.wsResponse?.companies?.[0]?.companyId ?? authority?.split(":")[1];
  if (!companyId) {
    throw new Error("E2E fixture: tài khoản admin không thuộc hãng xe nào");
  }

  const routes = await callApi<CompanyRoute[]>(
    request,
    "GET",
    `/bus-companies/${companyId}/routes`,
    token,
  );
  const route = (routes.body?.wsResponse ?? []).find(
    (item) =>
      item.status === "ACTIVE" &&
      item.originAreaName === originName &&
      item.destinationAreaName === destinationName,
  );
  if (!route) {
    throw new Error(
      `E2E fixture: không có tuyến ${originName} → ${destinationName} đang hoạt động`,
    );
  }

  const vehiclesRes = await callApi<{ items?: CompanyVehicle[] }>(
    request,
    "GET",
    `/bus-companies/${companyId}/vehicles`,
    token,
  );
  const vehicles = (vehiclesRes.body?.wsResponse?.items ?? [])
    .filter((item) => item.status === "ACTIVE" && item.hasSeatLayout !== false)
    .sort((a, b) => (b.passengerCapacity ?? 0) - (a.passengerCapacity ?? 0));
  if (!vehicles.length) {
    throw new Error("E2E fixture: hãng không có xe đang hoạt động kèm sơ đồ ghế");
  }

  const driversRes = await callApi<{ content?: CompanyDriver[] }>(
    request,
    "GET",
    `/bus-companies/${companyId}/drivers?page=0&size=50`,
    token,
  );
  const drivers = (driversRes.body?.wsResponse?.content ?? []).filter(
    (item) => item.status === "ACTIVE",
  );
  if (!drivers.length) {
    throw new Error("E2E fixture: hãng không có tài xế đang hoạt động");
  }

  const code = `E2E-${Date.now().toString(36).toUpperCase()}`;
  let trip: FixtureTrip | null = null;

  /* Thử vài khung giờ trong ngày để tránh trùng lịch xe/tài xế với chuyến khác. */
  const slots = [12, 15, 18, 6, 21];
  for (const hour of slots) {
    if (trip) break;
    const departure = `${departureDate}T${String(hour).padStart(2, "0")}:00:00+07:00`;
    const arrival = `${departureDate}T${String(hour + 2).padStart(2, "0")}:00:00+07:00`;
    /* Khóa đặt vé 30 phút trước giờ khởi hành (BE yêu cầu cutoff < departure). */
    const cutoff = `${departureDate}T${String(hour - 1).padStart(2, "0")}:30:00+07:00`;
    const created = await callApi<TripCard>(request, "POST", `/bus-companies/${companyId}/trips`, token, {
      wsRequest: {
        routeId: route.id,
        tripCode: `${code}-${hour}`,
        departureAt: departure,
        expectedArrivalAt: arrival,
        bookingCutoffAt: cutoff,
      },
    });
    const tripId = created.body?.wsResponse?.id;
    if (created.status !== 200 && created.status !== 201) continue;
    if (!tripId) continue;

    for (const vehicle of vehicles) {
      for (const driver of drivers) {
        const assigned = await callApi(request, "PUT", `/bus-companies/${companyId}/trips/${tripId}/assignment`, token, {
          wsRequest: { vehicleId: vehicle.id, driverId: driver.driverId },
        });
        if (assigned.status !== 200) continue;
        const published = await callApi(request, "POST", `/bus-companies/${companyId}/trips/${tripId}/publish`, token);
        if (published.status === 200) {
          trip = { tripId, tripCode: created.body?.wsResponse?.tripCode ?? code };
          break;
        }
      }
      if (trip) break;
    }
  }

  if (!trip) {
    throw new Error(
      `E2E fixture: không tạo được chuyến mở bán ${originName} → ${destinationName} ngày ${departureDate}`,
    );
  }
  return trip;
}

/* Đảm bảo ngày mai có chuyến SCHEDULED/OPEN còn ghế trống cho tuyến tìm kiếm. */
export async function ensureBookableTripFixture(
  request: APIRequestContext,
  originName: string,
  destinationName: string,
): Promise<void> {
  const areasRes = await callApi<AreaItem[]>(request, "GET", "/areas");
  const areas = areasRes.body?.wsResponse ?? [];
  const origin = areas.find((item) => item.name === originName);
  const destination = areas.find((item) => item.name === destinationName);
  if (!origin || !destination) {
    throw new Error(
      `E2E fixture: địa điểm không có trong danh mục /areas (${originName} → ${destinationName})`,
    );
  }

  const date = tomorrowDate();
  const found = await callApi<(TripCard & { availableSeats?: number })[]>(
    request,
    "GET",
    `/trips?originAreaId=${origin.id}&destinationAreaId=${destination.id}&departureDate=${date}`,
  );
  const bookable =
    found.status === 200 &&
    (found.body?.wsResponse ?? []).some((item) => (item.availableSeats ?? 0) > 0);
  if (bookable) {
    return;
  }

  await createOpenTrip(request, originName, destinationName, date);
}
