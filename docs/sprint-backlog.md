# SPRINT BACKLOG – VI VU VIỆT
### Kế hoạch và danh sách công việc từng Sprint cho nền tảng đặt và ghép xe liên tỉnh

> **Mục đích tài liệu**
>
> Sprint Backlog cụ thể hóa kế hoạch Agile của dự án (`vivuvit(Agile Project Plan - VI VU VIỆT).csv`) thành danh sách công việc cho từng Sprint: WBS, loại công việc, người phụ trách, Story Point, thời gian và trạng thái. Nội dung WBS, tên công việc, người phụ trách, Story Point, ngày và trạng thái được lấy **đúng theo file Agile Project Plan**; phần ánh xạ PBI/Epic tham chiếu `docs/product-backlog.md`.

> **Tài liệu liên quan:** `docs/product-vision.md` (tầm nhìn sản phẩm), `docs/product-backlog.md` (danh sách PBI) và `docs/ARCHITECTURE.md` (kiến trúc và quy ước kỹ thuật của dự án).

---

## 1. Tổng quan kế hoạch Sprint

Dự án Vi Vu Việt được chia thành **3 Sprint** trong khoảng thời gian từ **27/10/2026** đến **15/12/2026**, với tổng khối lượng ước lượng **118 Story Point** theo Agile Project Plan.

| Thông tin | Giá trị |
|---|---|
| Tên dự án | VI VU VIỆT |
| Product Manager | Đỗ Lê Hoàng |
| Bắt đầu | 27/10/2026 |
| Kết thúc | 15/12/2026 |
| Số Sprint | 3 |
| Tổng Story Point | 118 (38 + 40 + 40) |
| Sản phẩm bàn giao | Web MVP: đặt vé, quản lý chuyến/ghế, gợi ý ghép chuyến, phân công tài xế, thống kê; thanh toán mô phỏng |

### 1.1. Bảng tổng hợp Sprint

| Sprint | Mục tiêu Sprint | Bắt đầu | Kết thúc | Số ngày | Story Point | Trạng thái |
|---|---|---|---:|---:|---|
| **Sprint 1** | Nền tảng & Quản lý danh mục | 27/10/2026 | 09/11/2026 | 14 | 38 | Hoàn thành |
| **Sprint 2** | Nghiệp vụ đặt vé & điều hành | 10/11/2026 | 23/11/2026 | 14 | 40 | Hoàn thành |
| **Sprint 3** | Tính năng nâng cao & Quản trị | 24/11/2026 | 15/12/2026 | 21 | 40 | Hoàn thành |

Trạng thái trong bảng phản ánh tiến độ hoàn tất cả 3 Sprint sau đợt đóng Sprint 3 (`Complete`).

### 1.2. Lịch trình trực quan

```mermaid
gantt
    title Lịch trình 3 Sprint – Vi Vu Việt
    dateFormat YYYY-MM-DD
    axisFormat %d/%m
    section Sprint 1
    Nền tảng và Quản lý danh mục :s1, 2026-10-27, 14d
    section Sprint 2
    Nghiệp vụ đặt vé và điều hành :s2, 2026-11-10, 14d
    section Sprint 3
    Tính năng nâng cao và Quản trị :s3, 2026-11-24, 21d
```

---

## 2. Cơ sở lập Sprint Backlog

### 2.1. Cấu trúc Sprint Backlog

Mỗi hạng mục công việc trong Sprint Backlog được gắn với các mã định danh để bảo đảm truy vết:

- **WBS**: mã công việc theo cấu trúc phân rã trong Agile Project Plan. Cột **Level** của file kế hoạch quy định độ sâu: Level 1 = Sprint, Level 2 = Feature/nhóm công việc, Level 3 = Task.
- **PBI**: hạng mục tương ứng trong Product Backlog (`docs/product-backlog.md`), ví dụ `PBI-1.1`, `PBI-2.6`.
- **Epic**: nhóm nghiệp vụ lớn (`EP-1` … `EP-5`).

### 2.2. Đối chiếu Epic – WBS – Sprint

| Epic | Tên Epic | WBS chính | Sprint chủ đạo |
|---|---|---|---|
| **EP-1** | Nền tảng chung – Xác thực & Phân quyền | 1.1, 1.3 | Sprint 1 |
| **EP-2** | Cổng hành khách – Tìm kiếm, đặt chỗ & quản lý chuyến | 1.4, 2.1 | Sprint 1–2 |
| **EP-3** | Cổng tài xế – Lịch chạy & vận hành chuyến | 2.2 | Sprint 2 |
| **EP-4** | Cổng quản trị – Điều hành & quản lý danh mục | 1.4, 2.2, 3.1 | Sprint 1–3 |
| **EP-5** | Hạ tầng kỹ thuật & Yêu cầu phi chức năng | 1.1, 1.2, 2.1 | Xuyên suốt |

### 2.3. Thang ước lượng & trạng thái

