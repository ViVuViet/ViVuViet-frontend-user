import { describe, expect, it } from "vitest";

import { formatClock, formatDayLabel, formatVnd } from "../format";

describe("format — vé đặt chỗ thành công", () => {
  it("formatVnd định dạng VND", () => {
    expect(formatVnd(0)).toBe("0đ");
    expect(formatVnd(1234567)).toBe("1.234.567đ");
  });

  it("formatClock lấy giờ local và --:-- khi ISO hỏng", () => {
    expect(formatClock("2026-01-15T08:05:00+07:00")).toBe("08:05");
    expect(formatClock("abc")).toBe("--:--");
    expect(formatClock("")).toBe("--:--");
  });

  it("formatDayLabel gồm thứ + ngày/tháng/năm, rỗng khi hỏng", () => {
    expect(formatDayLabel("2026-01-15T08:00:00+07:00")).toBe(
      "Thứ Năm, 15/01/2026",
    );
    expect(formatDayLabel("abc")).toBe("");
  });
});
