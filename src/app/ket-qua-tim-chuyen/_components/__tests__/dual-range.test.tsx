import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";

import { MAX_TIME, useSearchFiltersStore } from "@/global-states/search-filters-store";
import { DualRange } from "../dual-range";

function reset() {
  useSearchFiltersStore.setState({
    sort: "gio",
    timeFrom: 0,
    timeTo: MAX_TIME,
    page: 1,
  });
}

beforeEach(reset);

function dragFrom(value: number) {
  fireEvent.change(screen.getByLabelText("Giờ đi từ"), {
    target: { value: String(value) },
  });
}

function dragTo(value: number) {
  fireEvent.change(screen.getByLabelText("Giờ đi đến"), {
    target: { value: String(value) },
  });
}

describe("DualRange — nhãn khung giờ", () => {
  it("mặc định hiển thị 'Cả ngày'", () => {
    render(<DualRange />);
    expect(screen.getByText("Cả ngày")).toBeInTheDocument();
  });

  it("kéo mốc bắt đầu hiển thị 'Từ <giờ>' và cập nhật store", () => {
    render(<DualRange />);
    dragFrom(600);

    expect(useSearchFiltersStore.getState().timeFrom).toBe(600);
    expect(screen.getByText("Từ 10:00")).toBeInTheDocument();
  });

  it("kéo mốc kết thúc hiển thị 'Đến <giờ>'", () => {
    render(<DualRange />);
    dragTo(30);

    expect(useSearchFiltersStore.getState().timeTo).toBe(30);
    expect(screen.getByText("Đến 00:30")).toBeInTheDocument();
  });
});

describe("DualRange — ràng buộc khoảng tối thiểu", () => {
  it("mốc bắt đầu không được vượt quá mốc kết thúc trừ 30 phút", () => {
    render(<DualRange />);
    dragFrom(1430);

    expect(useSearchFiltersStore.getState().timeFrom).toBe(1410);
    expect(screen.getByText("Từ 23:30")).toBeInTheDocument();
  });

  it("mốc kết thúc bị đẩy lên khi kéo xuống dưới mốc bắt đầu", () => {
    render(<DualRange />);
    dragFrom(600);
    dragTo(30);

    expect(useSearchFiltersStore.getState().timeTo).toBe(630);
    expect(screen.getByText("10:00 – 10:30")).toBeInTheDocument();
  });
});