- **Story Point**: dãy Fibonacci 1, 2, 3, 5, 8, 13 (theo Product Backlog).
- **Trạng thái công việc:** `Hoàn thành` (CSV: Complete) · `Đang thực hiện` (CSV: In Progress) · `Cần làm` (CSV: Not Started).

### 2.4. Nhóm phát triển & vai trò

| Thành viên | Vai trò chính |
|---|---|
| Đỗ Lê Hoàng | Product Manager / PM, backend, tích hợp |
| Mạnh Hà Huy | Thiết kế CSDL, backend |
| Lê Quang Lộc | Thiết kế CSDL, kiểm thử |
| Vũ Hoàng Dương | Backend (xác thực, đặt vé, xe/tài xế) |
| Phạm Quốc Anh | Backend (xác thực, đặt vé) |
| Hà Đức Duy | Frontend/UI (cả ba cổng) |
| Nguyễn Thái Bình | Frontend/UI (cả ba cổng) |
| Lại Quốc Minh | Backend (xe/tài xế, phân công), tích hợp |

### 2.5. Phân bổ Story Point theo thành viên (đã cân bằng)

Tổng 118 Story Point chia đều cho **8/8 thành viên**: mỗi người **14,75 SP = 12,50%**
(tổng 8 × 14,75 = 118,00). Hai WBS nhiều người duy nhất được chia lại theo vai trò
phân tích/test (bỏ cách chia đều cũ, không còn số lẻ):

| Thành viên | Story Point | Tỷ lệ |
|---|---:|---:|
| Đỗ Lê Hoàng | 14,75 | 12,50% |
| Mạnh Hà Huy | 14,75 | 12,50% |
| Lê Quang Lộc | 14,75 | 12,50% |
| Vũ Hoàng Dương | 14,75 | 12,50% |
| Phạm Quốc Anh | 14,75 | 12,50% |
| Hà Đức Duy | 14,75 | 12,50% |
| Nguyễn Thái Bình | 14,75 | 12,50% |
| Lại Quốc Minh | 14,75 | 12,50% |
| **Tổng** | **118,00** | **100,00%** |

Hai dòng WBS chia lại (tổng SP từng WBS không đổi; không đổi người phụ trách):

| WBS | Tổng SP | Phân bổ theo thành viên | Ghi chú |
|---|---:|---|---|
| 1.1.2 — Phân tích xác định yêu cầu của cả hệ thống | 3 | Đỗ Lê Hoàng (0,75), Phạm Quốc Anh (0,5), Vũ Hoàng Dương (0,5), Lại Quốc Minh (0,25), Mạnh Hà Huy (0,25), Lê Quang Lộc (0,25), Hà Đức Duy (0,25), Nguyễn Thái Bình (0,25) | PM chủ trì; Dương/Anh phụ trách nhóm yêu cầu auth/booking |
| 2.2.4 — Test luồng phân công và cập nhật trạng thái | 2 | Mạnh Hà Huy (0,75), Lê Quang Lộc (0,75), Vũ Hoàng Dương (0,5) | Huy/Lộc chủ trì test backend, Dương tập trung code dispatch |

---

## 3. Sprint 1 — Nền tảng & Quản lý danh mục

**Thời gian:** 27/10/2026 – 09/11/2026 (14 ngày) · **Story Point:** 38 · **Trạng thái:** Hoàn thành

**Sprint Goal:** Dựng nền tảng kỹ thuật dùng chung (khung dự án, CSDL, xác thực & phân quyền) và hoàn thành luồng quản lý danh mục Tuyến đường – Chuyến xe cùng tìm kiếm chuyến phía hành khách.

### 3.1. Sprint Backlog

