"use client";

import { ProfileIdCard } from "./profile-id-card";
import { ProfileForm } from "./profile-form";
import { ProfileSideNav } from "./profile-side-nav";
import { useProfilePage } from "../_hooks/use-profile-page";

export function ProfilePage() {
  useProfilePage();

  return (
    <>
      <section
        className="pt-[clamp(40px,5vw,64px)] pb-[clamp(48px,6vw,80px)]"
        id="ho-so"
      >
        <div className="container">
          <div className="max-w-[660px]">
            <span className="section-eyebrow">Tài khoản của bạn</span>
            <h1 className="mt-3 text-[clamp(1.85rem,3.2vw,2.65rem)] font-extrabold leading-[1.12] tracking-[-0.032em] text-[var(--ink)] text-balance">
              Hồ sơ cá nhân
            </h1>
          </div>

          <ProfileIdCard />
        </div>
      </section>

      <section className="pt-0 pb-[clamp(48px,6vw,80px)]" id="cai-dat">
        <div className="container">
          <div className="grid grid-cols-[272px_minmax(0,1fr)] items-start gap-[clamp(28px,3.5vw,44px)] max-[1024px]:grid-cols-[240px_minmax(0,1fr)] max-[900px]:grid-cols-1">
            <ProfileSideNav />
            <ProfileForm />
          </div>
        </div>
      </section>
    </>
  );
}
