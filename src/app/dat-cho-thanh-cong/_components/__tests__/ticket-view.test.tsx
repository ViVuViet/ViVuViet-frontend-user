import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { makeBooking } from "@/test/fixtures/bookings";
import { TicketView } from "../ticket-view";

function renderView(overrides = {}) {
  const copyText = vi.fn();
  render(
    <TicketView
      booking={makeBooking(overrides)}
      liveRegion={<p role="status">live</p>}
      copyText={copyText}
    />,
  );
  return { copyText };
}

describe("TicketView — vé điện tử", () => {
  it("hiển thị tuyến, mã đặt chỗ, ghế, hãng và số tiền", () => {
    renderView();

    expect(
      screen.getByRole("heading", { name: "Hà Nội → Vinh" }),
    ).toBeInTheDocument();
    expect(screen.getByText("BK-1001")).toBeInTheDocument();
    expect(screen.getByText("A01")).toBeInTheDocument();
    expect(screen.getByText("Nhà xe Phương Nam")).toBeInTheDocument();
    expect(screen.getByText("250.000đ")).toBeInTheDocument();
  });

  it("hiển thị giờ đón/trả kèm địa chỉ", () => {
    renderView();
    expect(
      screen.getByText("08:00 · 12 Lê Lợi, Hà Nội"),
    ).toBeInTheDocument();
    expect(
      screen.getByText("14:00 · 45 Quang Trung, Vinh"),
    ).toBeInTheDocument();
  });

  it("bấm nút sao chép gọi copyText với mã đặt chỗ", async () => {
    const { copyText } = renderView();
    const user = userEvent.setup();

    await user.click(screen.getByRole("button", { name: "Sao chép mã đặt chỗ" }));
    expect(copyText).toHaveBeenCalledWith("BK-1001");
  });

  it("không có vé thì ô 'Số ghế' hiển thị dấu gạch, không lỗi", () => {
    renderView({ tickets: [] });
    expect(screen.getByText("—")).toBeInTheDocument();
  });

  it("số tiền không hợp lệ (NaN) không hiển thị 'NaNđ'", () => {
    renderView({ quotedTotalAmount: Number.NaN });
    expect(screen.getByText("0đ")).toBeInTheDocument();
    expect(screen.queryByText(/NaN/)).not.toBeInTheDocument();
  });
});
