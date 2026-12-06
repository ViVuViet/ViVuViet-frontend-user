"use client";

import type { ReactNode } from "react";
import type { BookingResponse } from "@/api/booking/api/types";
import { IconCopy, IconMap, IconPin } from "@/components/icons";
import { formatClock, formatDayLabel, formatVnd } from "../_utils/format";
import { TicketQr } from "./ticket-qr";

const COPY_BTN =
  "grid size-[30px] shrink-0 place-items-center rounded-lg border border-[var(--border)] bg-white text-[var(--sky-700)] transition-colors duration-200 hover:bg-[var(--sky-50)]";

export function TicketView({
  booking,
  liveRegion,
  copyText,
}: {
  booking: BookingResponse;
  liveRegion: ReactNode;
  copyText: (text: string) => void;
}) {
  const trip = booking.trip;
  const firstTicket = booking.tickets[0];

  const route = `${trip.originAreaName} → ${trip.destinationAreaName}`;
  const pickup = `${formatClock(trip.departureAt)} · ${
    firstTicket?.pickupAddress || trip.originAreaName
  }`;
  const dropoff = `${formatClock(trip.expectedArrivalAt)} · ${
    firstTicket?.dropoffAddress || trip.destinationAreaName
  }`;
  const seats =
    booking.tickets.map((ticket) => ticket.seatCode).join(" · ") || "—";
  return (
    <article
      aria-labelledby="ticketHeading"
      className="relative rounded-[var(--radius-xl)] border border-[var(--border)] bg-[var(--surface)] p-[clamp(16px,2vw,20px)] shadow-sm"
      id="ve-dien-tu"
    >
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.07em] text-[var(--slate-500)]">
            Vé điện tử
          </p>
          <h2
            className="mt-1 text-[17px] font-semibold leading-[1.3] text-[var(--ink)]"
            id="ticketHeading"
          >
            {route}
          </h2>
        </div>

        <div className="inline-flex shrink-0 items-center gap-[7px] whitespace-nowrap">
          <strong className="font-heading text-base font-bold tracking-[0.03em] text-[var(--sky-800)]">
            {booking.bookingCode}
          </strong>
          <button
            aria-label="Sao chép mã đặt chỗ"
            className={COPY_BTN}
            title="Sao chép mã đặt chỗ"
            type="button"
            onClick={() => copyText(booking.bookingCode)}
          >
            <IconCopy className="size-4" />
            <span className="sr-only">Sao chép mã</span>
          </button>
        </div>
      </header>

      <ul className="mt-2.5 grid gap-[9px]">
        <li className="flex items-start gap-3">
          <IconPin className="mt-0.5 size-[19px] shrink-0 text-[var(--sky-600)]" />
          <div>
            <strong className="block text-sm font-semibold leading-[1.45] text-[var(--ink)]">
              {pickup}
            </strong>
          </div>
        </li>
        <li className="flex items-start gap-3">
          <IconMap className="mt-0.5 size-[19px] shrink-0 text-[var(--orange-500)]" />
          <div>
            <strong className="block text-sm font-semibold leading-[1.45] text-[var(--ink)]">
              {dropoff}
            </strong>
          </div>
        </li>
      </ul>

      <div
        aria-hidden="true"
        className="relative -mx-[clamp(16px,2vw,20px)] my-3 border-t-2 border-dashed border-[var(--border)] before:absolute before:-left-px before:-top-3 before:h-6 before:w-3.5 before:rounded-r-full before:border before:border-[var(--border)] before:border-l-0 before:bg-[var(--bg)] after:absolute after:-right-px after:-top-3 after:h-6 after:w-3.5 after:rounded-l-full after:border after:border-[var(--border)] after:border-r-0 after:bg-[var(--bg)]"
      />

      <div className="flex items-start gap-[18px] max-[520px]:flex-col">
        <figure className="m-0 shrink-0 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] p-2 text-[var(--ink)]">
          <TicketQr />
        </figure>

        <div className="grid min-w-0 flex-1 grid-cols-2 content-start gap-x-[22px] gap-y-4 max-[520px]:grid-cols-1 max-[520px]:gap-3.5">
          <div className="grid min-w-0 gap-2">
            <span className="block text-xs font-medium leading-[1.4] text-[var(--slate-500)]">
              Số ghế
            </span>
            <strong className="block text-[15px] font-semibold leading-[1.65] text-[var(--slate-600)] [overflow-wrap:anywhere]">
              {seats}
            </strong>
          </div>
          <div className="grid min-w-0 gap-2">
            <span className="block text-xs font-medium leading-[1.4] text-[var(--slate-500)]">
              Hãng xe
            </span>
            <strong className="block text-[15px] font-semibold leading-[1.65] text-[var(--slate-600)] [overflow-wrap:anywhere]">
              {trip.companyName}
            </strong>
          </div>
          <div className="grid min-w-0 gap-2">
            <span className="block text-xs font-medium leading-[1.4] text-[var(--slate-500)]">
              Ngày khởi hành
            </span>
            <strong className="block text-[15px] font-semibold leading-[1.65] text-[var(--slate-600)] [overflow-wrap:anywhere]">
              {formatDayLabel(trip.departureAt)}
            </strong>
          </div>
          <div className="grid min-w-0 gap-2">
            <span className="block text-xs font-medium leading-[1.4] text-[var(--slate-500)]">
              Thanh toán tiền mặt
            </span>
            <strong className="block font-heading text-xl font-semibold leading-[1.2] tracking-[-0.02em] text-[var(--ink)]">
              {formatVnd(booking.quotedTotalAmount)}
            </strong>
          </div>
        </div>
      </div>

      {liveRegion}
    </article>
  );
}
