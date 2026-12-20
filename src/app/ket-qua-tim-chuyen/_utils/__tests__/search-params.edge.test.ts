import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { AREAS, makeArea } from "@/test/fixtures/areas";

import { findArea, tomorrowISO } from "../search-params";

describe("findArea — biên bổ sung", () => {
  it("ưu tiên CITY kể cả khi thành phố đứng sau trong mảng", () => {
    const areas = [
      makeArea({ id: "p", name: "Huế", type: "province" }),
      makeArea({ id: "c", name: "Huế", type: "city" }),
    ];
    expect(findArea(areas, "Huế")?.id).toBe("c");
  });

  it("cấp địa điểm lạ (ngoài bảng ưu tiên) bị xếp cuối", () => {
    const areas = [
      makeArea({ id: "weird", name: "X", type: "galaxy" }),
      makeArea({ id: "city", name: "X", type: "city" }),
    ];
    expect(findArea(areas, "X")?.id).toBe("city");
  });

  it("so khớp chính xác toàn bộ tên, không khớp một phần", () => {
    expect(findArea(AREAS, "Hà Nộ")?.id).toBeUndefined();
    expect(findArea(AREAS, "vinh city")?.id).toBeUndefined();
    expect(findArea(AREAS, "Vinh")?.id).toBe("city-vinh");
  });

  it("danh sách null cũng an toàn", () => {
    expect(findArea(null as never, "Hà Nội")).toBeUndefined();
  });
});

describe("tomorrowISO — ranh giới tháng", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("cuối tháng 1 ⇒ sang tháng 2", () => {
    vi.setSystemTime(new Date("2026-01-31T23:00:00+07:00"));
    expect(tomorrowISO()).toBe("2026-02-01");
  });

  it("cuối tháng 2 năm không nhuận ⇒ sang tháng 3", () => {
    vi.setSystemTime(new Date("2026-02-28T12:00:00+07:00"));
    expect(tomorrowISO()).toBe("2026-03-01");
  });
});
