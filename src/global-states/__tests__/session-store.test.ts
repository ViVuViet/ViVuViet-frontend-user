import { beforeEach, describe, expect, it } from "vitest";

import { useSessionStore } from "../session-store";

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
});
