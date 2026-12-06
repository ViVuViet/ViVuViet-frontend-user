import { describe, expect, it } from "vitest";

import { makeTrip } from "@/test/fixtures/trips";

import { toRide, withSeatAvailability } from "../to-ride";

const TONES = ["sky", "orange", "green", "navy"];

describe("toRide — biên bổ sung", () => {
  it("avatarTone ổn định theo id và luôn nằm trong bộ 4 tông", () => {
    const tone = toRide(makeTrip({ id: "trip-1" })).avatarTone;
    expect(toRide(makeTrip({ id: "trip-1" })).avatarTone).toBe(tone);
    expect(TONES).toContain(tone);
    for (const id of ["", "a", "xyz", "chuyến-2026"]) {
      expect(TONES).toContain(toRide(makeTrip({ id })).avatarTone);
    }
  });

  it("thời lượng kẹp không âm khi giờ đến trước giờ đi", () => {
    const ride = toRide(
      makeTrip({
        departureAt: "2026-01-15T14:00:00+07:00",
        expectedArrivalAt: "2026-01-15T08:00:00+07:00",
      }),
    );
    expect(ride.duration).toBe("0g00p");
  });

  it("giá vé giữ nguyên số từ API", () => {
    expect(toRide(makeTrip({ baseFareAmount: 0 })).price).toBe(0);
    expect(toRide(makeTrip({ baseFareAmount: 999999 })).price).toBe(999999);
  });

  it("tên hãng chỉ khoảng trắng ⇒ fallback VV", () => {
    expect(toRide(makeTrip({ companyName: "   " })).companyInitials).toBe("VV");
  });
});

describe("withSeatAvailability — biên số ghế", () => {
  it("bỏ qua khi chưa có dữ liệu hoặc chuyến không mở bán", () => {
    const openRide = toRide(makeTrip());
    expect(withSeatAvailability(openRide, null)).toBe(openRide);
    expect(withSeatAvailability(openRide, 0).badgeText).toBe("Hết ghế");
    const paused = toRide(makeTrip({ salesStatus: "PAUSED" }));
    expect(withSeatAvailability(paused, 3)).toBe(paused);
  });

  it.fails(
    "BUG-CUS-07: withSeatAvailability(ride, NaN) không được hiển thị 'Còn NaN ghế'",
    () => {
      const ride = toRide(makeTrip());
      expect(withSeatAvailability(ride, Number.NaN).badgeText).toBe(
        "Đang mở bán",
      );
    },
  );
});