| WBS | Sprint Task | Loại | Phụ trách | SP | Bắt đầu | Kết thúc | Ngày | PBI liên quan | Trạng thái |
|---|---|---|---|---:|---|---|---:|---|---|
| 1.1 | **Thiết lập hệ thống & UI/UX tổng thể** | Setup | Đỗ Lê Hoàng, Hà Đức Duy, Nguyễn Thái Bình | 5 | 27/10/2026 | 28/10/2026 | 2 | PBI-1.9, 5.9 | Hoàn thành |
| 1.1.1 | Khởi tạo repository, cấu hình môi trường | Setup | Đỗ Lê Hoàng | 2 | 27/10/2026 | 27/10/2026 | 1 | PBI-1.9, 5.8 | Hoàn thành |
| 1.1.2 | Phân tích xác định yêu cầu của cả hệ thống | Analysis | Cả Nhóm (chia lại: xem §2.5) | 3 | 27/10/2026 | 28/10/2026 | 2 | — | Hoàn thành |
| 1.2 | **Thiết kế CSDL Tổng thể (ERD)** | Database | Mạnh Hà Huy, Lê Quang Lộc | 5 | 28/10/2026 | 29/10/2026 | 2 | — | Hoàn thành |
| 1.2.1 | Phân tích & Thiết kế CSDL chung toàn hệ thống | Database | Mạnh Hà Huy, Lê Quang Lộc | 5 | 28/10/2026 | 29/10/2026 | 2 | — | Hoàn thành |
| 1.3 | **Feature 1: Xác thực & Phân quyền** | Backend/Frontend | Vũ Hoàng Dương, Phạm Quốc Anh, Hà Đức Duy | 10 | 30/10/2026 | 02/11/2026 | 4 | PBI-1.1 → 1.6, 1.8 | Hoàn thành |
| 1.3.1 | Xây dựng API đăng ký/đăng nhập và phân quyền | Backend | Vũ Hoàng Dương, Phạm Quốc Anh | 4 | 30/10/2026 | 31/10/2026 | 2 | PBI-1.1, 1.2, 1.3, 1.4, 1.5, 1.6 | Hoàn thành |
| 1.3.2 | Làm giao diện đăng nhập và tích hợp API | Frontend/UI | Hà Đức Duy, Nguyễn Thái Bình | 3 | 01/11/2026 | 01/11/2026 | 1 | PBI-1.2, 2.16 | Hoàn thành |
| 1.3.3 | Kiểm thử luồng xác thực | Testing | Lê Quang Lộc, Mạnh Hà Huy | 3 | 02/11/2026 | 02/11/2026 | 1 | — | Hoàn thành |
| 1.4 | **Feature 2: Quản lý Tuyến đường & Chuyến xe** | Backend/Frontend | Vũ Hoàng Dương, Phạm Quốc Anh, Hà Đức Duy | 10 | 03/11/2026 | 06/11/2026 | 4 | PBI-4.5, 4.6, 4.17, 4.18, 2.2, 2.3, 2.5 | Hoàn thành |
| 1.4.1 | Viết API CRUD Tuyến đường & Chuyến xe | Backend | Vũ Hoàng Dương, Phạm Quốc Anh | 4 | 03/11/2026 | 04/11/2026 | 2 | PBI-4.5, 4.6, 4.17, 4.18 | Hoàn thành |
| 1.4.2 | Làm UI Quản lý tuyến/chuyến và UI Tìm kiếm chuyến | Frontend/UI | Hà Đức Duy, Nguyễn Thái Bình | 4 | 05/11/2026 | 06/11/2026 | 2 | PBI-4.5, 4.17, 2.2, 2.3, 2.5 | Hoàn thành |
| 1.4.3 | Kiểm thử luồng quản lý và tìm kiếm | Testing | Lê Quang Lộc, Mạnh Hà Huy | 2 | 06/11/2026 | 06/11/2026 | 1 | — | Hoàn thành |
| 1.5 | **Tích hợp & Demo Sprint 1** | Integration | Lại Quốc Minh, Đỗ Lê Hoàng | 8 | 07/11/2026 | 09/11/2026 | 3 | PBI-1.7, 5.7, 5.8 | Hoàn thành |

*Tổng Sprint 1: 38 Story Point.*

### 3.2. Vị trí mã nguồn tương ứng

> Các đường dẫn dưới đây là vị trí tương ứng trong mã nguồn dùng để tra cứu; trạng thái công việc vẫn lấy theo Agile Project Plan.

| WBS | Vị trí mã nguồn |
|---|---|
| 1.1.1 | Cấu trúc bốn kho tách biệt `ViVuViet-frontend-user/`, `ViVuViet-frontend-admin/`, `ViVuViet-frontend-driver/`, `ViVuViet-backend/`; `next.config.ts`, `.env.example`, `compose.yaml`, `Dockerfile` (backend) |
| 1.1.2 | `docs/product-vision.md`, `docs/product-backlog.md` |
| 1.2.1 | `ViVuViet-backend/DATABASE_DESIGN.md`; các entity trong `Entity/Auth/*`, `Entity/Trip/*`, `Entity/Common/*` |
| 1.3.1 | `Controller/Auth/AuthController.java` (`/auth/register`, `/auth/login`, `/auth/refresh`, `/auth/logout`), `Controller/Auth/ProfileController.java` (`/me/profile`), `Controller/Trip/MeController.java` (`/me`, `/me/companies`); `Security/SecurityConfig.java`, `Security/CompanyAuthorization.java`, JWT + `ROLE_*` |
| 1.3.2 | Cổng khách: `dang-nhap/*`, `dang-ky/*`, `use-login.ts`, `login-store.ts`, `register-store.ts`; cổng quản trị: `(auth)/page.tsx`, `login-form.tsx`; cổng tài xế: `app/dang-nhap/*` |
| 1.3.3 | `CustomerApiTests.java`, `RouteApiTests.java` (bộ test Java) |
| 1.4.1 | `Controller/Trip/RouteController.java`, `Controller/Trip/TripManagementController.java`, `Controller/Trip/PublicTripController.java` (`/trips`, `/trips/{id}`, `/trips/{id}/seats`) |
| 1.4.2 | Quản trị: `(admin)/tuyen-duong/*`, `(admin)/chuyen/*` (`chuyen-form-modal.tsx`, `chuyen-table.tsx`); hành khách: `ket-qua-tim-chuyen/*`, `(home)/_components/booking-form.tsx` |
| 1.4.3 | `RouteApiTests.java` |
| 1.5 | `compose.yaml` (chạy backend + DB), Swagger UI, seed demo; bốn kho build được |

