"use client";

import { useEffect } from "react";
import { useProfile } from "@/api/auth/tanstack/use-profile";
import { useProfileStore } from "@/global-states/profile-store";
import { useSessionStore } from "@/global-states/session-store";

/*
 * Nạp hồ sơ người dùng vào store: ưu tiên dữ liệu từ API khi đã đăng nhập, dự
 * phòng bằng phiên hiện có.
 */
export function useProfilePage() {
  const user = useSessionStore((state) => state.user);
  const hydrateFromSession = useProfileStore(
    (state) => state.hydrateFromSession,
  );
  const hydrateFromProfile = useProfileStore(
    (state) => state.hydrateFromProfile,
  );

  /* Nạp hồ sơ từ API khi đã đăng nhập, dự phòng bằng phiên hiện có */
  const { data: profile } = useProfile({ enabled: Boolean(user) });

  useEffect(() => {
    if (profile) hydrateFromProfile(profile);
    else hydrateFromSession(user);
  }, [profile, user, hydrateFromProfile, hydrateFromSession]);
}
