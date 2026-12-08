import { beforeEach, describe, expect, it } from "vitest";

import {
  MAX_TIME,
  MIN_GAP,
  filterRides,
  sortRides,
  useSearchFiltersStore,
} from "../search-filters-store";

function reset() {
  useSearchFiltersStore.setState({
    sort: "gio",
    timeFrom: 0,
    timeTo: MAX_TIME,
    page: 1,
  });
}

describe("search-filters-store — biên bổ sung", () => {
  beforeEach(reset);

  it("BUG-CUS-19: goToPage kẹp biên về số nguyên ≥ 1", () => {
    useSearchFiltersStore.getState().goToPage(0);
    expect(useSearchFiltersStore.getState().page).toBe(1);

    useSearchFiltersStore.getState().goToPage(-3);
    expect(useSearchFiltersStore.getState().page).toBe(1);

    useSearchFiltersStore.getState().goToPage(2.7);
    expect(useSearchFiltersStore.getState().page).toBe(2);

    useSearchFiltersStore.getState().goToPage(Number.NaN);
    expect(useSearchFiltersStore.getState().page).toBe(1);

    useSearchFiltersStore.getState().goToPage(4);
    expect(useSearchFiltersStore.getState().page).toBe(4);
  });

  it("setTimeFrom giữ khoảng tối thiểu với timeTo hiện tại", () => {
    useSearchFiltersStore.setState({ timeTo: 100 });
    useSearchFiltersStore.getState().setTimeFrom(95);
    expect(useSearchFiltersStore.getState().timeFrom).toBe(100 - MIN_GAP);
  });

  it(
    "BUG-CUS-08: setTimeFrom(NaN) phải kẹp về 0 thay vì lưu NaN",
    () => {
      useSearchFiltersStore.getState().setTimeFrom(Number.NaN);
      expect(useSearchFiltersStore.getState().timeFrom).toBe(0);
    },
  );

  it(
    "BUG-CUS-08: setTimeTo(NaN) phải kẹp về MAX_TIME thay vì lưu NaN",
    () => {
      useSearchFiltersStore.getState().setTimeTo(Number.NaN);
      expect(useSearchFiltersStore.getState().timeTo).toBe(MAX_TIME);
    },
  );

  it("filterRides bao gồm hai biên và bỏ ngoài khoảng", () => {
    const rides = [
      { id: "a", departureMin: 299, price: 100 },
      { id: "b", departureMin: 300, price: 200 },
      { id: "c", departureMin: 600, price: 50 },
      { id: "d", departureMin: 601, price: 10 },
    ];
    expect(
      filterRides(rides, { timeFrom: 300, timeTo: 600 }).map((r) => r.id),
    ).toEqual(["b", "c"]);
  });

  it("sortRides không mutate mảng gốc", () => {
    const rides = [
      { id: "a", departureMin: 600, price: 100 },
      { id: "b", departureMin: 300, price: 300 },
    ];
    sortRides(rides, "gia");
    expect(rides.map((r) => r.id)).toEqual(["a", "b"]);
  });
});
