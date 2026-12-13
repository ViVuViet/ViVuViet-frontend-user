import { beforeEach, describe, expect, it } from "vitest";

import { getQueryClient } from "@/api/query-client";
import { STORAGE_KEYS } from "@/config/constants/storage";
import { setJSON } from "@/config/storage";
import { useBookingDetailStore } from "../booking-detail-store";
import { PROFILE_DEFAULTS, useProfileStore } from "../profile-store";
import { resetSessionStores } from "../reset-stores";
import { readSavedContact } from "../session-store";
import { useTripsStore } from "../trips-store";

beforeEach(() => {
  useProfileStore.getState().reset();
  useTripsStore.getState().reset();
  useBookingDetailStore.getState().reset();
  getQueryClient().clear();
});

describe("resetSessionStores — dọn dữ liệu phiên khi đăng xuất/đổi tài khoản", () => {
  it("xoá PII hồ sơ, liên hệ điền sẵn, danh sách chuyến, phiên đặt chỗ và cache react-query", () => {
    setJSON(STORAGE_KEYS.savedContact, {
      name: "Nguyễn Văn A",
      phone: "0912345678",
    });
    useProfileStore.setState({
      values: { fullName: "Nguyễn Văn A", email: "a@x.com", phone: "0912" },
      ownerId: "u1",
      savedAt: 1,
    });
    useTripsStore.setState({
      trips: [
        {
          id: "t1",
          code: "BK-1",
          status: "confirmed",
          time: "08:00 – 12:00",
          duration: "4g 00p",
          dateLabel: "Thứ Năm, 15/01/2026",
          pickup: "Hà Nội",
          dropoff: "Vinh",
          route: "Vinh",
          company: "Nhà xe",
          price: 250000,
          seats: "Ghế A01",
          payNote: "trả tiền mặt",
        },
      ],
      status: "ready",
    });
    useBookingDetailStore.setState({
      values: {
        name: "Nguyễn Văn A",
        phone: "0912345678",
        pickup: "12 Lê Lợi",
        dropoff: "45 Quang Trung",
      },
      selectedSeats: [{ id: "seat-1", seatCode: "A01" }],
    });

    const client = getQueryClient();
    client.setQueryData(["profile"], { id: "u1", fullName: "Nguyễn Văn A" });

    resetSessionStores();

    expect(useProfileStore.getState().values).toEqual(PROFILE_DEFAULTS);
    expect(useProfileStore.getState().ownerId).toBeNull();
    expect(useTripsStore.getState().trips).toEqual([]);
    expect(useTripsStore.getState().status).toBe("loading");
    expect(useBookingDetailStore.getState().values.name).toBe("");
    expect(useBookingDetailStore.getState().selectedSeats).toEqual([]);
    expect(readSavedContact()).toBeNull();
    expect(client.getQueryData(["profile"])).toBeUndefined();
  });
});
