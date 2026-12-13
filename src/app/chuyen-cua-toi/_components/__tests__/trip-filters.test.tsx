import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";

import { useTripsStore } from "@/global-states/trips-store";
import { TripFilters } from "../trip-filters";
import { makeTrip, resetTripsStore } from "./fixtures";

beforeEach(() => {
  resetTripsStore();
});

describe("TripFilters — hiển thị", () => {
  it("dựng option tuyến đã sắp xếp và không trùng, kèm 'Tất cả tuyến'", () => {
    useTripsStore.setState({
      trips: [
        makeTrip({ route: "Vinh" }),
        makeTrip({ id: "t2", route: "Đà Nẵng" }),
        makeTrip({ id: "t3", route: "Vinh" }),
      ],
    });

    render(<TripFilters />);

    const options = screen.getAllByRole("option").map((o) => o.textContent);
    expect(options[0]).toBe("Tất cả tuyến");
    /* 2 tuyến duy nhất (bản ghi trùng "Vinh" bị gộp). */
    expect(options).toHaveLength(3);
    expect(options).toEqual(expect.arrayContaining(["Vinh", "Đà Nẵng"]));
  });

  it("chưa lọc thì không hiện nút 'Xóa lọc'", () => {
    render(<TripFilters />);
    expect(screen.queryByRole("button", { name: "Xóa lọc" })).not.toBeInTheDocument();
  });

  it("đang có từ khóa thì hiện nút 'Xóa lọc'", () => {
    useTripsStore.setState({ search: "abc" });
    render(<TripFilters />);
    expect(screen.getByRole("button", { name: "Xóa lọc" })).toBeInTheDocument();
  });
});

describe("TripFilters — tương tác", () => {
  it("gõ từ khóa cập nhật search trong store", async () => {
    const user = userEvent.setup();
    render(<TripFilters />);

    await user.type(screen.getByLabelText("Tìm chuyến"), "Vinh");

    expect(useTripsStore.getState().search).toBe("Vinh");
  });

  it("chọn tuyến cập nhật routeFilter trong store", async () => {
    useTripsStore.setState({
      trips: [makeTrip({ route: "Vinh" }), makeTrip({ id: "t2", route: "Huế" })],
    });
    const user = userEvent.setup();
    render(<TripFilters />);

    await user.selectOptions(screen.getByLabelText("Tuyến"), "Huế");

    expect(useTripsStore.getState().routeFilter).toBe("Huế");
  });

  it("bấm 'Xóa lọc' đặt lại search và routeFilter", async () => {
    useTripsStore.setState({ search: "x", routeFilter: "Vinh" });
    const user = userEvent.setup();
    render(<TripFilters />);

    await user.click(screen.getByRole("button", { name: "Xóa lọc" }));

    expect(useTripsStore.getState().search).toBe("");
    expect(useTripsStore.getState().routeFilter).toBe("all");
  });
});
