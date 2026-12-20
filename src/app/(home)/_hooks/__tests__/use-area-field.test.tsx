import { act, renderHook } from "@testing-library/react";
import type { KeyboardEvent } from "react";
import { describe, expect, it, vi } from "vitest";

const { useAreas } = vi.hoisted(() => ({ useAreas: vi.fn() }));

vi.mock("@/api/area/tanstack/use-areas", () => ({ useAreas }));

import type { AreaResponse } from "@/api/area/api/get-areas";

import { useAreaField } from "../use-area-field";

function area(name: string, id = name): AreaResponse {
  return { id, parentId: null, code: id, name, type: "city" };
}

function setAreas(data: AreaResponse[], overrides: Record<string, unknown> = {}) {
  useAreas.mockReturnValue({
    data,
    isFetching: false,
    isError: false,
    ...overrides,
  });
}

function keyEvent(key: string): KeyboardEvent<HTMLInputElement> {
  return {
    key,
    preventDefault: vi.fn(),
  } as unknown as KeyboardEvent<HTMLInputElement>;
}

function setup(initialValue = "") {
  const onInput = vi.fn();
  const onPick = vi.fn();
  const view = renderHook(() =>
    useAreaField({ value: initialValue, onInput, onPick }),
  );
  return { onInput, onPick, ...view };
}

describe("useAreaField — combobox điểm đi/đến", () => {
  it("mở danh sách khi focus và gõ, đóng khi blur", () => {
    setAreas([area("Hà Nội"), area("Vinh")]);
    const { result } = setup();

    expect(result.current.showList).toBe(false);

    act(() => result.current.handleFocus());
    expect(result.current.showList).toBe(true);

    act(() => result.current.handleBlur());
    expect(result.current.showList).toBe(false);
    expect(result.current.activeIndex).toBe(-1);
  });

  it("handleChange gọi onInput, mở danh sách và đặt lại chỉ số chọn", () => {
    setAreas([area("Hà Nội")]);
    const { result, onInput } = setup();

    act(() => result.current.handleKeyDown(keyEvent("ArrowDown")));
    act(() => result.current.handleChange("Hà"));

    expect(onInput).toHaveBeenCalledWith("Hà");
    expect(result.current.showList).toBe(true);
    expect(result.current.activeIndex).toBe(-1);
  });

  it("loại trùng tên và cắt tối đa MAX_OPTIONS (50)", () => {
    const duplicated = [
      area("Hà Nội", "a"),
      area(" hà nội ", "b"),
      area("Vinh", "c"),
    ];
    setAreas(duplicated);
    const { result } = setup();
    expect(result.current.options.map((o) => o.id)).toEqual(["a", "c"]);
    expect(result.current.truncated).toBe(false);
  });

  it("đánh dấu truncated khi có hơn 50 địa điểm", () => {
    setAreas(
      Array.from({ length: 60 }, (_, index) => area(`Khu ${index}`, `k${index}`)),
    );
    const { result } = setup();
    expect(result.current.options).toHaveLength(50);
    expect(result.current.truncated).toBe(true);
  });

  it("điều hướng ArrowDown/ArrowUp và chọn bằng Enter", () => {
    setAreas([area("Hà Nội", "a"), area("Vinh", "b")]);
    const { result, onPick } = setup();
    act(() => result.current.handleFocus());

    act(() => result.current.handleKeyDown(keyEvent("ArrowDown")));
    expect(result.current.activeIndex).toBe(0);

    act(() => result.current.handleKeyDown(keyEvent("ArrowDown")));
    expect(result.current.activeIndex).toBe(1);

    act(() => result.current.handleKeyDown(keyEvent("ArrowDown")));
    expect(result.current.activeIndex).toBe(1); // kẹp ở cuối danh sách

    act(() => result.current.handleKeyDown(keyEvent("ArrowUp")));
    expect(result.current.activeIndex).toBe(0);

    act(() => result.current.handleKeyDown(keyEvent("Enter")));
    expect(onPick).toHaveBeenCalledWith(expect.objectContaining({ id: "a" }));
    expect(result.current.showList).toBe(false);
  });

  it("Escape đóng danh sách, Enter khi chưa chọn không pick", () => {
    setAreas([area("Hà Nội", "a")]);
    const { result, onPick } = setup();
    act(() => result.current.handleFocus());

    act(() => result.current.handleKeyDown(keyEvent("Enter")));
    expect(onPick).not.toHaveBeenCalled();

    act(() => result.current.handleKeyDown(keyEvent("ArrowDown")));
    act(() => result.current.handleKeyDown(keyEvent("Escape")));
    expect(result.current.showList).toBe(false);
    expect(result.current.activeIndex).toBe(-1);
  });

  it("ArrowUp từ trạng thái chưa chọn giữ nguyên -1", () => {
    setAreas([area("Hà Nội", "a")]);
    const { result } = setup();
    act(() => result.current.handleFocus());

    act(() => result.current.handleKeyDown(keyEvent("ArrowUp")));
    expect(result.current.activeIndex).toBe(-1);
  });
});
