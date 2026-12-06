"use client";

import { forwardRef } from "react";
import { createPortal } from "react-dom";
import { IconCalendar, IconChevronDown, IconChevronRight } from "@/components/icons";
import {
  formatDisplay,
  MONTH_NAMES,
  MONTH_SHORT,
  pad,
  useDatePicker,
} from "@/hooks/use-date-picker";

export type DatePickerPrecision = "day" | "month" | "year";

type DatePickerProps = {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  invalid?: boolean;
  className?: string;
  min?: string;
  max?: string;
  clearable?: boolean;
  precision?: DatePickerPrecision;
};

const WEEKDAYS = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];

const DEFAULT_PLACEHOLDER: Record<DatePickerPrecision, string> = {
  day: "Chọn ngày",
  month: "Chọn tháng",
  year: "Chọn năm",
};

const CONTROL_BASE =
  "h-12 w-full rounded-[12px] border bg-[#fafcfe] pl-10 pr-[13px] text-[14.5px] font-medium text-[var(--ink)] scheme-light transition-[border-color,box-shadow,background] duration-[var(--dur)] ease-[var(--ease)] hover:border-[var(--slate-300)] focus:border-[var(--sky-500)] focus:bg-white focus:shadow-[0_0_0_4px_rgba(14,165,233,0.13)] focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 max-[900px]:text-base";

const CONTROL_INVALID =
  "border-[#fca5a5] bg-[#fff8f8] focus:shadow-[0_0_0_4px_rgba(220,38,38,0.12)]";

const PANEL_SHELL =
  "scroll-area fixed z-[120] overflow-y-auto rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-md)] animate-[panelIn_0.18s_var(--ease)]";

function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

