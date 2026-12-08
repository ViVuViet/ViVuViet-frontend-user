"use client";

import type { ReactNode } from "react";
import { useRequireAuth } from "@/hooks/use-require-auth";

/*
 * Chặn màn chỉ dành cho khách hàng đã đăng nhập: chờ phiên đồng bộ xong, nếu là
 * guest thì chuyển sang màn đăng nhập, ngược lại mới render nội dung.
 */
export function RequireAuth({ children }: { children: ReactNode }) {
  const { ready, isGuest } = useRequireAuth();

  if (!ready || isGuest) return null;

  return <>{children}</>;
}
