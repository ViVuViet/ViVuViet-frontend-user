import { getMyBookingsAPI } from "./get-my-bookings";

import type { BookingResponse } from "./types";

/* Số bản ghi tối đa backend cho phép mỗi trang (xem BookingServiceImpl). */
const PAGE_SIZE = 100;

/*
 * Lấy toàn bộ đơn đặt vé của khách hàng qua endpoint duy nhất
 * `GET /me/bookings` (backend không còn các route /upcoming, /in-progress…).
 * Trang đầu lấy tuần tự để biết tổng số trang, các trang còn lại lấy song song.
 */
export async function getAllMyBookingsAPI(): Promise<BookingResponse[]> {
  const first = await getMyBookingsAPI({ page: 0, size: PAGE_SIZE });
  if (first.totalPages <= 1) return first.content;

  const restPages = await Promise.all(
    Array.from({ length: first.totalPages - 1 }, (_, index) =>
      getMyBookingsAPI({ page: index + 1, size: PAGE_SIZE })
    )
  );

  return [first, ...restPages].flatMap((page) => page.content);
}
