import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http } from "msw";
import { beforeEach, describe, expect, it } from "vitest";

import { makeBooking } from "@/test/fixtures/bookings";
import { jsonEnvelope } from "@/test/helpers/api";
import { server } from "@/test/msw/server";
import { useTripsStore } from "@/global-states/trips-store";
import { CancelModal } from "../cancel-modal";
import { makeTrip, resetTripsStore } from "./fixtures";

const CANCEL_URL = "http://localhost:8080/me/bookings/b1/cancel";

/* Mở hộp thoại hủy cho chuyến "b1" đang ở trong tab sắp tới. */
function openForB1() {
  useTripsStore.setState({
    trips: [makeTrip({ id: "b1", code: "BK-b1", route: "Vinh" })],
    cancelTargetId: "b1",
  });
}

beforeEach(() => {
  resetTripsStore();
});

describe("CancelModal — hiển thị", () => {
  it("không render khi chưa chọn chuyến nào", () => {
    render(<CancelModal />);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("hiển thị mã đặt chỗ và tuyến của chuyến mục tiêu", () => {
    openForB1();
    render(<CancelModal />);

    const dialog = screen.getByRole("dialog");
    expect(dialog).toHaveAccessibleName("Hủy chuyến này?");
    expect(screen.getByText("BK-b1")).toBeInTheDocument();
    expect(screen.getByText(/tuyến Vinh/)).toBeInTheDocument();
  });

  it("hiển thị lỗi thao tác bằng role alert", () => {
    openForB1();
    useTripsStore.setState({ actionError: "Không hủy được vé." });
    render(<CancelModal />);

    expect(screen.getByRole("alert")).toHaveTextContent("Không hủy được vé.");
  });

  it("khoá cuộn nền khi mở", () => {
    openForB1();
    render(<CancelModal />);
    expect(document.body.style.overflow).toBe("hidden");
  });
});

describe("CancelModal — tương tác", () => {
  it("bấm 'Giữ vé' đóng hộp thoại", async () => {
    openForB1();
    const user = userEvent.setup();
    render(<CancelModal />);

    await user.click(screen.getByRole("button", { name: "Giữ vé" }));

    expect(useTripsStore.getState().cancelTargetId).toBeNull();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("Escape đóng hộp thoại", async () => {
    openForB1();
    const user = userEvent.setup();
    render(<CancelModal />);

    await user.keyboard("{Escape}");

    expect(useTripsStore.getState().cancelTargetId).toBeNull();
  });

  it("đang xử lý thì đổi nhãn, báo bận và không phát sinh yêu cầu/không đóng", async () => {
    openForB1();
    let calls = 0;
    server.use(
      http.post(CANCEL_URL, () => {
        calls += 1;
        return jsonEnvelope(makeBooking({ id: "b1", status: "CANCELLED" }));
      }),
    );
    useTripsStore.setState({ cancelProcessing: true });
    const user = userEvent.setup();
    render(<CancelModal />);

    const button = screen.getByRole("button", { name: "Đang xử lý..." });
    expect(button).toHaveAttribute("aria-busy", "true");

    // Bấm lại nút trong lúc đang xử lý không gọi thêm API (guard double-submit).
    await user.click(button);
    expect(calls).toBe(0);

    // Bấm nền vẫn không đóng hộp thoại khi đang xử lý.
    const overlay = document.querySelector('[aria-hidden="true"]');
    await user.click(overlay as Element);
    expect(useTripsStore.getState().cancelTargetId).toBe("b1");
  });

  it("xác nhận hủy thành công: cập nhật chuyến sang đã hủy và đóng hộp thoại", async () => {
    openForB1();
    server.use(
      http.post(CANCEL_URL, () =>
        jsonEnvelope(
          makeBooking({
            id: "b1",
            bookingCode: "BK-b1",
            status: "CANCELLED",
          }),
        ),
      ),
    );
    const user = userEvent.setup();
    render(<CancelModal />);

    await user.click(screen.getByRole("button", { name: "Xác nhận hủy" }));

    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
    );
    const trip = useTripsStore.getState().trips.find((t) => t.id === "b1");
    expect(trip?.status).toBe("canceled");
    expect(useTripsStore.getState().actionError).toBeNull();
  });

  it("xác nhận hủy thất bại: hiển thị thông báo lỗi và giữ hộp thoại", async () => {
    openForB1();
    server.use(
      http.post(CANCEL_URL, () =>
        jsonEnvelope(null, 4001, "Không thể hủy vé đã hoàn thành."),
      ),
    );
    const user = userEvent.setup();
    render(<CancelModal />);

    await user.click(screen.getByRole("button", { name: "Xác nhận hủy" }));

    expect(
      await screen.findByRole("alert"),
    ).toHaveTextContent("Không thể hủy vé đã hoàn thành.");
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });
});
