import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { DatePicker } from "../date-picker";

function openPicker(value = "") {
  const onChange = vi.fn();
  const user = userEvent.setup();
  render(<DatePicker id="travelDate" value={value} onChange={onChange} />);
  return { onChange, user };
}

describe("DatePicker — hiển thị", () => {
  it("chưa chọn ngày thì hiện placeholder", () => {
    openPicker();
    expect(screen.getByRole("combobox")).toHaveTextContent("Chọn ngày");
  });

  it("có giá trị thì hiển thị theo định dạng dd/mm/yyyy", () => {
    openPicker("2026-01-15");
    expect(screen.getByText("15/01/2026")).toBeInTheDocument();
    expect(screen.getByRole("combobox")).toHaveAttribute(
      "aria-expanded",
      "false",
    );
  });
});

describe("DatePicker — mở và chọn", () => {
  it("mở panel lịch, đánh dấu ngày đang chọn và chọn ngày khác", async () => {
    const { onChange, user } = openPicker("2026-01-15");

    await user.click(screen.getByRole("combobox"));
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(document.querySelector('[data-date="2026-01-15"]')).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    await user.click(
      document.querySelector('[data-date="2026-01-20"]') as Element,
    );
    expect(onChange).toHaveBeenCalledWith("2026-01-20");
  });

  it("chặn ngày trước mốc min, cho phép ngày hợp lệ", async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(
      <DatePicker
        id="d"
        value="2026-01-15"
        min="2026-01-10"
        onChange={onChange}
      />,
    );

    await user.click(screen.getByRole("combobox"));

    expect(document.querySelector('[data-date="2026-01-05"]')).toBeDisabled();
    expect(document.querySelector('[data-date="2026-01-12"]')).not.toBeDisabled();
  });

  it("nút 'Xóa' trả về chuỗi rỗng khi clearable", async () => {
    const { onChange, user } = openPicker("2026-01-15");

    await user.click(screen.getByRole("combobox"));
    await user.click(screen.getByRole("button", { name: "Xóa" }));

    expect(onChange).toHaveBeenCalledWith("");
  });

  it("nút 'Hôm nay' chọn ngày hiện tại", async () => {
    const { onChange, user } = openPicker("2026-01-15");

    await user.click(screen.getByRole("combobox"));
    await user.click(screen.getByRole("button", { name: "Hôm nay" }));

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange.mock.calls[0][0]).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});