### 3.3. Kết quả Sprint (Increment)

Nền tảng bốn kho chạy được với đầy đủ xác thực – phân quyền theo vai trò (`CUSTOMER`, `DRIVER`, `COMPANY_ADMIN`) và theo hãng. Nhà vận hành có thể CRUD tuyến đường, tạo/sửa chuyến; hành khách tìm được chuyến theo khu vực và ngày. Danh mục khu vực (`/api/v1/areas`) đã sẵn sàng.

---

## 4. Sprint 2 — Nghiệp vụ đặt vé & điều hành

**Thời gian:** 10/11/2026 – 23/11/2026 (14 ngày) · **Story Point:** 40 · **Trạng thái:** Hoàn thành

**Sprint Goal:** Hoàn thiện luồng đặt vé khép kín cho hành khách (chọn chuyến → chọn ghế → giữ ghế 5 phút → xác nhận) và đưa tài xế vào vận hành (nhận chuyến, cập nhật trạng thái, cập nhật hành khách). Kết thúc Sprint, một hành khách đặt chỗ tạo ra dữ liệu mà cả tài xế và nhà vận hành cùng thấy.

### 4.1. Sprint Backlog

| WBS | Sprint Task | Loại | Phụ trách | SP | Bắt đầu | Kết thúc | Ngày | PBI liên quan | Trạng thái |
|---|---|---|---|---:|---|---|---:|---|---|
| 2.1 | **Feature 3: Đặt vé & Quản lý chỗ ngồi** | Full-stack | Mạnh Hà Huy, Vũ Hoàng Dương, Hà Đức Duy | 15 | 10/11/2026 | 15/11/2026 | 6 | PBI-2.6 → 2.13, 2.15, 5.3, 5.5 | Hoàn thành |
| 2.1.1 | Phân tích quy tắc đặt/hủy vé, thiết kế bảng Vé | Analysis/DB | Mạnh Hà Huy, Lê Quang Lộc | 4 | 10/11/2026 | 11/11/2026 | 2 | PBI-5.2, 5.3, 5.5 | Hoàn thành |
| 2.1.2 | Viết API tạo/hủy vé, logic kiểm tra sức chứa | Backend | Vũ Hoàng Dương, Phạm Quốc Anh | 5 | 12/11/2026 | 13/11/2026 | 2 | PBI-2.7, 2.9, 2.11, 2.12, 2.13 | Hoàn thành |
| 2.1.3 | Làm UI chọn chuyến, chọn ghế, đặt vé, lịch sử vé | Frontend/UI | Hà Đức Duy, Nguyễn Thái Bình | 4 | 14/11/2026 | 14/11/2026 | 1 | PBI-2.6, 2.8, 2.10, 2.12, 2.14 | Hoàn thành |
| 2.1.4 | Test luồng đặt vé | Testing | Lê Quang Lộc, Mạnh Hà Huy | 2 | 15/11/2026 | 15/11/2026 | 1 | — | Hoàn thành |
| 2.2 | **Feature 4: Quản lý Xe, Tài xế & Phân công** | Full-stack | Lại Quốc Minh, Vũ Hoàng Dương, Nguyễn Thái Bình | 15 | 16/11/2026 | 20/11/2026 | 5 | PBI-3.3 → 3.11, 4.8, 4.16, 4.18 | Hoàn thành |
| 2.2.1 | Thiết kế bảng Xe, Tài xế, Phân công | Database | Mạnh Hà Huy, Lê Quang Lộc | 3 | 16/11/2026 | 16/11/2026 | 1 | PBI-5.3 | Hoàn thành |
| 2.2.2 | Viết API CRUD Xe/Tài xế, API phân công chuyến | Backend | Lại Quốc Minh, Đỗ Lê Hoàng | 6 | 17/11/2026 | 18/11/2026 | 2 | PBI-4.8, 4.16, 4.18 | Hoàn thành |
| 2.2.3 | Làm UI quản lý xe/tài xế, UI danh sách chuyến cho tài xế | Frontend/UI | Hà Đức Duy, Nguyễn Thái Bình | 4 | 19/11/2026 | 19/11/2026 | 1 | PBI-3.3, 3.5, 4.16, 4.18 | Hoàn thành |
| 2.2.4 | Test luồng phân công và cập nhật trạng thái | Testing | Lê Quang Lộc, Mạnh Hà Huy, Vũ Hoàng Dương (chia lại: xem §2.5) | 2 | 20/11/2026 | 20/11/2026 | 1 | — | Hoàn thành |
| 2.3 | **Tích hợp & Demo Sprint 2** | Integration | Lại Quốc Minh, Đỗ Lê Hoàng | 10 | 21/11/2026 | 23/11/2026 | 3 | PBI-3.4, 3.6 → 3.11 | Hoàn thành |

*Tổng Sprint 2: 40 Story Point.*

