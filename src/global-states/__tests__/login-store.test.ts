import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { http, HttpResponse } from "msw";

import { API_BASE_URL } from "@/api/client/base";
import { STORAGE_KEYS } from "@/config/constants/storage";
import { useLoginStore } from "../login-store";
import { useSessionStore } from "../session-store";
import { APP_CODE } from "@/api/types";
import { server } from "@/test/msw/server";

const base = API_BASE_URL;

function envelope<T>(wsResponse: T, code = 0, message = "OK") {
  return { code, message, wsResponse };
}

function resetStore() {
  useLoginStore.setState({
    values: { identifier: "", password: "" },
    invalid: {},
    status: null,
    loading: false,
  });
  useSessionStore.setState({ user: null, ready: false, readyWithUser: false });
}

describe("login-store — validate + gọi API đăng nhập", () => {
  beforeEach(resetStore);
  afterEach(() => useLoginStore.getState().cancelFlow());

  it("chặn submit khi thiếu tài khoản/mật khẩu và focus field đầu tiên lỗi", () => {
    const result = useLoginStore.getState().submit(() => {});

    expect(result).toEqual({ ok: false, field: "identifier" });
    expect(useLoginStore.getState().invalid).toEqual({
      identifier: true,
      password: true,
    });
    expect(useLoginStore.getState().status?.type).toBe("error");
    expect(useLoginStore.getState().loading).toBe(false);
  });

  it("touchField không làm phiền ô còn trống nhưng giữ lỗi đã có", () => {
    useLoginStore.getState().touchField("identifier");
    expect(useLoginStore.getState().invalid.identifier).toBeUndefined();

    // Sau khi submit báo lỗi, rời ô trống vẫn giữ cờ lỗi.
    useLoginStore.getState().submit(() => {});
    expect(useLoginStore.getState().invalid.identifier).toBe(true);
    useLoginStore.getState().touchField("identifier");
    expect(useLoginStore.getState().invalid.identifier).toBe(true);

    useLoginStore.getState().setField("identifier", "a@b.com");
    expect(useLoginStore.getState().invalid.identifier).toBeUndefined();
  });

  it("đăng nhập thành công lưu token, nạp hồ sơ và gọi callback chuyển hướng", async () => {
    server.use(
      http.post(`${base}/auth/login`, () =>
        HttpResponse.json(
          envelope({
            tokenType: "Bearer",
            accessToken: "access-1",
            refreshToken: "refresh-1",
            expiresIn: 3600,
          }),
        ),
      ),
      http.get(`${base}/me`, () =>
        HttpResponse.json(
          envelope({
            id: "u1",
            fullName: "Nguyễn Văn A",
            email: "a@x.com",
            phone: "0912345678",
          }),
        ),
      ),
    );

    useLoginStore.getState().setField("identifier", " a@x.com ");
    useLoginStore.getState().setField("password", "12345678");

    let redirected = false;
    expect(
      useLoginStore.getState().submit(() => {
        redirected = true;
      }),
    ).toEqual({ ok: true, field: null });

    await vi.waitFor(() => {
      expect(useLoginStore.getState().status?.type).toBe("success");
    });

    expect(localStorage.getItem(STORAGE_KEYS.accessToken)).toBe("access-1");
    expect(localStorage.getItem(STORAGE_KEYS.refreshToken)).toBe("refresh-1");
    expect(useSessionStore.getState().user).toEqual({
      id: "u1",
      name: "Nguyễn Văn A",
      email: "a@x.com",
      phone: "0912345678",
    });

    // Chờ qua khoảng hiển thị thành công để callback điều hướng chạy.
    await new Promise((resolve) => setTimeout(resolve, 650));
    expect(redirected).toBe(true);
  });

  it("hiển thị đúng message ApiError từ backend khi sai mật khẩu", async () => {
    server.use(
      http.post(`${base}/auth/login`, () =>
        HttpResponse.json(
          envelope(null, APP_CODE.INVALID_PASSWORD, "Tài khoản hoặc mật khẩu không đúng"),
        ),
      ),
    );

    useLoginStore.getState().setField("identifier", "a@x.com");
    useLoginStore.getState().setField("password", "sai");
    useLoginStore.getState().submit(() => {});

    await vi.waitFor(() => {
      expect(useLoginStore.getState().loading).toBe(false);
    });

    expect(useLoginStore.getState().status).toEqual({
      type: "error",
      message: "Tài khoản hoặc mật khẩu không đúng",
    });
    expect(localStorage.getItem(STORAGE_KEYS.accessToken)).toBeNull();
  });

  it("/me lỗi mạng nhưng token còn → vẫn giữ phiên tạm với tên từ identifier", async () => {
    server.use(
      http.post(`${base}/auth/login`, () =>
        HttpResponse.json(
          envelope({
            tokenType: "Bearer",
            accessToken: "access-1",
            refreshToken: "refresh-1",
            expiresIn: 3600,
          }),
        ),
      ),
      http.get(`${base}/me`, () =>
        HttpResponse.json({ message: "boom" }, { status: 500 }),
      ),
    );

    useLoginStore.getState().setField("identifier", "a@x.com");
    useLoginStore.getState().setField("password", "12345678");
    useLoginStore.getState().submit(() => {});

    await vi.waitFor(() => {
      expect(useLoginStore.getState().status?.type).toBe("success");
    });

    expect(useSessionStore.getState().user).toEqual({ name: "a@x.com" });
  });

  it("chặn double-submit trong lúc chờ chuyển hướng", async () => {
    let loginCalls = 0;
    server.use(
      http.post(`${base}/auth/login`, () => {
        loginCalls += 1;
        return HttpResponse.json(
          envelope({
            tokenType: "Bearer",
            accessToken: "access-1",
            refreshToken: "refresh-1",
            expiresIn: 3600,
          }),
        );
      }),
      http.get(`${base}/me`, () =>
        HttpResponse.json(
          envelope({
            id: "u1",
            fullName: "Nguyễn Văn A",
            email: "a@x.com",
            phone: "0912345678",
          }),
        ),
      ),
    );

    useLoginStore.getState().setField("identifier", "a@x.com");
    useLoginStore.getState().setField("password", "12345678");

    expect(useLoginStore.getState().submit(() => {})).toEqual({
      ok: true,
      field: null,
    });

    await vi.waitFor(() => {
      expect(useLoginStore.getState().status?.type).toBe("success");
    });

    /* Đang chờ chuyển hướng: loading vẫn giữ để khoá nút */
    expect(useLoginStore.getState().loading).toBe(true);
    expect(useLoginStore.getState().submit(() => {})).toEqual({
      ok: false,
      field: null,
    });

    await new Promise((resolve) => setTimeout(resolve, 650));
    expect(loginCalls).toBe(1);
  });
});