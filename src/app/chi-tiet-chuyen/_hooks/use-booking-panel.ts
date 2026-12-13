"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, type FormEvent } from "react";
import { useBookingDetailStore } from "@/global-states/booking-detail-store";
import { useSessionStore } from "@/global-states/session-store";

/*
 * Gom state và luồng của khối đặt chỗ màn chi tiết: điền sẵn thông tin từ
 * phiên, dòng ghế đã chọn, và submit (validate, yêu cầu đăng nhập, điều hướng).
 */
export function useBookingPanel() {
  const router = useRouter();

  const values = useBookingDetailStore((state) => state.values);
  const agree = useBookingDetailStore((state) => state.agree);
  const invalid = useBookingDetailStore((state) => state.invalid);
  const status = useBookingDetailStore((state) => state.status);
  const submitting = useBookingDetailStore((state) => state.submitting);
  const totalLoading = useBookingDetailStore((state) => state.totalLoading);
  const selectedSeats = useBookingDetailStore((state) => state.selectedSeats);
  const setField = useBookingDetailStore((state) => state.setField);
  const prefillContact = useBookingDetailStore((state) => state.prefillContact);
  const hydrateSavedContact = useBookingDetailStore(
    (state) => state.hydrateSavedContact,
  );
  const setAgree = useBookingDetailStore((state) => state.setAgree);
  const submit = useBookingDetailStore((state) => state.submit);
  const cancelFlow = useBookingDetailStore((state) => state.cancelFlow);
  const pendingBookingId = useBookingDetailStore(
    (state) => state.pendingBookingId,
  );
  const confirming = useBookingDetailStore((state) => state.confirming);
  const confirmError = useBookingDetailStore((state) => state.confirmError);
  const confirmPending = useBookingDetailStore((state) => state.confirmPending);
  const cancelConfirm = useBookingDetailStore((state) => state.cancelConfirm);
  const user = useSessionStore((state) => state.user);

  const statusRef = useRef<HTMLDivElement>(null);
  const wasLoggedIn = useRef(false);

  useEffect(() => cancelFlow, [cancelFlow]);

  /* Điền sẵn liên hệ /me đã lưu trước cả khi phiên đồng bộ xong; chạy lại sau
   * cleanup của StrictMode vẫn nạp được thay vì mất dữ liệu như cờ "một lần" */
  useEffect(() => {
    hydrateSavedContact();
  }, [hydrateSavedContact]);

  /* Bổ sung tên/SĐT khi /me trả về, không ghi đè chữ người dùng đã nhập */
  useEffect(() => {
    if (!user) return;
    prefillContact({ name: user.name, phone: user.phone });
  }, [user, prefillContact]);

  /* Đang mở màn mà phiên hết hạn/đăng xuất → xoá PII khỏi form đặt chỗ */
  useEffect(() => {
    if (user) {
      wasLoggedIn.current = true;
      return;
    }
    if (wasLoggedIn.current) {
      wasLoggedIn.current = false;
      cancelFlow();
    }
  }, [user, cancelFlow]);

  const seatLine = selectedSeats.length
    ? `${selectedSeats.length} · ${selectedSeats.map((seat) => seat.seatCode).join(", ")}`
    : "0";

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const result = submit();

    if (!result.ok) {
      if (result.needsAuth) {
        /* Chưa đăng nhập → sang màn đăng nhập, quay lại đây khi xong */
        const next = `/chi-tiet-chuyen?trip=${encodeURIComponent(
          new URLSearchParams(window.location.search).get("trip") || "",
        )}`;
        router.push(`/dang-nhap?next=${encodeURIComponent(next)}`);
        return;
      }
      statusRef.current?.focus();
    }
  };

  /* Đã giữ ghế → xác nhận đặt vé rồi mới chuyển màn thành công */
  const handleConfirm = () => {
    confirmPending((bookingId) =>
      router.replace(
        `/dat-cho-thanh-cong?booking=${encodeURIComponent(bookingId)}`,
      ),
    );
  };

  return {
    values,
    agree,
    invalid,
    status,
    submitting,
    totalLoading,
    selectedSeats,
    setField,
    setAgree,
    seatLine,
    statusRef,
    handleSubmit,
    confirmOpen: Boolean(pendingBookingId),
    confirming,
    confirmError,
    handleConfirm,
    handleCancelConfirm: cancelConfirm,
  };
}
