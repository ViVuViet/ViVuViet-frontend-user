import { describe, expect, it } from "vitest";

import { readNextPath } from "../next-path";

describe("readNextPath (đăng nhập)", () => {
  it("chỉ nhận đường dẫn nội bộ bắt đầu bằng một dấu /", () => {
    window.history.replaceState({}, "", "/?next=%2Fchuyen-cua-toi");
    expect(readNextPath()).toBe("/chuyen-cua-toi");
  });

  it("từ chối redirect ra ngoài (// và URL tuyệt đối)", () => {
    window.history.replaceState({}, "", "/?next=%2F%2Fevil.com");
    expect(readNextPath()).toBe("/");

    window.history.replaceState(
      {},
      "",
      "/?next=https%3A%2F%2Fevil.com%2Fsteal",
    );
    expect(readNextPath()).toBe("/");
  });

  it("từ chối giá trị rỗng", () => {
    window.history.replaceState({}, "", "/?next=");
    expect(readNextPath()).toBe("/");
  });

  it.fails(
    "BUG-CUS-03: phải chặn backslash-based redirect (/%5Cevil.com)",
    () => {
      window.history.replaceState({}, "", "/?next=%2F%5Cevil.com");
      expect(readNextPath()).toBe("/");
    },
  );
});