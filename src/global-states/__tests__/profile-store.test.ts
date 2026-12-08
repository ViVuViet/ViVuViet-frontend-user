import { beforeEach, describe, expect, it } from "vitest";

import {
  PROFILE_DEFAULTS,
  selectProfileDirty,
  useProfileStore,
  validateProfileField,
} from "../profile-store";

function resetStore() {
  useProfileStore.setState({
    values: PROFILE_DEFAULTS,
    saved: PROFILE_DEFAULTS,
    saving: false,
    savedAt: 0,
    invalidFields: {},
    status: null,
    ownerId: null,
  });
}

function makeProfile(
  id: string,
  fullName: string,
  email: string,
  phone = "0912345678",
) {
  return {
    id,
    fullName,
    email,
    phone,
    accountStatus: "ACTIVE",
    phoneVerifiedAt: null,
    createdAt: "2026-01-01T00:00:00+07:00",
    updatedAt: "2026-01-01T00:00:00+07:00",
  };
}

describe("validateProfileField", () => {
  it("họ tên tối thiểu 2 ký tự sau trim", () => {
    expect(validateProfileField("fullName", "")).toBe(
      "Vui lòng nhập họ và tên.",
    );
    expect(validateProfileField("fullName", "   ")).toBe(
      "Vui lòng nhập họ và tên.",
    );
    expect(validateProfileField("fullName", "A")).toBe(
      "Họ và tên tối thiểu 2 ký tự.",
    );
    expect(validateProfileField("fullName", "AB")).toBeNull();
  });

  it("email phải đúng định dạng và TLD tối thiểu 2 ký tự", () => {
    expect(validateProfileField("email", "")).toBe("Vui lòng nhập email.");
    expect(validateProfileField("email", "a@b.c")).toBe(
      "Email chưa đúng định dạng, ví dụ ten@gmail.com.",
    );
    expect(validateProfileField("email", "a@b.co")).toBeNull();
  });
});

