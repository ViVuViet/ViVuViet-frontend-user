import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { PageButton } from "../page-button";

describe("PageButton", () => {
  it("gọi onClick khi bấm", async () => {
    const onClick = vi.fn();
    const user = userEvent.setup();
    render(<PageButton onClick={onClick}>2</PageButton>);

    await user.click(screen.getByRole("button", { name: "2" }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("trang hiện tại có aria-current=page", () => {
    render(
      <PageButton current aria-current="page" onClick={() => {}}>
        3
      </PageButton>,
    );

    expect(screen.getByRole("button", { name: "3" })).toHaveAttribute(
      "aria-current",
      "page",
    );
  });

  it("bị vô hiệu hoá thì không phát sinh click", async () => {
    const onClick = vi.fn();
    const user = userEvent.setup();
    render(
      <PageButton disabled onClick={onClick}>
        Sau
      </PageButton>,
    );

    const button = screen.getByRole("button", { name: "Sau" });
    expect(button).toBeDisabled();
    await user.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });
});
