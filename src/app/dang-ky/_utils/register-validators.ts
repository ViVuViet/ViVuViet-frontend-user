export type RegisterField =  | "fullname"
  | "phone"
  | "email"
  | "password"
  | "confirm";

export type RegisterValues = {
  fullname: string;
  phone: string;
  email: string;
  password: string;
  confirm: string;
};

const EMAIL_PATTERN = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

const PHONE_MIN_DIGITS = 9;

const PASSWORD_MIN_LENGTH = 8;

/* Kiểm tra hợp lệ của một ô ở màn đăng ký (dùng cả khi blur lẫn khi submit) */
export function validateRegisterField(
  field: RegisterField,
  value: string,
): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (field === "email") return EMAIL_PATTERN.test(trimmed);
  if (field === "phone")
    return trimmed.replace(/\D/g, "").length >= PHONE_MIN_DIGITS;
  /* Mật khẩu dùng nguyên văn khi gửi lên server → đo độ dài trên giá trị thật,
   * không trim, để tránh nhận mật khẩu mà độ dài thực nhỏ hơn ngưỡng. */
  if (field === "password") return value.length >= PASSWORD_MIN_LENGTH;
  return true;
}

/* Mật khẩu xác nhận có khớp không (chỉ xét khi đã nhập lại) */
export function isConfirmMismatch(password: string, confirm: string): boolean {
  return confirm.trim() !== "" && confirm !== password;
}


