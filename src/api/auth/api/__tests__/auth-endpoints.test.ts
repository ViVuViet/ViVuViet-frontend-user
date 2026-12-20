import { beforeEach, describe, expect, it } from "vitest";
import { http, HttpResponse } from "msw";

import { getAreasAPI } from "@/api/area/api/get-areas";
import { API_BASE_URL } from "@/api/client/base";
import { searchTripsAPI } from "@/api/trip/api/search-trips";
import { APP_CODE } from "@/api/types";
import { STORAGE_KEYS } from "@/config/constants/storage";
import { getItem, setItem } from "@/config/storage";
import { envelope } from "@/test/helpers/api";
import { server } from "@/test/msw/server";

import { getMeAPI } from "../get-me";
import { getProfileAPI } from "../get-profile";
import { loginAPI } from "../login";
import { refreshAccessTokenAPI, requestNewTokensAPI } from "../refresh";
import { registerAPI } from "../register";
import { updateProfileAPI } from "../update-profile";

const base = API_BASE_URL;

describe("auth endpoints", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("loginAPI gửi payload bọc wsRequest và trả cặp token", async () => {
    let body: unknown = null;
    server.use(
      http.post(`${base}/auth/login`, async ({ request }) => {
        body = await request.json();
        return HttpResponse.json(
          envelope({
            tokenType: "Bearer",
            accessToken: "a1",
            refreshToken: "r1",
            expiresIn: 3600,
          }),
        );
      }),
    );

    const tokens = await loginAPI({ identifier: "a@x.com", password: "12345678" });
    expect(tokens.accessToken).toBe("a1");
    expect(body).toEqual({
      wsRequest: { identifier: "a@x.com", password: "12345678" },
    });
  });

  it("registerAPI gửi payload bọc wsRequest", async () => {
    let body: unknown = null;
    server.use(
      http.post(`${base}/auth/register`, async ({ request }) => {
        body = await request.json();
        return HttpResponse.json(envelope({ id: "u1", accountStatus: "ACTIVE" }));
      }),
    );

    const account = await registerAPI({
      fullName: "Nguyễn Văn A",
      phone: "0912345678",
      email: "a@x.com",
      password: "12345678",
    });
    expect(account.id).toBe("u1");
    expect(body).toEqual({
      wsRequest: {
        fullName: "Nguyễn Văn A",
        phone: "0912345678",
        email: "a@x.com",
        password: "12345678",
      },
    });
  });

  it("getMeAPI và getProfileAPI gọi đúng URL", async () => {
    const urls: string[] = [];
    server.use(
      http.get(`${base}/me`, ({ request }) => {
        urls.push(request.url);
        return HttpResponse.json(envelope({ id: "u1", fullName: "A" }));
      }),
      http.get(`${base}/me/profile`, ({ request }) => {
        urls.push(request.url);
        return HttpResponse.json(envelope({ id: "u1", fullName: "A" }));
      }),
    );

    await getMeAPI();
    await getProfileAPI();
    expect(urls).toEqual([`${base}/me`, `${base}/me/profile`]);
  });

  it("updateProfileAPI PATCH và bọc payload", async () => {
    let method = "";
    let body: unknown = null;
    server.use(
      http.patch(`${base}/me/profile`, async ({ request }) => {
        method = request.method;
        body = await request.json();
        return HttpResponse.json(envelope({ id: "u1", fullName: "B" }));
      }),
    );

    await updateProfileAPI({ fullName: "B" });
    expect(method).toBe("PATCH");
    expect(body).toEqual({ wsRequest: { fullName: "B" } });
  });

  it("getAreasAPI chỉ gửi tham số có giá trị", async () => {
    let url = "";
    server.use(
      http.get(`${base}/areas`, ({ request }) => {
        url = request.url;
        return HttpResponse.json(envelope([]));
      }),
    );

    await getAreasAPI({ type: "city" });
    const params = new URL(url).searchParams;
    expect(params.get("type")).toBe("city");
    expect(params.has("keyword")).toBe(false);
    expect(params.has("parentId")).toBe(false);
  });

  it("searchTripsAPI gửi đủ originAreaId/destinationAreaId/departureDate", async () => {
    let url = "";
    server.use(
      http.get(`${base}/trips`, ({ request }) => {
        url = request.url;
        return HttpResponse.json(envelope([]));
      }),
    );

    await searchTripsAPI({
      originAreaId: "city-hn",
      destinationAreaId: "city-vinh",
      departureDate: "2026-01-20",
    });
    const params = new URL(url).searchParams;
    expect(params.get("originAreaId")).toBe("city-hn");
    expect(params.get("destinationAreaId")).toBe("city-vinh");
    expect(params.get("departureDate")).toBe("2026-01-20");
  });

  it("requestNewTokensAPI bọc refreshToken và trả token mới", async () => {
    let body: unknown = null;
    server.use(
      http.post(`${base}/auth/refresh`, async ({ request }) => {
        body = await request.json();
        return HttpResponse.json(
          envelope({
            tokenType: "Bearer",
            accessToken: "a2",
            refreshToken: "r2",
            expiresIn: 3600,
          }),
        );
      }),
    );

    const tokens = await requestNewTokensAPI("r1");
    expect(tokens.accessToken).toBe("a2");
    expect(body).toEqual({ wsRequest: { refreshToken: "r1" } });
  });

  it("refreshAccessTokenAPI đọc refresh token cũ và lưu cặp token mới", async () => {
    setItem(STORAGE_KEYS.refreshToken, "r-old");
    server.use(
      http.post(`${base}/auth/refresh`, () =>
        HttpResponse.json(
          envelope({
            tokenType: "Bearer",
            accessToken: "a-new",
            refreshToken: "r-new",
            expiresIn: 3600,
          }),
        ),
      ),
    );

    await expect(refreshAccessTokenAPI()).resolves.toBe("a-new");
    expect(getItem(STORAGE_KEYS.accessToken)).toBe("a-new");
    expect(getItem(STORAGE_KEYS.refreshToken)).toBe("r-new");
  });

  it("refreshAccessTokenAPI ném ApiError khi không có refresh token", async () => {
    await expect(refreshAccessTokenAPI()).rejects.toMatchObject({
      name: "ApiError",
      code: APP_CODE.INVALID_TOKEN,
    });
  });
});
