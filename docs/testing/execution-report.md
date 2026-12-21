# Báo Cáo Thực Thi Kiểm Thử — FE Cổng Hành khách (`ViVuViet-frontend-user`)

- **Ngày thực thi:** 21/12/2026 (v4 — trước đó 14/12/2026)
- **Môi trường:** Next.js 16.4.5, React 19.3.0, TypeScript 5, Vitest 3.2.7 + React Testing Library + MSW (`jsdom`, `TZ=Asia/Ho_Chi_Minh`)
- **Lệnh kiểm chứng tự động:** `TZ=Asia/Ho_Chi_Minh npx vitest run` (`npm test -- --run`)
- **Cổng Production (Cloudflare Pages):** https://vivuviet-frontend-user.pages.dev/

---

## 1. Tổng hợp kết quả theo tầng kiểm thử (Vitest)

| Tầng kiểm thử | Số file | Tổng ca | Pass | Fail | Skipped | Tỷ lệ |
|---|---:|---:|---:|---:|---:|---:|
| **Functional Test** | 41 | 246 | 246 | 0 | 0 | 100% |
| **UI Test** | 23 | 108 | 108 | 0 | 0 | 100% |
| **Integration Test** | 18 | 94 | 94 | 0 | 0 | 100% |
| **TỔNG CỘNG** | **82** | **448** | **448** | **0** | **0** | **100%** |

> So với baseline 14/12 (77 file / 409 ca): +5 file, +39 ca — đều từ đợt v4 review
> (FE-P01/FE-P02): `to-trip-payment.test.ts` (9), `trip-card.view-status.test.tsx` (9),
> `trips-page.expired.test.tsx` (3), `use-countdown.test.ts` (7), `trips-store.confirm.test.ts` (6),
> cộng 4 case `viewStatus` thêm vào `to-trip.test.ts` (8 → 12) và 1 case trong fixtures reset.

---

## 2. Kết quả Quality Gate & Tích hợp Live

| Hạng mục | Lệnh / Phạm vi | Kết quả | Chi tiết |
|---|---|---|---|
| **Automated Tests (Vitest)** | `TZ=Asia/Ho_Chi_Minh npx vitest run` (`npm test -- --run`) | **PASS** | **82/82 files** · **448/448 cases pass** (`0` fail, `0` skipped) |
| **Route Typegen & TypeScript** | `npx tsc --noEmit` | **PASS** | 0 lỗi kiểu tĩnh (exit code `0`) |
| **ESLint** | `npm run lint` | **PASS** | 1 warning `@next/next/no-img-element` tại `src/components/ui/brand.tsx`, 0 errors |
| **Production Static Build** | `npm run build` (Next 16.4.5) | **PASS** | Xuất sạch 11/11 static routes (`out/`) phục vụ Cloudflare Pages |
| **Dependency Audit** | `npm audit --omit=dev` | **PASS (có ghi chú)** | Trước: 2 moderate → Sau: 1 moderate (`semver` qua `sharp`), 0 high/critical — xem `docs/BUILD.md` |
| **Regression Coverage** | Đối chiếu [`BUGS.md`](../../BUGS.md) & [`regression-checklist.md`](./regression-checklist.md) | **PASS** | `BUG-CUS-01..20` + `BUG-01`/`BUG-09` (v4) đã sửa & khóa hồi quy 100% |
| **E2E Playwright (khung)** | `e2e/*.spec.ts` (5 luồng) | **PARTIAL** | Chưa chạy ở R2 (không tải browser); R3 chạy khi có BE+seed — `E2E_PARTIAL` nếu thiếu môi trường |
| **Live Cloudflare Pages + Render BE** | `https://vivuviet-frontend-user.pages.dev/` ↔ `vivuviet-backend-abq6.onrender.com` | **PASS** | HTTP `200 OK`, kết nối API thực tế qua Render Swagger / CORS ổn định |

---

## 3. Chi tiết thực thi từng file kiểm thử (77 files / 409 cases)

