import { beforeEach, describe, expect, it } from "vitest";
import { http, HttpResponse } from "msw";

import { API_BASE_URL } from "@/api/client/base";
import { authApi, noAuthApi } from "@/api/method";
import { APP_CODE } from "@/api/types";
import { STORAGE_KEYS } from "@/config/constants/storage";
import { setItem } from "@/config/storage";
import { useSessionStore } from "@/global-states/session-store";
import { envelope } from "@/test/helpers/api";
import { server } from "@/test/msw/server";

const base = API_BASE_URL;

describe("interceptor — biên envelope/lỗi mạng", () => {
  beforeEach(() => {
    useSessionStore.setState({ user: null, ready: false, readyWithUser: false });
  });

  it("body dạng mảng (không có code) được trả nguyên", async () => {
    server.use(
      http.get(`${base}/list`, () => HttpResponse.json([{ id: "1" }])),
    );
    await expect(noAuthApi.get("/list")).resolves.toEqual([{ id: "1" }]);
  });

  it("body text/HTML (không phải object) được trả nguyên", async () => {
    server.use(
      http.get(`${base}/html`, () => HttpResponse.text("<html>ok</html>")),
    );
    await expect(noAuthApi.get("/html")).resolves.toBe("<html>ok</html>");
  });

  it("lỗi có envelope kèm HTTP 500 vẫn thành ApiError giữ status", async () => {
    server.use(
      http.get(`${base}/boom`, () =>
        HttpResponse.json(
          envelope(null, APP_CODE.UNKNOWN_ERROR, "lỗi hệ thống"),
          { status: 500 },
        ),
      ),
    );

    await expect(noAuthApi.get("/boom")).rejects.toMatchObject({
      name: "ApiError",
      code: APP_CODE.UNKNOWN_ERROR,
      status: 500,
      message: "lỗi hệ thống",
    });
  });

  it("lỗi không có envelope giữ nguyên AxiosError kèm status", async () => {
    server.use(
      http.get(`${base}/raw-fail`, () =>
        HttpResponse.text("Server Error", { status: 503 }),
      ),
    );

    const error = await noAuthApi.get("/raw-fail").catch((e) => e);
    expect(error.isAxiosError).toBe(true);
    expect(error.response.status).toBe(503);
  });

  it("NoAuthClient gặp 401 có envelope ⇒ ApiError, không tự refresh", async () => {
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

    await expect(noAuthApi.get("/secure")).rejects.toMatchObject({
      name: "ApiError",
      code: APP_CODE.INVALID_TOKEN,
      status: 401,
    });
    expect(refreshCalls).toBe(0);
  });

  it("AuthClient gặp 401 khi đã _retry ⇒ không refresh lần hai, ném ApiError", async () => {
    setItem(STORAGE_KEYS.accessToken, "token-cu");
    setItem(STORAGE_KEYS.refreshToken, "refresh-cu");

    let secureCalls = 0;
    let refreshCalls = 0;

    server.use(
      http.get(`${base}/secure`, () => {
        secureCalls += 1;
        // Luôn 401 kể cả sau khi refresh ⇒ mô phỏng vòng lặp refresh vô hạn.
        return HttpResponse.json(
          envelope(null, APP_CODE.INVALID_TOKEN, "Hết hạn"),
          { status: 401 },
        );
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

    // Lần 1: 401 → refresh OK → retry → 401 lần 2 (đã _retry) → ném lỗi, không refresh thêm.
    await expect(authApi.get("/secure")).rejects.toBeDefined();
    expect(secureCalls).toBe(2);
    expect(refreshCalls).toBe(1);
  });
});
