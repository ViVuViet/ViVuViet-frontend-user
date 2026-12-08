"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useLogout } from "@/api/auth/tanstack/use-logout";
import { STORAGE_KEYS } from "@/config/constants/storage";
import { removeItem } from "@/config/storage";
import {
  useSessionStore,
  type SessionUser,
} from "@/global-states/session-store";
import { resetSessionStores } from "@/global-states/reset-stores";

function getInitial(user: SessionUser): string {
  const source = user.name || user.email || user.phone || "";
  const first = source.trim().charAt(0);
  return /[A-Za-zÀ-ỹ]/.test(first) ? first.toUpperCase() : "";
}

/*
 * Gom state của header: trạng thái cuộn, mở menu di động, menu tài khoản,
 * hộp thoại đăng xuất, các ref điều khiển và handler đóng/mở tương ứng.
 */
export function useSiteHeader() {
  const router = useRouter();
  const user = useSessionStore((state) => state.user);
  const clearSession = useSessionStore((state) => state.clearSession);
  const logoutMutation = useLogout();

  const [scrolled, setScrolled] = useState(false);
  const [navOpen, setNavOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [logoutOpen, setLogoutOpen] = useState(false);

  const headerRef = useRef<HTMLElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const userMenuBtnRef = useRef<HTMLButtonElement>(null);
  const navToggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (menuOpen) {
        setMenuOpen(false);
        userMenuBtnRef.current?.focus();
      }
      if (navOpen) {
        setNavOpen(false);
        navToggleRef.current?.focus();
      }
    };

    const onOutsideClick = (event: MouseEvent) => {
      const target = event.target as Node;
      if (menuOpen && !userMenuRef.current?.contains(target)) {
        setMenuOpen(false);
      }
      if (navOpen && !headerRef.current?.contains(target)) {
        setNavOpen(false);
      }
    };

    const onResize = () => {
      if (window.innerWidth > 900 && navOpen) setNavOpen(false);
      if (window.innerWidth <= 900 && menuOpen) setMenuOpen(false);
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("click", onOutsideClick);
    window.addEventListener("resize", onResize);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("click", onOutsideClick);
      window.removeEventListener("resize", onResize);
    };
  }, [menuOpen, navOpen]);

  const hoverCapable = () =>
    window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  const confirmLogout = () => {
    setLogoutOpen(false);
    setMenuOpen(false);
    /* Thu hồi phiên trên server (không chặn UI) rồi dọn token + phiên local */
    logoutMutation.mutate(undefined, {
      onSettled: () => {
        removeItem(STORAGE_KEYS.accessToken);
        removeItem(STORAGE_KEYS.refreshToken);
        clearSession();
        /* Xoá PII hồ sơ/đặt chỗ của phiên vừa kết thúc */
        resetSessionStores();
        router.push("/");
      },
    });
  };

  const handleMenuEnter = () => {
    if (user && hoverCapable()) setMenuOpen(true);
  };

  const handleMenuLeave = () => {
    if (hoverCapable()) setMenuOpen(false);
  };

  const handleUserMenuClick = () => {
    if (hoverCapable()) setMenuOpen(true);
    else setMenuOpen((open) => !open);
  };

  const openLogout = () => {
    setMenuOpen(false);
    setLogoutOpen(true);
  };

  const closeLogout = () => setLogoutOpen(false);

  const toggleNav = () => setNavOpen((open) => !open);

  const closeNav = () => setNavOpen(false);

  const initial = user ? getInitial(user) : "";
  const displayName = user?.name || "Khách hàng";
  const contact = user?.email || user?.phone || "Thành viên Vi Vu Việt";

  return {
    user,
    scrolled,
    navOpen,
    menuOpen,
    logoutOpen,
    headerRef,
    userMenuRef,
    userMenuBtnRef,
    navToggleRef,
    initial,
    displayName,
    contact,
    handleMenuEnter,
    handleMenuLeave,
    handleUserMenuClick,
    openLogout,
    closeLogout,
    toggleNav,
    closeNav,
    confirmLogout,
  };
}