describe("profile-store", () => {
  beforeEach(resetStore);

  it("setField xoá lỗi của ô và trạng thái lỗi cũ", () => {
    useProfileStore.setState({
      invalidFields: { fullName: "lỗi" },
      status: { type: "error", message: "lỗi cũ" },
    });

    useProfileStore.getState().setField("fullName", "Nguyễn Văn A");

    expect(useProfileStore.getState().invalidFields.fullName).toBeUndefined();
    expect(useProfileStore.getState().status).toBeNull();
  });

  it("saveProfile chặn dữ liệu không hợp lệ và trả field đầu tiên", () => {
    useProfileStore.setState({
      values: { fullName: "", email: "sai" },
    });

    const field = useProfileStore.getState().saveProfile();

    expect(field).toBe("fullName");
    expect(useProfileStore.getState().invalidFields).toMatchObject({
      fullName: "Vui lòng nhập họ và tên.",
      email: "Email chưa đúng định dạng, ví dụ ten@gmail.com.",
    });
    expect(useProfileStore.getState().status?.type).toBe("error");
  });

  it("resetToSaved khôi phục giá trị đã lưu", () => {
    useProfileStore.setState({
      values: { fullName: "Tên mới", email: "new@x.com", phone: "1" },
      saved: { fullName: "Tên cũ", email: "old@x.com", phone: "2" },
    });

    useProfileStore.getState().resetToSaved();

    expect(useProfileStore.getState().values).toEqual({
      fullName: "Tên cũ",
      email: "old@x.com",
      phone: "2",
    });
    expect(useProfileStore.getState().status?.type).toBe("info");
  });

  it("selectProfileDirty phát hiện thay đổi chưa lưu", () => {
    const state = useProfileStore.getState();
    expect(selectProfileDirty(state)).toBe(false);

    useProfileStore.getState().setField("email", "new@x.com");
    expect(selectProfileDirty(useProfileStore.getState())).toBe(true);
  });

  it("hydrateFromSession bỏ qua khi đã lưu hoặc đang lưu", () => {
    useProfileStore.setState({ savedAt: 1 });
    useProfileStore.getState().hydrateFromSession({ name: "A", email: "a@x.com" });
    expect(useProfileStore.getState().values.fullName).toBe("");

    resetStore();
    useProfileStore.setState({ saving: true });
    useProfileStore.getState().hydrateFromSession({ name: "A" });
    expect(useProfileStore.getState().values.fullName).toBe("");
  });

  it("hydrateFromSession điền các trường còn trống", () => {
    useProfileStore.getState().hydrateFromSession({
      name: "Nguyễn Văn A",
      email: "a@x.com",
      phone: "0912345678",
    });

    expect(useProfileStore.getState().values).toEqual({
      fullName: "Nguyễn Văn A",
      email: "a@x.com",
      phone: "0912345678",
    });
    expect(selectProfileDirty(useProfileStore.getState())).toBe(false);
  });

  it("hydrateFromProfile ưu tiên dữ liệu API nhưng giữ trường API trả rỗng", () => {
    useProfileStore.setState({
      values: { fullName: "Tạm", email: "temp@x.com", phone: "0912" },
    });

    useProfileStore.getState().hydrateFromProfile({
      id: "u1",
      fullName: "Tên thật",
      email: "",
      phone: "0999999999",
      accountStatus: "ACTIVE",
      phoneVerifiedAt: null,
      createdAt: "2026-01-01T00:00:00+07:00",
      updatedAt: "2026-01-01T00:00:00+07:00",
    });

    expect(useProfileStore.getState().values).toEqual({
      fullName: "Tên thật",
      email: "temp@x.com",
      phone: "0999999999",
    });
  });

  it("reset xoá toàn bộ dữ liệu hồ sơ (PII) về mặc định", () => {
    useProfileStore.setState({
      values: { fullName: "Nguyễn Văn A", email: "a@x.com", phone: "0912" },
      saved: { fullName: "Nguyễn Văn A", email: "a@x.com", phone: "0912" },
      savedAt: 3,
      ownerId: "u1",
      status: { type: "success", message: "Đã lưu" },
    });

    useProfileStore.getState().reset();

    const state = useProfileStore.getState();
    expect(state.values).toEqual(PROFILE_DEFAULTS);
    expect(state.saved).toEqual(PROFILE_DEFAULTS);
    expect(state.savedAt).toBe(0);
    expect(state.ownerId).toBeNull();
    expect(state.status).toBeNull();
  });

  it("sau reset, guest mở lại hồ sơ không thấy dữ liệu của phiên trước", () => {
    useProfileStore.getState().hydrateFromProfile(
      makeProfile("u1", "Nguyễn Văn A", "a@x.com", "0912345678"),
    );
    expect(useProfileStore.getState().values.fullName).toBe("Nguyễn Văn A");

    useProfileStore.getState().reset();
    useProfileStore.getState().hydrateFromSession(null);

    expect(useProfileStore.getState().values).toEqual(PROFILE_DEFAULTS);
  });

  it("đổi tài khoản nạp lại dữ liệu mới, không giữ dữ liệu của tài khoản cũ", () => {
    useProfileStore.getState().hydrateFromProfile(
      makeProfile("u1", "Nguyễn Văn A", "a@x.com"),
    );
    /* Giả lập đã lưu (savedAt > 0) trước khi đổi tài khoản */
    useProfileStore.setState({ savedAt: 1 });

    useProfileStore.getState().hydrateFromProfile(
      makeProfile("u2", "Trần Thị B", "b@x.com", "0999888777"),
    );

    expect(useProfileStore.getState().values).toEqual({
      fullName: "Trần Thị B",
      email: "b@x.com",
      phone: "0999888777",
    });
    expect(useProfileStore.getState().ownerId).toBe("u2");
  });
});