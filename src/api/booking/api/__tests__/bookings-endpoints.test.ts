import { describe, expect, it } from "vitest";
import { http, HttpResponse } from "msw";

import { API_BASE_URL } from "@/api/client/base";
import { makeBooking } from "@/test/fixtures/bookings";
import { envelope } from "@/test/helpers/api";
import { server } from "@/test/msw/server";

import { cancelBookingAPI } from "../cancel-booking";
import { confirmBookingAPI } from "../confirm-booking";
import {
  createBookingAPI,
  type CreateBookingPayload,
} from "../create-booking";
import { getAllMyBookingsAPI } from "../get-all-my-bookings";
import { getMyBookingsAPI } from "../get-my-bookings";
import type { BookingResponse } from "../types";

const base = API_BASE_URL;

function pageOf(
  content: BookingResponse[],
  page: number,
  totalPages: number,
): {
  content: BookingResponse[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
} {
  return {
    content,
    page,
    size: 100,
    totalElements: totalPages,
    totalPages,
    first: page === 0,
    last: page === totalPages - 1,
  };
}

describe("booking endpoints", () => {
  it("cancelBookingAPI gọi POST đúng URL và trả booking", async () => {
    let method = "";
    let url = "";
    server.use(
      http.post(`${base}/me/bookings/bk-1/cancel`, ({ request }) => {
        method = request.method;
        url = request.url;
        return HttpResponse.json(envelope(makeBooking({ id: "bk-1" })));
      }),
    );

    const booking = await cancelBookingAPI("bk-1");
    expect(booking.id).toBe("bk-1");
    expect(method).toBe("POST");
    expect(url).toBe(`${base}/me/bookings/bk-1/cancel`);
  });

  it("confirmBookingAPI gọi POST đúng URL xác nhận", async () => {
    let url = "";
    server.use(
      http.post(`${base}/me/bookings/bk-2/confirm`, ({ request }) => {
        url = request.url;
        return HttpResponse.json(envelope(makeBooking({ id: "bk-2" })));
      }),
    );

    const booking = await confirmBookingAPI("bk-2");
    expect(booking.id).toBe("bk-2");
    expect(url).toBe(`${base}/me/bookings/bk-2/confirm`);
  });

  it("createBookingAPI bọc payload trong wsRequest", async () => {
    const payload: CreateBookingPayload = {
      tripId: "trip-1",
      contactName: "Nguyễn Văn A",
      contactPhone: "0912345678",
      passengers: [
        {
          passengerName: "Nguyễn Văn A",
          pickupAddress: "12 Lê Lợi",
          dropoffAddress: "45 Quang Trung",
          seatId: "seat-1",
        },
      ],
    };

    let body: unknown = null;
    server.use(
      http.post(`${base}/me/bookings`, async ({ request }) => {
        body = await request.json();
        return HttpResponse.json(envelope(makeBooking({ id: "bk-new" })));
      }),
    );

    const booking = await createBookingAPI(payload);
    expect(booking.id).toBe("bk-new");
    expect(body).toEqual({ wsRequest: payload });
  });

  it("getMyBookingsAPI gửi tham số lọc/phân trang và trả nguyên trang", async () => {
    let url = "";
    server.use(
      http.get(`${base}/me/bookings`, ({ request }) => {
        url = request.url;
        return HttpResponse.json(
          envelope(pageOf([makeBooking({ id: "b1" })], 2, 5)),
        );
      }),
    );

    const page = await getMyBookingsAPI({
      status: "CONFIRMED",
      q: "vinh",
      page: 2,
      size: 100,
    });

    const params = new URL(url).searchParams;
    expect(params.get("status")).toBe("CONFIRMED");
    expect(params.get("q")).toBe("vinh");
    expect(params.get("page")).toBe("2");
    expect(params.get("size")).toBe("100");
    expect(page.content[0].id).toBe("b1");
    expect(page.totalPages).toBe(5);
  });

  it("getAllMyBookingsAPI trả trang đầu khi chỉ có 1 trang", async () => {
    server.use(
      http.get(`${base}/me/bookings`, () =>
        HttpResponse.json(envelope(pageOf([makeBooking({ id: "only" })], 0, 1))),
      ),
    );

    expect((await getAllMyBookingsAPI()).map((b) => b.id)).toEqual(["only"]);
  });

  it("getAllMyBookingsAPI gộp nhiều trang theo đúng thứ tự", async () => {
    const pages = new Map<string, BookingResponse[]>([
      ["0", [makeBooking({ id: "b0" })]],
      ["1", [makeBooking({ id: "b1" })]],
      ["2", [makeBooking({ id: "b2" })]],
    ]);

    server.use(
      http.get(`${base}/me/bookings`, ({ request }) => {
        const page = new URL(request.url).searchParams.get("page") ?? "0";
        return HttpResponse.json(
          envelope(pageOf(pages.get(page) ?? [], Number(page), 3)),
        );
      }),
    );

    const all = await getAllMyBookingsAPI();
    expect(all.map((b) => b.id)).toEqual(["b0", "b1", "b2"]);
  });
});
