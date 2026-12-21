"use client";

import { useEffect, useState } from "react";

/*
 * Đếm ngược thời gian giữ chỗ còn lại của một đơn (BUG-09/FE-3).
 * Trả số ms còn lại (kẹp ≥ 0) và cờ `expired` để thẻ tự vô hiệu nút
 * xác nhận/hủy ngay trên client mà không cần tải lại trang.
 *
 * Chỉ lưu mốc `now` trong state và cập nhật bằng interval — phần tính
 * remaining là giá trị suy ra, tránh setState đồng bộ trong effect.
 */
export function useHoldCountdown(expiresAt?: string | null) {
  const target = expiresAt ? new Date(expiresAt).getTime() : Number.NaN;
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (Number.isNaN(target)) return;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [target]);

  const remainingMs = Number.isNaN(target) ? 0 : Math.max(0, target - now);

  return {
    remainingMs,
    expired: !Number.isNaN(target) && remainingMs <= 0,
  };
}

/* Định dạng mm:ss cho đồng hồ giữ chỗ; số âm kẹp về 00:00. */
export function formatHoldCountdown(remainingMs: number): string {
  const totalSeconds = Math.max(0, Math.floor(remainingMs / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}
