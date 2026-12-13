import { beforeEach, describe, expect, it } from "vitest";
import { http, HttpResponse, delay } from "msw";

import { API_BASE_URL } from "@/api/client/base";
import { STORAGE_KEYS } from "@/config/constants/storage";
import { setItem } from "@/config/storage";
import { useSessionStore } from "@/global-states/session-store";
import { authApi, noAuthApi } from "@/api/method";
import { APP_CODE, ApiError } from "@/api/types";
import { server } from "@/test/msw/server";

const base = API_BASE_URL;

function envelope<T>(wsResponse: T, code = 0, message = "OK") {
  return { code, message, wsResponse };
}

describe("interceptor + envelope + refresh 401", () => {
  beforeEach(() => {
    useSessionStore.setState({ user: null, ready: false, readyWithUser: false });
  });

  it("bóc envelope code=0 thành wsResponse", async () => {
    server.use(
      http.get(`${base}/areas`, () =>
        HttpResponse.json(envelope([{ id: "a1", name: "Hà Nội" }])),
      ),
    );

    await expect(noAuthApi.get("/areas")).resolves.toEqual([
      { id: "a1", name: "Hà Nội" },
    ]);
  });

  it("envelope code khác 0 bị reject thành ApiError với message backend", async () => {
    server.use(
      http.post(`${base}/auth/login`, () =>
        HttpResponse.json(envelope(null, APP_CODE.INVALID_PASSWORD, "Sai mật khẩu")),
      ),
    );

    await expect(
      noAuthApi.post("/auth/login", { wsRequest: {} }),
    ).rejects.toMatchObject({
      name: "ApiError",
      code: APP_CODE.INVALID_PASSWORD,
      message: "Sai mật khẩu",
    });
  });

  it("response không có code được trả nguyên (raw body)", async () => {
    server.use(
      http.get(`${base}/health`, () => HttpResponse.json({ status: "ok" })),
    );

    await expect(noAuthApi.get("/health")).resolves.toEqual({ status: "ok" });
  });

  it("AuthClient tự gắn Bearer token từ storage", async () => {
    setItem(STORAGE_KEYS.accessToken, "token-cu");
    let authorization: string | null = null;

    server.use(
      http.get(`${base}/me`, ({ request }) => {
        authorization = request.headers.get("authorization");
        return HttpResponse.json(envelope({ id: "u1", fullName: "A" }));
      }),
    );

    await authApi.get("/me");
    expect(authorization).toBe("Bearer token-cu");
  });

  it("401 lần đầu → refresh thành công, retry đúng 1 lần và lưu token mới", async () => {
    setItem(STORAGE_KEYS.accessToken, "token-cu");
    setItem(STORAGE_KEYS.refreshToken, "refresh-cu");

    let secureCalls = 0;
    let refreshCalls = 0;

    server.use(
      http.get(`${base}/secure`, ({ request }) => {
        secureCalls += 1;
        const auth = request.headers.get("authorization");
        if (auth !== "Bearer token-moi") {
          return HttpResponse.json(
            envelope(null, APP_CODE.INVALID_TOKEN, "Hết hạn"),
            { status: 401 },
          );
        }
        return HttpResponse.json(envelope({ ok: true }));
      }),
      http.post(`${base}/auth/refresh`, () => {
        refreshCalls += 1;
        return HttpResponse.json(
          envelope({
            tokenType: "Bearer",
            accessToken: "token-moi",
            refreshToken: "refresh-moi",
            expiresIn: 3600,
          }),
        );
      }),
    );

    await expect(authApi.get("/secure")).resolves.toEqual({ ok: true });
    expect(secureCalls).toBe(2);
    expect(refreshCalls).toBe(1);
    expect(localStorage.getItem(STORAGE_KEYS.accessToken)).toBe("token-moi");
    expect(localStorage.getItem(STORAGE_KEYS.refreshToken)).toBe("refresh-moi");
  });

  it("refresh thất bại → xoá token, clearSession và ném INVALID_TOKEN", async () => {
    setItem(STORAGE_KEYS.accessToken, "token-cu");
    setItem(STORAGE_KEYS.refreshToken, "refresh-cu");
    useSessionStore.setState({ user: { name: "A" }, ready: true });

    server.use(
      http.get(`${base}/secure`, () =>
        HttpResponse.json(
          envelope(null, APP_CODE.INVALID_TOKEN, "Hết hạn"),
          { status: 401 },
        ),
      ),
      http.post(`${base}/auth/refresh`, () =>
        HttpResponse.json(
          envelope(null, APP_CODE.INVALID_TOKEN, "Refresh chết"),
          { status: 401 },
        ),
      ),
    );

    await expect(authApi.get("/secure")).rejects.toMatchObject({
      name: "ApiError",
      code: APP_CODE.INVALID_TOKEN,
      status: 401,
    });

    expect(localStorage.getItem(STORAGE_KEYS.accessToken)).toBeNull();
    expect(localStorage.getItem(STORAGE_KEYS.refreshToken)).toBeNull();
    expect(useSessionStore.getState().user).toBeNull();
  });

  it("BUG-CUS-17: 401 khi thiếu refresh token → không refresh, dọn token + clearSession", async () => {
    setItem(STORAGE_KEYS.accessToken, "token-cu");
    useSessionStore.setState({ user: { name: "A" }, ready: true });

    let refreshCalls = 0;
    server.use(
      http.get(`${base}/secure`, () =>
        HttpResponse.json(
          envelope(null, APP_CODE.INVALID_TOKEN, "Hết hạn"),
          { status: 401 },
        ),
      ),
      http.post(`${base}/auth/refresh`, () => {
        refreshCalls += 1;
        return HttpResponse.json(envelope({}));
      }),
    );

    await expect(authApi.get("/secure")).rejects.toBeInstanceOf(ApiError);
    expect(refreshCalls).toBe(0);
    expect(localStorage.getItem(STORAGE_KEYS.accessToken)).toBeNull();
    expect(useSessionStore.getState().user).toBeNull();
  });

  it("nhiều request 401 đồng thời chỉ gọi refresh 1 lần", async () => {
    setItem(STORAGE_KEYS.accessToken, "token-cu");
    setItem(STORAGE_KEYS.refreshToken, "refresh-cu");

    let refreshCalls = 0;
    const attempts = new Map<string, number>();

    server.use(
      http.get(`${base}/secure/:id`, async ({ params, request }) => {
        const id = String(params.id);
        const count = (attempts.get(id) ?? 0) + 1;
        attempts.set(id, count);

        if (request.headers.get("authorization") !== "Bearer token-moi") {
          return HttpResponse.json(
            envelope(null, APP_CODE.INVALID_TOKEN, "Hết hạn"),
            { status: 401 },
          );
        }
        return HttpResponse.json(envelope({ id }));
      }),
      http.post(`${base}/auth/refresh`, async () => {
        refreshCalls += 1;
        await delay(50);
        return HttpResponse.json(
          envelope({
            tokenType: "Bearer",
            accessToken: "token-moi",
            refreshToken: "refresh-moi",
            expiresIn: 3600,
          }),
        );
      }),
    );

    const results = await Promise.all([
      authApi.get("/secure/1"),
      authApi.get("/secure/2"),
    ]);

    expect(results).toEqual([{ id: "1" }, { id: "2" }]);
    expect(refreshCalls).toBe(1);
  });
});