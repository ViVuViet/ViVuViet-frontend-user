import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http } from "msw";
import { push } from "next/navigation";
import { beforeEach, describe, expect, it } from "vitest";

import { jsonEnvelope } from "@/test/helpers/api";
import { server } from "@/test/msw/server";
import { useLoginStore } from "@/global-states/login-store";
import { useSessionStore } from "@/global-states/session-store";
import { LoginForm } from "../login-form";

const LOGIN_URL = "http://localhost:8080/auth/login";
const ME_URL = "http://localhost:8080/me";

function reset() {
  useLoginStore.setState({
    values: { identifier: "", password: "" },
    invalid: {},
    status: null,
    loading: false,
  });
  useSessionStore.setState({ user: null, ready: false, readyWithUser: false });
  (push as unknown as { mockClear: () => void }).mockClear();
  window.history.replaceState({}, "", "/dang-nhap");
}

beforeEach(reset);

describe("LoginForm — hiển thị và validate", () => {
  it("hiển thị hai ô nhập và nút đăng nhập", () => {
    render(<LoginForm />);

    expect(
      screen.getByLabelText("Số điện thoại hoặc email"),
    ).toBeInTheDocument();
    expect(screen.getByLabelText("Mật khẩu")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Đăng nhập" }),
    ).toBeInTheDocument();
  });

  it("gửi form rỗng: báo lỗi, đánh dấu ô lỗi và focus ô đầu tiên", async () => {
    const user = userEvent.setup();
    render(<LoginForm />);

    await user.click(screen.getByRole("button", { name: "Đăng nhập" }));

    expect(screen.getByRole("status")).toHaveTextContent(
      "Vui lòng kiểm tra lại thông tin đã nhập.",
    );
    expect(screen.getByLabelText("Số điện thoại hoặc email")).toHaveAttribute(
      "aria-invalid",
      "true",
    );
    expect(screen.getByLabelText("Số điện thoại hoặc email")).toHaveFocus();
  });

  it("nút hiện/ẩn mật khẩu đổi kiểu ô nhập", async () => {
    const user = userEvent.setup();
    render(<LoginForm />);

    const password = screen.getByLabelText("Mật khẩu");
    expect(password).toHaveAttribute("type", "password");

    await user.click(screen.getByRole("button", { name: "Hiện mật khẩu" }));
    expect(screen.getByLabelText("Mật khẩu")).toHaveAttribute("type", "text");
    expect(
      screen.getByRole("button", { name: "Ẩn mật khẩu" }),
    ).toHaveAttribute("aria-pressed", "true");
  });
});

describe("LoginForm — đăng nhập thành công", () => {
  it("lưu token, đặt phiên và chuyển hướng sau khi đăng nhập", async () => {
    server.use(
      http.post(LOGIN_URL, () =>
        jsonEnvelope({
          tokenType: "Bearer",
          accessToken: "access-token",
          refreshToken: "refresh-token",
          expiresIn: 3600,
        }),
      ),
      http.get(ME_URL, () =>
        jsonEnvelope({
          id: "u1",
          fullName: "Nguyễn Văn A",
          phone: "0912345678",
          email: "a@example.com",
          accountStatus: "ACTIVE",
          createdAt: "2026-01-01T00:00:00+07:00",
          authorities: ["CUSTOMER"],
        }),
      ),
    );
    const user = userEvent.setup();
    render(<LoginForm />);

    await user.type(
      screen.getByLabelText("Số điện thoại hoặc email"),
      "0912345678",
    );
    await user.type(screen.getByLabelText("Mật khẩu"), "matkhau123");
    await user.click(screen.getByRole("button", { name: "Đăng nhập" }));

    expect(await screen.findByRole("status")).toHaveTextContent(
      "Thành công! Đang chuyển hướng...",
    );
    await waitFor(() => expect(push).toHaveBeenCalledWith("/"), {
      timeout: 3000,
    });
    expect(useSessionStore.getState().user?.name).toBe("Nguyễn Văn A");
  });

  it("đăng nhập thất bại: hiển thị thông điệp lỗi từ API", async () => {
    server.use(
      http.post(LOGIN_URL, () =>
        jsonEnvelope(null, 1001, "Sai số điện thoại hoặc mật khẩu."),
      ),
    );
    const user = userEvent.setup();
    render(<LoginForm />);

    await user.type(screen.getByLabelText("Số điện thoại hoặc email"), "x");
    await user.type(screen.getByLabelText("Mật khẩu"), "y");
    await user.click(screen.getByRole("button", { name: "Đăng nhập" }));

    expect(await screen.findByRole("status")).toHaveTextContent(
      "Sai số điện thoại hoặc mật khẩu.",
    );
    expect(push).not.toHaveBeenCalled();
  });
});
