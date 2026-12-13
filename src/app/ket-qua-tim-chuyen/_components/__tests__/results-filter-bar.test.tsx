import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";

import { MAX_TIME, useSearchFiltersStore } from "@/global-states/search-filters-store";
import { ResultsFilterBar } from "../results-filter-bar";

beforeEach(() => {
  useSearchFiltersStore.setState({
    sort: "gio",
    timeFrom: 0,
    timeTo: MAX_TIME,
    page: 1,
  });
});

describe("ResultsFilterBar — sắp xếp và đặt lại", () => {
  it("đổi kiểu sắp xếp cập nhật store và đưa về trang 1", async () => {
    useSearchFiltersStore.setState({ page: 3 });
    const user = userEvent.setup();
    render(<ResultsFilterBar />);

    await user.selectOptions(screen.getByLabelText("Sắp xếp"), "gia");

    expect(useSearchFiltersStore.getState().sort).toBe("gia");
    expect(useSearchFiltersStore.getState().page).toBe(1);
  });

  it("bấm 'Xóa lọc' đặt lại sắp xếp và khung giờ", async () => {
    useSearchFiltersStore.setState({ sort: "gia", timeFrom: 300, timeTo: 900 });
    const user = userEvent.setup();
    render(<ResultsFilterBar />);

    await user.click(screen.getByRole("button", { name: "Xóa lọc" }));

    const state = useSearchFiltersStore.getState();
    expect(state.sort).toBe("gio");
    expect(state.timeFrom).toBe(0);
    expect(state.timeTo).toBe(MAX_TIME);
  });

  it("nhúng thanh kéo chọn khung giờ", () => {
    render(<ResultsFilterBar />);
    expect(screen.getByLabelText("Giờ đi từ")).toBeInTheDocument();
    expect(screen.getByLabelText("Giờ đi đến")).toBeInTheDocument();
  });
});
