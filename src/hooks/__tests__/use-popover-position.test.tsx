import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { usePopoverPosition } from "../use-popover-position";

function rect(partial: Partial<DOMRect>): DOMRect {
  return {
    left: 0,
    top: 0,
    right: 0,
    bottom: 0,
    width: 0,
    height: 0,
    x: 0,
    y: 0,
    toJSON: () => ({}),
    ...partial,
  } as DOMRect;
}

function anchorWith(partial: Partial<DOMRect>) {
  const element = document.createElement("div");
  element.getBoundingClientRect = () => rect(partial);
  return element;
}

describe("usePopoverPosition", () => {
  it("không trả vị trí khi đang đóng", () => {
    const ref = { current: null };
    const { result } = renderHook(() => usePopoverPosition(false, ref));
    expect(result.current).toBeNull();
  });

  it("mở xuống dưới khi còn nhiều chỗ, kẹp chiều rộng và chiều cao", () => {
    const ref = {
      current: anchorWith({ left: 100, top: 50, bottom: 80, width: 200 }),
    };
    const { result } = renderHook(() => usePopoverPosition(true, ref));

    expect(result.current).toMatchObject({ left: 100, width: 200, top: 86 });
    expect(result.current?.maxHeight).toBe(300);
  });

  it("mở lên trên khi sát đáy khung nhìn", () => {
    const ref = {
      current: anchorWith({ left: 40, top: 700, bottom: 760, width: 150 }),
    };
    const { result } = renderHook(() => usePopoverPosition(true, ref));

    expect(result.current?.top).toBeUndefined();
    expect(result.current).toMatchObject({ left: 40, bottom: 74 });
  });

  it("tôn trọng minWidth khi panel cần rộng hơn anchor", () => {
    const ref = {
      current: anchorWith({ left: 0, top: 10, bottom: 40, width: 100 }),
    };
    const { result } = renderHook(() => usePopoverPosition(true, ref, 400));

    expect(result.current?.width).toBe(400);
  });
});
