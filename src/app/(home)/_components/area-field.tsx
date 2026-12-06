"use client";

import type { AreaResponse } from "@/api/area/api/get-areas";
import { IconPin } from "@/components/icons";
import { useAreaField } from "../_hooks/use-area-field";

const DROPDOWN =
  "scroll-area absolute inset-x-0 top-[calc(100%+4px)] z-[5] max-h-[248px] overflow-auto rounded-[12px] border border-[var(--border)] bg-white p-1 shadow-[0_18px_40px_-20px_rgba(8,20,38,0.35)]";

const OPTION =
  "flex w-full cursor-pointer items-center justify-between gap-3 rounded-[9px] px-3 py-2 text-left text-[14px] font-medium text-[var(--ink)]";

const OPTION_ACTIVE = "bg-[var(--sky-50)] text-[var(--sky-800)]";

const HINT = "px-3 py-2.5 text-[12.5px] font-medium text-[var(--slate-500)]";

const AREA_TYPE_LABEL: Record<string, string> = {
  city: "Thành phố",
  province: "Tỉnh",
  district: "Quận/Huyện",
  ward: "Phường/Xã",
};

export type AreaFieldProps = {
  id: string;
  name: string;
  label: string;
  placeholder: string;
  value: string;
  invalid: boolean;
  labelClassName: string;
  iconClassName: string;
  inputClassName: string;
  inputRef?: (element: HTMLInputElement | null) => void;
  /* Người dùng gõ tự do (bỏ id đã chọn) */
  onInput: (value: string) => void;
  /* Người dùng chọn một địa điểm từ gợi ý API (kèm id) */
  onPick: (area: AreaResponse) => void;
};

/*
 * Ô nhập điểm đi/đến dạng combobox: gợi ý lấy từ API /areas theo từ khóa.
 * Chọn một gợi ý sẽ lưu cả tên lẫn id để màn kết quả gọi /trips chính xác.
 */
export function AreaField({
  id,
  name,
  label,
  placeholder,
  value,
  invalid,
  labelClassName,
  iconClassName,
  inputClassName,
  inputRef,
  onInput,
  onPick,
}: AreaFieldProps) {
  const {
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
  } = useAreaField({ value, onInput, onPick });

  return (
    <div>
      <label className={labelClassName} htmlFor={id}>
        {label}
      </label>
      <div className="relative">
        <IconPin className={iconClassName} />
        <input
          className={inputClassName}
          id={id}
          name={name}
          ref={inputRef}
          type="text"
          role="combobox"
          aria-expanded={showList}
          aria-controls={showList ? listId : undefined}
          aria-autocomplete="list"
          aria-activedescendant={
            activeIndex >= 0 && options[activeIndex]
              ? `${listId}-${activeIndex}`
              : undefined
          }
          aria-invalid={invalid || undefined}
          autoComplete="off"
          placeholder={placeholder}
          value={value}
          onChange={(event) => handleChange(event.target.value)}
          onFocus={handleFocus}
          onClick={handleFocus}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
        />

        {showList ? (
          <div className={DROPDOWN}>
            <ul id={listId} role="listbox" aria-label={`Gợi ý ${label.toLowerCase()}`}>
              {options.map((area, index) => (
                <li
                  key={area.id}
                  id={`${listId}-${index}`}
                  role="option"
                  aria-selected={index === activeIndex}
                  className={`${OPTION} ${
                    index === activeIndex
                      ? OPTION_ACTIVE
                      : "hover:bg-[var(--sky-50)]"
                  }`}
                  /* Dùng mousedown để chọn trước khi input kịp blur */
                  onMouseDown={(event) => {
                    event.preventDefault();
                    pick(area);
                  }}
                  onMouseEnter={() => handleOptionEnter(index)}
                >
                  <span className="truncate">{area.name}</span>
                  <span className="shrink-0 text-[11px] font-semibold text-[var(--slate-400)]">
                    {AREA_TYPE_LABEL[area.type.trim().toLowerCase()] ?? area.type}
                  </span>
                </li>
              ))}
            </ul>
            {!options.length ? (
              <p className={HINT}>
                {isError
                  ? "Không tải được danh sách địa điểm. Vui lòng thử lại."
                  : isFetching
                    ? "Đang tìm địa điểm..."
                    : "Không tìm thấy địa điểm phù hợp."}
              </p>
            ) : truncated ? (
              <p className={HINT}>
                Còn nhiều địa điểm khác — nhập tên để lọc bớt.
              </p>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}