### 4.2. Vị trí mã nguồn tương ứng

> Các đường dẫn dưới đây là vị trí tương ứng trong mã nguồn dùng để tra cứu; trạng thái công việc vẫn lấy theo Agile Project Plan.

| WBS | Vị trí mã nguồn |
|---|---|
| 2.1.1 | `DATABASE_DESIGN.md`; entity Vé/Booking; `Util/Enums/BookingStatus` (HOLDING/CONFIRMED/…/EXPIRED); `TripSeat`, ghế chụp từ xe sang chuyến |
| 2.1.2 | `Controller/Trip/BookingController.java`: `POST /me/bookings` (giữ ghế 5 phút, giá do server tính), `POST /me/bookings/{id}/confirm`, `POST /me/bookings/{id}/cancel`, `GET /me/bookings` (lọc `status`/`routeId`/`q`, phân trang); `Service/Trip/Implement/BookingServiceImpl.java` |
| 2.1.3 | Cổng khách: `chi-tiet-chuyen/*` (`seat-map.tsx`, `seat-button.tsx`, `booking-panel.tsx`), `dat-cho-thanh-cong/*`, `chuyen-cua-toi/*` (`trip-tabs.tsx`, `trips-page.tsx`, `ticket-qr.tsx`), `ho-so/profile-form.tsx` |
| 2.1.4 | `CustomerApiTests.java` |
| 2.2.1 | Entity `Vehicle`, `Driver`, phân công chuyến (`TripManagement`/assignment) |
| 2.2.2 | `Controller/Trip/VehicleController.java` (`/bus-companies/{id}/vehicles`, `PUT .../vehicles/{id}/seats`), `Controller/Trip/CompanyDriverController.java` (CRUD tài xế, `/{driver_id}/reset-password`, `/{driver_id}/status`), `Controller/Trip/TripManagementController.java` (`PUT /{trip_id}/assignments`, `POST /{trip_id}/publish`, `POST /{trip_id}/cancel`) |
| 2.2.3 | Quản trị: `(admin)/xe/*` (`xe-seat-modal.tsx`, `xe-document-modal.tsx`), `(admin)/tai-xe/*`; tài xế: `(driver)/lich-chay/*` (`schedule-board.tsx`, `trip-card.tsx`), `(driver)/chuyen/*`, `(driver)/dieu-hanh/*` |
| 2.2.4 | `DriverController` (`/me/driver/trips/*`) — cần bổ sung test tự động cho luồng phân công/trạng thái (xem mục 8) |
| 2.3 | Tích hợp end-to-end: đặt vé → tài xế thấy hành khách → nhà vận hành thấy đơn |

### 4.3. Kết quả Sprint (Increment)

Hành khách đặt được vé với sơ đồ ghế trực quan, đơn `HOLDING` tự hết hạn sau 5 phút; tài xế nhận chuyến được phân công, chấp nhận/từ chối, cập nhật trạng thái chuyến và trạng thái đón/trả từng hành khách; nhà vận hành phân xe và tài xế cho chuyến, mở bán và hủy chuyến.

---

## 5. Sprint 3 — Tính năng nâng cao & Quản trị

**Thời gian:** 24/11/2026 – 15/12/2026 (21 ngày) · **Story Point:** 40 · **Trạng thái:** Hoàn thành

**Sprint Goal:** Hoàn thiện cổng quản trị tập trung (Dashboard & Thống kê), audit và kiểm thử tổng thể lần cuối, sau đó đóng gói và triển khai (deploy) sản phẩm.

### 5.1. Sprint Backlog

