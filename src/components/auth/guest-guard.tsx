"use client";

import type { ReactNode } from "react";
import { useGuestGuard } from "@/hooks/use-guest-guard";

/*
 * Chặn màn chỉ dành cho khách (đăng nhập/đăng ký): chờ phiên đồng bộ xong,
 * nếu đã có tài khoản thì chuyển về trang chủ, ngược lại mới render nội dung.
 * Không phản ứng với tài khoản vừa đăng nhập trên chính màn này để không
 * tranh chấp với điều hướng theo ?next= của login-store.
 */
export function GuestGuard({ children }: { children: ReactNode }) {
  const { ready, isMember } = useGuestGuard();

  if (!ready || isMember) return null;

  return <>{children}</>;
}