| # | Tầng | File kiểm thử | Số ca | Pass | Fail | Thời gian (ms) | Trạng thái |
|---|---|---|---:|---:|---:|---:|---|
| 1 | Functional | `src/api/__tests__/types.test.ts` | 5 | 5 | 0 | 12 | PASS |
| 2 | Functional | `src/app/(home)/_hooks/__tests__/use-area-field.test.tsx` | 7 | 7 | 0 | 203 | PASS |
| 3 | Functional | `src/app/(home)/_hooks/__tests__/use-current-dates.test.tsx` | 2 | 2 | 0 | 53 | PASS |
| 4 | Functional | `src/app/(home)/_hooks/__tests__/use-faq.test.tsx` | 3 | 3 | 0 | 88 | PASS |
| 5 | Functional | `src/app/(home)/_utils/__tests__/validators.edge.test.ts` | 5 | 5 | 0 | 16 | PASS |
| 6 | Functional | `src/app/(home)/_utils/__tests__/validators.test.ts` | 9 | 9 | 0 | 22 | PASS |
| 7 | Functional | `src/app/chi-tiet-chuyen/_hooks/__tests__/use-seat-map.test.tsx` | 4 | 4 | 0 | 62 | PASS |
| 8 | Functional | `src/app/chi-tiet-chuyen/_utils/__tests__/format.test.ts` | 7 | 7 | 0 | 116 | PASS |
| 9 | Functional | `src/app/chi-tiet-chuyen/_utils/__tests__/to-seat-layout.edge.test.ts` | 5 | 5 | 0 | 11 | PASS |
| 10 | Functional | `src/app/chi-tiet-chuyen/_utils/__tests__/to-seat-layout.test.ts` | 6 | 6 | 0 | 15 | PASS |
| 11 | Functional | `src/app/chuyen-cua-toi/_data/__tests__/trips.test.ts` | 2 | 2 | 0 | 47 | PASS |
| 12 | Functional | `src/app/chuyen-cua-toi/_utils/__tests__/company-initials.test.ts` | 3 | 3 | 0 | 8 | PASS |
| 13 | Functional | `src/app/chuyen-cua-toi/_utils/__tests__/to-trip.edge.test.ts` | 6 | 6 | 0 | 13 | PASS |
| 14 | Functional | `src/app/chuyen-cua-toi/_utils/__tests__/to-trip.test.ts` | 12 | 12 | 0 | — | PASS |
| 15 | Functional | `src/app/dang-ky/_utils/__tests__/register-validators.test.ts` | 10 | 10 | 0 | 41 | PASS |
| 16 | Functional | `src/app/dang-nhap/_utils/__tests__/next-path.test.ts` | 4 | 4 | 0 | 31 | PASS |
| 17 | Functional | `src/app/dat-cho-thanh-cong/_utils/__tests__/format.test.ts` | 3 | 3 | 0 | 48 | PASS |
| 18 | Functional | `src/app/ket-qua-tim-chuyen/_utils/__tests__/format.edge.test.ts` | 9 | 9 | 0 | 54 | PASS |
| 19 | Functional | `src/app/ket-qua-tim-chuyen/_utils/__tests__/format.test.ts` | 4 | 4 | 0 | 50 | PASS |
| 20 | Functional | `src/app/ket-qua-tim-chuyen/_utils/__tests__/search-params.edge.test.ts` | 6 | 6 | 0 | 15 | PASS |
| 21 | Functional | `src/app/ket-qua-tim-chuyen/_utils/__tests__/search-params.test.ts` | 4 | 4 | 0 | 12 | PASS |
| 22 | Functional | `src/app/ket-qua-tim-chuyen/_utils/__tests__/to-ride.edge.test.ts` | 6 | 6 | 0 | 21 | PASS |
| 23 | Functional | `src/app/ket-qua-tim-chuyen/_utils/__tests__/to-ride.test.ts` | 6 | 6 | 0 | 14 | PASS |
| 24 | Functional | `src/config/storage/__tests__/storage.test.ts` | 7 | 7 | 0 | 31 | PASS |
| 25 | Functional | `src/global-states/__tests__/booking-detail-store.edge.test.ts` | 8 | 8 | 0 | 20 | PASS |
| 26 | Functional | `src/global-states/__tests__/booking-detail-store.test.ts` | 12 | 12 | 0 | 197 | PASS |
| 27 | Functional | `src/global-states/__tests__/booking-form-store.test.ts` | 8 | 8 | 0 | 29 | PASS |
| 28 | Functional | `src/global-states/__tests__/profile-store.edge.test.ts` | 7 | 7 | 0 | 189 | PASS |
| 29 | Functional | `src/global-states/__tests__/profile-store.test.ts` | 12 | 12 | 0 | 20 | PASS |
| 30 | Functional | `src/global-states/__tests__/reset-stores.test.ts` | 1 | 1 | 0 | 11 | PASS |
| 31 | Functional | `src/global-states/__tests__/search-filters-store.edge.test.ts` | 6 | 6 | 0 | 13 | PASS |
| 32 | Functional | `src/global-states/__tests__/search-filters-store.test.ts` | 6 | 6 | 0 | 13 | PASS |
| 33 | Functional | `src/global-states/__tests__/session-store.test.ts` | 9 | 9 | 0 | 19 | PASS |
| 34 | Functional | `src/global-states/__tests__/trips-store.test.ts` | 7 | 7 | 0 | 23 | PASS |
| 35 | Functional | `src/hooks/__tests__/use-guest-guard.test.tsx` | 4 | 4 | 0 | 135 | PASS |
| 36 | Functional | `src/hooks/__tests__/use-password-visibility.test.tsx` | 1 | 1 | 0 | 40 | PASS |
| 37 | Functional | `src/hooks/__tests__/use-popover-position.test.tsx` | 4 | 4 | 0 | 82 | PASS |
| 38 | Functional | `src/hooks/__tests__/use-require-auth.test.tsx` | 4 | 4 | 0 | 123 | PASS |
| 39 | UI | `src/app/(home)/_components/__tests__/booking-form.test.tsx` | 4 | 4 | 0 | 1223 | PASS |
| 40 | UI | `src/app/(home)/_components/__tests__/faq-section.test.tsx` | 3 | 3 | 0 | 607 | PASS |
| 41 | UI | `src/app/chi-tiet-chuyen/_components/__tests__/booking-panel.test.tsx` | 9 | 9 | 0 | 1082 | PASS |
| 42 | UI | `src/app/chi-tiet-chuyen/_components/__tests__/seat-button.test.tsx` | 3 | 3 | 0 | 757 | PASS |
| 43 | UI | `src/app/chuyen-cua-toi/_components/__tests__/trip-card.test.tsx` | 8 | 8 | 0 | 955 | PASS |
| 44 | UI | `src/app/chuyen-cua-toi/_components/__tests__/trip-filters.test.tsx` | 6 | 6 | 0 | 1503 | PASS |
| 45 | UI | `src/app/chuyen-cua-toi/_components/__tests__/trip-tabs.test.tsx` | 6 | 6 | 0 | 983 | PASS |
| 46 | UI | `src/app/chuyen-cua-toi/_components/__tests__/trips-states.test.tsx` | 2 | 2 | 0 | 657 | PASS |
| 47 | UI | `src/app/dat-cho-thanh-cong/_components/__tests__/ticket-view.test.tsx` | 5 | 5 | 0 | 1244 | PASS |
| 48 | UI | `src/app/ho-so/_components/__tests__/profile-id-card.test.tsx` | 2 | 2 | 0 | 148 | PASS |
| 49 | UI | `src/app/ket-qua-tim-chuyen/_components/__tests__/dual-range.test.tsx` | 5 | 5 | 0 | 458 | PASS |
| 50 | UI | `src/app/ket-qua-tim-chuyen/_components/__tests__/empty-state.test.tsx` | 2 | 2 | 0 | 916 | PASS |
| 51 | UI | `src/app/ket-qua-tim-chuyen/_components/__tests__/page-button.test.tsx` | 3 | 3 | 0 | 694 | PASS |
| 52 | UI | `src/app/ket-qua-tim-chuyen/_components/__tests__/results-filter-bar.test.tsx` | 3 | 3 | 0 | 847 | PASS |
| 53 | UI | `src/app/ket-qua-tim-chuyen/_components/__tests__/ride-card.test.tsx` | 4 | 4 | 0 | 495 | PASS |
| 54 | UI | `src/app/ket-qua-tim-chuyen/_components/__tests__/search-summary.test.tsx` | 3 | 3 | 0 | 691 | PASS |
| 55 | UI | `src/components/auth/__tests__/auth-field.test.tsx` | 6 | 6 | 0 | 1243 | PASS |
| 56 | UI | `src/components/auth/__tests__/auth-shared.test.tsx` | 6 | 6 | 0 | 948 | PASS |
| 57 | UI | `src/components/auth/__tests__/guest-guard.test.tsx` | 3 | 3 | 0 | 175 | PASS |
| 58 | UI | `src/components/auth/__tests__/require-auth.test.tsx` | 3 | 3 | 0 | 195 | PASS |
| 59 | UI | `src/components/ui/__tests__/confirm-modal.test.tsx` | 7 | 7 | 0 | 2353 | PASS |
| 60 | UI | `src/components/ui/__tests__/date-picker.test.tsx` | 6 | 6 | 0 | 1605 | PASS |
| 61 | Integration | `src/api/__tests__/interceptor.edge.test.ts` | 6 | 6 | 0 | 419 | PASS |
| 62 | Integration | `src/api/__tests__/interceptor.test.ts` | 8 | 8 | 0 | 399 | PASS |
| 63 | Integration | `src/api/auth/api/__tests__/auth-endpoints.test.ts` | 9 | 9 | 0 | 296 | PASS |
| 64 | Integration | `src/api/booking/api/__tests__/bookings-endpoints.test.ts` | 6 | 6 | 0 | 378 | PASS |
| 65 | Integration | `src/app/chi-tiet-chuyen/_components/__tests__/seat-map.test.tsx` | 3 | 3 | 0 | 981 | PASS |
| 66 | Integration | `src/app/chuyen-cua-toi/_components/__tests__/cancel-modal.test.tsx` | 9 | 9 | 0 | 1176 | PASS |
| 67 | Integration | `src/app/chuyen-cua-toi/_components/__tests__/trips-page.test.tsx` | 3 | 3 | 0 | 1615 | PASS |
| 68 | Integration | `src/app/dang-ky/_components/__tests__/register-form.test.tsx` | 4 | 4 | 0 | 2638 | PASS |
| 69 | Integration | `src/app/dang-nhap/_components/__tests__/login-form.test.tsx` | 5 | 5 | 0 | 1971 | PASS |
| 70 | Integration | `src/app/dat-cho-thanh-cong/_components/__tests__/ticket-card.test.tsx` | 3 | 3 | 0 | 743 | PASS |
| 71 | Integration | `src/app/ho-so/_components/__tests__/profile-form.test.tsx` | 6 | 6 | 0 | 1878 | PASS |
| 72 | Integration | `src/app/ho-so/_components/__tests__/profile-side-nav.test.tsx` | 4 | 4 | 0 | 2114 | PASS |
| 73 | Integration | `src/app/ket-qua-tim-chuyen/_components/__tests__/search-results.test.tsx` | 4 | 4 | 0 | 1164 | PASS |
| 74 | Integration | `src/components/providers/__tests__/session-sync.test.tsx` | 2 | 2 | 0 | 420 | PASS |
| 75 | Integration | `src/components/ui/__tests__/site-header.test.tsx` | 5 | 5 | 0 | 1178 | PASS |
| 76 | Integration | `src/global-states/__tests__/login-store.test.ts` | 6 | 6 | 0 | 1634 | PASS |
| 77 | Integration | `src/global-states/__tests__/register-store.test.ts` | 7 | 7 | 0 | 3048 | PASS |
| 78 | Functional | `src/app/chuyen-cua-toi/_utils/__tests__/to-trip-payment.test.ts` (v4 — FE-P01) | 9 | 9 | 0 | — | PASS |
| 79 | UI | `src/app/chuyen-cua-toi/_components/__tests__/trip-card.view-status.test.tsx` (v4 — FE-P02) | 9 | 9 | 0 | — | PASS |
| 80 | Integration | `src/app/chuyen-cua-toi/__tests__/trips-page.expired.test.tsx` (v4 — FE-P02) | 3 | 3 | 0 | — | PASS |
| 81 | Functional | `src/app/chuyen-cua-toi/_hooks/__tests__/use-countdown.test.ts` (v4 — FE-P02) | 7 | 7 | 0 | — | PASS |
| 82 | Functional | `src/global-states/__tests__/trips-store.confirm.test.ts` (v4 — FE-P02) | 6 | 6 | 0 | — | PASS |

---

## 4. Tài liệu kiểm thử & build liên quan

- **Kế hoạch & ma trận ca kiểm thử 3 tầng:** [`docs/testing/test-plan.md`](./test-plan.md)
- **Bằng chứng log terminal:** [`docs/testing/evidence.md`](./evidence.md)
- **Danh mục kiểm tra hồi quy:** [`docs/testing/regression-checklist.md`](./regression-checklist.md)
- **Báo cáo lỗi:** [`BUGS.md`](../../BUGS.md)
- **Bằng chứng Build Production:** [`docs/BUILD.md`](../BUILD.md)