export const DatePicker = forwardRef<HTMLButtonElement, DatePickerProps>(
  function DatePicker(
    {
      id,
      value,
      onChange,
      placeholder,
      disabled,
      invalid,
      className,
      min,
      max,
      clearable = true,
      precision = "day",
    },
    ref,
  ) {
    const {
      triggerRef,
      panelRef,
      baseId,
      open,
      setOpen,
      openPicker,
      panelView,
      setPanelView,
      view,
      position,
      parsed,
      now,
      todayISO,
      todayValue,
      days,
      years,
      isDisabled,
      title,
      close,
      choose,
      goPrev,
      goNext,
      selectMonth,
      selectYear,
      handleGridKeyDown,
    } = useDatePicker({ id, value, onChange, min, max, precision }, ref);

    const navButtonClass =
      "grid h-9 w-9 place-items-center rounded-lg text-[var(--slate-500)] transition-colors hover:bg-[var(--sky-50)] hover:text-[var(--sky-700)]";

    return (
      <div className={cx("relative min-w-0", className)}>
        <button
          ref={triggerRef}
          type="button"
          id={id}
          disabled={disabled}
          role="combobox"
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-controls={open ? `${baseId}-panel` : undefined}
          aria-invalid={invalid || undefined}
          onClick={() => (open ? setOpen(false) : openPicker())}
          onKeyDown={(event) => {
            if (event.key === "Escape" && open) {
              event.preventDefault();
              setOpen(false);
            }
            if (event.key === "ArrowDown") {
              event.preventDefault();
              openPicker();
            }
          }}
          className={cx(
            CONTROL_BASE,
            "flex items-center justify-between gap-2 border-[var(--border)] text-left",
            invalid && CONTROL_INVALID,
          )}
        >
          <IconCalendar className="pointer-events-none absolute left-[13px] top-1/2 size-[18px] -translate-y-1/2 text-[var(--sky-600)]" />

          <span
            className={cx(
              "truncate",
              parsed ? "text-[var(--ink)]" : "font-normal text-[var(--slate-400)]",
            )}
          >
            {parsed
              ? formatDisplay(parsed)
              : (placeholder ?? DEFAULT_PLACEHOLDER[precision])}
          </span>

          <IconChevronDown
            className={cx(
              "size-4 flex-none text-[var(--slate-400)] transition-transform duration-200",
              open && "rotate-180",
            )}
          />
        </button>

        {open && position
          ? createPortal(
              <div
                ref={panelRef}
                id={`${baseId}-panel`}
                role="dialog"
                aria-label={DEFAULT_PLACEHOLDER[precision]}
                onKeyDown={handleGridKeyDown}
                className={cx(PANEL_SHELL, "w-full p-3")}
                style={{
                  left: position.left,
                  width: position.width,
                  top: position.top,
                  bottom: position.bottom,
                  maxHeight: position.maxHeight,
                }}
              >
                <div className="mb-2 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    aria-label={
                      panelView === "days"
                        ? "Tháng trước"
                        : panelView === "months"
                          ? "Năm trước"
                          : "Khoảng năm trước"
                    }
                    onClick={goPrev}
                    className={navButtonClass}
                  >
                    <IconChevronRight className="size-4 rotate-180" />
                  </button>

                  {panelView === "years" ? (
                    <span className="text-[14px] font-bold text-[var(--ink)]">
                      {title}
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() =>
                        setPanelView(panelView === "days" ? "months" : "years")
                      }
                      className="rounded-lg px-2 py-1 text-[14px] font-bold text-[var(--ink)] transition-colors hover:bg-[var(--sky-50)] hover:text-[var(--sky-700)]"
                    >
                      {title}
                    </button>
                  )}

                  <button
                    type="button"
                    aria-label={
                      panelView === "days"
                        ? "Tháng sau"
                        : panelView === "months"
                          ? "Năm sau"
                          : "Khoảng năm sau"
                    }
                    onClick={goNext}
                    className={navButtonClass}
                  >
                    <IconChevronRight className="size-4" />
                  </button>
                </div>

                {panelView === "days" ? (
                  <div className="grid grid-cols-7 gap-0.5">
                    {WEEKDAYS.map((weekday) => (
                      <span
                        key={weekday}
                        className="py-1 text-center text-[10.5px] font-bold uppercase tracking-wide text-[var(--slate-400)]"
                      >
                        {weekday}
                      </span>
                    ))}

                    {days.map((day) => {
                      const dayDisabled = isDisabled(day.iso);
                      const isSelected = day.iso === value;
                      const isToday = day.iso === todayISO;

                      return (
                        <button
                          key={day.iso}
                          type="button"
                          id={`${baseId}-day-${day.iso}`}
                          data-date={day.iso}
                          disabled={dayDisabled}
                          aria-pressed={isSelected}
                          aria-current={isToday ? "date" : undefined}
                          autoFocus={isSelected || (!value && isToday)}
                          onClick={() => choose(day.iso)}
                          className={cx(
                            "grid h-9 w-full place-items-center rounded-lg text-[13px] font-semibold transition-colors",
                            day.inMonth
                              ? "text-[var(--ink)]"
                              : "text-[var(--slate-300)]",
                            !dayDisabled &&
                              !isSelected &&
                              "hover:bg-[var(--sky-50)] hover:text-[var(--sky-700)]",
                            isToday &&
                              !isSelected &&
                              "ring-1 ring-[var(--sky-300)]",
                            isSelected &&
                              "bg-[var(--sky-700)] text-white hover:bg-[var(--sky-800)] hover:text-white",
                            dayDisabled &&
                              "cursor-not-allowed text-[var(--slate-300)] opacity-50",
                          )}
                        >
                          {day.day}
                        </button>
                      );
                    })}
                  </div>
                ) : null}

                {panelView === "months" ? (
                  <div className="grid grid-cols-3 gap-1">
                    {MONTH_SHORT.map((label, index) => {
                      const iso = `${view.year}-${pad(index + 1)}`;
                      const monthDisabled = isDisabled(iso);
                      const isSelected =
                        parsed?.year === view.year && parsed?.month === index;
                      const isCurrent = now
                        ? view.year === now.getFullYear() &&
                          index === now.getMonth()
                        : false;

                      return (
                        <button
                          key={label}
                          type="button"
                          disabled={monthDisabled}
                          aria-pressed={isSelected}
                          aria-label={`${MONTH_NAMES[index]} năm ${view.year}`}
                          onClick={() => selectMonth(index)}
                          className={cx(
                            "grid h-9 w-full place-items-center rounded-lg text-[13px] font-semibold text-[var(--ink)] transition-colors",
                            !monthDisabled &&
                              !isSelected &&
                              "hover:bg-[var(--sky-50)] hover:text-[var(--sky-700)]",
                            isCurrent &&
                              !isSelected &&
                              "ring-1 ring-[var(--sky-300)]",
                            isSelected &&
                              "bg-[var(--sky-700)] text-white hover:bg-[var(--sky-800)] hover:text-white",
                            monthDisabled &&
                              "cursor-not-allowed text-[var(--slate-300)] opacity-50",
                          )}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>
                ) : null}

                {panelView === "years" ? (
                  <div className="grid grid-cols-3 gap-1">
                    {years.map((year) => {
                      const iso = String(year);
                      const yearDisabled = isDisabled(iso);
                      const isSelected = parsed?.year === year;
                      const isCurrent = now ? year === now.getFullYear() : false;

                      return (
                        <button
                          key={year}
                          type="button"
                          disabled={yearDisabled}
                          aria-pressed={isSelected}
                          aria-label={`Năm ${year}`}
                          onClick={() => selectYear(year)}
                          className={cx(
                            "grid h-9 w-full place-items-center rounded-lg text-[13px] font-semibold text-[var(--ink)] transition-colors",
                            !yearDisabled &&
                              !isSelected &&
                              "hover:bg-[var(--sky-50)] hover:text-[var(--sky-700)]",
                            isCurrent &&
                              !isSelected &&
                              "ring-1 ring-[var(--sky-300)]",
                            isSelected &&
                              "bg-[var(--sky-700)] text-white hover:bg-[var(--sky-800)] hover:text-white",
                            yearDisabled &&
                              "cursor-not-allowed text-[var(--slate-300)] opacity-50",
                          )}
                        >
                          {year}
                        </button>
                      );
                    })}
                  </div>
                ) : null}

                <div className="mt-2 flex items-center justify-between gap-2 border-t border-[var(--border-soft)] pt-2">
                  <button
                    type="button"
                    onClick={() => choose(todayValue)}
                    className="rounded-lg px-2.5 py-1.5 text-[12.5px] font-bold text-[var(--sky-700)] transition-colors hover:bg-[var(--sky-50)]"
                  >
                    Hôm nay
                  </button>

                  {clearable ? (
                    <button
                      type="button"
                      onClick={() => {
                        onChange("");
                        close();
                      }}
                      className="rounded-lg px-2.5 py-1.5 text-[12.5px] font-semibold text-[var(--slate-500)] transition-colors hover:bg-[var(--bg)] hover:text-[var(--ink)]"
                    >
                      Xóa
                    </button>
                  ) : null}
                </div>
              </div>,
              document.body,
            )
          : null}
      </div>
    );
  },
);
