"use client";

import { useEffect, useState } from "react";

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

export function formatHoldCountdown(remainingMs: number): string {
  const totalSeconds = Math.max(0, Math.floor(remainingMs / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}
