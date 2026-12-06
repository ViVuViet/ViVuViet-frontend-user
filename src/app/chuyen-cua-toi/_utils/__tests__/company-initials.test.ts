import { describe, expect, it } from "vitest";

import { companyInitials } from "../company-initials";

describe("companyInitials — viết tắt tên hãng xe", () => {
  it("lấy chữ đầu của từ đầu và từ cuối rồi viết hoa", () => {
    expect(companyInitials("Nhà xe Phương Nam")).toBe("NN");
    expect(companyInitials("Hà Nội Travel")).toBe("HT");
    expect(companyInitials("xe   abc")).toBe("XA");
  });

  it("tên một từ chỉ lấy 1 ký tự đầu", () => {
    expect(companyInitials("Vietravel")).toBe("V");
  });

  it("rỗng/khoảng trắng trả fallback VV", () => {
    expect(companyInitials("")).toBe("VV");
    expect(companyInitials("   ")).toBe("VV");
    expect(companyInitials("\t\n ")).toBe("VV");
  });
});
