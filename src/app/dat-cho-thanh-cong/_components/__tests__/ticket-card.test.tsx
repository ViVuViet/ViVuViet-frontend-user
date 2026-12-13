import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { holder } = vi.hoisted(() => ({
  holder: { current: new URLSearchParams() },
}));

vi.mock("next/navigation", () => ({
  useSearchParams: () => holder.current,
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    prefetch: vi.fn(),
    back: vi.fn(),
    refresh: vi.fn(),
  }),
  usePathname: () => "/dat-cho-thanh-cong",
  useParams: () => ({}),
}));

import { makeBooking } from "@/test/fixtures/bookings";
import { jsonEnvelope } from "@/test/helpers/api";
import { server } from "@/test/msw/server";
import { TicketCard } from "../ticket-card";

const BOOKING_URL = "http://localhost:8080/me/bookings/bk-1";

function renderCard() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={client}>
      <TicketCard />
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  holder.current = new URLSearchParams();
});

describe("TicketCard — các trạng thái", () => {
  it("chưa có ?booking= thì mời mở danh sách chuyến", () => {
    renderCard();

    expect(screen.getByText("Chưa có thông tin vé")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Xem Chuyến của tôi" }),
    ).toHaveAttribute("href", "/chuyen-cua-toi");
  });

  it("tải thành công thì hiển thị vé điện tử của đúng đặt chỗ", async () => {
    holder.current = new URLSearchParams({ booking: "bk-1" });
    server.use(http.get(BOOKING_URL, () => jsonEnvelope(makeBooking())));

    renderCard();

    expect(
      await screen.findByRole("heading", { name: "Hà Nội → Vinh" }),
    ).toBeInTheDocument();
    expect(screen.getByText("BK-1001")).toBeInTheDocument();
  });

  it("tải lỗi thì hiển thị thông báo và nút thử lại", async () => {
    holder.current = new URLSearchParams({ booking: "bk-1" });
    server.use(
      http.get(BOOKING_URL, () =>
        HttpResponse.json(
          { code: 500, message: "Lỗi hệ thống", wsResponse: null },
          { status: 500 },
        ),
      ),
    );

    renderCard();

    expect(await screen.findByText("Không tải được vé")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Thử lại" })).toBeInTheDocument();
  });
});
