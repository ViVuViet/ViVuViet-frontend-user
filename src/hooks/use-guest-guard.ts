"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useSessionStore } from "@/global-states/session-store";

/*
 * Chặn màn chỉ dành cho khách: chờ phiên đồng bộ xong, nếu đã có tài khoản thì
 * chuyển về trang chủ. Không phản ứng với tài khoản vừa đăng nhập trên chính
 * màn này để không tranh chấp với điều hướng theo ?next= của login-store.
 */
export function useGuestGuard() {
  const router = useRouter();
  const ready = useSessionStore((state) => state.ready);
  const readyWithUser = useSessionStore((state) => state.readyWithUser);
  /* Chụp tài khoản lúc mount: điều hướng nội bộ tới màn này khi đã đăng nhập */
  const [mountedWithUser] = useState(
    () => useSessionStore.getState().user !== null,
  );

  const isMember = mountedWithUser || (ready && readyWithUser);

  useEffect(() => {
    if (isMember) router.replace("/");
  }, [isMember, router]);

  return { ready, isMember };
}
