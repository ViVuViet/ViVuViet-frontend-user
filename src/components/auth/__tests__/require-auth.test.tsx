import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";

import { useSessionStore } from "@/global-states/session-store";
import { RequireAuth } from "../require-auth";

beforeEach(() => {
  useSessionStore.setState({ user: null, ready: false, readyWithUser: false });
  window.history.replaceState({}, "", "/ho-so");
});

describe("RequireAuth", () => {
  it("chờ phiên đồng bộ thì chưa render nội dung được bảo vệ", () => {
    render(
      <RequireAuth>
        <p>Hồ sơ</p>
      </RequireAuth>,
    );
    expect(screen.queryByText("Hồ sơ")).not.toBeInTheDocument();
  });

  it("guest đã đồng bộ thì không render nội dung riêng của khách", () => {
    useSessionStore.setState({ user: null, ready: true, readyWithUser: false });
    render(
      <RequireAuth>
        <p>Hồ sơ</p>
      </RequireAuth>,
    );
    expect(screen.queryByText("Hồ sơ")).not.toBeInTheDocument();
  });

  it("người đã đăng nhập thì render nội dung", () => {
    useSessionStore.setState({
      user: { name: "A" },
      ready: true,
      readyWithUser: true,
    });
    render(
      <RequireAuth>
        <p>Hồ sơ</p>
      </RequireAuth>,
    );
    expect(screen.getByText("Hồ sơ")).toBeInTheDocument();
  });
});
