import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http } from "msw";
import { beforeEach, describe, expect, it } from "vitest";

import { jsonEnvelope } from "@/test/helpers/api";
import { server } from "@/test/msw/server";
import { useRegisterStore } from "@/global-states/register-store";
import { RegisterForm } from "../register-form";

const REGISTER_URL = "http://localhost:8080/auth/register";

function reset() {
  useRegisterStore.setState({
    values: { fullname: "", phone: "", email: "", password: "", confirm: "" },
    invalid: {},
    status: null,
    loading: false,
  });
  window.history.replaceState({}, "", "/dang-ky");
}

beforeEach(reset);

describe("RegisterForm — hiển thị và validate", () => {
  it("hiển thị đủ 5 ô nhập và nút tạo tài khoản", () => {
    render(<RegisterForm />);

    expect(screen.getByLabelText("Họ và tên")).toBeInTheDocument();
    expect(screen.getByLabelText("Số điện thoại")).toBeInTheDocument();
    expect(screen.getByLabelText("Email")).toBeInTheDocument();
    expect(screen.getByLabelText("Mật khẩu")).toBeInTheDocument();
    expect(screen.getByLabelText("Xác nhận mật khẩu")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Tạo tài khoản" }),
    ).toBeInTheDocument();
  });

  it("gửi form rỗng: báo lỗi chung và focus ô họ tên", async () => {
    const user = userEvent.setup();
    render(<RegisterForm />);

    await user.click(screen.getByRole("button", { name: "Tạo tài khoản" }));

    expect(screen.getByRole("status")).toHaveTextContent(
      "Vui lòng kiểm tra lại thông tin đã nhập.",
    );
    expect(screen.getByLabelText("Họ và tên")).toHaveAttribute(
      "aria-invalid",
      "true",
    );
    expect(screen.getByLabelText("Họ và tên")).toHaveFocus();
  });

  it("mật khẩu xác nhận không khớp: báo lỗi riêng và focus ô xác nhận", async () => {
    const user = userEvent.setup();
    render(<RegisterForm />);

    await user.type(screen.getByLabelText("Mật khẩu"), "matkhau123");
    await user.type(screen.getByLabelText("Xác nhận mật khẩu"), "khac12345");
    await user.click(screen.getByRole("button", { name: "Tạo tài khoản" }));

    expect(screen.getByRole("status")).toHaveTextContent(
      "Mật khẩu xác nhận không khớp.",
    );
    expect(screen.getByLabelText("Xác nhận mật khẩu")).toHaveFocus();
    expect(screen.getByLabelText("Xác nhận mật khẩu")).toHaveAttribute(
      "aria-invalid",
      "true",
    );
  });
});

describe("RegisterForm — đăng ký thành công", () => {
  it("gọi API đăng ký và hiển thị thông báo thành công", async () => {
    server.use(
      http.post(REGISTER_URL, () =>
        jsonEnvelope({
          id: "u1",
          fullName: "Nguyễn Văn A",
          phone: "0912345678",
          email: "a@example.com",
          accountStatus: "PENDING",
          createdAt: "2026-01-01T00:00:00+07:00",
          authorities: ["CUSTOMER"],
        }),
      ),
    );
    const user = userEvent.setup();
    render(<RegisterForm />);

    await user.type(screen.getByLabelText("Họ và tên"), "Nguyễn Văn A");
    await user.type(screen.getByLabelText("Số điện thoại"), "0912345678");
    await user.type(screen.getByLabelText("Email"), "a@example.com");
    await user.type(screen.getByLabelText("Mật khẩu"), "matkhau123");
    await user.type(screen.getByLabelText("Xác nhận mật khẩu"), "matkhau123");
    await user.click(screen.getByRole("button", { name: "Tạo tài khoản" }));

    expect(await screen.findByRole("status")).toHaveTextContent(
      "Tạo tài khoản thành công! Vui lòng đăng nhập.",
    );
  });
});
