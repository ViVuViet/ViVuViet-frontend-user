import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { holder } = vi.hoisted(() => ({
  holder: { current: new URLSearchParams() },
}));

vi.mock("next/navigation", () => ({
  useSearchParams: () => holder.current,
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    prefetch: vi.fn(),
    back: vi.fn(),
    refresh: vi.fn(),
  }),
  usePathname: () => "/ket-qua-tim-chuyen",
  useParams: () => ({}),
}));

import type { TripResponse } from "@/api/trip/api/types";
import { MAX_TIME, useSearchFiltersStore } from "@/global-states/search-filters-store";
import { jsonEnvelope } from "@/test/helpers/api";
import { server } from "@/test/msw/server";
import { SearchResults } from "../search-results";

const TRIPS_URL = "http://localhost:8080/trips";
const SEATS_URL = "http://localhost:8080/trips/trip-1/seats";
const AREAS_URL = "http://localhost:8080/areas";

function makeTrip(overrides: Partial<TripResponse> = {}): TripResponse {
  return {
    id: "trip-1",
    companyId: "c1",
    companyName: "Nhà xe Phương Nam",
    routeId: "r1",
    routeCode: "HN-VINH",
    routeName: "Hà Nội - Vinh",
    originAreaId: "hn",
    originAreaName: "Hà Nội",
    destinationAreaId: "vinh",
    destinationAreaName: "Vinh",
    tripCode: "VC-1001",
    departureAt: "2026-01-15T08:00:00+07:00",
    expectedArrivalAt: "2026-01-15T14:00:00+07:00",
    actualDepartureAt: null,
    actualArrivalAt: null,
    bookingCutoffAt: null,
    baseFareAmount: 250000,
    status: "SCHEDULED",
    salesStatus: "OPEN",
    cancelledAt: null,
    cancellationReason: null,
    cancellationDescription: null,
    createdAt: "2026-01-01T00:00:00+07:00",
    updatedAt: "2026-01-01T00:00:00+07:00",
    ...overrides,
  };
}

function renderResults() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={client}>
      <SearchResults />
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  holder.current = new URLSearchParams({
    fromId: "hn",
    toId: "vinh",
    date: "2026-01-15",
  });
  useSearchFiltersStore.setState({
    sort: "gio",
    timeFrom: 0,
    timeTo: MAX_TIME,
    page: 1,
  });
});

describe("SearchResults — trạng thái danh sách", () => {
  it("tải thành công: hiển thị danh sách chuyến và câu trạng thái", async () => {
    server.use(
      http.get(TRIPS_URL, () => jsonEnvelope([makeTrip()])),
      http.get(SEATS_URL, () => jsonEnvelope([])),
    );

    renderResults();

    expect(
      await screen.findByText(/Tìm thấy 1 chuyến khớp tìm kiếm/),
    ).toBeInTheDocument();
    expect(screen.getByRole("article")).toBeInTheDocument();
    expect(screen.getByText("08:00 – 14:00")).toBeInTheDocument();
  });

  it("không có chuyến: hiển thị empty state của kết quả", async () => {
    server.use(http.get(TRIPS_URL, () => jsonEnvelope([])));

    renderResults();

    expect(
      await screen.findByText("Không có chuyến phù hợp"),
    ).toBeInTheDocument();
    expect(screen.queryByRole("article")).not.toBeInTheDocument();
  });

  it("lỗi tải chuyến: hiển thị error state kèm nút thử lại", async () => {
    server.use(
      http.get(TRIPS_URL, () =>
        HttpResponse.json(
          { code: 500, message: "Lỗi", wsResponse: null },
          { status: 500 },
        ),
      ),
    );

    renderResults();

    expect(
      await screen.findByText("Không tải được danh sách chuyến"),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Thử lại" })).toBeInTheDocument();
  });

  it("không nhận diện được địa điểm: hiển thị NoAreaState", async () => {
    holder.current = new URLSearchParams({ from: "Xyz", to: "Abc" });
    server.use(http.get(AREAS_URL, () => jsonEnvelope([])));

    renderResults();

    expect(
      await screen.findByText("Chưa nhận diện được địa điểm"),
    ).toBeInTheDocument();
  });
});
