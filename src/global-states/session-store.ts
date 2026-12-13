import { create } from "zustand";
import { STORAGE_KEYS } from "@/config/constants/storage";
import { getJSON, removeItem, setJSON } from "@/config/storage";

export type SessionUser = {
  id?: string;
  name?: string;
  email?: string;
  phone?: string;
};

/* Liên hệ lấy từ /me, lưu lại để form đặt chỗ điền sẵn kể cả trước khi /me trả về */
export type SavedContact = {
  name: string;
  phone: string;
};

type SessionState = {
  user: SessionUser | null;
  /* Phiên đã được đồng bộ xong (đã kiểm tra token + gọi /me) chưa */
  ready: boolean;
  /* Lúc đồng bộ xong có tài khoản không (dùng để chặn màn khách, không đổi khi
   * người dùng vừa đăng nhập xong trên chính màn đăng nhập) */
  readyWithUser: boolean;
  setUser: (user: SessionUser | null) => void;
  markReady: () => void;
  clearSession: () => void;
};

function clearSavedContact() {
  removeItem(STORAGE_KEYS.savedContact);
}

/*
 * Chỉ lưu liên hệ khi có SĐT thật từ /me; fallback đăng nhập có thể chỉ có
 * identifier (email/SĐT) nên không dùng làm tên hiển thị trong form đặt chỗ.
 */
function persistSavedContact(user: SessionUser | null) {
  const phone = user?.phone?.trim() ?? "";
  if (!phone) {
    clearSavedContact();
    return;
  }

  setJSON<SavedContact>(STORAGE_KEYS.savedContact, {
    name: user?.name?.trim() ?? "",
    phone,
  });
}

/* Đọc liên hệ đã lưu, bỏ qua dữ liệu hỏng/không đúng kiểu để form không lỗi */
export function readSavedContact(): SavedContact | null {
  const raw = getJSON<unknown>(STORAGE_KEYS.savedContact);
  if (!raw || typeof raw !== "object") return null;

  const { name, phone } = raw as Record<string, unknown>;
  const safeName = typeof name === "string" ? name.trim() : "";
  const safePhone = typeof phone === "string" ? phone.trim() : "";
  if (!safeName && !safePhone) return null;

  return { name: safeName, phone: safePhone };
}

export const useSessionStore = create<SessionState>()((set) => ({
  user: null,
  ready: false,
  readyWithUser: false,

  setUser: (user) => {
    persistSavedContact(user);
    set({ user });
  },

  markReady: () =>
    set((state) => ({ ready: true, readyWithUser: Boolean(state.user) })),

  /* Hết phiên/đăng xuất → xoá luôn liên hệ đã lưu để người dùng kế tiếp
   * trên cùng trình duyệt không thấy PII của phiên trước */
  clearSession: () => {
    clearSavedContact();
    set({ user: null, readyWithUser: false });
  },
}));
