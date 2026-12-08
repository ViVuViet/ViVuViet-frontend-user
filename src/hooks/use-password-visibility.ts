"use client";

import { useCallback, useState } from "react";

/* Quản lý trạng thái ẩn/hiện của ô mật khẩu */
export function usePasswordVisibility() {
  const [visible, setVisible] = useState(false);
  const toggle = useCallback(() => setVisible((prev) => !prev), []);

  return { visible, toggle };
}
