import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";

import { useTripsStore } from "@/global-states/trips-store";
import { TripTabs } from "../trip-tabs";
import { resetTripsStore } from "./fixtures";

const COUNTS = { "sap-toi": 3, "dang-di": 2, "hoan-thanh": 0, "da-huy": 1 };

beforeEach(() => {
  resetTripsStore();
});

describe("TripTabs — hiển thị", () => {
  it("render đủ 4 tab với số lượng tương ứng, kể cả 0", () => {
    render(<TripTabs counts={COUNTS} />);

    expect(screen.getAllByRole("tab")).toHaveLength(4);
    expect(screen.getByRole("tab", { name: /Sắp tới/ })).toHaveTextContent("3");
    expect(screen.getByRole("tab", { name: /Đang đi/ })).toHaveTextContent("2");
    expect(screen.getByRole("tab", { name: /Đã hoàn thành/ })).toHaveTextContent("0");
    expect(screen.getByRole("tab", { name: /Đã hủy/ })).toHaveTextContent("1");
  });

  it("chỉ tab đang chọn là tabbable (tabIndex=0) và aria-selected=true", () => {
    useTripsStore.setState({ tab: "hoan-thanh" });
    render(<TripTabs counts={COUNTS} />);

    const active = screen.getByRole("tab", { name: /Đã hoàn thành/ });
    expect(active).toHaveAttribute("aria-selected", "true");
    expect(active).toHaveAttribute("tabindex", "0");

    for (const other of screen.getAllByRole("tab")) {
      if (other === active) continue;
      expect(other).toHaveAttribute("aria-selected", "false");
      expect(other).toHaveAttribute("tabindex", "-1");
    }
  });
});

describe("TripTabs — tương tác", () => {
  it("bấm một tab đổi tab đang chọn trong store", async () => {
    const user = userEvent.setup();
    render(<TripTabs counts={COUNTS} />);

    await user.click(screen.getByRole("tab", { name: /Đang đi/ }));

    expect(useTripsStore.getState().tab).toBe("dang-di");
    expect(screen.getByRole("tab", { name: /Đang đi/ })).toHaveAttribute(
      "aria-selected",
      "true",
    );
  });

  it("ArrowRight/ArrowLeft di chuyển và chọn tab kế/trước", async () => {
    const user = userEvent.setup();
    render(<TripTabs counts={COUNTS} />);

    screen.getByRole("tab", { name: /Sắp tới/ }).focus();
    await user.keyboard("{ArrowRight}");
    expect(useTripsStore.getState().tab).toBe("dang-di");

    await user.keyboard("{ArrowLeft}");
    expect(useTripsStore.getState().tab).toBe("sap-toi");
  });

  it("Home và End nhảy về tab đầu/cuối", async () => {
    const user = userEvent.setup();
    render(<TripTabs counts={COUNTS} />);

    screen.getByRole("tab", { name: /Sắp tới/ }).focus();
    await user.keyboard("{End}");
    expect(useTripsStore.getState().tab).toBe("da-huy");

    await user.keyboard("{Home}");
    expect(useTripsStore.getState().tab).toBe("sap-toi");
  });

  it("ArrowRight ở tab cuối quay vòng về tab đầu", async () => {
    const user = userEvent.setup();
    useTripsStore.setState({ tab: "da-huy" });
    render(<TripTabs counts={COUNTS} />);

    screen.getByRole("tab", { name: /Đã hủy/ }).focus();
    await user.keyboard("{ArrowRight}");

    expect(useTripsStore.getState().tab).toBe("sap-toi");
  });
});