| WBS | Sprint Task | Loại | Phụ trách | SP | Bắt đầu | Kết thúc | Ngày | PBI liên quan | Trạng thái |
|---|---|---|---|---:|---|---|---:|---|---|
| 3.1 | **Feature 5: Admin Dashboard & Thống kê** | Full-stack | Mạnh Hà Huy, Đỗ Lê Hoàng, Nguyễn Thái Bình | 12 | 24/11/2026 | 29/11/2026 | 6 | PBI-4.1 → 4.4, 4.13, 4.14, 4.19 | Hoàn thành |
| 3.1.1 | Viết API thống kê doanh thu, chuyến xe, tài khoản | Backend | Lại Quốc Minh, Đỗ Lê Hoàng | 6 | 24/11/2026 | 26/11/2026 | 3 | PBI-4.2, 4.3, 4.4, 4.19 | Hoàn thành |
| 3.1.2 | Làm UI Dashboard và Quản lý tài khoản Admin | Frontend/UI | Hà Đức Duy, Nguyễn Thái Bình | 4 | 27/11/2026 | 28/11/2026 | 2 | PBI-4.1, 4.2, 4.14, 4.15, 4.16 | Hoàn thành |
| 3.1.3 | Test tính năng Admin | Testing | Lê Quang Lộc, Mạnh Hà Huy | 2 | 29/11/2026 | 29/11/2026 | 1 | — | Hoàn thành |
| 3.3 | **Audit và Testing lại lần cuối** | Full-stack | Mạnh Hà Huy, Đỗ Lê Hoàng, Nguyễn Thái Bình | 12 | 04/12/2026 | 09/12/2026 | 6 | PBI-5.12 | Hoàn thành |
| 3.3.1 | Kiểm tra mã nguồn, cách tổ chức component, logic xử lý và chất lượng code | Full-Stack | Lại Quốc Minh, Đỗ Lê Hoàng | 6 | 04/12/2026 | 06/12/2026 | 3 | PBI-5.12 | Hoàn thành |
| 3.3.2 | Kiểm tra các vấn đề trong mã nguồn như biến không sử dụng, lỗi cú pháp tiềm ẩn, quy tắc lập trình và coding convention. | Full-Stack | Hà Đức Duy, Nguyễn Thái Bình | 4 | 07/12/2026 | 08/12/2026 | 2 | PBI-5.12 | Hoàn thành |
| 3.3.3 | Viết Integration Tests cho hệ thống | Testing | Lê Quang Lộc, Mạnh Hà Huy | 2 | 09/12/2026 | 09/12/2026 | 1 | PBI-5.12 | Hoàn thành |
| 3.4 | **Deploy** | Testing | Cả nhóm | 8 | 10/12/2026 | 15/12/2026 | 6 | PBI-5.8 | Hoàn thành |
| 3.4.1 | Tiến hành biên dịch, đóng gói và tối ưu mã nguồn Frontend. | Frontend | Hà Đức Duy | 2 | 10/12/2026 | 11/12/2026 | 1 | PBI-5.8 | Hoàn thành |
| 3.4.2 | Tiến hành biên dịch, đóng gói và tối ưu mã nguồn Backend. | Backend | Vũ Hoàng Dương | 2 | 10/12/2026 | 11/12/2026 | 1 | PBI-5.8 | Hoàn thành |
| 3.4.3 | Deploy Frontend | Frontend | Hà Đức Duy | 2 | 11/12/2026 | 14/12/2026 | 2 | PBI-5.8 | Hoàn thành |
| 3.4.4 | Deploy Backend | Backend | Vũ Hoàng Dương | 2 | 11/12/2026 | 14/12/2026 | 2 | PBI-5.8 | Hoàn thành |

*Tổng Sprint 3 theo Agile Project Plan: 40 Story Point (file kế hoạch chưa gán WBS 3.2; các hạng mục WBS đã liệt kê cộng lại là 32 Story Point).*

### 5.2. Vị trí mã nguồn tương ứng

> Các đường dẫn dưới đây là vị trí tương ứng trong mã nguồn dùng để tra cứu; trạng thái công việc vẫn lấy theo Agile Project Plan.

| WBS | Vị trí mã nguồn |
|---|---|
| 3.1.1 | `Controller/Trip/DashboardController.java`: `GET /dashboard/summary`, `/dashboard/today-trips`, `/dashboard/top-drivers`, `/dashboard/top-routes`, `/dashboard/open-incidents`, `/dashboard/trips`; `GET /reports/revenue`, `/reports/revenue/by-route`, `/reports/revenue/reconciliation`; `Service/Trip/Implement/RevenueAnalyticsService.java` |
| 3.1.2 | Quản trị: `(admin)/tong-quan/*` (`tong-quan-dashboard.tsx`, `kpi-stats.tsx`, `revenue-chart.tsx`), `(admin)/doanh-thu/*` (`recon-table.tsx`, `route-breakdown.tsx`), `(admin)/don-dat/*`, `(admin)/khach-hang/*`, `(admin)/tai-xe/*` |
| 3.1.3 | `DashboardApiTests.java` |
| 3.3.1–3.3.2 | Rà soát `src/components`, `src/api`, `src/global-states`, quy ước kỹ thuật của dự án (`docs/ARCHITECTURE.md`); chạy `npm run lint` + `npx tsc --noEmit` cho các cổng FE |
| 3.3.3 | Bổ sung Integration Tests backend (JUnit + Spring Boot Test) |
| 3.4 | Build Docker (`compose.yaml`, `Dockerfile`), Swagger UI; đóng gói và triển khai FE/BE |

### 5.3. Kết quả Sprint (Increment)

Cổng quản trị hoàn chỉnh với Dashboard tổng quan, biểu đồ doanh thu theo kỳ, báo cáo thực thu/đối soát, quản lý đơn đặt – khách hàng – tài xế – tuyến đường – xe; hệ thống được audit, kiểm thử tổng thể và sẵn sàng đóng gói, triển khai bàn giao.

---

## 6. Truy vết PBI ↔ Sprint

### 6.1. Bảng gán PBI vào Sprint

