import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { http, HttpResponse } from "msw";

import { API_BASE_URL } from "@/api/client/base";
import { APP_CODE } from "@/api/types";
import { envelope } from "@/test/helpers/api";
import { server } from "@/test/msw/server";

import { useRegisterStore } from "../register-store";

const base = API_BASE_URL;

const VALID = {
  fullname: "Nguyễn Văn A",
  phone: "0912345678",
  email: "a@x.com",
  password: "12345678",
  confirm: "12345678",
};

function reset() {
  useRegisterStore.setState({
    values: {
      fullname: "",
      phone: "",
      email: "",
      password: "",
      confirm: "",
    },
    invalid: {},
    status: null,
    loading: false,
  });
}

describe("register-store", () => {
  beforeEach(reset);
  afterEach(() => useRegisterStore.getState().cancelFlow());

  it("chặn submit thiếu dữ liệu, trả field đầu tiên và đủ cờ lỗi", () => {
    expect(useRegisterStore.getState().submit(() => {})).toEqual({
      ok: false,
      field: "fullname",
    });
    expect(useRegisterStore.getState().invalid).toMatchObject({
      fullname: true,
      phone: true,
      email: true,
      password: true,
      confirm: true,
    });
  });

  it("mật khẩu xác nhận không khớp ⇒ lỗi confirm", () => {
    useRegisterStore.setState({ values: { ...VALID, confirm: "khac12345" } });
    expect(useRegisterStore.getState().submit(() => {})).toEqual({
      ok: false,
      field: "confirm",
    });
    expect(useRegisterStore.getState().status?.message).toBe(
      "Mật khẩu xác nhận không khớp.",
    );
  });

  it("setField xoá cờ lỗi của ô và trạng thái lỗi", () => {
    useRegisterStore.setState({
      invalid: { email: true },
      status: { type: "error", message: "lỗi cũ" },
    });

    useRegisterStore.getState().setField("email", "a@b.com");

    expect(useRegisterStore.getState().invalid.email).toBeUndefined();
    expect(useRegisterStore.getState().status).toBeNull();
  });

  it("đăng ký thành công gửi dữ liệu đã trim rồi chuyển hướng sau khoảng chờ", async () => {
    let body: unknown = null;
    server.use(
      http.post(`${base}/auth/register`, async ({ request }) => {
        body = await request.json();
        return HttpResponse.json(envelope({ id: "u1" }));
      }),
    );

    useRegisterStore.setState({
      values: {
        fullname: "  Nguyễn Văn A  ",
        phone: " 0912345678 ",
        email: " a@x.com ",
        password: "12345678",
        confirm: "12345678",
      },
    });

    let redirected = false;
    expect(
      useRegisterStore.getState().submit(() => {
        redirected = true;
      }),
    ).toEqual({ ok: true, field: null });

    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(useRegisterStore.getState().status?.type).toBe("success");
    expect(body).toEqual({
      wsRequest: {
        fullName: "Nguyễn Văn A",
        phone: "0912345678",
        email: "a@x.com",
        password: "12345678",
      },
    });

    await new Promise((resolve) => setTimeout(resolve, 950));
    expect(redirected).toBe(true);
    expect(useRegisterStore.getState().values).toEqual({
      fullname: "",
      phone: "",
      email: "",
      password: "",
      confirm: "",
    });
  });

  it("lỗi ApiError hiển thị message backend", async () => {
    server.use(
      http.post(`${base}/auth/register`, () =>
        HttpResponse.json(
          envelope(null, APP_CODE.USER_EXITS, "Email đã tồn tại"),
        ),
      ),
    );

    useRegisterStore.setState({ values: VALID });
    useRegisterStore.getState().submit(() => {});

    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(useRegisterStore.getState().status).toEqual({
      type: "error",
      message: "Email đã tồn tại",
    });
    expect(useRegisterStore.getState().loading).toBe(false);
  });

  it("cancelFlow huỷ khoảng chờ chuyển hướng", async () => {
    server.use(
      http.post(`${base}/auth/register`, () =>
        HttpResponse.json(envelope({ id: "u1" })),
      ),
    );

    useRegisterStore.setState({ values: VALID });
    let redirected = false;
    useRegisterStore.getState().submit(() => {
      redirected = true;
    });

    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(useRegisterStore.getState().status?.type).toBe("success");

    useRegisterStore.getState().cancelFlow();
    await new Promise((resolve) => setTimeout(resolve, 950));

    expect(redirected).toBe(false);
    expect(useRegisterStore.getState().status).toBeNull();
  });

  it("chặn double-submit trong lúc chờ chuyển hướng", async () => {
    let registerCalls = 0;
    server.use(
      http.post(`${base}/auth/register`, () => {
        registerCalls += 1;
        return HttpResponse.json(envelope({ id: "u1" }));
      }),
    );

    useRegisterStore.setState({ values: VALID });

    expect(useRegisterStore.getState().submit(() => {})).toEqual({
      ok: true,
      field: null,
    });

    await vi.waitFor(() => {
      expect(useRegisterStore.getState().status?.type).toBe("success");
    });

    expect(useRegisterStore.getState().loading).toBe(true);
    expect(useRegisterStore.getState().submit(() => {})).toEqual({
      ok: false,
      field: null,
    });

    await new Promise((resolve) => setTimeout(resolve, 950));
    expect(registerCalls).toBe(1);
  });
});
