import { describe, expect, it } from "vitest";

import {
  isConfirmMismatch,
  validateRegisterField,
} from "../register-validators";
import { readNextPath } from "../next-path";

describe("register-validators", () => {
  it("email hợp lệ/không hợp lệ theo biên", () => {
    expect(validateRegisterField("email", "a@b.com")).toBe(true);
    expect(validateRegisterField("email", " a@b.com ")).toBe(true);
    expect(validateRegisterField("email", "")).toBe(false);
    expect(validateRegisterField("email", "   ")).toBe(false);
    expect(validateRegisterField("email", "a@b")).toBe(false);
    expect(validateRegisterField("email", "a b@c.com")).toBe(false);
    expect(validateRegisterField("email", "@b.com")).toBe(false);
  });

  it("SĐT chỉ cần tối thiểu 9 chữ số sau khi bỏ ký tự không phải số", () => {
    expect(validateRegisterField("phone", "0912345678")).toBe(true);
    expect(validateRegisterField("phone", "0912 345 678")).toBe(true);
    expect(validateRegisterField("phone", "123456789")).toBe(true);
    expect(validateRegisterField("phone", "12345678")).toBe(false);
    expect(validateRegisterField("phone", "abc")).toBe(false);
  });

  it("các ô còn lại chỉ cần không rỗng", () => {
    expect(validateRegisterField("fullname", "Nguyễn Văn A")).toBe(true);
    expect(validateRegisterField("fullname", "  ")).toBe(false);
    expect(validateRegisterField("password", "12345678")).toBe(true);
    expect(validateRegisterField("confirm", "x")).toBe(true);
  });

  it(
    "BUG-CUS-02: mật khẩu ngắn hơn 8 ký tự phải bị từ chối (placeholder ghi 'Ít nhất 8 ký tự')",
    () => {
      expect(validateRegisterField("password", "1234567")).toBe(false);
      expect(validateRegisterField("password", "12345678")).toBe(true);
    },
  );

  it(
    "BUG-CUS-20: đo độ dài mật khẩu trên giá trị thật gửi lên (không trim)",
    () => {
      expect(validateRegisterField("password", "abc12345")).toBe(true);
      expect(validateRegisterField("password", " 1234567")).toBe(true);
      expect(validateRegisterField("password", " abc123")).toBe(false);
      expect(validateRegisterField("password", "        ")).toBe(false);
    },
  );

  it("phát hiện xác nhận mật khẩu không khớp; bỏ qua khi chưa nhập lại", () => {
    expect(isConfirmMismatch("abc12345", "abc12345")).toBe(false);
    expect(isConfirmMismatch("abc12345", "abc12346")).toBe(true);
    expect(isConfirmMismatch("abc12345", "")).toBe(false);
    expect(isConfirmMismatch("abc12345", "   ")).toBe(false);
  });
});

describe("readNextPath — chống open-redirect", () => {
  function setSearch(search: string) {
    window.history.replaceState({}, "", `/${search}`);
  }

  it("trả về đường dẫn nội bộ hợp lệ", () => {
    setSearch("?next=%2Fket-qua-tim-chuyen%3Ffrom%3DHN");
    expect(readNextPath()).toBe("/ket-qua-tim-chuyen?from=HN");
  });

  it("chặn URL tuyệt đối và protocol-relative", () => {
    setSearch("?next=https%3A%2F%2Fevil.com");
    expect(readNextPath()).toBe("/");

    setSearch("?next=%2F%2Fevil.com");
    expect(readNextPath()).toBe("/");
  });

  it(
    "BUG-CUS-03: phải chặn backslash-based redirect (/%5Cevil.com)",
    () => {
      setSearch("?next=%2F%5Cevil.com");
      expect(readNextPath()).toBe("/");
    },
  );

  it("trả '/' khi thiếu next", () => {
    setSearch("");
    expect(readNextPath()).toBe("/");
  });
});