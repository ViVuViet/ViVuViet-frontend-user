import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useFaq } from "../use-faq";

describe("useFaq", () => {
  it("mặc định mở câu hỏi 1", () => {
    const { result } = renderHook(() => useFaq());
    expect(result.current.openId).toBe(1);
  });

  it("toggle mở câu khác rồi đóng khi bấm lại", () => {
    const { result } = renderHook(() => useFaq());

    act(() => result.current.toggle(3));
    expect(result.current.openId).toBe(3);

    act(() => result.current.toggle(3));
    expect(result.current.openId).toBeNull();
  });

  it("initialId null ⇒ ban đầu không câu nào mở", () => {
    const { result } = renderHook(() => useFaq(null));
    expect(result.current.openId).toBeNull();
  });
});
