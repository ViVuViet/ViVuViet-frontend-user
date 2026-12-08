import { renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";

import { useSessionStore } from "@/global-states/session-store";
import { replace } from "@/test/mocks/next-navigation";

import { useGuestGuard } from "../use-guest-guard";

function reset() {
  useSessionStore.setState({ user: null, ready: false, readyWithUser: false });
  replace.mockClear();
}

describe("useGuestGuard", () => {
  beforeEach(reset);

  it("khách khi phiên chưa đồng bộ xong ⇒ chưa điều hướng", () => {
    const { result } = renderHook(() => useGuestGuard());
    expect(result.current).toEqual({ ready: false, isMember: false });
    expect(replace).not.toHaveBeenCalled();
  });

  it("đã đăng nhập (readyWithUser) ⇒ chuyển về trang chủ", () => {
    useSessionStore.setState({ user: { name: "A" }, ready: true, readyWithUser: true });
    renderHook(() => useGuestGuard());
    expect(replace).toHaveBeenCalledWith("/");
  });

  it("có tài khoản sẵn lúc mount ⇒ coi là member", () => {
    useSessionStore.setState({ user: { name: "A" }, ready: false, readyWithUser: false });
    const { result } = renderHook(() => useGuestGuard());
    expect(result.current.isMember).toBe(true);
  });

  it("khách đã đồng bộ nhưng không có tài khoản ⇒ không phải member", () => {
    useSessionStore.setState({ user: null, ready: true, readyWithUser: false });
    const { result } = renderHook(() => useGuestGuard());
    expect(result.current.isMember).toBe(false);
    expect(replace).not.toHaveBeenCalled();
  });
});
