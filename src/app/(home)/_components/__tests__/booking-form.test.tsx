import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { push } from "next/navigation";
import { beforeEach, describe, expect, it } from "vitest";

import { useBookingFormStore } from "@/global-states/booking-form-store";
import { BookingForm } from "../booking-form";

function renderForm() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={client}>
      <BookingForm />
    </QueryClientProvider>,
  );
}


function reset() {
  useBookingFormStore.setState({
    origin: "",
    destination: "",
    originAreaId: null,
    destinationAreaId: null,
    date: null,
    invalidField: null,
    status: null,
    swapping: false,
    prefillId: 0,
  });
  (push as unknown as { mockClear: () => void }).mockClear();
}

beforeEach(reset);

describe("BookingForm — thao tác trên form", () => {
  it("nút đổi chiều hoán đổi điểm đi và điểm đến", async () => {
    useBookingFormStore.setState({ origin: "Hà Nội", destination: "Vinh" });
    const user = userEvent.setup();
    renderForm();

    await user.click(
      screen.getByRole("button", { name: "Đổi điểm đi và điểm đến" }),
    );

    expect(useBookingFormStore.getState().origin).toBe("Vinh");
    expect(useBookingFormStore.getState().destination).toBe("Hà Nội");
  });
});

describe("BookingForm — validate khi tìm chuyến", () => {
  it("thiếu điểm đi: báo lỗi và focus ô điểm đi", async () => {
    const user = userEvent.setup();
    renderForm();

    await user.click(screen.getByRole("button", { name: /Tìm chuyến xe/ }));

    expect(screen.getByRole("status")).toHaveTextContent(
      "Vui lòng nhập điểm đi.",
    );
    expect(screen.getByLabelText("Điểm đi")).toHaveFocus();
    expect(screen.getByLabelText("Điểm đi")).toHaveAttribute(
      "aria-invalid",
      "true",
    );
    expect(push).not.toHaveBeenCalled();
  });

  it("điểm đi trùng điểm đến: chặn và báo lỗi ở điểm đến", async () => {
    useBookingFormStore.setState({ origin: "Hà Nội", destination: " hà nội " });
    const user = userEvent.setup();
    renderForm();

    await user.click(screen.getByRole("button", { name: /Tìm chuyến xe/ }));

    expect(screen.getByRole("status")).toHaveTextContent(
      "Điểm đi và điểm đến cần khác nhau.",
    );
    expect(push).not.toHaveBeenCalled();
  });
});

describe("BookingForm — tìm kiếm hợp lệ", () => {
  it("điều hướng sang trang kết quả kèm tham số tìm kiếm", async () => {
    useBookingFormStore.setState({ origin: "Hà Nội", destination: "Vinh" });
    const user = userEvent.setup();
    renderForm();

    await user.click(screen.getByRole("button", { name: /Tìm chuyến xe/ }));

    expect(push).toHaveBeenCalledTimes(1);
    const target = (push as unknown as { mock: { calls: string[][] } }).mock
      .calls[0][0];
    expect(target).toMatch(/^\/ket-qua-tim-chuyen\?/);
    const params = new URLSearchParams(target.split("?")[1]);
    expect(params.get("from")).toBe("Hà Nội");
    expect(params.get("to")).toBe("Vinh");
    expect(params.get("date")).toBeTruthy();
  });
});
