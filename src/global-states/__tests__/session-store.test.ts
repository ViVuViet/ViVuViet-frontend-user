import { beforeEach, describe, expect, it } from "vitest";

import { STORAGE_KEYS } from "@/config/constants/storage";
import { getJSON, setItem, setJSON } from "@/config/storage";
import { readSavedContact, useSessionStore } from "../session-store";

function reset() {
  useSessionStore.setState({ user: null, ready: false, readyWithUser: false });
}

describe("session-store", () => {
  beforeEach(reset);

  it("setUser lưu và thay thế hồ sơ", () => {
    useSessionStore.getState().setUser({ id: "u1", name: "A" });
    expect(useSessionStore.getState().user).toEqual({ id: "u1", name: "A" });

    useSessionStore.getState().setUser(null);
    expect(useSessionStore.getState().user).toBeNull();
  });

  it("markReady ghi nhận đã đồng bộ và có tài khoản hay không", () => {
    useSessionStore.getState().markReady();
    expect(useSessionStore.getState()).toMatchObject({
      ready: true,
      readyWithUser: false,
    });

    reset();
    useSessionStore.getState().setUser({ name: "A" });
    useSessionStore.getState().markReady();
    expect(useSessionStore.getState()).toMatchObject({
      ready: true,
      readyWithUser: true,
    });
  });

  it("clearSession xoá user + readyWithUser nhưng giữ cờ ready", () => {
    useSessionStore.setState({
      user: { name: "A" },
      ready: true,
      readyWithUser: true,
    });

    useSessionStore.getState().clearSession();

    expect(useSessionStore.getState()).toMatchObject({
      user: null,
      readyWithUser: false,
      ready: true,
    });
  });

  it("setUser lưu tên/SĐT từ /me vào localStorage để điền sẵn form đặt chỗ", () => {
    useSessionStore
      .getState()
      .setUser({ name: "  Nguyễn Văn A  ", phone: " 0912 345 678 " });

    expect(readSavedContact()).toEqual({
      name: "Nguyễn Văn A",
      phone: "0912 345 678",
    });
    expect(getJSON(STORAGE_KEYS.savedContact)).toEqual({
      name: "Nguyễn Văn A",
      phone: "0912 345 678",
    });
  });

  it("setUser không lưu liên hệ khi tài khoản chưa có SĐT (fallback identifier)", () => {
    setJSON(STORAGE_KEYS.savedContact, {
      name: "Người cũ",
      phone: "0912345678",
    });

    useSessionStore.getState().setUser({ name: "a@example.com" });

    expect(readSavedContact()).toBeNull();
  });

  it("setUser(null) khi hết phiên xoá liên hệ đã lưu", () => {
    useSessionStore
      .getState()
      .setUser({ name: "Nguyễn Văn A", phone: "0912345678" });

    useSessionStore.getState().setUser(null);

    expect(readSavedContact()).toBeNull();
    expect(getJSON(STORAGE_KEYS.savedContact)).toBeNull();
  });

  it("clearSession khi đăng xuất xoá liên hệ đã lưu", () => {
    useSessionStore
      .getState()
      .setUser({ name: "Nguyễn Văn A", phone: "0912345678" });

    useSessionStore.getState().clearSession();

    expect(readSavedContact()).toBeNull();
  });

  it("readSavedContact bỏ qua dữ liệu hỏng hoặc không đúng kiểu", () => {
    setItem(STORAGE_KEYS.savedContact, "{khong-phai-json");
    expect(readSavedContact()).toBeNull();

    setJSON(STORAGE_KEYS.savedContact, { name: 123, phone: null });
    expect(readSavedContact()).toBeNull();

    setJSON(STORAGE_KEYS.savedContact, { name: "  ", phone: "   " });
    expect(readSavedContact()).toBeNull();
  });

  it("readSavedContact chỉ lấy phần chuỗi hợp lệ", () => {
    setJSON(STORAGE_KEYS.savedContact, {
      name: "Nguyễn Văn A",
      phone: 912345678,
    });

    expect(readSavedContact()).toEqual({ name: "Nguyễn Văn A", phone: "" });
  });
});
