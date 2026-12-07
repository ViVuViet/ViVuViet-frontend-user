/* Mock: chỉ nhận đường dẫn nội bộ qua ?next= để chuyển hướng sau đăng ký */
export function readNextPath(): string {
  if (typeof window === "undefined") return "/";
  try {
    const next = new URLSearchParams(window.location.search).get("next");
    if (
      next &&
      next.startsWith("/") &&
      !next.startsWith("//") &&
      !next.includes("\\") &&
      !/[\u0000-\u001f\u007f]/.test(next)
    ) {
      return next;
    }
  } catch {
    /* bỏ qua */
  }
  return "/";
}
