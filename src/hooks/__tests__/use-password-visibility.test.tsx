import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { usePasswordVisibility } from "../use-password-visibility";

describe("usePasswordVisibility", () => {
  it("mặc định ẩn và toggle đảo trạng thái", () => {
    const { result } = renderHook(() => usePasswordVisibility());
    expect(result.current.visible).toBe(false);

    act(() => result.current.toggle());
    expect(result.current.visible).toBe(true);

    act(() => result.current.toggle());
    expect(result.current.visible).toBe(false);
  });
});
