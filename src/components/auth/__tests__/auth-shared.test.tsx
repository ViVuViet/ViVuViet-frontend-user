import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { IconShield } from "@/components/icons";
import { AuthPasswordField } from "../auth-password-field";
import { AuthSubmitButton } from "../auth-submit-button";
import { AuthSwitchLink } from "../auth-switch-link";

describe("AuthPasswordField", () => {
  it("ẩn mật khẩu mặc định và hiện khi bấm toggle", async () => {
    const user = userEvent.setup();
    render(
      <AuthPasswordField
        id="password"
        label="Mật khẩu"
        icon={IconShield}
        value=""
        onChange={() => {}}
      />,
    );

    expect(screen.getByLabelText("Mật khẩu")).toHaveAttribute(
      "type",
      "password",
    );

    await user.click(screen.getByRole("button", { name: "Hiện mật khẩu" }));
    expect(screen.getByLabelText("Mật khẩu")).toHaveAttribute("type", "text");
    expect(screen.getByRole("button", { name: "Ẩn mật khẩu" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });

  it("gõ chữ gọi onChange với giá trị mới", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <AuthPasswordField
        id="password"
        label="Mật khẩu"
        icon={IconShield}
        value=""
        onChange={onChange}
      />,
    );

    await user.type(screen.getByLabelText("Mật khẩu"), "abc");
    expect(onChange).toHaveBeenLastCalledWith("c");
  });
});

describe("AuthSubmitButton", () => {
  it("bình thường thì bấm được", () => {
    render(
      <AuthSubmitButton loading={false}>Đăng nhập</AuthSubmitButton>,
    );
    expect(screen.getByRole("button", { name: "Đăng nhập" })).toBeEnabled();
  });

  it("đang tải thì bị khoá và báo bận", () => {
    render(
      <AuthSubmitButton loading>Đăng nhập</AuthSubmitButton>,
    );
    const button = screen.getByRole("button", { name: "Đăng nhập" });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute("aria-busy", "true");
  });
});

describe("AuthSwitchLink", () => {
  it("target login: dẫn sang trang đăng nhập", () => {
    render(<AuthSwitchLink target="login" />);
    expect(screen.getByRole("link", { name: "Đăng nhập" })).toHaveAttribute(
      "href",
      "/dang-nhap",
    );
  });

  it("target register: dẫn sang trang đăng ký", () => {
    render(<AuthSwitchLink target="register" />);
    expect(screen.getByRole("link", { name: "Đăng ký ngay" })).toHaveAttribute(
      "href",
      "/dang-ky",
    );
  });
});
