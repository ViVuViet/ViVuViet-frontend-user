"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useLogout } from "@/api/auth/tanstack/use-logout";
import { STORAGE_KEYS } from "@/config/constants/storage";
import { removeItem } from "@/config/storage";
import { useSessionStore } from "@/global-states/session-store";
import { resetSessionStores } from "@/global-states/reset-stores";

/*
 * Quản lý hộp thoại xác nhận đăng xuất ở menu tài khoản: trạng thái mở, đóng và
 * luồng thu hồi phiên trên server rồi dọn token + phiên local.
 */
export function useProfileSideNav() {
  const router = useRouter();
  const clearSession = useSessionStore((state) => state.clearSession);
  const logoutMutation = useLogout();
  const [logoutOpen, setLogoutOpen] = useState(false);

  const openLogout = () => setLogoutOpen(true);

  const closeLogout = () => setLogoutOpen(false);

  const confirmLogout = () => {
    setLogoutOpen(false);
    /* Thu hồi phiên trên server (không chặn UI) rồi dọn token + phiên local */
    logoutMutation.mutate(undefined, {
      onSettled: () => {
        removeItem(STORAGE_KEYS.accessToken);
        removeItem(STORAGE_KEYS.refreshToken);
        clearSession();
        /* Xoá PII hồ sơ/đặt chỗ của phiên vừa kết thúc */
        resetSessionStores();
        router.push("/");
      },
    });
  };

  return { logoutOpen, openLogout, closeLogout, confirmLogout };
}
