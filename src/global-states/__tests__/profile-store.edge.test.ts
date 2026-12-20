import { beforeEach, describe, expect, it, vi } from "vitest";

const { updateProfileAPI } = vi.hoisted(() => ({
  updateProfileAPI: vi.fn(),
}));

vi.mock("@/api/auth/api/update-profile", () => ({ updateProfileAPI }));

import { ApiError, APP_CODE } from "@/api/types";

import {
  PROFILE_DEFAULTS,
  useProfileStore,
  validateProfileField,
} from "../profile-store";

function reset() {
  useProfileStore.setState({
    values: PROFILE_DEFAULTS,
    saved: PROFILE_DEFAULTS,
    saving: false,
    savedAt: 0,
    invalidFields: {},
    status: null,
  });
  updateProfileAPI.mockReset();
}

describe("validateProfileField — biên bổ sung", () => {
  it("chấp nhận họ tên đúng 2 ký tự sau trim", () => {
    expect(validateProfileField("fullName", " AB ")).toBeNull();
  });

  it("email chấp nhận hoa thường và nhiều cấp miền", () => {
    expect(validateProfileField("email", "A@B.CO")).toBeNull();
    expect(validateProfileField("email", "a@mail.co.uk")).toBeNull();
  });

  it("email thiếu TLD/2 ký tự TLD bị từ chối", () => {
    expect(validateProfileField("email", "a@b.c")).not.toBeNull();
    expect(validateProfileField("email", "a@b")).not.toBeNull();
    expect(validateProfileField("email", "a b@c.com")).not.toBeNull();
  });
});

describe("profile-store — biên lưu/hydrate", () => {
  beforeEach(reset);

  it("saveProfile hợp lệ gọi API, cập nhật saved và tăng savedAt", async () => {
    updateProfileAPI.mockResolvedValue({
      id: "u1",
      fullName: "Tên Mới",
      email: "new@x.com",
      phone: "0999999999",
    });
    useProfileStore.setState({
      values: { fullName: "Tên Mới", email: "new@x.com", phone: "" },
    });

    expect(useProfileStore.getState().saveProfile()).toBeNull();
    expect(useProfileStore.getState().saving).toBe(true);

    await vi.waitFor(() => {
      expect(useProfileStore.getState().status?.type).toBe("success");
    });

    expect(updateProfileAPI).toHaveBeenCalledWith({
      fullName: "Tên Mới",
      email: "new@x.com",
    });
    expect(useProfileStore.getState().values).toEqual({
      fullName: "Tên Mới",
      email: "new@x.com",
      phone: "0999999999",
    });
    expect(useProfileStore.getState().savedAt).toBe(1);
  });

  it("saveProfile lỗi ApiError hiển thị message backend", async () => {
    updateProfileAPI.mockRejectedValue(
      new ApiError(APP_CODE.INPUT_INVALID, "Email đã được dùng"),
    );
    useProfileStore.setState({
      values: { fullName: "Tên Mới", email: "new@x.com", phone: "" },
    });

    useProfileStore.getState().saveProfile();

    await vi.waitFor(() => {
      expect(useProfileStore.getState().saving).toBe(false);
    });
    expect(useProfileStore.getState().status).toEqual({
      type: "error",
      message: "Email đã được dùng",
    });
  });

  it("hydrateFromProfile bỏ qua khi đang lưu hoặc đã lưu", () => {
    useProfileStore.setState({ saving: true });
    useProfileStore.getState().hydrateFromProfile({
      id: "u1",
      fullName: "API",
      email: "api@x.com",
      phone: "1",
      accountStatus: "ACTIVE",
      phoneVerifiedAt: null,
      createdAt: "2026-01-01T00:00:00+07:00",
      updatedAt: "2026-01-01T00:00:00+07:00",
    });
    expect(useProfileStore.getState().values.fullName).toBe("");

    reset();
    useProfileStore.setState({ savedAt: 2 });
    useProfileStore.getState().hydrateFromProfile({
      id: "u1",
      fullName: "API",
      email: "api@x.com",
      phone: "1",
      accountStatus: "ACTIVE",
      phoneVerifiedAt: null,
      createdAt: "2026-01-01T00:00:00+07:00",
      updatedAt: "2026-01-01T00:00:00+07:00",
    });
    expect(useProfileStore.getState().values.fullName).toBe("");
  });

  it("hydrateFromSession với user null là no-op", () => {
    useProfileStore.getState().hydrateFromSession(null);
    expect(useProfileStore.getState().values).toEqual(PROFILE_DEFAULTS);
  });
});
