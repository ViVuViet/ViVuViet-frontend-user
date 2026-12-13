import { render, screen } from "@testing-library/react";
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
  usePathname: () => "/ket-qua-tim-chuyen",
  useParams: () => ({}),
}));

import { SearchSummary } from "../search-summary";

beforeEach(() => {
  holder.current = new URLSearchParams();
});

describe("SearchSummary — tóm tắt tìm kiếm", () => {
  it("không có tham số thì dùng tuyến mặc định và ẩn ngày", () => {
    render(<SearchSummary />);

    expect(screen.getByText(/Hà Nội → Ninh Bình/)).toBeInTheDocument();
    expect(screen.queryByText(/T\d, \d{2}\/\d{2}\/\d{4}/)).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Sửa tìm kiếm" })).toHaveAttribute(
      "href",
      "/#dat-xe",
    );
  });

  it("hiển thị tuyến và nhãn ngày theo tham số tìm kiếm", () => {
    holder.current = new URLSearchParams({
      from: "Hà Nội",
      to: "Vinh",
      date: "2026-01-15",
    });

    render(<SearchSummary />);

    expect(screen.getByText(/Hà Nội → Vinh/)).toBeInTheDocument();
    expect(screen.getByText("T5, 15/01/2026")).toBeInTheDocument();
  });

  it("ngày không hợp lệ thì ẩn nhãn ngày (không hiển thị 'Invalid Date')", () => {
    holder.current = new URLSearchParams({ date: "2026-02-30" });

    render(<SearchSummary />);

    expect(screen.queryByText(/2026-02-30/)).not.toBeInTheDocument();
    expect(screen.queryByText(/Invalid Date/i)).not.toBeInTheDocument();
  });
});
