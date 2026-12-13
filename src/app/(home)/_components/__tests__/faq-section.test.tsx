import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { FaqSection } from "../faq-section";

const Q1 = /Xe ghép liên tỉnh là gì/;
const Q2 = /Tôi có thể hủy chuyến không/;

describe("FaqSection — accordion", () => {
  it("mở sẵn câu hỏi đầu tiên, các câu khác đóng", () => {
    render(<FaqSection />);

    expect(screen.getByRole("button", { name: Q1 })).toHaveAttribute(
      "aria-expanded",
      "true",
    );
    expect(screen.getByRole("button", { name: Q2 })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
    expect(document.getElementById("faq-panel-1")).toBeVisible();
    expect(document.getElementById("faq-panel-2")).not.toBeVisible();
  });

  it("bấm câu hỏi khác thì mở câu đó và đóng câu đang mở", async () => {
    const user = userEvent.setup();
    render(<FaqSection />);

    await user.click(screen.getByRole("button", { name: Q2 }));

    expect(screen.getByRole("button", { name: Q2 })).toHaveAttribute(
      "aria-expanded",
      "true",
    );
    expect(screen.getByRole("button", { name: Q1 })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
  });

  it("bấm lại câu đang mở thì đóng lại", async () => {
    const user = userEvent.setup();
    render(<FaqSection />);

    await user.click(screen.getByRole("button", { name: Q1 }));

    expect(screen.getByRole("button", { name: Q1 })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
    expect(document.getElementById("faq-panel-1")).not.toBeVisible();
  });
});
