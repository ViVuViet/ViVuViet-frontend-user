# Kiến Trúc Hệ Thống & Design Patterns (ViVuViet Frontend User)

> Ứng dụng **Cổng Hành Khách (`ViVuViet-frontend-user`)** — Next.js 16 (App Router) + React 19 + TypeScript + Zustand + TanStack Query + Axios, kết nối REST API tới `ViVuViet-backend`.

## 1. Component Diagram (Sơ đồ thành phần)

```mermaid
flowchart TD
    subgraph AppRouter["Presentation Layer — Next.js 16 App Router (8 Pages)"]
        Home["/(home)/page.tsx<br/>Trang chủ & Tìm chuyến"]
        Search["/ket-qua-tim-chuyen/page.tsx<br/>Kết quả & Bộ lọc"]
        Detail["/chi-tiet-chuyen/page.tsx<br/>Sơ đồ ghế & Giữ chỗ"]
        Success["/dat-cho-thanh-cong/page.tsx<br/>Vé điện tử (RequireAuth)"]
        MyTrips["/chuyen-cua-toi/page.tsx<br/>Chuyến của tôi (RequireAuth)"]
        Login["/dang-nhap/page.tsx<br/>Đăng nhập (GuestGuard)"]
        Register["/dang-ky/page.tsx<br/>Đăng ký (GuestGuard)"]
        Profile["/ho-so/page.tsx<br/>Hồ sơ cá nhân (RequireAuth)"]
    end

    subgraph SharedUI["Shared UI, Guards & Providers"]
        Providers["QueryProvider + SessionSync"]
        Guards["RequireAuth (useRequireAuth) / GuestGuard"]
        UI["SiteShell, SiteHeader, ConfirmModal, AuthScreen, DatePicker"]
    end

    subgraph StateLayer["Global State Layer — Zustand Stores"]
        SessionStore["session-store.ts<br/>(user, ready, savedContact)"]
        AuthStores["login-store.ts, register-store.ts, profile-store.ts"]
        BookingStores["booking-form-store.ts, trips-store.ts,<br/>search-filters-store.ts, booking-detail-store.ts"]
        ResetStores["reset-stores.ts (resetSessionStores)"]
    end

    subgraph DataLayer["API & Data Access Layer"]
        Hooks["TanStack Query Hooks<br/>(src/api/*/tanstack/use-*.ts)"]
        Endpoints["API Endpoints & Normalizers<br/>(auth, area, trip, booking)"]
        Interceptor["interceptor.ts<br/>(Envelope unwrap + 401 Refresh Rotation)"]
        Clients["Axios Clients<br/>(AuthClient + NoAuthClient)"]
    end

    BE[("ViVuViet Backend API<br/>Spring Boot 4 / REST + JWT")]

    AppRouter --> SharedUI
    AppRouter --> StateLayer
    AppRouter --> Hooks
    SharedUI --> StateLayer
    Hooks --> Endpoints
    StateLayer --> Endpoints
    Endpoints --> Clients
    Clients --> Interceptor
    Interceptor -->|HTTPS / JSON + Bearer JWT| BE
```

---

## 2. Kiến trúc phân tầng (Layered Frontend Architecture)

| Tầng | Thư mục | Trách nhiệm |
|---|---|---|
| **Routing & Pages (App Router)** | `src/app/**/page.tsx` | 8 màn hình nghiệp vụ (`(home)`, `ket-qua-tim-chuyen`, `chi-tiet-chuyen`, `dat-cho-thanh-cong`, `chuyen-cua-toi`, `dang-nhap`, `dang-ky`, `ho-so`), tách `_components/`, `_hooks/`, `_utils/`, `_data/` theo từng route. |
| **Guards & Providers** | `src/components/providers/`, `src/components/auth/`, `src/hooks/` | `QueryProvider` cung cấp `QueryClient`; `SessionSync` gọi `GET /me` khôi phục phiên khi F5; `RequireAuth` bảo vệ route cần đăng nhập (`/chuyen-cua-toi`, `/ho-so`, `/dat-cho-thanh-cong`); `GuestGuard` điều hướng người đã đăng nhập khỏi `/dang-nhap`, `/dang-ky`. |
| **Global State (Zustand)** | `src/global-states/` | Quản lý trạng thái phiên (`session-store`), form xác thực/hồ sơ (`login-store`, `register-store`, `profile-store`), luồng tìm kiếm & giữ ghế (`booking-form-store`, `search-filters-store`, `trips-store`, `booking-detail-store`), và hàm `resetSessionStores()` dọn sạch PII + cache khi đăng xuất. |
| **Data Fetching (TanStack Query)** | `src/api/*/tanstack/` | Đóng gói `useQuery` / `useMutation` theo domain (`area`, `auth`, `trip`, `booking`), quản lý cache key và invalidate dữ liệu sau đột biến. |
| **HTTP Client & Interceptor** | `src/api/client/`, `src/api/interceptor.ts`, `src/api/method.ts` | Tách `NoAuthClient` (API công khai) và `AuthClient` (tự gắn `Bearer <accessToken>`). Bóc envelope `{ code, message, wsResponse }`, ánh xạ lỗi thành `ApiError` và tự động xoay vòng Refresh Token khi gặp `401`. |
| **Config & Storage** | `src/config/` | Đọc `NEXT_PUBLIC_API_BASE_URL`, quản lý `STORAGE_KEYS` (`accessToken`, `refreshToken`, `savedContact`) qua wrapper `config/storage.ts` an toàn với SSR. |

