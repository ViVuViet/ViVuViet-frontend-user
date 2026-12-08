import { getQueryClient } from "@/api/query-client";
import { useBookingDetailStore } from "./booking-detail-store";
import { useProfileStore } from "./profile-store";
import { useTripsStore } from "./trips-store";

/*
 * Xoá dữ liệu client thuộc phiên đăng nhập (PII ở hồ sơ, danh sách chuyến và
 * màn đặt chỗ) cùng cache server của react-query khi phiên kết thúc hoặc đổi
 * tài khoản, tránh rò rỉ sang người dùng kế tiếp trên cùng trình duyệt.
 */
export function resetSessionStores(): void {
  useProfileStore.getState().reset();
  useTripsStore.getState().reset();
  useBookingDetailStore.getState().reset();
  getQueryClient().clear();
}