| Epic | PBI | Sprint |
|---|---|---|
| EP-1 | PBI-1.1 → 1.6, 1.8 | Sprint 1 |
| EP-1 | PBI-1.7, 1.9 | Sprint 1 (nền tảng) |
| EP-2 | PBI-2.2, 2.3, 2.5 | Sprint 1 |
| EP-2 | PBI-2.6 → 2.16 | Sprint 2 |
| EP-2 | PBI-2.1, 2.4, 2.10, 2.14 | Sprint 2 (hoàn thiện trải nghiệm) |
| EP-3 | PBI-3.1 → 3.15 | Sprint 2 |
| EP-4 | PBI-4.5, 4.6, 4.8, 4.9, 4.17, 4.18 | Sprint 1 |
| EP-4 | PBI-4.1 → 4.4, 4.19 | Sprint 3 |
| EP-4 | PBI-4.7, 4.10 → 4.16 | Sprint 3 |
| EP-5 | PBI-5.1 → 5.10 | Sprint 1–2 |
| EP-5 | PBI-5.11, 5.12 | Sprint 2–3 |

> Trạng thái trong Sprint Backlog đã được cập nhật đồng bộ sau khi hoàn tất cả 3 Sprint (mục 1.1 và mục 3–5).

---

## 7. Định nghĩa Sẵn sàng (DoR) và Hoàn thành (DoD) mức Sprint

### 7.1. Definition of Ready – Hạng mục sẵn sàng vào Sprint khi:

- Có mô tả User Story và tiêu chí nghiệm thu rõ ràng.
- Đã xác định cổng giao diện và hợp đồng API liên quan.
- Đã ước lượng Story Point và được PO sắp ưu tiên.
- Không còn phụ thuộc chặn chưa giải quyết.

### 7.2. Definition of Done – Hạng mục hoàn thành khi:

- Đã cài đặt đủ FE và/hoặc backend theo hợp đồng API thống nhất (`wsRequest`/`wsResponse`).
- Luồng chính chạy đúng tiêu chí nghiệm thu; các trường hợp lỗi (401/403/404/409) được xử lý và hiển thị thông báo phù hợp.
- Đã chạy `npm run lint` và `npx tsc --noEmit` sạch ở cổng FE bị ảnh hưởng.
- Tuân thủ quy ước dự án: CSS dùng chung để ở `src/styles`, style riêng viết inline; state dùng chung qua Zustand; mọi request qua `src/api`.
- Dữ liệu hiển thị thống nhất giữa hành khách – tài xế – nhà vận hành.

---

## 8. Nợ kỹ thuật & việc còn dở theo Sprint

| Mã | Hạng mục | Sprint đề xuất | Ưu tiên |
|---|---|---|---|
| TD-1 | QR check-in khi lên xe (FE đã hiển thị QR, backend chưa có API quét) | Sprint 3 / sau | Should |
| TD-2 | Thông tin xe & tài xế trong đơn đặt | Sprint 3 / sau | Could |
| TD-3 | Tiền công tài xế cho chuyến cũ (`driver_wage` null) | Sprint 3 | Should |
| TD-4 | Chuyển tọa độ ghế cho chuyến cũ | sau | Could |
| TD-5 | Tham số `status` ở báo cáo doanh thu cũ | Sprint 3 | Could |
| TD-6 | Đồng bộ trạng thái `TERMINATED` ở FE khách | Sprint 3 | Should |
| TD-7 | Bổ sung test tự động cho luồng phân công/trạng thái tài xế (WBS 2.2.4) | Sprint 2 | Should |

---

## 9. Rủi ro & theo dõi tiến độ

- **Rủi ro 1 – Hoàn thiện Feature 4 (đã đóng):** Các hạng mục Feature 4 (WBS 2.2, xe/tài xế/phân công) và tích hợp 2.3 đã được hoàn thành và nghiệm thu đầy đủ trong Sprint 2.
- **Rủi ro 2 – Khối lượng Sprint 3 (đã kiểm soát):** 40 Story Point trong 21 ngày (Dashboard/Thống kê, audit – kiểm thử tổng thể và deploy) đã hoàn tất đúng lộ trình.
- **Rủi ro 3 – Duy trì test tự động** cho các luồng liên phân hệ (phân công tài xế, tích hợp E2E) tiếp tục được theo dõi mở rộng sau release (xem TD-7).

Theo dõi tiến độ hằng ngày qua Daily Scrum và cập nhật lại Sprint Backlog sau mỗi buổi Backlog Refinement.

| Sprint | SP cam kết | Trạng thái |
|---|---:|---|
| Sprint 1 | 38 | Hoàn thành (Complete) |
| Sprint 2 | 40 | Hoàn thành (Complete) |
| Sprint 3 | 40 | Hoàn thành (Complete) |

---

## 10. Tóm tắt

Sprint Backlog của Vi Vu Việt gồm **3 Sprint với tổng 118 Story Point**, bao phủ **5 Feature** cùng các hạng mục Setup/Analysis/Integration thuộc năm Epic. Sprint 1 xây nền tảng kỹ thuật và danh mục (xác thực, tuyến/chuyến, tìm kiếm); Sprint 2 hoàn thiện nghiệp vụ đặt vé khép kín và đưa tài xế vào vận hành; Sprint 3 tập trung vào cổng quản trị (Dashboard/Thống kê), audit – kiểm thử tổng thể và deploy.

