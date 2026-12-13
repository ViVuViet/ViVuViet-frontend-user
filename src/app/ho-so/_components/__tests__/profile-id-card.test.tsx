import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";

import {
  PROFILE_DEFAULTS,
  useProfileStore,
} from "@/global-states/profile-store";
import { ProfileIdCard } from "../profile-id-card";

beforeEach(() => {
  useProfileStore.setState({
    values: { ...PROFILE_DEFAULTS },
    saved: { ...PROFILE_DEFAULTS },
    savedAt: 0,
    invalidFields: {},
    status: null,
  });
});

describe("ProfileIdCard", () => {
  it("hiển thị tên, SĐT, email và chữ viết tắt tên", () => {
    useProfileStore.setState({
      values: {
        fullName: "Nguyễn Văn An",
        email: "an@example.com",
        phone: "0912345678",
      },
    });

    render(<ProfileIdCard />);

    expect(screen.getByText("Nguyễn Văn An")).toBeInTheDocument();
    expect(screen.getByText("0912345678")).toBeInTheDocument();
    expect(screen.getByText("an@example.com")).toBeInTheDocument();
    expect(screen.getByText("NA")).toBeInTheDocument();
    expect(screen.getByText("Đã xác thực")).toBeInTheDocument();
  });

  it("tên rỗng dùng chữ viết tắt mặc định VV", () => {
    render(<ProfileIdCard />);
    expect(screen.getByText("VV")).toBeInTheDocument();
  });
});
