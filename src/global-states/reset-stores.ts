import { getQueryClient } from "@/api/query-client";
import { STORAGE_KEYS } from "@/config/constants/storage";
import { removeItem } from "@/config/storage";
import { useBookingDetailStore } from "./booking-detail-store";
import { useProfileStore } from "./profile-store";
import { useTripsStore } from "./trips-store";

/*
 * Xoá dữ liệu client thuộc phiên đăng nhập (PII ở hồ sơ, liên hệ điền sẵn,
 * danh sách chuyến và màn đặt chỗ) cùng cache server của react-query khi phiên
 * kết thúc hoặc đổi tài khoản, tránh rò rỉ sang người dùng kế tiếp trên cùng
 * trình duyệt.
 */
export function resetSessionStores(): void {
  removeItem(STORAGE_KEYS.savedContact);
  useProfileStore.getState().reset();
  useTripsStore.getState().reset();
  useBookingDetailStore.getState().reset();
  getQueryClient().clear();
}