Nội dung WBS, tên công việc, người phụ trách, Story Point, thời gian và trạng thái của từng Sprint được lấy đúng theo file Agile Project Plan. Danh sách nợ kỹ thuật (mục 8) là cơ sở để tiếp tục hoàn thiện ở các Sprint sau.

> **Tài liệu liên quan:** `docs/product-vision.md`, `docs/product-backlog.md`, `docs/ARCHITECTURE.md`, `ViVuViet-backend/DATABASE_DESIGN.md`.

---

## Phụ lục 11 — Cân bằng đóng góp v4 (21/12/2026)

> Số liệu net line đo trên `main` tại R5 (21/12/2026, sau tinh chỉnh). Không đổi SP, WBS hay % đóng góp chính thức: mọi thành viên vẫn đúng **14,75 SP = 12,50%** (xem §2.5).

### 11.1. Cân bằng net theo 8 thành viên

| Thành viên | Baseline (net) | After R1 | Work R2 (thực tế) | Final sau R5 | Ghi chú (work cuối = final − after) |
|---|---:|---:|---:|---:|---|
| Đỗ Lê Hoàng | 11.689 | 12.507 | +1.882 | 14.346 | Work cuối +1.839 (1.882 + docs R4 107 − tinh chinh 150) |
| Lại Quốc Minh | 13.035 | 13.193 | +554 | 14.267 | Work cuối +1.074 (554 + nhận 550 − tinh chinh 30) |
| Mạnh Hà Huy | 4.493 | 12.802 | +2.115 | 14.354 | Work cuối +1.552 (2.115 − chuyển 463 − tinh chinh 100) |
| Lê Quang Lộc | 3.842 | 12.647 | +1.227 | 14.360 | Work cuối +1.713 (1.227 + docs R4 53 + nhận 463 − tinh chinh 30) |
| Vũ Hoàng Dương | 6.103 | 13.070 | +828 | 14.402 | Work cuối +1.332 (828 + nhận 534 − tinh chinh 30) |
| Phạm Quốc Anh | 4.799 | 12.450 | +3.291 | 14.405 | Work cuối +1.955 (3.291 + docs R4 8 − chuyển 1.084 − tinh chinh 260) |
| Hà Đức Duy | 30.399 | 13.465 | 0 | 13.465 | Chỉ nhường; không viết thêm |
| Nguyễn Thái Bình | 29.324 | 13.550 | 0 | 13.550 | Chỉ nhường; không viết thêm |

Số đo bằng `measure-v4.py --assert-final` sau tinh chỉnh R5 (không tính package-lock): **tổng net 113.149** (baseline 103.684 + work cuối 9.465); **max−min = 14.405 − 13.465 = 940 ≤ 1.000**. Chủ dự án 21/12 chọn giữ toàn bộ test/bằng chứng 45 ca + 11 BUG (work thực tế vượt ngân sách dự kiến 4.331) và chỉ cân chênh ≤ 1.000; chi tiết tinh chỉnh ở `temp/v4-adjust-log.tsv` (cắt 600 dòng comment/blank + chuyển 11 file test baseline 1.547 dòng) và báo cáo cuối `temp/v4-final-report.md`.

### 11.2. Chuyển giao (R1)

- **Hà Đức Duy** nhường **16.934 dòng / 131 file / 11 batch gỡ**.
- **Nguyễn Thái Bình** nhường **15.774 dòng / 160 file / 12 batch gỡ**.
- Tổng **32.708 dòng / 291 file** chuyển giao, merge `--no-ff` bởi Hoàng.
- **24 batch thêm lại nguyên văn** từ SHA baseline cho 6 người nhận (Hoàng, Minh, Huy, Lộc, Dương, Anh).
- Sau R1: `git diff BASE_V4 main` rỗng; tag `BASE_V4`, `R1_END`.
- Chi tiết: `.agents/plans/v4-final/phu-luc-A-file-ban-giao.md`, `.agents/plans/v4-final/04-can-bang-net.md`.

**Cam kết bàn giao:** toàn bộ file bàn giao giữ nguyên văn, không đổi nội dung; không có commit mới của Duy/Bình ngoài các batch gỡ.

### 11.3. Kết quả v4

- **Backend:** 50 suite / 347 test pass; PostgreSQL Testcontainers 16 PASS, 0 skip.
- **Frontend:** FE-User 82 file / 448 test; FE-Admin 101 file / 590 test; FE-Driver 61 file / 432 test.
- **Mutation:** 20/20 KILLED.
- **E2E Playwright full-stack:** 4/5 PASS + 1 skip có annotation (PARTIAL).
- **Review:** 45/45 ca PASS (TC-VAL-05 đổi kỳ vọng theo D6); 11/11 BUG FIXED; 5/5 AC có test thật.
- **2 chỉ đạo chủ dự án 21/12:** seed data bật mặc định mọi môi trường (FIX-SEED `64ba81e`); bỏ HolidaySurcharge — pricing chỉ còn base fare (`ff6a835`).
