"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { useMyBooking } from "@/api/booking/tanstack/use-my-booking";

/*
 * Đọc ?booking=, tải vé tương ứng và xử lý sao chép mã qua clipboard (có dự
 * phòng execCommand cho trình duyệt cũ), kèm thông báo đọc cho screen reader.
 */
export function useTicketCard() {
  const searchParams = useSearchParams();
  const bookingId = (searchParams.get("booking") || "").trim();
  const [liveText, setLiveText] = useState("");
  const bookingQuery = useMyBooking(bookingId);

  /* Sao chép qua clipboard, có dự phòng execCommand cho trình duyệt cũ */
  const copyText = (text: string) => {
    const done = () => setLiveText(`Đã sao chép: ${text}`);
    const failed = () =>
      setLiveText("Không thể sao chép tự động — hãy chép thủ công.");

    const fallback = () => {
      try {
        const area = document.createElement("textarea");
        area.value = text;
        area.setAttribute("readonly", "");
        area.className = "sr-only";
        document.body.appendChild(area);
        area.select();
        document.execCommand("copy");
        document.body.removeChild(area);
        done();
      } catch {
        failed();
      }
    };

    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).then(done, fallback);
      return;
    }
    fallback();
  };

  return {
    bookingId,
    liveText,
    copyText,
    booking: bookingQuery.data,
    isPending: bookingQuery.isPending,
    isError: bookingQuery.isError,
    refetch: () => bookingQuery.refetch(),
  };
}
