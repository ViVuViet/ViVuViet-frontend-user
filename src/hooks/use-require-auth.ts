"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useSessionStore } from "@/global-states/session-store";

/*
 * Bắt guest đăng nhập cho màn chỉ dành cho CUSTOMER: chờ phiên đồng bộ xong,
 * nếu chưa có tài khoản thì chuyển sang màn đăng nhập kèm `?next=` trỏ về màn
 * hiện tại để quay lại sau khi đăng nhập.
 */
export function useRequireAuth() {
  const router = useRouter();
  const ready = useSessionStore((state) => state.ready);
  const user = useSessionStore((state) => state.user);

  const isGuest = ready && !user;

  useEffect(() => {
    if (!isGuest) return;
    const current =
      typeof window === "undefined"
        ? "/"
        : `${window.location.pathname}${window.location.search}`;
    router.replace(`/dang-nhap?next=${encodeURIComponent(current)}`);
  }, [isGuest, router]);

  return { ready, isGuest };
}
