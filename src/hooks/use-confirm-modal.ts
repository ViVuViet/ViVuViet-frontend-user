"use client";

import { useEffect, useId, useRef } from "react";

/*
 * Quản lý hộp thoại xác nhận: id cho aria, giữ/trả focus và khoá cuộn nền khi
 * hộp thoại mở, đóng bằng Escape (trừ khi đang xử lý).
 */
export function useConfirmModal({
  open,
  loading,
  onClose,
}: {
  open: boolean;
  loading: boolean;
  onClose: () => void;
}) {
  const uid = useId();
  const titleId = `${uid}-title`;
  const descriptionId = `${uid}-desc`;

  const cardRef = useRef<HTMLDivElement>(null);
  const lastFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;

    lastFocusRef.current = document.activeElement as HTMLElement | null;
    cardRef.current?.focus();
    document.body.style.overflow = "hidden";

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !loading) onClose();
    };
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
      lastFocusRef.current?.focus();
      lastFocusRef.current = null;
    };
  }, [open, onClose, loading]);

  return { cardRef, titleId, descriptionId };
}
