import { describe, expect, it } from "vitest";

import {
  formatClock,
  formatDayLabel,
  formatDuration,
  formatVnd,
  salesBadge,
  seatBadge,
} from "../format";

describe("format — chi tiết chuyến", () => {
  it("formatVnd định dạng VND theo locale", () => {
    expect(formatVnd(0)).toBe("0đ");
    expect(formatVnd(250000)).toBe("250.000đ");
    expect(formatVnd(-1000)).toBe("-1.000đ");
  });

  it("formatClock lấy giờ:phút local, trả --:-- với ISO hỏng", () => {
    expect(formatClock("2026-01-15T08:05:00+07:00")).toBe("08:05");
    expect(formatClock("abc")).toBe("--:--");
    expect(formatClock("")).toBe("--:--");
  });

  it("formatDayLabel gồm thứ + ngày/tháng, rỗng khi hỏng", () => {
    expect(formatDayLabel("2026-01-15T08:00:00+07:00")).toBe("Thứ Năm, 15/01");
    expect(formatDayLabel("abc")).toBe("");
  });

  it("formatDuration tính phút, kẹp không âm, rỗng khi hỏng", () => {
    expect(
      formatDuration("2026-01-15T08:00:00+07:00", "2026-01-15T10:15:00+07:00"),
    ).toBe("2h 15p");
    expect(
      formatDuration("2026-01-15T10:00:00+07:00", "2026-01-15T08:00:00+07:00"),
    ).toBe("0h 00p");
    expect(formatDuration("abc", "def")).toBe("");
  });

  it("salesBadge: OPEN xanh, PAUSED/khác cam", () => {
    expect(salesBadge("OPEN")).toEqual({ text: "Đang mở bán", tone: "green" });
    expect(salesBadge("PAUSED")).toEqual({
      text: "Tạm dừng bán",
      tone: "orange",
    });
    expect(salesBadge("CLOSED")).toEqual({
      text: "Đã đóng bán",
      tone: "orange",
    });
    expect(salesBadge("gì-đó")).toEqual({
      text: "Đã đóng bán",
      tone: "orange",
    });
  });

  it("seatBadge ưu tiên số ghế khi đang mở bán, ngược lại theo trạng thái bán", () => {
    expect(seatBadge("OPEN", null)).toEqual({
      text: "Đang mở bán",
      tone: "green",
    });
    expect(seatBadge("OPEN", 0)).toEqual({ text: "Hết ghế", tone: "orange" });
    expect(seatBadge("OPEN", 1)).toEqual({
      text: "Chỉ còn 1 ghế",
      tone: "orange",
    });
    expect(seatBadge("OPEN", 2)).toEqual({
      text: "Chỉ còn 2 ghế",
      tone: "orange",
    });
    expect(seatBadge("OPEN", 5)).toEqual({ text: "Còn 5 ghế", tone: "green" });
    expect(seatBadge("PAUSED", 5)).toEqual({
      text: "Tạm dừng bán",
      tone: "orange",
    });
  });

  it.fails(
    "BUG-CUS-07: seatBadge(OPEN, NaN) không được hiển thị 'Còn NaN ghế'",
    () => {
      expect(seatBadge("OPEN", Number.NaN).text).toBe("Đang mở bán");
    },
  );
});
