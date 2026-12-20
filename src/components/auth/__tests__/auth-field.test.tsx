import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { IconMail } from "@/components/icons";
import { AuthField } from "../auth-field";
import { AuthStatus } from "../auth-status";

describe("AuthField — UI ô nhập dùng chung màn auth", () => {
  it("gắn label với input và hiển thị placeholder/hint", () => {
    render(
      <AuthField
        id="email"
        label="Email"
        icon={IconMail}
        value=""
        placeholder="email@vidu.com"
        hint={<span>Gợi ý</span>}
        onChange={() => {}}
      />,
    );

    expect(screen.getByLabelText("Email")).toHaveAttribute(
      "placeholder",
      "email@vidu.com",
    );
    expect(screen.getByText("Gợi ý")).toBeInTheDocument();
  });

  it("gõ chữ gọi onChange với giá trị mới", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    render(
      <AuthField
        id="email"
        label="Email"
        icon={IconMail}
        value=""
        onChange={onChange}
      />,
    );

    await user.type(screen.getByLabelText("Email"), "a@b.com");
    expect(onChange).toHaveBeenCalledTimes(7);
    expect(onChange).toHaveBeenLastCalledWith("m");
  });

  it("trạng thái lỗi có aria-invalid và vẫn giữ label", () => {
    render(
      <AuthField
        id="email"
        label="Email"
        icon={IconMail}
        value="sai"
        invalid
        onChange={() => {}}
      />,
    );

    expect(screen.getByLabelText("Email")).toHaveAttribute(
      "aria-invalid",
      "true",
    );
  });

  it("tự đánh dấu required cho input", () => {
    render(
      <AuthField
        id="email"
        label="Email"
        icon={IconMail}
        value=""
        onChange={() => {}}
      />,
    );

    expect(screen.getByLabelText("Email")).toBeRequired();
  });
});

describe("AuthStatus — thông báo trạng thái", () => {
  it("không render gì khi status null", () => {
    const { container } = render(<AuthStatus status={null} />);
    expect(container).toBeEmptyDOMElement();
  });

  it("hiển thị thông điệp trong vùng aria-live", () => {
    render(<AuthStatus status={{ type: "error", message: "Sai mật khẩu" }} />);

    const status = screen.getByRole("status");
    expect(status).toHaveAttribute("aria-live", "polite");
    expect(status).toHaveTextContent("Sai mật khẩu");
  });
});