import { describe, expect, it } from "vitest";

import {
  formatDateLabel,
  formatPrice,
  formatTime,
  formatTimeRange,
} from "../format";

/*
 * Biên bổ sung cho các hàm định dạng màn kết quả tìm chuyến: số âm/lớn,
 * NaN/Infinity, ngày không tồn tại trên lịch (JS tự cuộn).
 */
describe("format (kết quả tìm chuyến) — biên dữ liệu xấu", () => {
  it("formatPrice định dạng số âm và số lớn theo locale vi-VN", () => {
    expect(formatPrice(-250000)).toBe("-250.000đ");
    expect(formatPrice(1_000_000_000)).toBe("1.000.000.000đ");
  });

  it("formatTime kẹp giá trị ngoài [0,1440] (1441/Infinity ⇒ 00:00)", () => {
    expect(formatTime(1440)).toBe("00:00");
    expect(formatTime(1441)).toBe("00:00");
    expect(formatTime(Number.POSITIVE_INFINITY)).toBe("00:00");
  });

  it("formatTime không làm tròn số phút lẻ (tài liệu hoá hành vi)", () => {
    expect(formatTime(90.5)).toBe("01:30.5");
  });

  it.fails(
    "BUG-CUS-04: formatTime(NaN) phải kẹp về 00:00 thay vì 'NaN:NaN'",
    () => {
      expect(formatTime(Number.NaN)).toBe("00:00");
    },
  );

  it.fails(
    "BUG-CUS-04: formatTimeRange(NaN, 720) phải tránh lộ 'NaN:NaN'",
    () => {
      expect(formatTimeRange(Number.NaN, 720)).toBe("00:00 – 12:00");
    },
  );

  it.fails(
    "BUG-CUS-06: formatPrice(NaN) không được trả 'NaNđ'",
    () => {
      expect(formatPrice(Number.NaN)).toBe("0đ");
    },
  );

  it.fails(
    "BUG-CUS-06: formatPrice(Infinity) không được trả '∞đ'",
    () => {
      expect(formatPrice(Number.POSITIVE_INFINITY)).toBe("0đ");
    },
  );

  it("formatDateLabel trả rỗng với đầu vào rỗng/không xác định", () => {
    expect(formatDateLabel("")).toBe("");
    expect(formatDateLabel(undefined as unknown as string)).toBe("");
    expect(formatDateLabel("abc")).toBe("");
  });

  it.fails(
    "BUG-CUS-05: formatDateLabel từ chối ngày không tồn tại (2026-02-30)",
    () => {
      expect(formatDateLabel("2026-02-30")).toBe("");
    },
  );
});
