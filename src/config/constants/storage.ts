export const STORAGE_KEYS = {
  accessToken: "vivuviet_access_token",
  refreshToken: "vivuviet_refresh_token",
  /* Tên/SĐT lấy từ /me để điền sẵn form đặt chỗ */
  savedContact: "vivuviet_saved_contact",
} as const;

export type StorageKey = (typeof STORAGE_KEYS)[keyof typeof STORAGE_KEYS];