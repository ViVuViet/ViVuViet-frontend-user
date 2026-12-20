import { renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useTodayISO, useTomorrowISO } from "../use-current-dates";

describe("use-current-dates", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-15T02:00:00+07:00"));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("useTodayISO trả ngày hôm nay theo giờ local", () => {
    const { result } = renderHook(() => useTodayISO());
    expect(result.current).toBe("2026-01-15");
  });

  it("useTomorrowISO trả ngày mai", () => {
    const { result } = renderHook(() => useTomorrowISO());
    expect(result.current).toBe("2026-01-16");
  });
});
