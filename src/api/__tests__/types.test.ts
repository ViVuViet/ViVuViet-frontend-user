import { describe, expect, it } from "vitest";

import { API_BASE_URL, CLIENT_CONFIG } from "@/api/client/base";
import { APP_CODE, ApiError, wrapRequest } from "@/api/types";

describe("api/types — hợp đồng chung", () => {
  it("wrapRequest bọc payload trong wsRequest (kể cả undefined)", () => {
    expect(wrapRequest({ a: 1 })).toEqual({ wsRequest: { a: 1 } });
    expect(wrapRequest([1, 2])).toEqual({ wsRequest: [1, 2] });
    expect(wrapRequest(undefined)).toEqual({ wsRequest: undefined });
  });

  it("ApiError giữ name/code/status và là Error", () => {
    const error = new ApiError(APP_CODE.INVALID_TOKEN, "hết hạn", 401);
    expect(error).toBeInstanceOf(Error);
    expect(error.name).toBe("ApiError");
    expect(error.code).toBe(6);
    expect(error.status).toBe(401);
    expect(error.message).toBe("hết hạn");
  });

  it("ApiError không truyền status thì status undefined", () => {
    const error = new ApiError(APP_CODE.INPUT_INVALID, "sai dữ liệu");
    expect(error.status).toBeUndefined();
  });

  it("APP_CODE.SUCCESS = 0 (điều kiện thành công duy nhất)", () => {
    expect(APP_CODE.SUCCESS).toBe(0);
  });
});

describe("api/client/base — cấu hình", () => {
  it("base URL là URL http(s) và timeout 15s", () => {
    expect(API_BASE_URL).toMatch(/^https?:\/\//);
    expect(CLIENT_CONFIG.baseURL).toBe(API_BASE_URL);
    expect(CLIENT_CONFIG.timeout).toBe(15000);
    expect(CLIENT_CONFIG.headers).toMatchObject({
      "Content-Type": "application/json",
    });
  });
});
