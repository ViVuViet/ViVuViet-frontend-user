import { describe, expect, it } from "vitest";

import { makeSeat } from "@/test/fixtures/trips";
import { toSeatLayout } from "../to-seat-layout";

function seat(rowNo: number, columnNo: number, seatCode: string) {
  return makeSeat({ id: seatCode, seatCode, rowNo, columnNo });
}

describe("toSeatLayout — dựng lưới ghế từ toạ độ API", () => {
  it("giữ đúng cột/hàng và đánh dấu cột lối đi", () => {
    const layout = toSeatLayout([
      seat(1, 1, "A01"),
      seat(1, 3, "A03"),
      seat(2, 1, "B01"),
      seat(2, 3, "B03"),
    ]);

    expect(layout.columnCount).toBe(3);
    expect(layout.aisleColumns).toEqual([false, true, false]);
    expect(layout.rows.map((row) => row.key)).toEqual(["1", "2"]);
    expect(layout.rows[0].cells.map((cell) => cell?.seatCode ?? null)).toEqual([
      "A01",
      null,
      "A03",
    ]);
  });

  it("suy ra toạ độ từ seatCode khi thiếu rowNo/columnNo hợp lệ", () => {
    const legacy = makeSeat({
      seatCode: "C02",
      rowNo: 0,
      columnNo: 0,
    });
    const layout = toSeatLayout([legacy]);

    expect(layout.rows[0].key).toBe("3");
    expect(layout.rows[0].cells[1]?.seatCode).toBe("C02");
  });

  it("bỏ qua ghế không xác định được toạ độ", () => {
    const bad = makeSeat({ seatCode: "??", rowNo: 0, columnNo: 0 });
    expect(toSeatLayout([bad])).toEqual({
      columnCount: 0,
      aisleColumns: [],
      rows: [],
    });
    expect(toSeatLayout([]).rows).toEqual([]);
  });

  it("giữ hàng không liên tục theo đúng số hàng API trả", () => {
    const layout = toSeatLayout([seat(1, 1, "A01"), seat(3, 2, "C02")]);
    expect(layout.rows.map((row) => row.key)).toEqual(["1", "3"]);
    expect(layout.aisleColumns).toEqual([false, false]);
  });

  it("ghế trùng toạ độ: bản ghi sau ghi đè bản ghi trước (giữ 1 ô)", () => {
    const layout = toSeatLayout([seat(1, 1, "A01"), seat(1, 1, "A01-DUP")]);
    expect(layout.rows).toHaveLength(1);
    expect(layout.rows[0].cells[0]?.seatCode).toBe("A01-DUP");
  });

  it("BUG-CUS-18: bỏ ghế mã cột 0 (A00) thay vì đặt nhầm vào ô lối đi", () => {
    const zeroColumn = makeSeat({ seatCode: "A00", rowNo: 0, columnNo: 0 });
    expect(toSeatLayout([zeroColumn])).toEqual({
      columnCount: 0,
      aisleColumns: [],
      rows: [],
    });

    const mixed = toSeatLayout([
      seat(1, 1, "A01"),
      makeSeat({ id: "bad", seatCode: "A00", rowNo: 0, columnNo: 0 }),
    ]);
    expect(mixed.columnCount).toBe(1);
    expect(mixed.aisleColumns).toEqual([false]);
    expect(mixed.rows[0].cells[0]?.seatCode).toBe("A01");
  });
});