import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http } from "msw";
import { beforeEach, describe, expect, it } from "vitest";

import { jsonEnvelope } from "@/test/helpers/api";
import { server } from "@/test/msw/server";
import {
  PROFILE_DEFAULTS,
  useProfileStore,
} from "@/global-states/profile-store";
import { ProfileForm } from "../profile-form";

const PROFILE_URL = "http://localhost:8080/me/profile";

function reset() {
  useProfileStore.setState({
    values: { ...PROFILE_DEFAULTS },
    saved: { ...PROFILE_DEFAULTS },
    saving: false,
    savedAt: 0,
    invalidFields: {},
    status: null,
  });
}

beforeEach(reset);

describe("ProfileForm — trạng thái và ràng buộc", () => {
  it("nút Lưu bị khoá khi chưa có thay đổi, mở khoá sau khi sửa", async () => {
    const user = userEvent.setup();
    render(<ProfileForm />);

    const save = screen.getByRole("button", { name: /Lưu thay đổi/ });
    expect(save).toBeDisabled();

    await user.type(screen.getByLabelText("Họ và tên"), "Nguyễn Văn A");
    expect(save).toBeEnabled();
  });

  it("trường số điện thoại là chỉ đọc (đã xác thực)", () => {
    render(<ProfileForm />);
    expect(screen.getByLabelText("Số điện thoại")).toHaveAttribute("readonly");
  });

  it("blur ô họ tên rỗng đánh dấu lỗi ngay", async () => {
    const user = userEvent.setup();
    render(<ProfileForm />);

    const name = screen.getByLabelText("Họ và tên");
    await user.click(name);
    await user.tab();

    expect(name).toHaveAttribute("aria-invalid", "true");
  });

  it("gửi dữ liệu sai: hiển thị lỗi và focus ô lỗi đầu tiên", async () => {
    const user = userEvent.setup();
    render(<ProfileForm />);

    await user.type(screen.getByLabelText("Họ và tên"), "A");
    await user.type(screen.getByLabelText("Email"), "sai-dinh-dang");
    await user.click(screen.getByRole("button", { name: /Lưu thay đổi/ }));

    expect(screen.getByRole("status")).toHaveTextContent(
      "Họ và tên tối thiểu 2 ký tự.",
    );
    expect(screen.getByLabelText("Họ và tên")).toHaveFocus();
  });

  it("lưu thành công: hiển thị thông báo, đồng bộ saved và khoá lại nút Lưu", async () => {
    server.use(
      http.patch(PROFILE_URL, () =>
        jsonEnvelope({
          id: "u1",
          fullName: "Nguyễn Văn A",
          email: "a@example.com",
          phone: "0912345678",
          accountStatus: "ACTIVE",
          phoneVerifiedAt: null,
          createdAt: "2026-01-01T00:00:00+07:00",
          updatedAt: "2026-01-01T00:00:00+07:00",
        }),
      ),
    );
    const user = userEvent.setup();
    render(<ProfileForm />);

    await user.type(screen.getByLabelText("Họ và tên"), "Nguyễn Văn A");
    await user.type(screen.getByLabelText("Email"), "a@example.com");
    await user.click(screen.getByRole("button", { name: /Lưu thay đổi/ }));

    expect(await screen.findByRole("status")).toHaveTextContent(
      "Đã lưu hồ sơ của bạn",
    );
    expect(screen.getByRole("button", { name: /Lưu thay đổi/ })).toBeDisabled();
  });

  it("nút Hoàn tác khôi phục giá trị đã lưu", async () => {
    useProfileStore.setState({
      values: { fullName: "Tên mới", email: "moi@example.com", phone: "0900000000" },
      saved: { fullName: "Tên cũ", email: "cu@example.com", phone: "0900000000" },
    });
    const user = userEvent.setup();
    render(<ProfileForm />);

    await user.click(screen.getByRole("button", { name: "Hoàn tác" }));

    expect(screen.getByLabelText("Họ và tên")).toHaveValue("Tên cũ");
    expect(screen.getByRole("status")).toHaveTextContent("Đã hoàn tác");
  });
});
