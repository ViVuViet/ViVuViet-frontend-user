import { beforeEach, describe, expect, it } from "vitest";

import {
  MAX_TIME,
  MIN_GAP,
  filterRides,
  sortRides,
  useSearchFiltersStore,
} from "../search-filters-store";

function resetStore() {
  useSearchFiltersStore.setState({
    sort: "gio",
    timeFrom: 0,
    timeTo: MAX_TIME,
    page: 1,
  });
}

describe("search-filters-store", () => {
  beforeEach(resetStore);

  it("đổi sắp xếp đưa về trang 1", () => {
    useSearchFiltersStore.setState({ page: 3 });
    useSearchFiltersStore.getState().setSort("gia");

    expect(useSearchFiltersStore.getState().sort).toBe("gia");
    expect(useSearchFiltersStore.getState().page).toBe(1);
  });

  it("setTimeFrom kẹp biên và giữ khoảng tối thiểu", () => {
    useSearchFiltersStore.getState().setTimeFrom(-100);
    expect(useSearchFiltersStore.getState().timeFrom).toBe(0);

    useSearchFiltersStore.getState().setTimeFrom(5000);
    expect(useSearchFiltersStore.getState().timeFrom).toBe(MAX_TIME - MIN_GAP);

    useSearchFiltersStore.setState({ timeTo: MAX_TIME });
    useSearchFiltersStore.getState().setTimeFrom(MAX_TIME);
    expect(useSearchFiltersStore.getState().timeFrom).toBe(MAX_TIME - MIN_GAP);
  });

  it("setTimeTo kẹp biên và nới khoảng tối thiểu phía trên", () => {
    useSearchFiltersStore.setState({ timeFrom: 600 });
    useSearchFiltersStore.getState().setTimeTo(610);
    expect(useSearchFiltersStore.getState().timeTo).toBe(600 + MIN_GAP);

    useSearchFiltersStore.getState().setTimeTo(9999);
    expect(useSearchFiltersStore.getState().timeTo).toBe(MAX_TIME);

    useSearchFiltersStore.getState().setTimeTo(-10);
    expect(useSearchFiltersStore.getState().timeTo).toBe(600 + MIN_GAP);
  });

  it("resetFilters trả toàn bộ về mặc định", () => {
    useSearchFiltersStore.setState({
      sort: "gia",
      timeFrom: 300,
      timeTo: 600,
      page: 4,
    });

    useSearchFiltersStore.getState().resetFilters();

    expect(useSearchFiltersStore.getState()).toMatchObject({
      sort: "gio",
      timeFrom: 0,
      timeTo: MAX_TIME,
      page: 1,
    });
  });

  it("filterRides bao gồm đúng hai biên giờ", () => {
    const rides = [
      { id: "a", departureMin: 0, price: 100 },
      { id: "b", departureMin: 300, price: 200 },
      { id: "c", departureMin: 600, price: 50 },
    ];

    expect(
      filterRides(rides, { timeFrom: 300, timeTo: 600 }).map((r) => r.id),
    ).toEqual(["b", "c"]);
  });

  it("sortRides theo giờ/giá và không mutate mảng gốc", () => {
    const rides = [
      { id: "a", departureMin: 600, price: 100 },
      { id: "b", departureMin: 300, price: 300 },
      { id: "c", departureMin: 900, price: 50 },
    ];

    expect(sortRides(rides, "gio").map((r) => r.id)).toEqual(["b", "a", "c"]);
    expect(sortRides(rides, "gia").map((r) => r.id)).toEqual(["c", "a", "b"]);
    expect(rides.map((r) => r.id)).toEqual(["a", "b", "c"]);
  });
});