import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  clearAll,
  getItem,
  getJSON,
  isStorageAvailable,
  removeItem,
  setItem,
  setJSON,
} from "../index";

describe("config/storage — helper SSR-safe", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("isStorageAvailable true trong jsdom", () => {
    expect(isStorageAvailable()).toBe(true);
  });

  it("setItem/getItem/removeItem roundtrip", () => {
    setItem("k", "v");
    expect(getItem("k")).toBe("v");

    removeItem("k");
    expect(getItem("k")).toBeNull();
  });

  it("clearAll xoá toàn bộ", () => {
    setItem("a", "1");
    setItem("b", "2");
    clearAll();
    expect(getItem("a")).toBeNull();
    expect(getItem("b")).toBeNull();
  });

  it("getJSON trả null khi thiếu key hoặc JSON hỏng", () => {
    expect(getJSON("missing")).toBeNull();

    setItem("bad", "{khong-phai-json");
    expect(getJSON("bad")).toBeNull();
  });

  it("setJSON/getJSON tròn dữ liệu phức hợp", () => {
    setJSON("obj", { a: 1, list: [1, 2, 3], nested: { ok: true } });
    expect(getJSON("obj")).toEqual({
      a: 1,
      list: [1, 2, 3],
      nested: { ok: true },
    });
  });

  it("getItem trả null khi localStorage ném lỗi (chế độ riêng tư)", () => {
    vi.spyOn(window.localStorage, "getItem").mockImplementation(() => {
      throw new Error("blocked");
    });

    expect(getItem("k")).toBeNull();
  });

  it("setItem bỏ qua lỗi ghi (quota/riêng tư)", () => {
    vi.spyOn(window.localStorage, "setItem").mockImplementation(() => {
      throw new Error("quota");
    });

    expect(() => setItem("k", "v")).not.toThrow();
  });
});
