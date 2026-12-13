import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";

import { useSessionStore } from "@/global-states/session-store";
import { GuestGuard } from "../guest-guard";

beforeEach(() => {
  useSessionStore.setState({ user: null, ready: false, readyWithUser: false });
});

describe("GuestGuard", () => {
  it("chờ phiên đồng bộ thì chưa render nội dung", () => {
    render(
      <GuestGuard>
        <p>Form đăng nhập</p>
      </GuestGuard>,
    );
    expect(screen.queryByText("Form đăng nhập")).not.toBeInTheDocument();
  });

  it("khách chưa đăng nhập và đã sẵn sàng thì render nội dung", () => {
    useSessionStore.setState({ user: null, ready: true, readyWithUser: false });
    render(
      <GuestGuard>
        <p>Form đăng nhập</p>
      </GuestGuard>,
    );
    expect(screen.getByText("Form đăng nhập")).toBeInTheDocument();
  });

  it("người đã có tài khoản thì không render nội dung dành cho khách", () => {
    useSessionStore.setState({
      user: { name: "A" },
      ready: true,
      readyWithUser: true,
    });
    render(
      <GuestGuard>
        <p>Form đăng nhập</p>
      </GuestGuard>,
    );
    expect(screen.queryByText("Form đăng nhập")).not.toBeInTheDocument();
  });
});
