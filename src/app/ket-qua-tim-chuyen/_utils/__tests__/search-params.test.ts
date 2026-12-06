import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { AREAS } from "@/test/fixtures/areas";
import { findArea, tomorrowISO } from "../search-params";

describe("findArea — ưu tiên cấp địa điểm", () => {
  it("chọn bản ghi CITY khi trùng tên nhiều cấp", () => {
    expect(findArea(AREAS, "Hà Nội")?.id).toBe("city-hn");
    expect(findArea(AREAS, "vinh")?.id).toBe("city-vinh");
  });

  it("không phân biệt hoa thường nhưng so khớp toàn bộ tên", () => {
    expect(findArea(AREAS, "  HÀ NỘI  ")?.id).toBe("city-hn");
    expect(findArea(AREAS, "Hà")?.id).toBeUndefined();
    expect(findArea(AREAS, "Đà Nẵng")?.id).toBe("city-dn");
  });

  it("xử lý danh sách rỗng/undefined/tên rỗng", () => {
    expect(findArea(undefined, "Hà Nội")).toBeUndefined();
    expect(findArea([], "Hà Nội")).toBeUndefined();
    expect(findArea(AREAS, "")).toBeUndefined();
    expect(findArea(AREAS, "   ")).toBeUndefined();
  });
});

describe("tomorrowISO", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-31T23:30:00+07:00"));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("qua ranh giới năm", () => {
    expect(tomorrowISO()).toBe("2027-01-01");
  });
});