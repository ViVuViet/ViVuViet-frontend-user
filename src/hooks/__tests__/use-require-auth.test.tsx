import { renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";

import { useSessionStore } from "@/global-states/session-store";
import { replace } from "@/test/mocks/next-navigation";

import { useRequireAuth } from "../use-require-auth";

function reset() {
  useSessionStore.setState({ user: null, ready: false, readyWithUser: false });
  replace.mockClear();
  window.history.replaceState({}, "", "/ho-so");
}

describe("useRequireAuth", () => {
  beforeEach(reset);

  it("khách khi phiên chưa đồng bộ xong ⇒ chưa điều hướng", () => {
    const { result } = renderHook(() => useRequireAuth());
    expect(result.current).toEqual({ ready: false, isGuest: false });
    expect(replace).not.toHaveBeenCalled();
  });

  it("guest đã đồng bộ ⇒ chuyển sang đăng nhập kèm ?next= màn hiện tại", () => {
    useSessionStore.setState({ user: null, ready: true, readyWithUser: false });
    renderHook(() => useRequireAuth());
    expect(replace).toHaveBeenCalledWith(
      `/dang-nhap?next=${encodeURIComponent("/ho-so")}`,
    );
  });

  it("giữ nguyên query string khi chuyển sang đăng nhập", () => {
    window.history.replaceState({}, "", "/dat-cho-thanh-cong?booking=abc");
    useSessionStore.setState({ user: null, ready: true, readyWithUser: false });
    renderHook(() => useRequireAuth());
    expect(replace).toHaveBeenCalledWith(
      `/dang-nhap?next=${encodeURIComponent(
        "/dat-cho-thanh-cong?booking=abc",
      )}`,
    );
  });

  it("người đã đăng nhập ⇒ không phải guest và không điều hướng", () => {
    useSessionStore.setState({
      user: { name: "A" },
      ready: true,
      readyWithUser: true,
    });
    const { result } = renderHook(() => useRequireAuth());
    expect(result.current.isGuest).toBe(false);
    expect(replace).not.toHaveBeenCalled();
  });
});
