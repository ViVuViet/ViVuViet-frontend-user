/* View model hiển thị cho màn "Chuyến của tôi", dựng từ BookingResponse của API. */

export type TripStatus =
  | "confirmed"
  | "pending"
  | "ongoing"
  | "done"
  | "canceled";

export type Trip = {
  /* Id đặt vé (dùng cho các API hủy/xác nhận) */
  id: string;
  /* Mã đặt chỗ hiển thị cho người dùng */
  code: string;
  status: TripStatus;
  time: string;
  duration: string;
  dateLabel: string;
  pickup: string;
  dropoff: string;
  route: string;
  company: string;
  price: number;
  seats: string;
  payNote: string;
  /* false khi đơn đã thu tiền → không cho khách tự hủy; mặc định cho phép */
  canCancel?: boolean;
  /* Hạn giữ chỗ (ISO) để thẻ đếm ngược; null khi không còn giữ chỗ */
  holdExpiresAt?: string | null;
  /* Nhãn badge thay thế khi trạng thái API không khớp 5 trạng thái thẻ */
  statusLabel?: string;
  alert?: {
    tone: "sky" | "green";
    icon: "wallet" | "close";
    message: string;
  };
};

export function formatTripPrice(price: number): string {
  const safe = Number.isFinite(price) ? price : 0;
  return `${safe.toLocaleString("vi-VN")}đ`;
}
