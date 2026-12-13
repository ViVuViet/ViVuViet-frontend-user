import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http } from "msw";
import { beforeEach, describe, expect, it } from "vitest";

import { STORAGE_KEYS } from "@/config/constants/storage";
import { setJSON } from "@/config/storage";
import { jsonEnvelope } from "@/test/helpers/api";
import { server } from "@/test/msw/server";
import { useBookingDetailStore } from "@/global-states/booking-detail-store";
import {
  PROFILE_DEFAULTS,
  useProfileStore,
} from "@/global-states/profile-store";
import { readSavedContact, useSessionStore } from "@/global-states/session-store";
import { SiteHeader } from "../site-header";

const LOGOUT_URL = "http://localhost:8080/auth/logout";

function renderHeader() {
  const client = new QueryClient({
    defaultOptions: { mutations: { retry: false } },
  });
  return render(
    <QueryClientProvider client={client}>
      <SiteHeader />
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  useSessionStore.setState({ user: null, ready: true, readyWithUser: false });
});

describe("SiteHeader — khách chưa đăng nhập", () => {
  it("hiển thị link đăng nhập", () => {
    renderHeader();
    expect(screen.getByRole("link", { name: "Đăng nhập" })).toHaveAttribute(
      "href",
      "/dang-nhap",
    );
  });

  it("mở/đóng menu di động bằng nút menu", async () => {
    const user = userEvent.setup();
    renderHeader();

    const toggle = screen.getByRole("button", { name: "Mở menu" });
    expect(toggle).toHaveAttribute("aria-expanded", "false");

    await user.click(toggle);
    expect(screen.getByRole("button", { name: "Đóng menu" })).toHaveAttribute(
      "aria-expanded",
      "true",
    );
    expect(
      screen.getAllByRole("link", { name: "Đặt chuyến ngay" }).length,
    ).toBeGreaterThan(0);
  });
});

describe("SiteHeader — người đã đăng nhập", () => {
  beforeEach(() => {
    useSessionStore.setState({
      user: { name: "Nguyễn Văn An", email: "an@example.com" },
      ready: true,
      readyWithUser: true,
    });
  });

  it("menu tài khoản mở ra hồ sơ và đăng xuất", async () => {
    const user = userEvent.setup();
    renderHeader();

    const menuBtn = screen.getByRole("button", { name: "Tài khoản" });
    expect(menuBtn).toHaveAttribute("aria-expanded", "false");

    await user.click(menuBtn);
    expect(menuBtn).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("link", { name: "Xem hồ sơ" })).toHaveAttribute(
      "href",
      "/ho-so",
    );

    await user.click(screen.getByRole("button", { name: "Đăng xuất" }));
    const dialog = screen.getByRole("dialog");
    expect(dialog).toHaveAccessibleName("Đăng xuất tài khoản?");
  });

  it("đóng hộp thoại đăng xuất bằng 'Ở lại'", async () => {
    const user = userEvent.setup();
    renderHeader();

    await user.click(screen.getByRole("button", { name: "Tài khoản" }));
    await user.click(screen.getByRole("button", { name: "Đăng xuất" }));
    await user.click(screen.getByRole("button", { name: "Ở lại" }));

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("xác nhận đăng xuất xoá PII hồ sơ, liên hệ đã lưu và đặt chỗ của phiên", async () => {
    server.use(http.post(LOGOUT_URL, () => jsonEnvelope(null)));
    setJSON(STORAGE_KEYS.savedContact, {
      name: "Nguyễn Văn A",
      phone: "0912345678",
    });
    useProfileStore.setState({
      values: { fullName: "Nguyễn Văn A", email: "a@x.com", phone: "0912345678" },
      ownerId: "u1",
      savedAt: 1,
    });
    useBookingDetailStore.setState({
      values: {
        name: "Nguyễn Văn A",
        phone: "0912345678",
        pickup: "12 Lê Lợi",
        dropoff: "45 Quang Trung",
      },
      selectedSeats: [{ id: "seat-1", seatCode: "A01" }],
    });

    const user = userEvent.setup();
    renderHeader();

    await user.click(screen.getByRole("button", { name: "Tài khoản" }));
    await user.click(screen.getByRole("button", { name: "Đăng xuất" }));
    const dialog = screen.getByRole("dialog");
    await user.click(within(dialog).getByRole("button", { name: "Đăng xuất" }));

    await waitFor(() =>
      expect(useProfileStore.getState().values).toEqual(PROFILE_DEFAULTS),
    );
    expect(useBookingDetailStore.getState().values.name).toBe("");
    expect(useBookingDetailStore.getState().selectedSeats).toEqual([]);
    expect(useSessionStore.getState().user).toBeNull();
    expect(readSavedContact()).toBeNull();
  });
});
