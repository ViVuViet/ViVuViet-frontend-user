import { describe, expect, it } from "vitest";

import {
  formatDateLabel,
  formatPrice,
  formatTime,
  formatTimeRange,
} from "../format";

describe("format — kết quả tìm chuyến", () => {
  it("formatPrice định dạng VND theo locale vi-VN", () => {
    expect(formatPrice(0)).toBe("0đ");
    expect(formatPrice(250000)).toBe("250.000đ");
    expect(formatPrice(1234567)).toBe("1.234.567đ");
  });

  it("formatTime kẹp trong ngày và pad 2 chữ số", () => {
    expect(formatTime(0)).toBe("00:00");
    expect(formatTime(90)).toBe("01:30");
    expect(formatTime(1439)).toBe("23:59");
    expect(formatTime(-10)).toBe("00:00");
    expect(formatTime(2000)).toBe("00:00");
  });

  it("formatDateLabel trả nhãn thứ + ngày/tháng/năm, rỗng khi dữ liệu xấu", () => {
    expect(formatDateLabel("2026-01-15")).toBe("T5, 15/01/2026");
    expect(formatDateLabel("2026-01-18")).toBe("CN, 18/01/2026");
    expect(formatDateLabel(null)).toBe("");
    expect(formatDateLabel("abc")).toBe("");
  });

  it("formatTimeRange xử lý các biên cả ngày / mở đầu / kết thúc", () => {
    expect(formatTimeRange(0, 1440)).toBe("Cả ngày");
    expect(formatTimeRange(0, 720)).toBe("Đến 12:00");
    expect(formatTimeRange(720, 1440)).toBe("Từ 12:00");
    expect(formatTimeRange(480, 1020)).toBe("08:00 – 17:00");
  });
});