import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { toISODate, validateBooking } from "../validators";

describe("validators — biên bổ sung", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-15T02:00:00+07:00"));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("toISODate pad đủ 2 chữ số cho tháng/ngày", () => {
    expect(toISODate(new Date(2026, 0, 1))).toBe("2026-01-01");
    expect(toISODate(new Date(2026, 8, 9))).toBe("2026-09-09");
  });

  it("ưu tiên lỗi điểm đi trước điểm đến khi cả hai rỗng", () => {
    expect(
      validateBooking({ origin: "", destination: "", date: "2026-02-01" })
        ?.field,
    ).toBe("origin");
  });

  it("điểm đi/đến chỉ khác khoảng trắng vẫn bị coi là trùng", () => {
    expect(
      validateBooking({
        origin: "Hà Nội",
        destination: "  Hà Nội  ",
        date: "2026-02-01",
      })?.field,
    ).toBe("destination");
  });

  it("hôm nay và tương lai xa đều hợp lệ", () => {
    expect(
      validateBooking({ origin: "A", destination: "B", date: "2026-01-15" }),
    ).toBeNull();
    expect(
      validateBooking({ origin: "A", destination: "B", date: "2027-12-31" }),
    ).toBeNull();
  });

  it("mọi chuỗi ngày không hợp lệ đều báo lỗi ở field date", () => {
    for (const date of [
      "abc",
      "  ",
      "2026/01/20",
      "20-01-2026",
      "2026-13-01",
      "2026-01-20T10:00",
    ]) {
      expect(
        validateBooking({ origin: "A", destination: "B", date })?.field,
      ).toBe("date");
    }
  });
});
