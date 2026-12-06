import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { ConfirmModal } from "../confirm-modal";

function setup(overrides: Partial<Parameters<typeof ConfirmModal>[0]> = {}) {
  const onConfirm = vi.fn();
  const onClose = vi.fn();
  const user = userEvent.setup();

  const view = render(
    <ConfirmModal
      open
      title="Hủy đặt chỗ?"
      description="Ghế sẽ được giải phóng cho người khác."
      confirmLabel="Hủy đặt chỗ"
      cancelLabel="Giữ lại"
      onConfirm={onConfirm}
      onClose={onClose}
      {...overrides}
    />,
  );

  return { user, onConfirm, onClose, ...view };
}

describe("ConfirmModal — UI hộp thoại xác nhận", () => {
  it("không render khi open=false", () => {
    render(
      <ConfirmModal
        open={false}
        title="T"
        description="D"
        confirmLabel="OK"
        cancelLabel="Hủy"
        onConfirm={() => {}}
        onClose={() => {}}
      />,
    );

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("render portal với aria-labelledby/describedby và nội dung", () => {
    setup();

    const dialog = screen.getByRole("dialog");
    expect(dialog).toHaveAttribute("aria-modal", "true");
    expect(dialog).toHaveAccessibleName("Hủy đặt chỗ?");
    expect(dialog).toHaveAccessibleDescription(
      "Ghế sẽ được giải phóng cho người khác.",
    );
  });

  it("bấm xác nhận/hủy/đóng gọi đúng callback", async () => {
    const { user, onConfirm, onClose } = setup();

    await user.click(screen.getByRole("button", { name: "Hủy đặt chỗ" }));
    expect(onConfirm).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole("button", { name: "Giữ lại" }));
    expect(onClose).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole("button", { name: "Đóng hộp thoại" }));
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it("đóng bằng Escape và click nền khi không loading", async () => {
    const { user, onClose } = setup();

    await user.keyboard("{Escape}");
    expect(onClose).toHaveBeenCalledTimes(1);

    const overlay = document.querySelector('[aria-hidden="true"]');
    expect(overlay).not.toBeNull();
    await user.click(overlay as Element);
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it("khoá thao tác khi loading: nút disabled, Escape/nền không đóng", async () => {
    const { user, onClose } = setup({ loading: true });

    expect(screen.getByRole("button", { name: "Hủy đặt chỗ" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Giữ lại" })).toBeDisabled();
    expect(
      screen.getByRole("button", { name: "Đóng hộp thoại" }),
    ).toBeDisabled();

    await user.keyboard("{Escape}");
    const overlay = document.querySelector('[aria-hidden="true"]');
    await user.click(overlay as Element);
    expect(onClose).not.toHaveBeenCalled();
  });

  it("hiển thị lỗi trong hộp thoại bằng role alert", () => {
    setup({ error: "Không thể hủy, thử lại." });
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Không thể hủy, thử lại.",
    );
  });

  it("khoá cuộn nền khi mở và trả lại khi đóng", () => {
    const { rerender } = render(
      <ConfirmModal
        open
        title="T"
        description="D"
        confirmLabel="OK"
        cancelLabel="Hủy"
        onConfirm={() => {}}
        onClose={() => {}}
      />,
    );
    expect(document.body.style.overflow).toBe("hidden");

    rerender(
      <ConfirmModal
        open={false}
        title="T"
        description="D"
        confirmLabel="OK"
        cancelLabel="Hủy"
        onConfirm={() => {}}
        onClose={() => {}}
      />,
    );
    expect(document.body.style.overflow).toBe("");
  });
});