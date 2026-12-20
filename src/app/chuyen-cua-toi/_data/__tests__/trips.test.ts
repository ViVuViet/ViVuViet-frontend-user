import { describe, expect, it } from "vitest";

import { formatTripPrice } from "../trips";

describe("formatTripPrice", () => {
  it("định dạng số bình thường theo vi-VN", () => {
    expect(formatTripPrice(250000)).toBe("250.000đ");
    expect(formatTripPrice(0)).toBe("0đ");
  });

  it("kẹp NaN/Infinity/undefined/null về 0đ thay vì vỡ danh sách", () => {
    expect(formatTripPrice(Number.NaN)).toBe("0đ");
    expect(formatTripPrice(Number.POSITIVE_INFINITY)).toBe("0đ");
    expect(formatTripPrice(Number.NEGATIVE_INFINITY)).toBe("0đ");
    expect(formatTripPrice(undefined as unknown as number)).toBe("0đ");
    expect(formatTripPrice(null as unknown as number)).toBe("0đ");
  });
});
