import { QueryClientProvider } from "@tanstack/react-query";
import { render, waitFor } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { beforeEach, describe, expect, it } from "vitest";

import { API_BASE_URL } from "@/api/client/base";
import { getQueryClient } from "@/api/query-client";
import { APP_CODE } from "@/api/types";
import { STORAGE_KEYS } from "@/config/constants/storage";
import { setItem, setJSON } from "@/config/storage";
import {
  readSavedContact,
  useSessionStore,
} from "@/global-states/session-store";
import { envelope, jsonEnvelope } from "@/test/helpers/api";
import { server } from "@/test/msw/server";
import { SessionSync } from "../session-sync";

const ME_URL = `${API_BASE_URL}/me`;

function renderSync() {
  return render(
    <QueryClientProvider client={getQueryClient()}>
      <SessionSync />
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  useSessionStore.setState({ user: null, ready: false, readyWithUser: false });
  getQueryClient().clear();
});

describe("SessionSync — đồng bộ /me và liên hệ điền sẵn", () => {
  it("gọi /me lúc vào app và lưu tên/SĐT cho form đặt chỗ", async () => {
    setItem(STORAGE_KEYS.accessToken, "token-hop-le");
    server.use(
      http.get(ME_URL, () =>
        jsonEnvelope({
          id: "u1",
          fullName: "Nguyễn Văn A",
          phone: "0912345678",
          email: "a@example.com",
          accountStatus: "ACTIVE",
          createdAt: "2026-01-01T00:00:00Z",
          authorities: ["CUSTOMER"],
        }),
      ),
    );

    renderSync();

    await waitFor(() =>
      expect(useSessionStore.getState().user).toEqual({
        id: "u1",
        name: "Nguyễn Văn A",
        email: "a@example.com",
        phone: "0912345678",
      }),
    );
    expect(readSavedContact()).toEqual({
      name: "Nguyễn Văn A",
      phone: "0912345678",
    });
  });

  it("/me hết hạn (401) → xoá token, liên hệ đã lưu và phiên hiện tại", async () => {
    setItem(STORAGE_KEYS.accessToken, "token-het-han");
    setJSON(STORAGE_KEYS.savedContact, {
      name: "Nguyễn Văn A",
      phone: "0912345678",
    });
    useSessionStore.setState({
      user: { name: "Nguyễn Văn A", phone: "0912345678" },
      ready: true,
      readyWithUser: true,
    });
    server.use(
      http.get(ME_URL, () =>
        HttpResponse.json(
          envelope(null, APP_CODE.INVALID_TOKEN, "Phiên đã hết hạn"),
          { status: 401 },
        ),
      ),
    );

    renderSync();

    await waitFor(() => expect(useSessionStore.getState().user).toBeNull());
    expect(readSavedContact()).toBeNull();
    expect(localStorage.getItem(STORAGE_KEYS.accessToken)).toBeNull();
  });
});
