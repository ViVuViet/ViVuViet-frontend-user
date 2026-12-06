import { HttpResponse } from "msw";

/*
 * Helper dùng chung cho test lớp API: dựng envelope backend
 * `{ code, message, wsResponse }` để MSW trả về thay vì khai báo lặp ở mỗi file.
 */
export function envelope<T>(wsResponse: T, code = 0, message = "OK") {
  return { code, message, wsResponse };
}

/* Trả envelope dưới dạng JSON response của MSW (mặc định HTTP 200). */
export function jsonEnvelope<T>(wsResponse: T, code = 0, message = "OK") {
  return HttpResponse.json(envelope(wsResponse, code, message));
}
