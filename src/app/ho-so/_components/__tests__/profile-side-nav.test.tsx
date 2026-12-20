import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http } from "msw";
import { push } from "next/navigation";
import { beforeEach, describe, expect, it } from "vitest";

import { jsonEnvelope } from "@/test/helpers/api";
import { server } from "@/test/msw/server";
import { STORAGE_KEYS } from "@/config/constants/storage";
import { setItem } from "@/config/storage";
import {
  PROFILE_DEFAULTS,
  useProfileStore,
} from "@/global-states/profile-store";
import { useSessionStore } from "@/global-states/session-store";
import { ProfileSideNav } from "../profile-side-nav";

const LOGOUT_URL = "http://localhost:8080/auth/logout";

function renderNav() {
  const client = new QueryClient({ defaultOptions: { mutations: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <ProfileSideNav />
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  (push as unknown as { mockClear: () => void }).mockClear();
  useSessionStore.setState({ user: { name: "A" }, ready: true, readyWithUser: true });
  server.use(http.post(LOGOUT_URL, () => jsonEnvelope(null)));
});

describe("ProfileSideNav", () => {
  it("đánh dấu mục Hồ sơ cá nhân là trang hiện tại và có link chuyến của tôi", () => {
    renderNav();

    expect(screen.getByRole("link", { name: "Hồ sơ cá nhân" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(screen.getByRole("link", { name: "Chuyến của tôi" })).toHaveAttribute(
      "href",
      "/chuyen-cua-toi",
    );
  });

  it("mở và đóng hộp thoại đăng xuất bằng nút 'Ở lại'", async () => {
    const user = userEvent.setup();
    renderNav();

    await user.click(screen.getByRole("button", { name: "Đăng xuất" }));
    const dialog = screen.getByRole("dialog");
    expect(dialog).toHaveAccessibleName("Đăng xuất tài khoản?");

    await user.click(within(dialog).getByRole("button", { name: "Ở lại" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("xác nhận đăng xuất: xoá token, xoá phiên và điều hướng về trang chủ", async () => {
    setItem(STORAGE_KEYS.accessToken, "access");
    setItem(STORAGE_KEYS.refreshToken, "refresh");
    const user = userEvent.setup();
    renderNav();

    await user.click(screen.getByRole("button", { name: "Đăng xuất" }));
    const dialog = screen.getByRole("dialog");
    await user.click(within(dialog).getByRole("button", { name: "Đăng xuất" }));

    await waitFor(() => expect(push).toHaveBeenCalledWith("/"));
    expect(useSessionStore.getState().user).toBeNull();
  });

  it("xác nhận đăng xuất xoá PII hồ sơ của phiên", async () => {
    useProfileStore.setState({
      values: { fullName: "Nguyễn Văn A", email: "a@x.com", phone: "0912345678" },
      saved: { fullName: "Nguyễn Văn A", email: "a@x.com", phone: "0912345678" },
      ownerId: "u1",
      savedAt: 1,
    });

    const user = userEvent.setup();
    renderNav();

    await user.click(screen.getByRole("button", { name: "Đăng xuất" }));
    const dialog = screen.getByRole("dialog");
    await user.click(within(dialog).getByRole("button", { name: "Đăng xuất" }));

    await waitFor(() => expect(push).toHaveBeenCalledWith("/"));
    expect(useProfileStore.getState().values).toEqual(PROFILE_DEFAULTS);
    expect(useProfileStore.getState().ownerId).toBeNull();
  });
});
