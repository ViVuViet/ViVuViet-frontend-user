import { act, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { push } from "next/navigation";
import { StrictMode } from "react";
import { beforeEach, describe, expect, it } from "vitest";

import { STORAGE_KEYS } from "@/config/constants/storage";
import { setJSON } from "@/config/storage";
import { useBookingDetailStore } from "@/global-states/booking-detail-store";
import { useSessionStore } from "@/global-states/session-store";
import { BookingPanel } from "../booking-panel";

function resetStore() {
  useBookingDetailStore.setState({
    tripId: null,
    selectedSeats: [],
    values: { name: "", phone: "", pickup: "", dropoff: "" },
    agree: false,
    invalid: {},
    status: null,
    submitting: false,
    totalLoading: false,
    pendingBookingId: null,
    confirming: false,
    confirmError: null,
  });
  useSessionStore.setState({ user: null, ready: false, readyWithUser: false });
  (push as unknown as { mockClear: () => void }).mockClear();
  window.history.replaceState({}, "", "/chi-tiet-chuyen");
}

beforeEach(resetStore);

describe("BookingPanel — hiển thị", () => {
  it("hiển thị 4 trường thông tin người đi, ô đồng ý điều khoản và nút đặt chỗ", () => {
    render(<BookingPanel pricePerSeat={250000} />);

    expect(screen.getByLabelText("Họ và tên")).toBeInTheDocument();
    expect(screen.getByLabelText("SĐT nhận vé")).toBeInTheDocument();
    expect(screen.getByLabelText("Điểm đón")).toBeInTheDocument();
    expect(screen.getByLabelText("Điểm trả")).toBeInTheDocument();
    expect(screen.getByLabelText(/đồng ý/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Đặt chỗ/ })).toBeInTheDocument();
  });

  it("tổng tạm tính bằng số ghế đã chọn nhân giá mỗi ghế", () => {
    useBookingDetailStore.setState({
      selectedSeats: [
        { id: "s1", seatCode: "A01" },
        { id: "s2", seatCode: "A02" },
      ],
    });
    render(<BookingPanel pricePerSeat={250000} />);

    expect(document.getElementById("priceTotalValue")).toHaveTextContent(
      "500.000đ",
    );
  });

  it("điền sẵn tên/SĐT từ phiên đăng nhập", async () => {
    useSessionStore.setState({
      user: { name: "Trần B", phone: "0987654321" },
    });
    render(<BookingPanel pricePerSeat={250000} />);

    expect(await screen.findByDisplayValue("Trần B")).toBeInTheDocument();
    expect(screen.getByDisplayValue("0987654321")).toBeInTheDocument();
  });

  it("điền sẵn liên hệ /me đã lưu dù phiên chưa đồng bộ xong", async () => {
    setJSON(STORAGE_KEYS.savedContact, {
      name: "Lê Thị C",
      phone: "0911222333",
    });
    render(<BookingPanel pricePerSeat={250000} />);

    expect(await screen.findByDisplayValue("Lê Thị C")).toBeInTheDocument();
    expect(screen.getByDisplayValue("0911222333")).toBeInTheDocument();
  });

  it("không ghi đè tên/SĐT người dùng đã nhập khi /me trả về sau đó", async () => {
    useBookingDetailStore.setState({
      values: {
        name: "Người Dùng Tự Nhập",
        phone: "0909090909",
        pickup: "",
        dropoff: "",
      },
    });
    const { rerender } = render(<BookingPanel pricePerSeat={250000} />);

    act(() => {
      useSessionStore.setState({
        user: { name: "Tên Từ /me", phone: "0912345678" },
      });
    });
    rerender(<BookingPanel pricePerSeat={250000} />);

    expect(screen.getByLabelText("Họ và tên")).toHaveValue(
      "Người Dùng Tự Nhập",
    );
    expect(screen.getByLabelText("SĐT nhận vé")).toHaveValue("0909090909");
  });

  it("StrictMode chạy lại effect vẫn giữ tên/SĐT điền sẵn (không bị cleanup xoá)", async () => {
    useSessionStore.setState({
      user: { name: "Trần B", phone: "0987654321" },
    });
    render(
      <StrictMode>
        <BookingPanel pricePerSeat={250000} />
      </StrictMode>,
    );

    expect(await screen.findByDisplayValue("Trần B")).toBeInTheDocument();
    expect(screen.getByDisplayValue("0987654321")).toBeInTheDocument();
  });

  it("phiên hết hạn khi đang mở màn → xoá tên/SĐT đã điền và liên hệ đã lưu", async () => {
    useSessionStore.setState({
      user: { name: "Trần B", phone: "0987654321" },
    });
    render(<BookingPanel pricePerSeat={250000} />);

    expect(await screen.findByDisplayValue("Trần B")).toBeInTheDocument();

    act(() => useSessionStore.getState().clearSession());

    await waitFor(() =>
      expect(screen.getByLabelText("Họ và tên")).toHaveValue(""),
    );
    expect(screen.getByLabelText("SĐT nhận vé")).toHaveValue("");
  });
});

describe("BookingPanel — validate khi gửi", () => {
  it("gửi thiếu dữ liệu hiện khối lỗi kèm danh sách việc cần làm", async () => {
    const user = userEvent.setup();
    render(<BookingPanel pricePerSeat={250000} />);

    await user.click(screen.getByRole("button", { name: /Đặt chỗ/ }));

    const status = screen.getByRole("status");
    expect(status).toHaveTextContent("Đặt chỗ chưa hoàn tất — bạn cần:");
    expect(
      within(status).getByRole("link", { name: "Chọn ít nhất một ghế trống" }),
    ).toBeInTheDocument();
    expect(
      within(status).getByRole("link", { name: "Nhập họ và tên" }),
    ).toBeInTheDocument();
    expect(screen.getByLabelText("Họ và tên")).toHaveAttribute(
      "aria-invalid",
      "true",
    );
  });

  it("gửi hợp lệ nhưng chưa đăng nhập thì điều hướng sang màn đăng nhập kèm next", async () => {
    window.history.replaceState({}, "", "/chi-tiet-chuyen?trip=trip-1");
    useBookingDetailStore.setState({
      tripId: "trip-1",
      selectedSeats: [{ id: "s1", seatCode: "A01" }],
      values: {
        name: "Nguyễn Văn A",
        phone: "0912345678",
        pickup: "12 Lê Lợi, Hà Nội",
        dropoff: "45 Quang Trung, Vinh",
      },
      agree: true,
    });
    const user = userEvent.setup();
    render(<BookingPanel pricePerSeat={250000} />);

    await user.click(screen.getByRole("button", { name: /Đặt chỗ/ }));

    expect(push).toHaveBeenCalledTimes(1);
    const target = (push as unknown as { mock: { calls: string[][] } }).mock
      .calls[0][0];
    expect(target).toContain("/dang-nhap?next=");
    expect(decodeURIComponent(target)).toContain(
      "/chi-tiet-chuyen?trip=trip-1",
    );
  });
});
