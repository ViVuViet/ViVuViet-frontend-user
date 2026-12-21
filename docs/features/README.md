# Danh Mục Đặc Tả Frontend User Theo 3 Sprint (`ViVuViet-frontend-user`)

Bộ tài liệu đặc tả kỹ thuật cho **Cổng Hành Khách (`ViVuViet-frontend-user`)**, đối chiếu trực tiếp với hệ thống tài liệu Backend (`ViVuViet-backend/docs/features/`) và mã nguồn Next.js 16 tại `src/`.

## Tài liệu nền tảng dùng chung
- **Kiến trúc hệ thống & Design Patterns Frontend:** [docs/ARCHITECTURE.md](../ARCHITECTURE.md)
- **Ma trận truy xuất yêu cầu 2 chiều (`FN → UC → US → AC / BR → TC`):** [docs/REQUIREMENTS_TRACEABILITY.md](../REQUIREMENTS_TRACEABILITY.md)
- **Tài liệu sản phẩm & kế hoạch Agile:** [Product Vision](../product-vision.md) | [Product Backlog](../product-backlog.md) | [Sprint Backlog](../sprint-backlog.md) | [User Stories](../user-stories/user-stories.md)
- **Kế hoạch kiểm thử & Báo cáo sửa lỗi:** [Test Plan](../testing/test-plan.md) | [Bug Report (BUG-CUS-01..20)](../../BUGS.md)

---

## Sprint 1: Nền tảng, Xác thực & Tìm kiếm chuyến

| Mã | Tài liệu đặc tả | Màn hình (`src/app/`) | Trọng tâm |
|---|---|---|---|
| **Feature 01** (`1.3`) | [feature-01-auth-profile.md](sprint-1/feature-01-auth-profile.md) | `/dang-nhap`, `/dang-ky`, `/ho-so` | Axios `AuthClient`/`NoAuthClient`, JWT + Refresh Rotation (`401`), `SessionSync`, `RequireAuth`, `GuestGuard`, Hồ sơ cá nhân |
| **Feature 02** (`1.4`) | [feature-02-home-search-trips.md](sprint-1/feature-02-home-search-trips.md) | `/(home)`, `/ket-qua-tim-chuyen` | Nạp danh mục khu vực `/areas`, form tìm chuyến, lọc khung giờ/nhà xe, sắp xếp giá/giờ chạy, phân trang |

---

## Sprint 2: Chọn ghế, Giữ chỗ 5 phút & Quản lý chuyến của tôi

| Mã | Tài liệu đặc tả | Màn hình (`src/app/`) | Trọng tâm |
|---|---|---|---|
| **Feature 03** (`2.1`) | [feature-03-trip-detail-booking-seats.md](sprint-2/feature-03-trip-detail-booking-seats.md) | `/chi-tiet-chuyen`, `/dat-cho-thanh-cong` | Dựng lưới sơ đồ ghế từ tọa độ API, chọn tối đa 8 ghế, giữ chỗ `POST /me/bookings`, xác nhận `ConfirmModal`, hiển thị vé điện tử |
| **Feature 04** (`2.1`) | [feature-04-my-bookings-management.md](sprint-2/feature-04-my-bookings-management.md) | `/chuyen-cua-toi` | Phân tab trạng thái (`Tất cả`, `Chờ xác nhận`, `Sắp đi`, `Hoàn thành`, `Đã hủy/Hết hạn`), tìm kiếm, xác nhận tiếp hoặc hủy đơn giải phóng ghế |

---

## Sprint 3: Hoàn thiện UX, Khóa lỗi hồi quy & Kiểm thử Vitest

| Mã | Tài liệu đặc tả | Phạm vi | Trọng tâm |
|---|---|---|---|
| **Feature 05** (`3.3`) | [feature-05-ux-hardening-testing-release.md](sprint-3/feature-05-ux-hardening-testing-release.md) | Toàn bộ 8 trang + `src/**/__tests__/` | Rà soát rò rỉ PII khi logout (`BUG-CUS-09..20`), cô lập `QueryClient` cache, **82 file / 448 Vitest cases** pass 100%, chuẩn hóa build/deploy Next.js 16 |