---

## 3. Kiểm chứng Design Patterns trong mã nguồn

| # | Pattern | Cài đặt thực tế trong mã nguồn | Vị trí |
|---|---|---|---|
| 1 | **Provider & Store Pattern** | `QueryProvider` + `SessionSync` bọc toàn bộ App Router; Zustand stores tách biệt state UI theo domain và cung cấp selector/actions thuần. | `src/components/providers/`, `src/global-states/*.ts` |
| 2 | **Interceptor & Token Rotation** | `attachAuthRequestInterceptor` gắn JWT; `attachResponseInterceptor` bóc `{ code, wsResponse }` và xử lý `401` bằng `refreshAccessTokenAPI()`, tự động xóa phiên nếu refresh thất bại (`BUG-CUS-17`). | `src/api/interceptor.ts`, `src/api/client/` |
| 3 | **Custom Hook & TanStack Query** | Tách logic gọi API, đồng bộ URL params, kiểm soát modal và guard route ra khỏi JSX qua custom hooks (`useRequireAuth`, `useSeatMap`, `useBookingPanel`, `use-trips`, `use-areas`). | `src/hooks/*.ts`, `src/api/*/tanstack/*.ts`, `src/app/**/_hooks/*.ts` |
| 4 | **Route Guard Pattern** | `RequireAuth` (`useRequireAuth`) kiểm tra `ready` + `user`, chuyển hướng an toàn qua `readNextPath` (chống Open Redirect `BUG-CUS-03`). | `src/components/auth/require-auth.tsx`, `src/components/auth/guest-guard.tsx` |
| 5 | **Adapter / Normalizer Pattern** | Hàm chuyển đổi dữ liệu BE sang ViewModel UI (`toSeatLayout`, `toRide`, `toTrip`) kèm chặn `NaN`/`Infinity` và lọc tọa độ không hợp lệ (`BUG-CUS-04..07`, `BUG-CUS-18`). | `src/app/**/_utils/*.ts` |

---

## 4. Residual risk & kế hoạch bảo mật (v4 review — F-18)

| Rủi ro | Hiện trạng | Giảm thiểu trong v4 | Kế hoạch tiếp theo |
|---|---|---|---|
| **Token lưu `localStorage`** (`accessToken`/`refreshToken` qua `src/config/storage.ts`) → đọc được nếu có XSS | Còn nguyên (đổi kiến trúc ngoài phạm vi v4) | 3 security headers cơ bản trong `next.config.ts` (`X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: DENY`); không CSP vì Next cần inline script hydration (xem `docs/BUILD.md`) | Chuyển sang **httpOnly cookie** (`SameSite=Lax/Strict`, `Secure`, CSRF token) cho refresh/access token: đổi cả 4 repo (BE set-cookie + 3 FE bỏ đọc localStorage); lên lịch sprint sau, ghi tech-debt |
| **JWT tự viết ở BE** | Đã có test expiry/tamper; không đổi thư viện trong v4 | — | Cân nhắc dùng thư viện chuẩn (jjwt) khi refactor auth |
| Static export (`output: "export"`) không áp dụng `headers()` | Next cảnh báo khi build | Ghi chú trong `docs/BUILD.md` | Khai báo `_headers` trên Cloudflare Pages cho bộ 3 header tương ứng |

Các tech-debt v4 khác (F-19, F-20 — hiệu năng/độ lớn `TripServiceImpl` phía BE) ghi trong `docs/REVIEW_RESPONSE_V4.md` của backend (ngoài phạm vi repo này).
