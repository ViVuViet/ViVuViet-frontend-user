"use client";

import {
  useDeferredValue,
  useId,
  useMemo,
  useState,
  type KeyboardEvent,
} from "react";
import type { AreaResponse } from "@/api/area/api/get-areas";
import { useAreas } from "@/api/area/tanstack/use-areas";

/* Số gợi ý tối đa render mỗi lần, tránh danh sách quá nặng khi chưa gõ từ khóa */
const MAX_OPTIONS = 50;

/*
 * Logic ô nhập điểm đi/đến dạng combobox: gợi ý lấy từ API /areas theo từ khóa,
 * điều hướng bằng bàn phím và chọn một gợi ý. Component chỉ còn render.
 */
export function useAreaField({
  value,
  onInput,
  onPick,
}: {
  value: string;
  onInput: (value: string) => void;
  onPick: (area: AreaResponse) => void;
}) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const listId = useId();

  /* Trì hoãn từ khóa để không gọi API theo từng ký tự (không dùng timer) */
  const deferred = useDeferredValue(value.trim());
  /* Mở ô là hiện danh sách ngay: chưa gõ thì lấy toàn bộ, gõ tới đâu lọc tới đó */
  const enabled = open;

  const { data, isFetching, isError } = useAreas(
    { keyword: deferred || undefined },
    { enabled, staleTime: 60_000 },
  );

  const options = useMemo(() => {
    const seen = new Set<string>();
    const unique = (data ?? []).filter((area) => {
      const key = area.name.trim().toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
    return unique.slice(0, MAX_OPTIONS);
  }, [data]);

  const truncated = (data?.length ?? 0) > MAX_OPTIONS;

  /* Kẹp chỉ số đang chọn theo danh sách gợi ý hiện tại (không cần effect) */
  const activeIndex = active >= 0 && active < options.length ? active : -1;

  const showList = open;

  const pick = (area: AreaResponse) => {
    onPick(area);
    setOpen(false);
    setActive(-1);
  };

  const handleChange = (next: string) => {
    onInput(next);
    setOpen(true);
    setActive(-1);
  };

  const handleFocus = () => setOpen(true);

  const handleBlur = () => {
    setOpen(false);
    setActive(-1);
  };

  const handleOptionEnter = (index: number) => setActive(index);

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setOpen(true);
      setActive((prev) => Math.min(prev + 1, options.length - 1));
      return;
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((prev) => Math.max(prev - 1, -1));
      return;
    }
    if (event.key === "Enter") {
      if (showList && activeIndex >= 0 && options[activeIndex]) {
        event.preventDefault();
        pick(options[activeIndex]);
      }
      return;
    }
    if (event.key === "Escape") {
      setOpen(false);
      setActive(-1);
    }
  };

  return {
    listId,
    showList,
    activeIndex,
    options,
    truncated,
    isFetching,
    isError,
    pick,
    handleChange,
    handleFocus,
    handleBlur,
    handleOptionEnter,
    handleKeyDown,
  };
}
