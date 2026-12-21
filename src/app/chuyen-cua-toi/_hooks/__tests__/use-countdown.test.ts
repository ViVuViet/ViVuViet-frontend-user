import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  formatHoldCountdown,
  useHoldCountdown,
} from "../use-hold-countdown";

/*
 * FE-P02 — đồng hồ đếm ngược giữ chỗ (BUG-09/FE-3): chạy fake timers,
 * kiểm mm:ss, về 0 và cờ expired.
 */
beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date("2026-01-15T10:00:00+07:00"));
});

afterEach(() => {
  vi.useRealTimers();
});

describe("useHoldCountdown — đếm ngược hạn giữ chỗ", () => {
  it("trả ms còn lại và expired=false khi còn hạn", () => {
    const { result } = renderHook(() =>
      useHoldCountdown("2026-01-15T10:05:00+07:00"),
    );

    expect(result.current.remainingMs).toBe(300000);
    expect(result.current.expired).toBe(false);
  });

  it("giảm mỗi giây và expired=true khi về 0", () => {
    const { result } = renderHook(() =>
      useHoldCountdown("2026-01-15T10:00:02+07:00"),
    );

    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(result.current.remainingMs).toBe(1000);
    expect(result.current.expired).toBe(false);

    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(result.current.remainingMs).toBe(0);
    expect(result.current.expired).toBe(true);

    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(result.current.remainingMs).toBe(0);
    expect(result.current.expired).toBe(true);
  });

  it("không có hạn giữ chỗ → không đếm, expired=false", () => {
    const { result } = renderHook(() => useHoldCountdown(null));

    expect(result.current.remainingMs).toBe(0);
    expect(result.current.expired).toBe(false);

    act(() => {
      vi.advanceTimersByTime(60000);
    });
    expect(result.current.remainingMs).toBe(0);
  });

  it("hạn đã qua từ đầu → expired=true ngay", () => {
    const { result } = renderHook(() =>
      useHoldCountdown("2026-01-15T09:00:00+07:00"),
    );

    expect(result.current.remainingMs).toBe(0);
    expect(result.current.expired).toBe(true);
  });

  it("dọn interval khi unmount (không còn cập nhật)", () => {
    const { result, unmount } = renderHook(() =>
      useHoldCountdown("2026-01-15T10:05:00+07:00"),
    );
    unmount();

    act(() => {
      vi.advanceTimersByTime(60000);
    });
    expect(result.current.remainingMs).toBe(300000);
  });

  it("chuỗi thời gian hỏng coi như không có hạn giữ chỗ", () => {
    const { result } = renderHook(() => useHoldCountdown("khong-hop-le"));

    expect(result.current.remainingMs).toBe(0);
    expect(result.current.expired).toBe(false);
  });
});

describe("formatHoldCountdown — định dạng mm:ss", () => {
  it("đủ phút và giây", () => {
    expect(formatHoldCountdown(300000)).toBe("05:00");
    expect(formatHoldCountdown(299000)).toBe("04:59");
    expect(formatHoldCountdown(65000)).toBe("01:05");
  });

  it("kẹp số âm về 00:00", () => {
    expect(formatHoldCountdown(0)).toBe("00:00");
    expect(formatHoldCountdown(-1000)).toBe("00:00");
  });
});
