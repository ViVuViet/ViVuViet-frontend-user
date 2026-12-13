import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import type { Ride } from "../../_utils/to-ride";
import { RideCard } from "../ride-card";

function makeRide(overrides: Partial<Ride> = {}): Ride {
  return {
    id: "ride-1",
    departureMin: 480,
    time: "08:00 – 11:00",
    duration: "3g00p",
    badgeText: "Đang mở bán",
    badgeTone: "green",
    salesStatus: "OPEN",
    pickup: "Hà Nội",
    dropoff: "Ninh Bình",
    companyName: "Nhà xe Phương Nam",
    companyInitials: "NP",
    avatarTone: "sky",
    routeName: "Hà Nội - Ninh Bình",
    routeCode: "HN-NB",
    tripCode: "VC-1001",
    price: 250000,
    ...overrides,
  };
}

describe("RideCard — hiển thị thông tin chuyến", () => {
  it("hiển thị giờ, badge, tuyến, hãng, mã chuyến, giá đã định dạng", () => {
    render(<RideCard ride={makeRide()} />);

    expect(screen.getByText("08:00 – 11:00")).toBeInTheDocument();
    expect(screen.getByText("Đang mở bán")).toBeInTheDocument();
    expect(screen.getByText("Nhà xe Phương Nam")).toBeInTheDocument();
    expect(screen.getByText("NP")).toBeInTheDocument();
    expect(screen.getByText(/Mã chuyến VC-1001/)).toBeInTheDocument();
    expect(screen.getByText("250.000đ")).toBeInTheDocument();
    expect(screen.getByText("/ ghế")).toBeInTheDocument();
  });

  it("nút 'Chọn chuyến' trỏ tới chi tiết đúng trip id (đã encode)", () => {
    render(<RideCard ride={makeRide({ id: "trip 9/1" })} />);

    expect(screen.getByRole("link", { name: "Chọn chuyến" })).toHaveAttribute(
      "href",
      "/chi-tiet-chuyen?trip=trip%209%2F1",
    );
  });

  it("giá không hợp lệ (NaN) không hiển thị 'NaNđ'", () => {
    render(<RideCard ride={makeRide({ price: Number.NaN })} />);
    expect(screen.getByText("0đ")).toBeInTheDocument();
    expect(screen.queryByText(/NaN/)).not.toBeInTheDocument();
  });

  it("badge theo tông cảnh báo khi tạm dừng bán", () => {
    render(
      <RideCard
        ride={makeRide({ badgeText: "Tạm dừng bán", badgeTone: "orange" })}
      />,
    );
    const badge = screen.getByText("Tạm dừng bán");
    expect(badge.className).toContain("badge--orange");
  });
});
