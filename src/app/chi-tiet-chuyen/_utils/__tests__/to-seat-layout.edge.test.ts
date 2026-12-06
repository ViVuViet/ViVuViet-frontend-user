import { describe, expect, it } from "vitest";

import { makeSeat } from "@/test/fixtures/trips";

import { toSeatLayout } from "../to-seat-layout";

describe("toSeatLayout — biên toạ độ ghế", () => {
  it("suy toạ độ từ seatCode chữ thường (b02 ⇒ hàng 2, cột 2)", () => {
    const layout = toSeatLayout([
      makeSeat({ seatCode: "b02", rowNo: 0, columnNo: 0 }),
    ]);
    expect(layout.rows[0].key).toBe("2");
    expect(layout.rows[0].cells[1]?.seatCode).toBe("b02");
  });

  it("bỏ qua ghế khi rowNo/columnNo không nguyên và seatCode không khớp", () => {
    const bad = makeSeat({ seatCode: "??", rowNo: 1.5, columnNo: 2 });
    expect(toSeatLayout([bad])).toEqual({
      columnCount: 0,
      aisleColumns: [],
      rows: [],
    });
  });

  it("thiếu toạ độ nhưng seatCode hợp lệ vẫn vào lưới đúng cột", () => {
    const layout = toSeatLayout([
      makeSeat({ seatCode: "D03", rowNo: 0, columnNo: -2 }),
    ]);
    expect(layout.rows[0].key).toBe("4");
    expect(layout.columnCount).toBe(3);
    expect(layout.rows[0].cells[2]?.seatCode).toBe("D03");
  });

  it("hàng khuyết ô để null, cột dùng ở mọi hàng không phải lối đi", () => {
    const layout = toSeatLayout([
      makeSeat({ id: "s1", seatCode: "A01", rowNo: 1, columnNo: 1 }),
      makeSeat({ id: "s2", seatCode: "B02", rowNo: 2, columnNo: 2 }),
    ]);
    expect(layout.rows[0].cells.map((cell) => cell?.seatCode ?? null)).toEqual([
      "A01",
      null,
    ]);
    expect(layout.rows[1].cells.map((cell) => cell?.seatCode ?? null)).toEqual([
      null,
      "B02",
    ]);
    expect(layout.aisleColumns).toEqual([false, false]);
  });

  it("mảng rỗng hoặc toàn ghế hỏng trả lưới rỗng", () => {
    expect(toSeatLayout([])).toEqual({
      columnCount: 0,
      aisleColumns: [],
      rows: [],
    });
    expect(
      toSeatLayout([makeSeat({ seatCode: "", rowNo: 0, columnNo: 0 })]),
    ).toEqual({ columnCount: 0, aisleColumns: [], rows: [] });
  });
});
