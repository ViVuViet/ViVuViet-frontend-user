import { describe, expect, it } from "vitest";

import { makeTrip } from "@/test/fixtures/trips";
import { toRide, withSeatAvailability } from "../to-ride";

describe("toRide — map chuyến sang thẻ hiển thị", () => {
  it("map đủ trường và tính giờ/thời lượng theo giờ local", () => {
    const ride = toRide(makeTrip());

    expect(ride.id).toBe("trip-1");
    expect(ride.time).toBe("08:00 – 14:00");
    expect(ride.duration).toBe("6g00p");
    expect(ride.pickup).toBe("Hà Nội");
    expect(ride.dropoff).toBe("Vinh");
    expect(ride.companyInitials).toBe("NN");
    expect(ride.price).toBe(250000);
    expect(ride.badgeText).toBe("Đang mở bán");
    expect(ride.badgeTone).toBe("green");
  });

  it("badge theo trạng thái mở bán, fallback OPEN khi trạng thái lạ", () => {
    expect(toRide(makeTrip({ salesStatus: "PAUSED" })).badgeText).toBe(
      "Tạm dừng bán",
    );
    expect(toRide(makeTrip({ salesStatus: "CLOSED" })).badgeText).toBe(
      "Đã đóng bán",
    );
    expect(
      toRide(makeTrip({ salesStatus: "UNKNOWN" as never })).badgeText,
    ).toBe("Đang mở bán");
  });

  it("dữ liệu thời gian xấu không làm vỡ thẻ", () => {
    const ride = toRide(
      makeTrip({ departureAt: "abc", expectedArrivalAt: "abc" }),
    );
    expect(ride.time).toBe("00:00 – 00:00");
    expect(ride.duration).toBe("");
  });

  it("toạ độ/tên hãng trống dùng fallback hợp lý", () => {
    const ride = toRide(makeTrip({ companyName: "   " }));
    expect(ride.companyInitials).toBe("VV");
    expect(toRide(makeTrip({ companyName: "Vietravel" })).companyInitials).toBe(
      "V",
    );
  });
});

describe("withSeatAvailability — badge số ghế", () => {
  const openRide = toRide(makeTrip());

  it("bỏ qua khi chưa có dữ liệu hoặc chuyến không mở bán", () => {
    expect(withSeatAvailability(openRide, null)).toBe(openRide);
    const paused = toRide(makeTrip({ salesStatus: "PAUSED" }));
    expect(withSeatAvailability(paused, 0)).toBe(paused);
  });

  it("hiển thị đúng theo biên số ghế", () => {
    expect(withSeatAvailability(openRide, 0)).toMatchObject({
      badgeText: "Hết ghế",
      badgeTone: "orange",
    });
    expect(withSeatAvailability(openRide, -1).badgeText).toBe("Hết ghế");
    expect(withSeatAvailability(openRide, 1)).toMatchObject({
      badgeText: "Chỉ còn 1 ghế",
      badgeTone: "orange",
    });
    expect(withSeatAvailability(openRide, 2)).toMatchObject({
      badgeText: "Chỉ còn 2 ghế",
      badgeTone: "orange",
    });
    expect(withSeatAvailability(openRide, 3)).toMatchObject({
      badgeText: "Còn 3 ghế",
      badgeTone: "green",
    });
  });
});