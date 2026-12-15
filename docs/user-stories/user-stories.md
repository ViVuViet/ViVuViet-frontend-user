# USER STORIES – VI VU VIỆT
### Đặc tả câu chuyện người dùng cho nền tảng đặt và ghép xe liên tỉnh trực tuyến

> **Mục đích tài liệu**
>
> Tài liệu này tập hợp toàn bộ **User Story** (câu chuyện người dùng) của hệ thống Vi Vu Việt, kèm tiêu chí nghiệm thu, mức ưu tiên và quan hệ phụ thuộc. Nội dung được xây dựng trên cơ sở `docs/product-vision.md` (tầm nhìn sản phẩm), `docs/product-backlog.md` (71 PBI / 5 Epic) và đối chiếu với mã nguồn thực tế của bốn thành phần: cổng hành khách (`ViVuViet-frontend-user/`), cổng quản trị (`ViVuViet-frontend-admin/`), cổng tài xế (`ViVuViet-frontend-driver/`) và backend (`ViVuViet-backend/`).

---

## 1. Introduction

### 1.1. Purpose

Tài liệu User Stories có các mục đích sau:

- **Thống nhất cách hiểu yêu cầu:** Chuyển hóa từng PBI trong Product Backlog thành câu chuyện người dùng rõ ràng, gắn với một vai trò, một mục tiêu và một giá trị cụ thể.
- **Làm rõ tiêu chí nghiệm thu:** Mỗi User Story đi kèm bộ **Acceptance Criteria** (Given/When/Then) để nhóm phát triển và kiểm thử có cùng một định nghĩa về "hoàn thành".
- **Truy vết yêu cầu:** Mỗi User Story ánh xạ tới PBI/Epic và tới API + màn hình tương ứng trong mã nguồn, phục vụ tra cứu khi phát triển và nghiệm thu.
- **Hỗ trợ lập kế hoạch:** Cung cấp mức ưu tiên (MoSCoW) và điểm ước lượng (Story Point) làm cơ sở phân bổ vào Sprint.
- **Quản lý phụ thuộc:** Chỉ rõ các User Story phụ thuộc lẫn nhau để đảm bảo thứ tự triển khai hợp lý.

### 1.2. Project Overview

**Vi Vu Việt** là nền tảng đặt và ghép xe liên tỉnh trực tuyến, kết nối ba nhóm người dùng trên một hệ thống backend thống nhất:

| Thành phần | Đối tượng phục vụ | Vai trò chính |
|---|---|---|
| **Cổng hành khách** (`ViVuViet-frontend-user/`) | Hành khách | Tìm chuyến theo khu vực/ngày, xem chi tiết & sơ đồ ghế, đặt chỗ, theo dõi "Chuyến của tôi", hồ sơ. |
| **Cổng tài xế** (`ViVuViet-frontend-driver/`) | Tài xế | Xem lịch chạy được phân công, nhận/từ chối chuyến, cập nhật trạng thái chuyến và hành khách, thu tiền mặt, báo sự cố, xem xe & hồ sơ. |
| **Cổng quản trị** (`ViVuViet-frontend-admin/`) | Nhà vận hành / Quản lý hãng xe | Quản lý chuyến, tuyến, xe, tài xế, đơn đặt, khách hàng; theo dõi tổng quan và doanh thu/đối soát. |
| **Backend trung tâm** (`ViVuViet-backend/`) | Toàn hệ thống | Xử lý nghiệp vụ, cung cấp REST API, xác thực & phân quyền, quản lý dữ liệu dùng chung. |

Ba cổng giao diện được xây dựng trên cùng một nền tảng công nghệ (Next.js 16 + React + Tailwind CSS v4) và dùng chung một backend, hướng tới trải nghiệm nhất quán và dữ liệu đồng bộ giữa các vai trò.

### 1.3. Scope

Tài liệu bao phủ phạm vi phiên bản hiện tại (Web MVP) theo cách phân chia Epic của Product Backlog:

| Nhóm | Epic | Nội dung |
|---|---|---|
| **A** | EP-1 – Nền tảng chung | Đăng ký, đăng nhập, phiên làm việc, hồ sơ, phân quyền, danh mục khu vực. |
| **B** | EP-2 – Cổng hành khách | Tìm kiếm, lọc, xem chi tiết & ghế, giữ ghế, đặt chỗ, hủy, "Chuyến của tôi", vé điện tử. |
| **C** | EP-3 – Cổng tài xế | Lịch chạy, nhận/từ chối chuyến, vận hành chuyến, trạng thái hành khách, thu tiền, báo sự cố, xe & hồ sơ. |
| **D** | EP-4 – Cổng quản trị | Dashboard, doanh thu, quản lý chuyến/tuyến/xe/tài xế/đơn/khách, đối soát. |
| **E** | EP-5 – Hạ tầng & phi chức năng | Envelope API, vòng đời trạng thái chuyến, cơ chế giữ ghế, seed, Swagger, Docker, design system, storage/state, phân trang, quality gate. |

**Ngoài phạm vi phiên bản hiện tại** (không xuất hiện dưới dạng User Story trong tài liệu này, chỉ được tham chiếu ở mục 7): thanh toán trực tuyến & ví điện tử, hoàn tiền tự động, QR check-in thật khi lên xe, thông báo hành trình, đánh giá sau chuyến, gợi ý chuyến bằng AI, đặt nhiều chặng, ứng dụng di động native, định vị thời gian thực, mở rộng nhiều hãng xe.

---

## 2. User Roles & Actors

Hệ thống có bốn vai trò người dùng tương ứng với mô hình phân quyền backend (`CUSTOMER`, `DRIVER`, `COMPANY_ADMIN`) và một tác nhân hệ thống đóng vai trò hỗ trợ.

### 2.1. Guest – Khách vãng lai

Người dùng **chưa đăng nhập**. Có thể xem trang chủ, tìm kiếm chuyến, xem kết quả, xem chi tiết chuyến và sơ đồ ghế. Guest **không thể** giữ ghế, đặt chỗ hay truy cập các vùng yêu cầu xác thực (`/me/*`, cổng tài xế, cổng quản trị). Khi thực hiện thao tác cần tài khoản, Guest được điều hướng tới màn đăng nhập/đăng ký.

| Thuộc tính | Giá trị |
|---|---|
| Xác thực | Không có token |
| Cổng | Cổng hành khách |
| Quyền tiêu biểu | Xem trang chủ, tìm & xem chuyến công khai |

### 2.2. Registered User – Hành khách (CUSTOMER)

Người dùng đã đăng ký và đăng nhập trên cổng hành khách. Là vai trò `CUSTOMER`. Ngoài quyền của Guest, có thể giữ ghế, đặt chỗ, hủy đơn, quản lý "Chuyến của tôi" và cập nhật hồ sơ cá nhân.

| Thuộc tính | Giá trị |
|---|---|
| Vai trò backend | `CUSTOMER` |
| Cổng | Cổng hành khách |
| Quyền tiêu biểu | Đặt/hủy chỗ, xem vé, lịch sử đặt vé, hồ sơ |

### 2.3. Tài xế (DRIVER)

Người dùng đăng nhập vào cổng tài xế. Là vai trò `DRIVER`. Chỉ thấy và vận hành các **chuyến được hãng phân công cho mình**. Không có quyền quản trị danh mục hay xem dữ liệu của hãng khác.

| Thuộc tính | Giá trị |
|---|---|
| Vai trò backend | `DRIVER` |
| Cổng | Cổng tài xế |
| Quyền tiêu biểu | Lịch chạy, nhận/từ chối chuyến, cập nhật trạng thái, thu tiền, báo sự cố, xem xe/hồ sơ |

### 2.4. Administrator – Nhà vận hành (COMPANY_ADMIN)

Người quản lý của một hãng xe (nhà vận hành). Là vai trò `COMPANY_ADMIN` gắn với một hãng xe cụ thể (`CompanyMember`). Có toàn quyền nghiệp vụ **trong phạm vi hãng của mình**: quản lý chuyến, tuyến, xe, tài xế, đơn đặt, khách hàng và xem báo cáo doanh thu.

| Thuộc tính | Giá trị |
|---|---|
| Vai trò backend | `COMPANY_ADMIN` |
| Cổng | Cổng quản trị |
| Phạm vi dữ liệu | Chỉ trong hãng xe được gán (`bus-companies/{company_id}`) |

### 2.5. Actor hỗ trợ – Hệ thống (System)

Trong nhiều User Story, "tác nhân" thực hiện hành động là chính **hệ thống** (ví dụ: tự hết hạn giữ ghế sau 5 phút, tự refresh token khi 401, ghi lịch sử sự kiện chuyến). Các story này được đánh dấu actor là **Hệ thống** và thuộc nhóm E (hạ tầng/phi chức năng).

### 2.6. Ma trận vai trò – nhóm chức năng

| Nhóm chức năng | Guest | Hành khách | Tài xế | Nhà vận hành |
|---|:---:|:---:|:---:|:---:|
| Đăng ký / Đăng nhập / Đăng xuất | Đăng ký, Đăng nhập | Có | Có | Có |
| Tìm kiếm & xem chuyến công khai | Có | Có | – | – |
| Giữ ghế & đặt chỗ | – | Có | – | – |
| "Chuyến của tôi" / Vé điện tử / Hồ sơ khách | – | Có | – | – |
| Lịch chạy & vận hành chuyến | – | – | Có | – |
| Xe được gán & Hồ sơ tài xế | – | – | Có | – |
| Quản lý chuyến/tuyến/xe/tài xế/đơn/khách | – | – | – | Có |
| Dashboard & Báo cáo doanh thu | – | – | – | Có |

---

## 3. User Story Format

### 3.1. Quy ước viết User Story

Mỗi User Story được viết theo mẫu chuẩn:

> **Là** &lt;vai trò người dùng&gt;, **tôi muốn** &lt;mục tiêu/hành động&gt; **để** &lt;giá trị/lợi ích nhận được&gt;.

Mỗi story gồm các thành phần sau:

| Thành phần | Ý nghĩa |
|---|---|
| **Mã (ID)** | Định danh duy nhất dạng `US-xx`, dùng để tham chiếu trong Acceptance Criteria (`AC-xx.y`) và phần Dependencies. |
| **Tên** | Tên ngắn gọn, mô tả mục tiêu nghiệp vụ. |
| **Actor** | Một trong các vai trò ở mục 2 (Khách, Hành khách, Tài xế, Nhà vận hành, Hệ thống). |
| **Ưu tiên (MoSCoW)** | `Must` / `Should` / `Could` — theo thang ưu tiên của Product Backlog. |
| **Điểm (Story Point)** | Dãy Fibonacci 1, 2, 3, 5, 8, 13 — mức phức tạp tương đối. |
| **Truy vết** | Epic (`EP-x`) và PBI liên quan trong `docs/product-backlog.md`. |
| **Cổng giao diện** | Route/màn hình tương ứng (`...` nếu là hạ tầng, không có màn riêng). |
| **Câu chuyện** | Phát biểu theo mẫu 3.1. |
| **Ghi chú triển khai** | API backend và thành phần mã nguồn FE liên quan. |

### 3.2. Quy ước Acceptance Criteria

Tiêu chí nghiệm thu được viết theo cấu trúc **Given / When / Then**:

- **Given (Cho trước):** trạng thái/điều kiện ban đầu.
- **When (Khi):** hành động của người dùng hoặc sự kiện của hệ thống.
- **Then (Thì):** kết quả quan sát được (UI, dữ liệu, trạng thái). "And" dùng cho kết quả bổ sung.

Mỗi story có tối thiểu ba nhóm tiêu chí: **Happy path** (luồng chính), **Validation** (kiểm tra dữ liệu) và **Error/Edge case** (trường hợp lỗi, bao gồm các mã `400/401/403/404/409`).

### 3.3. Tiêu chí chất lượng (INVEST)

Một User Story đạt chất lượng khi thỏa mãn **INVEST**:

| Tiêu chí | Kiểm tra |
|---|---|
| **I**ndependent | Có thể triển khai/nghiệm thu độc lập trong phạm vi cho phép. |
| **N**egotiable | Diễn giải nhu cầu, không áp đặt giải pháp kỹ thuật cụ thể. |
| **V**aluable | Thể hiện giá trị rõ ràng cho một vai trò người dùng. |
| **E**stimable | Đã được ước lượng Story Point. |
| **S**mall | Đủ nhỏ để nằm trong phạm vi một Sprint. |
| **T**estable | Có Acceptance Criteria kiểm thử được. |

### 3.4. Quy ước trạng thái triển khai (tham chiếu)

Trạng thái của từng User Story (đối chiếu Product Backlog) dùng các nhãn: **Hoàn thành** (đã có mã nguồn, luồng chính chạy được), **Đang thực hiện** (có một phần, còn thiếu mảnh ghép), **Cần làm** (chưa có mã nguồn, trong phạm vi hiện tại), **Ngoài phạm vi** (định hướng sau).

---

## 4. User Stories

> Toàn bộ User Story được nhóm theo 5 nhóm (A–E) tương ứng 5 Epic. Phần Acceptance Criteria chi tiết nằm ở mục 5.

### 4.1. Nhóm A — Nền tảng chung: Xác thực & Phân quyền (EP-1)

#### US-01 — Đăng ký tài khoản khách hàng
**Actor:** Khách (Guest) · **Ưu tiên:** Must · **Điểm:** 5 · **Epic:** EP-1 · **PBI:** PBI-1.1 · **Cổng:** Cổng hành khách (`/dang-ky`)
**Câu chuyện:** Là **khách**, tôi muốn tạo tài khoản bằng họ tên, email, số điện thoại và mật khẩu, để có thể đăng nhập và đặt chỗ trên nền tảng.
**Ghi chú triển khai:** `POST /api/v1/auth/register` · `register-store.ts`, `register-form.tsx`, `dang-ky/*`

#### US-02 — Đăng nhập
**Actor:** Khách, Hành khách, Tài xế, Nhà vận hành · **Ưu tiên:** Must · **Điểm:** 5 · **Epic:** EP-1 · **PBI:** PBI-1.2 · **Cổng:** Cả ba cổng
**Câu chuyện:** Là **người dùng**, tôi muốn đăng nhập bằng email/số điện thoại và mật khẩu, để truy cập đúng cổng giao diện theo vai trò của mình.
**Ghi chú triển khai:** `POST /api/v1/auth/login` · `login-store.ts` (cổng khách), `use-login-form.ts` (quản trị), `use-login.ts` + `lib/auth/session.ts` (tài xế)

#### US-03 — Đăng xuất
**Actor:** Hành khách, Tài xế, Nhà vận hành · **Ưu tiên:** Should · **Điểm:** 3 · **Epic:** EP-1 · **PBI:** PBI-1.4 · **Cổng:** Cả ba cổng
**Câu chuyện:** Là **người dùng**, tôi muốn đăng xuất khỏi hệ thống, để token hiện tại không còn sử dụng được và bảo vệ tài khoản trên thiết bị dùng chung.
**Ghi chú triển khai:** `POST /api/v1/auth/logout` · `BlacklistToken`, `BlacklistCleanupService` (backend); xóa token ở storage phía FE

#### US-04 — Xem hồ sơ tài khoản
**Actor:** Hành khách, Tài xế, Nhà vận hành · **Ưu tiên:** Must · **Điểm:** 2 · **Epic:** EP-1 · **PBI:** PBI-1.5, PBI-2.15 · **Cổng:** Cả ba cổng
**Câu chuyện:** Là **người dùng**, tôi muốn xem thông tin hồ sơ của tài khoản đang đăng nhập (họ tên, email, số điện thoại), để kiểm tra và dùng làm thông tin nền tảng.
**Ghi chú triển khai:** `GET /api/v1/me`; `GET /api/v1/me/profile`; `GET /api/v1/me/driver-profile` · `use-me.ts`, `profile-page.tsx`, `profile-panel.tsx`

#### US-05 — Cập nhật hồ sơ
**Actor:** Hành khách, Tài xế · **Ưu tiên:** Must · **Điểm:** 5 · **Epic:** EP-1 · **PBI:** PBI-2.15, PBI-3.15 · **Cổng:** Cổng hành khách, Cổng tài xế
**Câu chuyện:** Là **người dùng**, tôi muốn cập nhật họ tên và email của mình (số điện thoại chỉ đọc), để thông tin liên hệ và nhận diện luôn chính xác.
**Ghi chú triển khai:** `PATCH /api/v1/me/profile` (khách); `PATCH /api/v1/me/driver-profile` (tài xế) · `profile-form.tsx`, `profile-store.ts`

#### US-06 — Duy trì phiên đăng nhập
**Actor:** Hệ thống · **Ưu tiên:** Must · **Điểm:** 3 · **Epic:** EP-1 · **PBI:** PBI-1.3 · **Cổng:** Hạ tầng
**Câu chuyện:** Là **hệ thống**, tôi muốn tự làm mới phiên đăng nhập bằng refresh token khi access token hết hạn, để người dùng không bị ngắt giữa chừng khi đang thao tác.
**Ghi chú triển khai:** `POST /api/v1/auth/refresh`; interceptor tự refresh khi nhận `401` · `interceptor.ts`

#### US-07 — Phân quyền theo vai trò và theo hãng xe
**Actor:** Hệ thống · **Ưu tiên:** Must · **Điểm:** 8 · **Epic:** EP-1 · **PBI:** PBI-1.6 · **Cổng:** Hạ tầng + cả ba cổng
**Câu chuyện:** Là **hệ thống**, tôi muốn giới hạn chức năng theo vai trò `CUSTOMER`/`DRIVER`/`COMPANY_ADMIN` và theo hãng xe, để mỗi người dùng chỉ truy cập được dữ liệu đúng với quyền của mình.
**Ghi chú triển khai:** `CompanyMember`, `CompanyMemberRole`, JWT; `GET /api/v1/me/companies` · `SecurityConfig.java`, `CompanyAuthorization.java`

#### US-08 — Bảo vệ đường dẫn & màn "Không có quyền"
**Actor:** Hệ thống · **Ưu tiên:** Should · **Điểm:** 3 · **Epic:** EP-1 · **PBI:** PBI-1.8 · **Cổng:** Cả ba cổng
**Câu chuyện:** Là **hệ thống**, tôi muốn chặn truy cập trái vai trò và hiển thị màn thông báo "Không có quyền", để người dùng không vào nhầm khu vực và hiểu rõ lý do.
**Ghi chú triển khai:** `session-gate.tsx`, `access-denied.tsx`, `use-admin-access.ts` (quản trị); `khong-co-quyen/page.tsx`, `lib/auth/permissions.ts` (tài xế)

#### US-09 — Danh mục khu vực / địa điểm
**Actor:** Hành khách, Nhà vận hành · **Ưu tiên:** Must · **Điểm:** 3 · **Epic:** EP-1 · **PBI:** PBI-1.7 · **Cổng:** Cổng hành khách, Cổng quản trị
**Câu chuyện:** Là **hành khách/nhà vận hành**, tôi muốn có danh sách khu vực (tỉnh/thành) để chọn điểm đi, điểm đến khi tìm chuyến hoặc cấu hình tuyến đường.
**Ghi chú triển khai:** `GET /api/v1/areas` · `get-areas.ts`, `use-areas.ts`, `area-field.tsx`

### 4.2. Nhóm B — Cổng hành khách: Tìm kiếm, đặt chỗ & quản lý chuyến (EP-2)

#### US-10 — Trang chủ giới thiệu sản phẩm
**Actor:** Khách (Guest) · **Ưu tiên:** Should · **Điểm:** 8 · **Epic:** EP-2 · **PBI:** PBI-2.1 · **Cổng:** Cổng hành khách (`/`)
**Câu chuyện:** Là **khách truy cập**, tôi muốn thấy giới thiệu sản phẩm, tuyến phổ biến, đội xe, quy trình, đánh giá, FAQ và lời mời đặt chuyến, để hiểu rõ nền tảng và bắt đầu hành trình.
**Ghi chú triển khai:** `(home)/_components/*` (hero, features, routes, fleet, steps, testimonials, faq, cta)

#### US-11 — Tìm chuyến từ trang chủ
**Actor:** Khách (Guest) · **Ưu tiên:** Must · **Điểm:** 5 · **Epic:** EP-2 · **PBI:** PBI-2.2 · **Cổng:** Cổng hành khách (`/`)
**Câu chuyện:** Là **khách**, tôi muốn nhập điểm đi, điểm đến và ngày ngay trên trang chủ, để bắt đầu tìm chuyến mà không phải điều hướng thêm.
**Ghi chú triển khai:** `booking-form.tsx`, `area-field.tsx`, `booking-form-store.ts`

#### US-12 — Tìm kiếm chuyến theo khu vực và ngày khởi hành
**Actor:** Khách (Guest) · **Ưu tiên:** Must · **Điểm:** 8 · **Epic:** EP-2 · **PBI:** PBI-2.3 · **Cổng:** Cổng hành khách (`/ket-qua-tim-chuyen`)
**Câu chuyện:** Là **khách**, tôi muốn tìm các chuyến khớp điểm đi, điểm đến và ngày khởi hành, để xem những lựa chọn phù hợp với kế hoạch di chuyển của mình.
**Ghi chú triển khai:** `GET /api/v1/trips` · `search-trips.ts`, `use-search-trips.ts`, `ket-qua-tim-chuyen/*`

#### US-13 — Lọc và sắp xếp kết quả tìm kiếm
**Actor:** Khách (Guest) · **Ưu tiên:** Should · **Điểm:** 5 · **Epic:** EP-2 · **PBI:** PBI-2.4 · **Cổng:** Cổng hành khách (`/ket-qua-tim-chuyen`)
**Câu chuyện:** Là **khách**, tôi muốn sắp xếp theo giờ đi hoặc giá thấp nhất và lọc theo khoảng giờ khởi hành, để nhanh chóng chọn được phương án tốt nhất.
**Ghi chú triển khai:** `results-filter-bar.tsx`, `dual-range.tsx`; `search-filters-store.ts`

#### US-14 — Xem danh sách chuyến
**Actor:** Khách (Guest) · **Ưu tiên:** Must · **Điểm:** 3 · **Epic:** EP-2 · **PBI:** PBI-2.5 · **Cổng:** Cổng hành khách (`/ket-qua-tim-chuyen`)
**Câu chuyện:** Là **khách**, tôi muốn xem giờ khởi hành, giá vé và số ghế còn trống của từng chuyến, để so sánh và chọn chuyến phù hợp.
**Ghi chú triển khai:** `ride-card.tsx`, `search-results.tsx`

#### US-15 — Xem chi tiết chuyến và sơ đồ ghế
**Actor:** Khách (Guest) · **Ưu tiên:** Must · **Điểm:** 5 · **Epic:** EP-2 · **PBI:** PBI-2.6 · **Cổng:** Cổng hành khách (`/chi-tiet-chuyen`)
**Câu chuyện:** Là **khách**, tôi muốn xem chi tiết chuyến cùng sơ đồ ghế trực quan, để biết vị trí nào còn trống và lựa chọn chỗ ngồi mong muốn.
**Ghi chú triển khai:** `GET /api/v1/trips/{trip_id}`, `GET /api/v1/trips/{trip_id}/seats` · `chi-tiet-chuyen/*`, `seat-map.tsx`, `seat-button.tsx`, `get-trip-seats.ts`

#### US-16 — Giữ ghế và tạo đơn tạm
**Actor:** Hành khách · **Ưu tiên:** Must · **Điểm:** 8 · **Epic:** EP-2 · **PBI:** PBI-2.7 · **Cổng:** Cổng hành khách (`/chi-tiet-chuyen`)
**Câu chuyện:** Là **hành khách**, tôi muốn chọn ghế và giữ ghế trong 5 phút, để có đủ thời gian nhập thông tin và hoàn tất đặt chỗ mà không bị người khác giành mất.
**Ghi chú triển khai:** `POST /api/v1/me/bookings` (giữ ghế 5 phút, giá do server tính) · `create-booking.ts`

#### US-17 — Nhập thông tin hành khách và địa chỉ đón/trả
**Actor:** Hành khách · **Ưu tiên:** Must · **Điểm:** 5 · **Epic:** EP-2 · **PBI:** PBI-2.8 · **Cổng:** Cổng hành khách (`/chi-tiet-chuyen`)
**Câu chuyện:** Là **hành khách**, tôi muốn nhập tên, số điện thoại và địa chỉ đón/trả cho từng vé, để tài xế biết chính xác điểm đón và liên hệ khi cần.
**Ghi chú triển khai:** Trường `pickupAddress`/`dropoffAddress` trong đơn · `booking-panel.tsx`, `use-booking-panel.ts`

#### US-18 — Xác nhận đặt chỗ
**Actor:** Hành khách · **Ưu tiên:** Must · **Điểm:** 5 · **Epic:** EP-2 · **PBI:** PBI-2.9 · **Cổng:** Cổng hành khách (`/chi-tiet-chuyen`)
**Câu chuyện:** Là **hành khách**, tôi muốn xác nhận đơn trước khi hết hạn giữ ghế, để chốt chỗ và chuyển đơn sang trạng thái `CONFIRMED`.
**Ghi chú triển khai:** `POST /api/v1/me/bookings/{booking_id}/confirm` · `confirm-booking.ts`

#### US-19 — Màn đặt chỗ thành công
**Actor:** Hành khách · **Ưu tiên:** Should · **Điểm:** 3 · **Epic:** EP-2 · **PBI:** PBI-2.10 · **Cổng:** Cổng hành khách (`/dat-cho-thanh-cong`)
**Câu chuyện:** Là **hành khách**, tôi muốn xem xác nhận đặt chỗ thành công kèm các hành động tiếp theo, để yên tâm rằng chỗ đã được giữ và biết cần làm gì tiếp.
**Ghi chú triển khai:** `dat-cho-thanh-cong/_components/*` (success-hero, success-actions)

#### US-20 — Hủy đơn đặt chỗ
**Actor:** Hành khách · **Ưu tiên:** Should · **Điểm:** 3 · **Epic:** EP-2 · **PBI:** PBI-2.11 · **Cổng:** Cổng hành khách (`/chuyen-cua-toi`)
**Câu chuyện:** Là **hành khách**, tôi muốn hủy đơn đã đặt, để chủ động giải phóng chỗ khi thay đổi kế hoạch di chuyển.
**Ghi chú triển khai:** `POST /api/v1/me/bookings/{booking_id}/cancel` · `cancel-booking.ts`, `cancel-modal.tsx`

#### US-21 — "Chuyến của tôi" theo 4 nhóm trạng thái
**Actor:** Hành khách · **Ưu tiên:** Must · **Điểm:** 8 · **Epic:** EP-2 · **PBI:** PBI-2.12 · **Cổng:** Cổng hành khách (`/chuyen-cua-toi`)
**Câu chuyện:** Là **hành khách**, tôi muốn xem đơn của mình theo nhóm Sắp tới / Đang đi / Đã xong / Đã hủy, để dễ theo dõi và tra cứu trạng thái từng chuyến.
**Ghi chú triển khai:** `GET /api/v1/me/bookings/{upcoming|in-progress|completed|cancelled}` · `trip-tabs.tsx`, `trips-page.tsx`, `trips-store.ts`

#### US-22 — Lọc và tra cứu lịch sử đặt vé
**Actor:** Hành khách · **Ưu tiên:** Should · **Điểm:** 5 · **Epic:** EP-2 · **PBI:** PBI-2.13 · **Cổng:** Cổng hành khách (`/chuyen-cua-toi`)
**Câu chuyện:** Là **hành khách**, tôi muốn lọc lịch sử đặt vé theo tuyến và tìm theo mã đơn, để nhanh chóng tìm lại một đơn cụ thể khi cần.
**Ghi chú triển khai:** `GET /api/v1/me/bookings` (page/size/status/routeId/q) · `trip-filters.tsx`, `trips-store.ts`

#### US-23 — Vé điện tử và mã QR
**Actor:** Hành khách · **Ưu tiên:** Should · **Điểm:** 5 · **Epic:** EP-2 · **PBI:** PBI-2.14 · **Cổng:** Cổng hành khách (`/chuyen-cua-toi`)
**Câu chuyện:** Là **hành khách**, tôi muốn xem vé điện tử kèm mã QR của chuyến đã đặt, để xuất trình khi lên xe.
**Ghi chú triển khai:** `ticket-card.tsx`, `ticket-view.tsx`, `ticket-qr.tsx` · **Lưu ý:** mã QR hiện mới là hình minh hoạ; backend chưa có API quét/đối chiếu (xem TD-1).

### 4.3. Nhóm C — Cổng tài xế: Lịch chạy & vận hành chuyến (EP-3)

#### US-24 — Trang chính của tài xế
**Actor:** Tài xế · **Ưu tiên:** Should · **Điểm:** 3 · **Epic:** EP-3 · **PBI:** PBI-3.2 · **Cổng:** Cổng tài xế (`/`)
**Câu chuyện:** Là **tài xế**, tôi muốn có màn hình chính dẫn tới lịch chạy, vận hành và hồ sơ, để nhanh chóng đi tới đúng khu vực cần dùng.
**Ghi chú triển khai:** `(main)/page.tsx` (`/` chuyển hướng về `/lich-chay`) · `(main)/_components/driver-header.tsx`

#### US-25 — Xem lịch chạy – danh sách chuyến được phân công
**Actor:** Tài xế · **Ưu tiên:** Must · **Điểm:** 8 · **Epic:** EP-3 · **PBI:** PBI-3.3 · **Cổng:** Cổng tài xế (`/lich-chay`)
**Câu chuyện:** Là **tài xế**, tôi muốn xem các chuyến được hãng phân công cho mình, để chủ động chuẩn bị hành trình.
**Ghi chú triển khai:** `GET /api/v1/me/driver/trips` · `lich-chay/*`, `schedule-board.tsx`, `trip-card.tsx`

#### US-26 — Chấp nhận / từ chối chuyến
**Actor:** Tài xế · **Ưu tiên:** Must · **Điểm:** 5 · **Epic:** EP-3 · **PBI:** PBI-3.4 · **Cổng:** Cổng tài xế (`/lich-chay`)
**Câu chuyện:** Là **tài xế**, tôi muốn chấp nhận hoặc từ chối chuyến được giao (kèm lý do khi từ chối), để chủ động xác nhận việc nhận chuyến.
**Ghi chú triển khai:** `POST /api/v1/me/driver/trips/{trip_id}/accept`, `.../reject` · `accept-trip.ts`, `reject-trip.ts`, `reject-trip-modal.tsx`

#### US-27 — Xem chi tiết chuyến (thông tin, timeline, hành khách)
**Actor:** Tài xế · **Ưu tiên:** Must · **Điểm:** 8 · **Epic:** EP-3 · **PBI:** PBI-3.5 · **Cổng:** Cổng tài xế (`/chuyen`)
**Câu chuyện:** Là **tài xế**, tôi muốn xem thông tin chuyến, các mốc thời gian và danh sách hành khách đã đặt, để biết mình sẽ phục vụ ai và chuẩn bị đón khách.
**Ghi chú triển khai:** `GET /api/v1/me/driver/trips/{trip_id}` · `chuyen/*`, `trip-info-panel.tsx`, `trip-timeline-panel.tsx`, `trip-passengers-panel.tsx`

#### US-28 — Cập nhật trạng thái chuyến
**Actor:** Tài xế · **Ưu tiên:** Must · **Điểm:** 5 · **Epic:** EP-3 · **PBI:** PBI-3.6 · **Cổng:** Cổng tài xế (`/chuyen`, `/dieu-hanh`)
**Câu chuyện:** Là **tài xế**, tôi muốn cập nhật trạng thái chuyến (khởi hành, hoàn thành…), để phản ánh đúng tiến độ chuyến đi cho hệ thống và các bên liên quan.
**Ghi chú triển khai:** `PATCH /api/v1/me/driver/trips/{trip_id}/status` · `update-trip-status.ts`

#### US-29 — Cập nhật trạng thái phân công
**Actor:** Tài xế · **Ưu tiên:** Should · **Điểm:** 3 · **Epic:** EP-3 · **PBI:** PBI-3.7 · **Cổng:** Cổng tài xế (`/chuyen`)
**Câu chuyện:** Là **tài xế**, tôi muốn cập nhật trạng thái phân công của mình trên chuyến, để hệ thống ghi nhận tình trạng thực hiện chuyến được giao.
**Ghi chú triển khai:** `PATCH /api/v1/me/driver/trips/{trip_id}/assignment-status` · `update-assignment-status.ts`

#### US-30 — Cập nhật trạng thái đón/trả từng hành khách
**Actor:** Tài xế · **Ưu tiên:** Must · **Điểm:** 5 · **Epic:** EP-3 · **PBI:** PBI-3.8 · **Cổng:** Cổng tài xế (`/chuyen`, `/dieu-hanh`)
**Câu chuyện:** Là **tài xế**, tôi muốn đánh dấu từng hành khách đã lên xe / đã được trả (kể cả trường hợp không lên xe), để theo dõi chính xác quá trình đón trả.
**Ghi chú triển khai:** `PATCH /api/v1/me/driver/trips/{trip_id}/passengers/{ticket_id}/status` · `update-passenger-status.ts`

#### US-31 — Xác nhận thu tiền mặt
**Actor:** Tài xế · **Ưu tiên:** Should · **Điểm:** 5 · **Epic:** EP-3 · **PBI:** PBI-3.9 · **Cổng:** Cổng tài xế (`/chuyen`, `/dieu-hanh`)
**Câu chuyện:** Là **tài xế**, tôi muốn xác nhận số tiền mặt đã thu cho từng vé, để phục vụ việc đối soát với hãng sau chuyến.
**Ghi chú triển khai:** `POST /api/v1/me/driver/trips/{trip_id}/passengers/{ticket_id}/collect-payment` · `collect-passenger-payment.ts`

#### US-32 — Báo sự cố chuyến
**Actor:** Tài xế · **Ưu tiên:** Should · **Điểm:** 5 · **Epic:** EP-3 · **PBI:** PBI-3.10 · **Cổng:** Cổng tài xế (`/dieu-hanh`)
**Câu chuyện:** Là **tài xế**, tôi muốn báo sự cố xảy ra trong chuyến, để nhà vận hành nắm được và xử lý kịp thời.
**Ghi chú triển khai:** `POST /api/v1/me/driver/trips/{trip_id}/incidents` · `incident-modal.tsx`

#### US-33 — Màn điều hành chuyến đang chạy
**Actor:** Tài xế · **Ưu tiên:** Should · **Điểm:** 8 · **Epic:** EP-3 · **PBI:** PBI-3.11 · **Cổng:** Cổng tài xế (`/dieu-hanh`)
**Câu chuyện:** Là **tài xế**, tôi muốn một màn điều hành tập trung (tuyến, danh sách hành khách, xác nhận trạng thái) khi đang chạy chuyến, để thao tác nhanh trong suốt hành trình.
**Ghi chú triển khai:** `dieu-hanh/page.tsx`, `use-operate-trip.ts`; `route-panel.tsx`, `passengers-panel.tsx`, `trip-sidebar.tsx`

#### US-34 — Xem thông tin phương tiện được gán
**Actor:** Tài xế · **Ưu tiên:** Should · **Điểm:** 3 · **Epic:** EP-3 · **PBI:** PBI-3.12 · **Cổng:** Cổng tài xế (`/xe`)
**Câu chuyện:** Là **tài xế**, tôi muốn xem thông tin xe được gán cho mình (biển số, loại xe, sơ đồ ghế), để biết phương tiện mình sẽ vận hành.
**Ghi chú triển khai:** `GET /api/v1/me/driver/vehicle` · `xe/*`, `vehicle-info.tsx`

#### US-35 — Xem giấy tờ phương tiện
**Actor:** Tài xế · **Ưu tiên:** Could · **Điểm:** 3 · **Epic:** EP-3 · **PBI:** PBI-3.13 · **Cổng:** Cổng tài xế (`/xe`)
**Câu chuyện:** Là **tài xế**, tôi muốn xem giấy tờ của xe (đăng kiểm, bảo hiểm…), để phục vụ kiểm tra khi cần thiết.
**Ghi chú triển khai:** `GET /api/v1/me/driver/vehicle/documents` · `vehicle-documents.tsx`, `list-documents.ts`

#### US-36 — Xem chuyến gần đây của xe
**Actor:** Tài xế · **Ưu tiên:** Could · **Điểm:** 3 · **Epic:** EP-3 · **PBI:** PBI-3.14 · **Cổng:** Cổng tài xế (`/xe`)
**Câu chuyện:** Là **tài xế**, tôi muốn xem các chuyến gần đây của xe được gán, để đối chiếu lịch sử vận hành.
**Ghi chú triển khai:** `GET /api/v1/me/driver/vehicle/trips/recent` · `vehicle-trips.tsx`, `list-recent-trips.ts`

#### US-37 — Xem hồ sơ tài xế
**Actor:** Tài xế · **Ưu tiên:** Must · **Điểm:** 5 · **Epic:** EP-3 · **PBI:** PBI-3.15 · **Cổng:** Cổng tài xế (`/ho-so`)
**Câu chuyện:** Là **tài xế**, tôi muốn xem hồ sơ cá nhân và thông tin bằng lái của mình, để kiểm tra tính chính xác của dữ liệu nhân sự.
**Ghi chú triển khai:** `GET /api/v1/me/driver-profile` · `ho-so/*`, `profile-panel.tsx`, `license-panel.tsx` · **Lưu ý:** hiện chỉ đọc; `PATCH /me/driver-profile` có sẵn nhưng chưa nối UI.

### 4.4. Nhóm D — Cổng quản trị: Điều hành & quản lý danh mục (EP-4)

#### US-38 — Bảng điều khiển tổng quan
**Actor:** Nhà vận hành · **Ưu tiên:** Must · **Điểm:** 8 · **Epic:** EP-4 · **PBI:** PBI-4.2 · **Cổng:** Cổng quản trị (`/tong-quan`)
**Câu chuyện:** Là **nhà vận hành**, tôi muốn xem các chỉ số tổng quan (số chuyến, số đơn, doanh thu) trên một bảng điều khiển, để nắm nhanh tình hình hoạt động mà không phải tổng hợp thủ công.
**Ghi chú triển khai:** `GET /api/v1/bus-companies/{company_id}/dashboard/summary` · `tong-quan/*`, `tong-quan-dashboard.tsx`, `kpi-stats.tsx`, `stat-card.tsx`

#### US-39 — Biểu đồ doanh thu theo kỳ
**Actor:** Nhà vận hành · **Ưu tiên:** Should · **Điểm:** 5 · **Epic:** EP-4 · **PBI:** PBI-4.3 · **Cổng:** Cổng quản trị (`/doanh-thu`)
**Câu chuyện:** Là **nhà vận hành**, tôi muốn xem biểu đồ doanh thu và lọc theo kỳ (tuần/tháng/quý), để theo dõi xu hướng kinh doanh.
**Ghi chú triển khai:** `GET /api/v1/bus-companies/{company_id}/reports/revenue` · `revenue-chart.tsx`, `period-filter.tsx`, `summary-cards.tsx`

#### US-40 — Top tài xế, top tuyến, chuyến hôm nay, sự cố mở
**Actor:** Nhà vận hành · **Ưu tiên:** Should · **Điểm:** 5 · **Epic:** EP-4 · **PBI:** PBI-4.4 · **Cổng:** Cổng quản trị (`/tong-quan`)
**Câu chuyện:** Là **nhà vận hành**, tôi muốn thấy bảng xếp hạng tài xế/tuyến và danh sách chuyến hôm nay, sự cố đang mở, để nắm những điểm cần chú ý ngay trên tổng quan.
**Ghi chú triển khai:** `GET .../dashboard/top-drivers`, `/dashboard/top-routes`, `/dashboard/today-trips`, `/dashboard/open-incidents` · `top-drivers-panel.tsx`, `top-routes-panel.tsx`, `today-trips-panel.tsx`, `open-incidents-panel.tsx`

#### US-41 — Danh sách chuyến theo nhóm trạng thái
**Actor:** Nhà vận hành · **Ưu tiên:** Must · **Điểm:** 8 · **Epic:** EP-4 · **PBI:** PBI-4.5 · **Cổng:** Cổng quản trị (`/chuyen`)
**Câu chuyện:** Là **nhà vận hành**, tôi muốn lọc chuyến theo nhóm Sắp tới / Đang chạy / Hoàn thành / Đã hủy, để điều hành và theo dõi từng nhóm chuyến.
**Ghi chú triển khai:** `GET .../trips/{upcoming|in-progress|completed|cancelled}` · `chuyen-board.tsx`, `chuyen-table.tsx`, `chuyen-toolbar.tsx`

#### US-42 — Tạo chuyến nháp (kèm tiền công tài xế)
**Actor:** Nhà vận hành · **Ưu tiên:** Must · **Điểm:** 8 · **Epic:** EP-4 · **PBI:** PBI-4.6 · **Cổng:** Cổng quản trị (`/chuyen`)
**Câu chuyện:** Là **nhà vận hành**, tôi muốn tạo chuyến nháp với tuyến, giờ khởi hành, giá vé và tiền công tài xế, để chuẩn bị chuyến trước khi mở bán.
**Ghi chú triển khai:** `POST /api/v1/bus-companies/{company_id}/trips` · `chuyen-form-modal.tsx`, `chuyen-form-body.tsx`

#### US-43 — Sửa chuyến
**Actor:** Nhà vận hành · **Ưu tiên:** Must · **Điểm:** 5 · **Epic:** EP-4 · **PBI:** PBI-4.7 · **Cổng:** Cổng quản trị (`/chuyen`)
**Câu chuyện:** Là **nhà vận hành**, tôi muốn cập nhật thông tin chuyến nháp (tuyến, giờ, giá, tiền công) trước khi mở bán, để điều chỉnh kế hoạch khi cần.
**Ghi chú triển khai:** `PATCH /api/v1/bus-companies/{company_id}/trips/{trip_id}` · `chuyen-form-modal.tsx` (chế độ edit)

#### US-44 — Phân xe và tài xế cho chuyến
**Actor:** Nhà vận hành · **Ưu tiên:** Must · **Điểm:** 8 · **Epic:** EP-4 · **PBI:** PBI-4.8 · **Cổng:** Cổng quản trị (`/chuyen`)
**Câu chuyện:** Là **nhà vận hành**, tôi muốn gán xe và tài xế cho chuyến, để chuẩn bị phương tiện và người vận hành trước khi mở bán.
**Ghi chú triển khai:** `PUT /api/v1/bus-companies/{company_id}/trips/{trip_id}/assignments` · `avail-row.tsx`

#### US-45 — Mở bán chuyến
**Actor:** Nhà vận hành · **Ưu tiên:** Must · **Điểm:** 5 · **Epic:** EP-4 · **PBI:** PBI-4.9 · **Cổng:** Cổng quản trị (`/chuyen`)
**Câu chuyện:** Là **nhà vận hành**, tôi muốn mở bán chuyến đã phân công, để hành khách có thể tìm thấy và đặt chỗ.
**Ghi chú triển khai:** `POST /api/v1/bus-companies/{company_id}/trips/{trip_id}/publish`

#### US-46 — Hủy chuyến có lý do
**Actor:** Nhà vận hành · **Ưu tiên:** Should · **Điểm:** 5 · **Epic:** EP-4 · **PBI:** PBI-4.10 · **Cổng:** Cổng quản trị (`/chuyen`)
**Câu chuyện:** Là **nhà vận hành**, tôi muốn hủy một chuyến chưa khởi hành kèm lý do, để xử lý sự cố và thông báo tình trạng cho các bên liên quan.
**Ghi chú triển khai:** `POST /api/v1/bus-companies/{company_id}/trips/{trip_id}/cancel` · `chuyen-cancel-modal.tsx`

#### US-47 — Xóa chuyến nháp
**Actor:** Nhà vận hành · **Ưu tiên:** Could · **Điểm:** 3 · **Epic:** EP-4 · **PBI:** PBI-4.11 · **Cổng:** Cổng quản trị (`/chuyen`)
**Câu chuyện:** Là **nhà vận hành**, tôi muốn xóa chuyến nháp chưa có đặt chỗ, để dọn dẹp dữ liệu không còn dùng.
**Ghi chú triển khai:** `DELETE /api/v1/bus-companies/{company_id}/trips/{trip_id}` · `chuyen-delete-modal.tsx`

#### US-48 — Xem chi tiết chuyến và danh sách hành khách
**Actor:** Nhà vận hành · **Ưu tiên:** Must · **Điểm:** 5 · **Epic:** EP-4 · **PBI:** PBI-4.12 · **Cổng:** Cổng quản trị (`/chuyen`)
**Câu chuyện:** Là **nhà vận hành**, tôi muốn xem chi tiết chuyến và danh sách hành khách đã đặt, để kiểm tra tình trạng chỗ và thông tin phục vụ.
**Ghi chú triển khai:** `GET /api/v1/bus-companies/{company_id}/trips/{trip_id}/bookings` · `chuyen-detail-drawer.tsx`

#### US-49 — Xử lý sự cố chuyến
**Actor:** Nhà vận hành · **Ưu tiên:** Should · **Điểm:** 5 · **Epic:** EP-4 · **PBI:** PBI-4.13 · **Cổng:** Cổng quản trị (`/tong-quan`, `/chuyen`)
**Câu chuyện:** Là **nhà vận hành**, tôi muốn xem và xử lý các sự cố do tài xế báo, để khắc phục kịp thời và theo dõi kết quả xử lý.
**Ghi chú triển khai:** `open-incidents-panel.tsx` (hiển thị, chỉ đọc); modal `chuyen-suco-*.tsx` có UI nhưng chưa nối API (xử lý cục bộ, không persist).

#### US-50 — Quản lý đơn đặt
**Actor:** Nhà vận hành · **Ưu tiên:** Must · **Điểm:** 8 · **Epic:** EP-4 · **PBI:** PBI-4.14 · **Cổng:** Cổng quản trị (`/don-dat`)
**Câu chuyện:** Là **nhà vận hành**, tôi muốn xem danh sách, thống kê, chi tiết đơn đặt và hủy đơn khi cần, để theo dõi và xử lý đơn của khách.
**Ghi chú triển khai:** `GET .../bookings/summary`, `/bookings/status-counts`, `/bookings`, `/bookings/{booking_id}`, `POST /bookings/{booking_id}/cancel` · `don-dat-board.tsx`, `don-dat-table.tsx`, `don-dat-stats.tsx`, `don-dat-cancel-modal.tsx`

#### US-51 — Quản lý khách hàng
**Actor:** Nhà vận hành · **Ưu tiên:** Should · **Điểm:** 5 · **Epic:** EP-4 · **PBI:** PBI-4.15 · **Cổng:** Cổng quản trị (`/khach-hang`)
**Câu chuyện:** Là **nhà vận hành**, tôi muốn xem danh sách khách hàng, lọc và xem chi tiết, để hỗ trợ và tra cứu thông tin khách khi cần.
**Ghi chú triển khai:** `GET /api/v1/bus-companies/{company_id}/customers`, `.../customers/{customer_id}` · `khach-hang-table.tsx`, `khach-hang-filters.tsx`, `khach-hang-detail-modal.tsx`

#### US-52 — Quản lý tài xế
**Actor:** Nhà vận hành · **Ưu tiên:** Must · **Điểm:** 8 · **Epic:** EP-4 · **PBI:** PBI-4.16 · **Cổng:** Cổng quản trị (`/tai-xe`)
**Câu chuyện:** Là **nhà vận hành**, tôi muốn thêm/sửa tài xế, cấp tài khoản, đổi trạng thái và đặt lại mật khẩu, để quản lý đội ngũ tài xế của hãng.
**Ghi chú triển khai:** `GET/POST /api/v1/bus-companies/{company_id}/drivers`, `/{driver_id}`, `PATCH /{driver_id}`, `PATCH /{driver_id}/status`, `POST /{driver_id}/reset-password` · `tai-xe/*`, `tai-xe-form-modal.tsx`, `tai-xe-credential-modal.tsx`

#### US-53 — Quản lý tuyến đường
**Actor:** Nhà vận hành · **Ưu tiên:** Must · **Điểm:** 5 · **Epic:** EP-4 · **PBI:** PBI-4.17 · **Cổng:** Cổng quản trị (`/tuyen-duong`)
**Câu chuyện:** Là **nhà vận hành**, tôi muốn tạo/sửa/tạm dừng tuyến đường và xem số chuyến của tuyến, để quản lý danh mục tuyến vận hành.
**Ghi chú triển khai:** `GET/POST /api/v1/bus-companies/{company_id}/routes`, `GET /{route_id}`, `PATCH /{route_id}` · `tuyen-duong/*`, `RouteResponse.tripCount`, `tuyen-duong-form-modal.tsx`

#### US-54 — Quản lý xe, sơ đồ ghế và giấy tờ
**Actor:** Nhà vận hành · **Ưu tiên:** Must · **Điểm:** 8 · **Epic:** EP-4 · **PBI:** PBI-4.18 · **Cổng:** Cổng quản trị (`/xe`)
**Câu chuyện:** Là **nhà vận hành**, tôi muốn quản lý xe, cấu hình sơ đồ ghế và cập nhật giấy tờ xe, để phương tiện sẵn sàng cho việc tạo và mở bán chuyến.
**Ghi chú triển khai:** `GET/POST /api/v1/bus-companies/{company_id}/vehicles`, `PATCH /{vehicle_id}`, `DELETE /{vehicle_id}`, `GET/PUT /{vehicle_id}/seats`, `GET/PUT /{vehicle_id}/documents/{type}` · `xe/*`, `xe-seat-modal.tsx`, `xe-document-modal.tsx`

#### US-55 — Báo cáo doanh thu thực thu & đối soát
**Actor:** Nhà vận hành · **Ưu tiên:** Must · **Điểm:** 13 · **Epic:** EP-4 · **PBI:** PBI-4.19 · **Cổng:** Cổng quản trị (`/doanh-thu`)
**Câu chuyện:** Là **nhà vận hành**, tôi muốn xem thực thu, lãi tạm tính, doanh thu theo tuyến và đối soát chênh lệch, để kiểm soát tài chính của hãng.
**Ghi chú triển khai:** `GET .../reports/revenue`, `/reports/revenue/by-route`, `/reports/revenue/reconciliation` · `recon-table.tsx`, `route-breakdown.tsx`

### 4.5. Nhóm E — Hạ tầng kỹ thuật & Yêu cầu phi chức năng (EP-5)

> Nhóm này gồm các **Enabler Story** (story kỹ thuật/phi chức năng) — actor là **Hệ thống** hoặc **Nhóm phát triển**.

#### US-56 — Envelope phản hồi thống nhất
**Actor:** Hệ thống · **Ưu tiên:** Must · **Điểm:** 3 · **Epic:** EP-5 · **PBI:** PBI-5.1 · **Cổng:** Hạ tầng
**Câu chuyện:** Là **hệ thống**, tôi muốn mọi API tuân theo một envelope thống nhất (`{ code, message, wsResponse }`) và request bọc `wrapRequest`, để tầng FE xử lý phản hồi/lỗi nhất quán.
**Ghi chú triển khai:** `src/api/types.ts` (tổng khái niệm), `interceptor.ts` (unwrap + `ApiError`)

#### US-57 — Vòng đời trạng thái chuyến & lịch sử sự kiện
**Actor:** Hệ thống · **Ưu tiên:** Must · **Điểm:** 8 · **Epic:** EP-5 · **PBI:** PBI-5.2 · **Cổng:** Hạ tầng
**Câu chuyện:** Là **hệ thống**, tôi muốn quản lý chuyến theo vòng đời `DRAFT → SCHEDULED → IN_PROGRESS → COMPLETED/CANCELLED/TERMINATED` và ghi lịch sử sự kiện, để mọi thay đổi trạng thái đều có thể truy vết.
**Ghi chú triển khai:** `Trip`, `TripHistoryEvent`, `TripHistoryRecorder`

#### US-58 — Chụp sơ đồ ghế từ xe sang chuyến
**Actor:** Hệ thống · **Ưu tiên:** Must · **Điểm:** 5 · **Epic:** EP-5 · **PBI:** PBI-5.3 · **Cổng:** Hạ tầng
**Câu chuyện:** Là **hệ thống**, tôi muốn chụp (snapshot) sơ đồ ghế từ cấu hình xe sang chuyến tại thời điểm phân xe/mở bán, để ghế của chuyến ổn định và không bị thay đổi về sau.
**Ghi chú triển khai:** `TripSeat`, `SeatLayout`, `SeatLayoutSeat`

#### US-59 — Cơ chế giữ ghế 5 phút và hết hạn
**Actor:** Hệ thống · **Ưu tiên:** Must · **Điểm:** 8 · **Epic:** EP-5 · **PBI:** PBI-5.5 · **Cổng:** Hạ tầng
**Câu chuyện:** Là **hệ thống**, tôi muốn đơn `HOLDING` tự động hết hạn sau 5 phút và bảo vệ việc giữ ghế trùng bằng khóa transaction, để tránh hai người cùng giữ một ghế.
**Ghi chú triển khai:** `BookingService`, `holdExpiresAt`, trạng thái `EXPIRED`

#### US-60 — Dữ liệu demo (seed)
**Actor:** Nhóm phát triển · **Ưu tiên:** Could · **Điểm:** 5 · **Epic:** EP-5 · **PBI:** PBI-5.6 · **Cổng:** Hạ tầng
**Câu chuyện:** Là **nhóm phát triển**, tôi muốn hệ thống tự tạo dữ liệu demo (hãng, tài khoản mẫu, tuyến, chuyến, ghế, đặt chỗ) khi khởi động, để có môi trường thử nghiệm đầy đủ ngay từ đầu.
**Ghi chú triển khai:** `APP_SEED_DEMO_DATA`; seeder backend; tài khoản demo trên Swagger

#### US-61 — Tài liệu API (OpenAPI/Swagger)
**Actor:** Nhóm phát triển · **Ưu tiên:** Should · **Điểm:** 3 · **Epic:** EP-5 · **PBI:** PBI-5.7 · **Cổng:** Hạ tầng
**Câu chuyện:** Là **nhóm phát triển/kiểm thử**, tôi muốn thử và tra cứu API qua Swagger UI, để kiểm chứng hợp đồng dữ liệu trước và trong khi tích hợp.
**Ghi chú triển khai:** `swagger-ui.html`; annotation trên controller

#### US-62 — Đóng gói bằng Docker Compose
**Actor:** Nhóm phát triển · **Ưu tiên:** Must · **Điểm:** 5 · **Epic:** EP-5 · **PBI:** PBI-5.8 · **Cổng:** Hạ tầng
**Câu chuyện:** Là **nhóm phát triển**, tôi muốn chạy backend + PostgreSQL bằng `docker compose up`, để môi trường phát triển đồng nhất và dễ tái lập.
**Ghi chú triển khai:** `compose.yaml`, `Dockerfile`, `scripts/`

#### US-63 — Design system & responsive dùng chung
**Actor:** Nhóm phát triển · **Ưu tiên:** Should · **Điểm:** 8 · **Epic:** EP-5 · **PBI:** PBI-5.9 · **Cổng:** Hạ tầng + cả ba cổng
**Câu chuyện:** Là **nhóm phát triển**, tôi muốn ba cổng dùng chung ngôn ngữ thiết kế (design tokens, bố cục, thành phần giao diện) và hỗ trợ responsive, để trải nghiệm nhất quán và dễ bảo trì.
**Ghi chú triển khai:** `src/styles/*`, `globals.css`; quy ước kỹ thuật của nhóm (`docs/ARCHITECTURE.md`)

#### US-64 — Truy cập storage SSR-safe & quản lý state
**Actor:** Nhóm phát triển · **Ưu tiên:** Must · **Điểm:** 5 · **Epic:** EP-5 · **PBI:** PBI-5.10 · **Cổng:** Hạ tầng
**Câu chuyện:** Là **nhóm phát triển**, tôi muốn đọc/ghi `localStorage` an toàn với SSR và chia sẻ state dùng chung qua Zustand (không dùng Context), để tránh lỗi hydration và quản lý state gọn gàng.
**Ghi chú triển khai:** `src/config/storage/*`, `src/global-states/*`

#### US-65 — Lọc và phân trang phía server
**Actor:** Hệ thống · **Ưu tiên:** Should · **Điểm:** 5 · **Epic:** EP-5 · **PBI:** PBI-5.11 · **Cổng:** Hạ tầng
**Câu chuyện:** Là **hệ thống**, tôi muốn các danh sách lớn (đơn đặt, chuyến) được lọc và phân trang ở backend, để giảm tải và thời gian tải trang.
**Ghi chú triển khai:** `GET /api/v1/me/bookings` (page/size/status/routeId/q); danh sách đơn/chuyến của hãng có lọc + phân trang

#### US-66 — Kiểm tra chất lượng mã nguồn
**Actor:** Nhóm phát triển · **Ưu tiên:** Must · **Điểm:** 3 · **Epic:** EP-5 · **PBI:** PBI-5.12 · **Cổng:** Hạ tầng
**Câu chuyện:** Là **nhóm phát triển**, tôi muốn chạy `npm run lint` và `npx tsc --noEmit` sạch trước khi kết thúc mỗi hạng mục, để mã nguồn đúng chuẩn và đúng kiểu.
**Ghi chú triển khai:** Quy ước kỹ thuật và kiểm thử của nhóm (`docs/ARCHITECTURE.md`)

---

## 5. Acceptance Criteria

> Mỗi khối dưới đây là tiêu chí nghiệm thu cho một User Story ở mục 4, viết theo **Given / When / Then**. Mã `AC-xx.y` dùng để tham chiếu trong kiểm thử.

### 5.1. Nhóm A — Xác thực & Phân quyền

#### US-01 — Đăng ký tài khoản khách hàng
- **AC-01.1 (Happy path):** Cho khách ở màn Đăng ký, khi nhập đủ họ tên, email, số điện thoại và mật khẩu hợp lệ rồi bấm "Đăng ký", thì hệ thống tạo tài khoản `CUSTOMER` và thông báo thành công (chuyển tới đăng nhập/đăng nhập tự động).
- **AC-01.2 (Validation):** Khi thiếu trường bắt buộc hoặc email/số điện thoại sai định dạng hoặc mật khẩu không đạt yêu cầu, thì hệ thống hiển thị lỗi tại trường tương ứng và không gửi request.
- **AC-01.3 (Trùng lặp):** Khi email hoặc số điện thoại đã tồn tại, thì backend trả lỗi business và FE hiển thị thông báo "tài khoản đã tồn tại" mà không tạo bản ghi mới.
- **AC-01.4 (Loading):** Trong lúc gửi request, nút "Đăng ký" ở trạng thái đang xử lý và không cho bấm lặp.

#### US-02 — Đăng nhập
- **AC-02.1 (Happy path):** Cho người dùng đã có tài khoản, khi nhập đúng email/số điện thoại và mật khẩu, thì hệ thống trả token (access + refresh), lưu phiên và điều hướng tới cổng tương ứng với vai trò.
- **AC-02.2 (Sai thông tin):** Khi sai tài khoản hoặc mật khẩu, thì hiển thị thông báo lỗi chung (không tiết lộ tài khoản tồn tại hay không) và giữ nguyên dữ liệu đã nhập.
- **AC-02.3 (Phân luồng theo vai trò):** Sau đăng nhập, `CUSTOMER` vào cổng hành khách, `DRIVER` vào cổng tài xế, `COMPANY_ADMIN` vào cổng quản trị.
- **AC-02.4 (Đã đăng nhập):** Nếu người dùng đã có phiên hợp lệ mà mở màn đăng nhập, thì được chuyển hướng về khu vực chính của vai trò.

#### US-03 — Đăng xuất
- **AC-03.1 (Happy path):** Cho người dùng đang đăng nhập, khi chọn "Đăng xuất", thì hệ thống gọi API logout, xóa token khỏi storage và đưa về màn đăng nhập/trang công khai.
- **AC-03.2 (Token vô hiệu):** Sau đăng xuất, khi dùng lại token cũ để gọi API bảo vệ, thì backend trả `401` (token nằm trong blacklist).
- **AC-03.3 (Khôi phục phiên):** Sau khi đăng xuất rồi tải lại trang, người dùng vẫn ở trạng thái chưa đăng nhập (không tự khôi phục phiên).

#### US-04 — Xem hồ sơ tài khoản
- **AC-04.1 (Happy path):** Cho người dùng đã đăng nhập, khi mở trang hồ sơ, thì hiển thị họ tên, email, số điện thoại hiện tại lấy từ `/me`.
- **AC-04.2 (Xác thực):** Khi chưa đăng nhập mà truy cập trang hồ sơ, thì bị chặn và chuyển tới màn đăng nhập (hoặc màn "Không có quyền").
- **AC-04.3 (Theo vai trò):** Cổng tài xế hiển thị hồ sơ tài xế (kèm thông tin bằng lái); cổng khách/quản trị hiển thị hồ sơ tài khoản tương ứng.

#### US-05 — Cập nhật hồ sơ
- **AC-05.1 (Happy path):** Cho người dùng ở trang hồ sơ, khi sửa họ tên/email hợp lệ và bấm "Lưu", thì hệ thống cập nhật và hiển thị lại thông tin mới.
- **AC-05.2 (Trường chỉ đọc):** Số điện thoại hiển thị ở trạng thái chỉ đọc, không cho chỉnh sửa.
- **AC-05.3 (Validation):** Khi họ tên trống hoặc email sai định dạng, thì hiển thị lỗi và không gửi request.
- **AC-05.4 (Lỗi server):** Khi backend trả lỗi, thì hiển thị thông báo phù hợp và không đổi dữ liệu hiển thị.

#### US-06 — Duy trì phiên đăng nhập
- **AC-06.1 (Tự refresh):** Cho request bảo vệ nhận `401` do access token hết hạn, khi còn refresh token hợp lệ, thì interceptor tự gọi refresh, lấy token mới và thực hiện lại request ban đầu thành công.
- **AC-06.2 (Refresh thất bại):** Khi refresh token cũng hết hạn/không hợp lệ, thì phiên bị kết thúc, xóa token và chuyển người dùng về đăng nhập.
- **AC-06.3 (Không vòng lặp):** Các request login/refresh không kích hoạt cơ chế refresh (tránh vòng lặp vô hạn).

#### US-07 — Phân quyền theo vai trò và theo hãng xe
- **AC-07.1 (Theo vai trò):** Cho người dùng `CUSTOMER`, khi gọi API dành cho tài xế/quản trị, thì backend trả `403`.
- **AC-07.2 (Theo hãng):** Cho `COMPANY_ADMIN` của hãng A, khi gọi API với `company_id` của hãng B, thì backend trả `403` và không trả dữ liệu hãng B.
- **AC-07.3 (Tài xế theo chuyến):** `DRIVER` chỉ truy cập được các chuyến được phân công cho mình; chuyến không thuộc quyền trả `403`/`404`.

#### US-08 — Bảo vệ đường dẫn & màn "Không có quyền"
- **AC-08.1 (Chặn truy cập):** Khi người dùng chưa đăng nhập truy cập route bảo vệ, thì bị chuyển tới màn đăng nhập.
- **AC-08.2 (Sai vai trò):** Khi người dùng đã đăng nhập nhưng sai vai trò truy cập route, thì hiển thị màn "Không có quyền" (`access-denied` / `khong-co-quyen`).
- **AC-08.3 (Điều hướng về):** Từ màn "Không có quyền", người dùng có thể quay lại khu vực hợp lệ với vai trò của mình.

#### US-09 — Danh mục khu vực / địa điểm
- **AC-09.1 (Tải danh mục):** Khi mở màn tìm chuyến hoặc form tuyến đường, thì danh sách khu vực được tải từ `GET /areas` và hiển thị để chọn.
- **AC-09.2 (Cache):** Danh mục được cache qua react-query, không gọi lại liên tục khi mở lại cùng màn.
- **AC-09.3 (Lỗi tải):** Khi tải danh mục lỗi, thì trường chọn hiển thị trạng thái phù hợp và người dùng được phép thử lại.

### 5.2. Nhóm B — Cổng hành khách

#### US-10 — Trang chủ giới thiệu sản phẩm
- **AC-10.1:** Trang chủ hiển thị đầy đủ các khối: hero, giới thiệu tính năng, tuyến phổ biến, đội xe, quy trình đặt, đánh giá, FAQ và CTA đặt chuyến.
- **AC-10.2:** Form tìm chuyến ở hero hoạt động và dẫn tới màn kết quả tìm kiếm.
- **AC-10.3:** Trang hiển thị tốt trên desktop và mobile (responsive), không tràn bố cục.

#### US-11 — Tìm chuyến từ trang chủ
- **AC-11.1 (Happy path):** Khi chọn điểm đi, điểm đến, ngày hợp lệ và bấm "Tìm chuyến", thì chuyển tới màn kết quả với đúng tham số tìm kiếm.
- **AC-11.2 (Validation):** Khi thiếu điểm đi/điểm đến/ngày hoặc điểm đi trùng điểm đến, thì hiển thị lỗi và không điều hướng.
- **AC-11.3 (Giữ dữ liệu):** Thông tin tìm kiếm được giữ trong store để dùng lại ở màn kết quả.

#### US-12 — Tìm kiếm chuyến theo khu vực và ngày khởi hành
- **AC-12.1 (Có kết quả):** Khi có chuyến khớp điều kiện, thì màn kết quả liệt kê các chuyến (giờ khởi hành, giá, ghế trống).
- **AC-12.2 (Không có kết quả):** Khi không có chuyến khớp, thì hiển thị trạng thái rỗng kèm gợi ý điều chỉnh tiêu chí.
- **AC-12.3 (Trạng thái tải):** Hiển thị skeleton/loading trong lúc chờ API.
- **AC-12.4 (URL chia sẻ):** Tiêu chí tìm kiếm phản ánh lên URL/query để có thể tải lại và chia sẻ.

#### US-13 — Lọc và sắp xếp kết quả tìm kiếm
- **AC-13.1 (Sắp xếp):** Khi chọn "giờ đi" hoặc "giá thấp nhất", thì danh sách sắp xếp lại đúng tiêu chí.
- **AC-13.2 (Lọc khoảng giờ):** Khi kéo thanh chọn khoảng giờ khởi hành, thì chỉ hiển thị các chuyến trong khoảng đã chọn.
- **AC-13.3 (Kết hợp):** Bộ lọc và sắp xếp áp dụng đồng thời, giữ nguyên các tiêu chí khác.

#### US-14 — Xem danh sách chuyến
- **AC-14.1:** Mỗi chuyến trong danh sách hiển thị giờ khởi hành, giá vé và số ghế còn trống.
- **AC-14.2:** Khi bấm vào một chuyến, thì điều hướng tới trang chi tiết chuyến tương ứng.
- **AC-14.3:** Thông tin ghế trống hiển thị đúng theo dữ liệu thực tế tại thời điểm tải.

#### US-15 — Xem chi tiết chuyến và sơ đồ ghế
- **AC-15.1 (Chi tiết):** Trang chi tiết hiển thị tuyến, giờ khởi hành, giá vé, hãng xe và thông tin liên quan của chuyến.
- **AC-15.2 (Sơ đồ ghế):** Sơ đồ ghế hiển thị trực quan, phân biệt rõ ghế trống / đã đặt / đã chọn.
- **AC-15.3 (Ghế không khả dụng):** Ghế đã được đặt/đang giữ không cho chọn.
- **AC-15.4 (Chuyến không tồn tại):** Khi `trip_id` không tồn tại, hiển thị trạng thái "không tìm thấy" thay vì màn trắng.

#### US-16 — Giữ ghế và tạo đơn tạm
- **AC-16.1 (Happy path):** Khi hành khách đã đăng nhập chọn ghế và bấm giữ, thì hệ thống tạo đơn `HOLDING` với `holdExpiresAt = now + 5 phút`.
- **AC-16.2 (Giá do server tính):** Giá hiển thị lấy từ server, không phải giá client tự tính.
- **AC-16.3 (Chưa đăng nhập):** Nếu chưa đăng nhập mà chọn ghế, thì được yêu cầu đăng nhập trước khi giữ.
- **AC-16.4 (Ghế đã bị giữ):** Khi hai người cùng giữ một ghế, chỉ một người thành công; người còn lại nhận lỗi `409` và thông báo ghế vừa được giữ.
- **AC-16.5 (Đếm ngược):** Đồng hồ đếm ngược 5 phút hiển thị để người dùng hoàn tất.

#### US-17 — Nhập thông tin hành khách và địa chỉ đón/trả
- **AC-17.1:** Với mỗi vé, hiển thị trường tên hành khách, số điện thoại và địa chỉ đón/trả.
- **AC-17.2 (Validation):** Tên và số điện thoại bắt buộc; số điện thoại sai định dạng hiển thị lỗi.
- **AC-17.3 (Lưu dữ liệu):** Địa chỉ đón/trả được gửi kèm đơn và hiển thị lại cho tài xế ở cổng tài xế.

#### US-18 — Xác nhận đặt chỗ
- **AC-18.1 (Happy path):** Khi còn trong thời gian giữ ghế và bấm "Xác nhận", thì đơn chuyển sang `CONFIRMED` và chuyển tới màn đặt chỗ thành công.
- **AC-18.2 (Hết hạn giữ ghế):** Khi đã quá 5 phút (đơn `EXPIRED`), nút xác nhận không còn hiệu lực và hiển thị thông báo hết hạn, cho phép chọn lại ghế.
- **AC-18.3 (Kiểm tra trùng ghế khi xác nhận):** Nếu ghế đã bị người khác chiếm giữa chừng, backend trả `409` và hiển thị thông báo phù hợp.

#### US-19 — Màn đặt chỗ thành công
- **AC-19.1:** Màn thành công hiển thị mã đơn, thông tin chuyến, ghế đã đặt và tổng tiền.
- **AC-19.2:** Có hành động tiếp theo rõ ràng: xem "Chuyến của tôi" hoặc về trang chủ.
- **AC-19.3:** Reload trang thành công không làm mất thông tin đơn đã xác nhận.

#### US-20 — Hủy đơn đặt chỗ
- **AC-20.1 (Happy path):** Khi hành khách bấm hủy một đơn hủy được, xác nhận trong modal, thì đơn chuyển sang trạng thái đã hủy và biến khỏi nhóm "Sắp tới".
- **AC-20.2 (Xác nhận trước khi hủy):** Modal xác nhận hiển thị trước khi thực hiện, tránh hủy nhầm.
- **AC-20.3 (Không hủy được):** Với đơn không cho phép hủy (ví dụ đã hoàn thành/đã hủy), nút hủy không hiển thị hoặc trả lỗi kèm thông báo.
- **AC-20.4 (Cập nhật tức thời):** Sau khi hủy, danh sách "Chuyến của tôi" cập nhật lại ngay (refetch/invalidate).

#### US-21 — "Chuyến của tôi" theo 4 nhóm trạng thái
- **AC-21.1:** Màn hình có 4 tab Sắp tới / Đang đi / Đã xong / Đã hủy; mỗi tab tải đúng endpoint tương ứng.
- **AC-21.2 (Rỗng):** Tab không có đơn hiển thị trạng thái rỗng phù hợp.
- **AC-21.3 (Phân nhóm đúng):** `CONFIRMED` tương lai thuộc "Sắp tới"; chuyến đang chạy thuộc "Đang đi"; hoàn thành thuộc "Đã xong"; hủy/hết hạn thuộc "Đã hủy".

#### US-22 — Lọc và tra cứu lịch sử đặt vé
- **AC-22.1:** Người dùng lọc được danh sách theo tuyến và tìm theo mã đơn.
- **AC-22.2 (Kết quả):** Khi nhập mã không tồn tại, hiển thị trạng thái "không có kết quả".
- **AC-22.3 (Phân trang):** Khi danh sách dài, hỗ trợ tải thêm/phân trang phía server.

#### US-23 — Vé điện tử và mã QR
- **AC-23.1:** Vé hiển thị thông tin chuyến, ghế, hành khách và mã đơn.
- **AC-23.2:** Vé hiển thị vùng mã QR để xuất trình khi lên xe.
- **AC-23.3 (Giới hạn hiện tại):** Mã QR hiện là hình minh hoạ; việc quét/đối chiếu QR chưa có ở backend (ghi nhận TD-1, không chặn nghiệm thu phần hiển thị vé).

### 5.3. Nhóm C — Cổng tài xế

#### US-24 — Trang chính của tài xế
- **AC-24.1:** Khi tài xế truy cập `/`, hệ thống chuyển hướng về `/lich-chay`.
- **AC-24.2:** Điều hướng (header) dẫn tới được lịch chạy, vận hành và hồ sơ.
- **AC-24.3:** Khu vực chỉ hiển thị khi tài xế đã đăng nhập đúng vai trò `DRIVER`.

#### US-25 — Xem lịch chạy – danh sách chuyến được phân công
- **AC-25.1:** Màn lịch chạy liệt kê các chuyến được phân công cho tài xế kèm tuyến, giờ và trạng thái.
- **AC-25.2 (Chỉ chuyến của mình):** Tài xế chỉ thấy chuyến được phân công cho bản thân.
- **AC-25.3 (Rỗng):** Khi chưa có chuyến, hiển thị trạng thái rỗng phù hợp.
- **AC-25.4 (Phân nhóm):** Danh sách phân biệt chuyến sắp tới / đang chạy / đã hoàn thành.

#### US-26 — Chấp nhận / từ chối chuyến
- **AC-26.1 (Chấp nhận):** Khi tài xế bấm "Chấp nhận", trạng thái phân công của chuyến cập nhật và hiển thị đã nhận.
- **AC-26.2 (Từ chối):** Khi bấm "Từ chối", mở modal yêu cầu lý do; sau khi xác nhận, trạng thái cập nhật và thông báo thành công.
- **AC-26.3 (Lý do bắt buộc):** Không cho từ chối khi lý do trống.
- **AC-26.4 (Chống lặp):** Sau khi đã xử lý, các nút hành động không cho thực hiện lại (tránh gọi trùng).

#### US-27 — Xem chi tiết chuyến (thông tin, timeline, hành khách)
- **AC-27.1:** Hiển thị thông tin chuyến và các mốc thời gian chính (điểm đón, giờ khởi hành, điểm trả).
- **AC-27.2:** Hiển thị danh sách hành khách đã đặt ghế kèm ghế và điểm đón.
- **AC-27.3 (Quyền):** Truy cập chuyến không thuộc phân công trả về màn "Không có quyền"/không tìm thấy.
- **AC-27.4:** Khi chuyến không tồn tại, hiển thị trạng thái phù hợp, không trắng màn.

#### US-28 — Cập nhật trạng thái chuyến
- **AC-28.1 (Happy path):** Khi tài xế chọn trạng thái mới hợp lệ (ví dụ khởi hành), hệ thống cập nhật và phản hồi thành công.
- **AC-28.2 (Chuyển trạng thái hợp lệ):** Chỉ cho phép chuyển theo vòng đời hợp lệ (không nhảy trạng thái sai).
- **AC-28.3 (Phản ánh hai chiều):** Sau khi cập nhật, trạng thái mới hiển thị đồng thời ở cổng tài xế và cổng quản trị.

#### US-29 — Cập nhật trạng thái phân công
- **AC-29.1:** Khi tài xế đổi trạng thái phân công, hệ thống ghi nhận và hiển thị lại trạng thái mới.
- **AC-29.2:** Chỉ áp dụng cho chuyến thuộc quyền của tài xế.

#### US-30 — Cập nhật trạng thái đón/trả từng hành khách
- **AC-30.1 (Happy path):** Khi tài xế đánh dấu hành khách đã lên xe, trạng thái hành khách đó cập nhật và thể hiện trên UI.
- **AC-30.2 (Không lên xe):** Có lựa chọn đánh dấu "không lên xe" cho hành khách vắng mặt.
- **AC-30.3 (Chỉ hành khách của chuyến):** Không cập nhật được hành khách không thuộc chuyến được phân công (`403`/`404`).
- **AC-30.4:** Cập nhật được phản ánh trong danh sách/tiến độ của nhà vận hành.

#### US-31 — Xác nhận thu tiền mặt
- **AC-31.1:** Khi tài xế xác nhận đã thu tiền mặt cho một vé, hệ thống ghi nhận số tiền đã thu.
- **AC-31.2:** Chỉ hiển thị thao tác cho vé thu tiền mặt (không áp dụng vé đã thanh toán khác).
- **AC-31.3 (Đối soát):** Số tiền đã xác nhận xuất hiện trong dữ liệu đối soát/doanh thu thực thu của hãng.

#### US-32 — Báo sự cố chuyến
- **AC-32.1 (Happy path):** Khi tài xế gửi báo sự cố (loại + mô tả), hệ thống tạo bản ghi sự cố cho chuyến.
- **AC-32.2 (Validation):** Mô tả/loại sự cố bắt buộc; thiếu thì không gửi.
- **AC-32.3:** Sự cố xuất hiện trong danh sách "sự cố mở" của nhà vận hành.

#### US-33 — Màn điều hành chuyến đang chạy
- **AC-33.1:** Màn điều hành gom tuyến, danh sách hành khách và điều khiển trạng thái trong một chỗ.
- **AC-33.2:** Các thao tác (cập nhật trạng thái hành khách, chuyến, báo sự cố) thực hiện được ngay trên màn này.
- **AC-33.3 (Nhất quán):** Thao tác ở màn điều hành đồng bộ với màn chi tiết chuyến (cùng dữ liệu).

#### US-34 — Xem thông tin phương tiện được gán
- **AC-34.1:** Màn xe hiển thị biển số, loại xe và sơ đồ ghế của xe được phân công.
- **AC-34.2:** Khi tài xế chưa được gán xe, hiển thị trạng thái "chưa có xe".

#### US-35 — Xem giấy tờ phương tiện
- **AC-35.1:** Danh sách giấy tờ xe (đăng kiểm, bảo hiểm…) hiển thị kèm trạng thái/hiệu lực nếu có.
- **AC-35.2:** Chỉ hiển thị giấy tờ của xe được gán cho tài xế.

#### US-36 — Xem chuyến gần đây của xe
- **AC-36.1:** Danh sách chuyến gần đây của xe hiển thị tuyến, thời gian và trạng thái.
- **AC-36.2:** Không có dữ liệu thì hiển thị trạng thái rỗng.

#### US-37 — Xem hồ sơ tài xế
- **AC-37.1:** Hồ sơ tài xế hiển thị thông tin cá nhân và thông tin bằng lái.
- **AC-37.2 (Giới hạn hiện tại):** Luồng hiện chỉ đọc; `PATCH /me/driver-profile` đã có ở backend nhưng chưa nối UI (ghi nhận để hoàn thiện).

### 5.4. Nhóm D — Cổng quản trị

#### US-38 — Bảng điều khiển tổng quan
- **AC-38.1:** Dashboard hiển thị các chỉ số KPI (chuyến, đơn, doanh thu) từ `dashboard/summary`.
- **AC-38.2:** Chỉ số lấy đúng theo `company_id` của nhà vận hành đang đăng nhập.
- **AC-38.3 (Lỗi tải):** Khi API lỗi, từng khối hiển thị trạng thái lỗi cục bộ, không sập cả trang.

#### US-39 — Biểu đồ doanh thu theo kỳ
- **AC-39.1:** Biểu đồ doanh thu vẽ theo dữ liệu `reports/revenue`.
- **AC-39.2:** Bộ lọc kỳ (tuần/tháng/quý) thay đổi dữ liệu biểu đồ tương ứng.
- **AC-39.3:** Các thẻ tổng hợp (summary cards) khớp với khoảng thời gian đã chọn.

#### US-40 — Top tài xế, top tuyến, chuyến hôm nay, sự cố mở
- **AC-40.1:** Hiển thị bảng xếp hạng top tài xế và top tuyến theo dữ liệu thực.
- **AC-40.2:** Khối "chuyến hôm nay" liệt kê các chuyến trong ngày.
- **AC-40.3:** Khối "sự cố mở" liệt kê các sự cố chưa xử lý.

#### US-41 — Danh sách chuyến theo nhóm trạng thái
- **AC-41.1:** Có bộ lọc/tab theo Sắp tới / Đang chạy / Hoàn thành / Đã hủy gọi đúng endpoint tương ứng.
- **AC-41.2:** Bảng chuyến hiển thị tuyến, giờ, xe, tài xế và trạng thái.
- **AC-41.3:** Danh sách giới hạn trong hãng của nhà vận hành.

#### US-42 — Tạo chuyến nháp (kèm tiền công tài xế)
- **AC-42.1 (Happy path):** Khi nhập tuyến, giờ, giá và tiền công tài xế hợp lệ rồi lưu, hệ thống tạo chuyến trạng thái `DRAFT`.
- **AC-42.2 (Validation):** Các trường bắt buộc được kiểm tra; giá/tiền công phải không âm.
- **AC-42.3 (Hiển thị):** Chuyến nháp mới xuất hiện trong danh sách chuyến của hãng ở trạng thái nháp.

#### US-43 — Sửa chuyến
- **AC-43.1:** Nhà vận hành sửa được thông tin chuyến nháp và lưu thành công.
- **AC-43.2:** Form sửa hiển thị dữ liệu hiện tại của chuyến (prefill).
- **AC-43.3 (Hợp lệ theo trạng thái):** Chỉ cho sửa ở trạng thái phù hợp (ví dụ chuyến nháp trước khi mở bán).

#### US-44 — Phân xe và tài xế cho chuyến
- **AC-44.1 (Happy path):** Khi gán xe và tài xế rồi lưu, chuyến ghi nhận phân công và chụp sơ đồ ghế từ xe.
- **AC-44.2 (Ràng buộc đổi xe):** Nếu chuyến đã có đặt vé và sơ đồ ghế mới khác, backend trả `409` và FE hiển thị thông báo.
- **AC-44.3 (Khả dụng):** Chỉ cho gán xe/tài xế đang khả dụng, tránh trùng lịch.

#### US-45 — Mở bán chuyến
- **AC-45.1 (Điều kiện):** Chỉ mở bán được chuyến đã phân công xe và tài xế hợp lệ.
- **AC-45.2 (Happy path):** Sau khi mở bán, chuyến chuyển sang `SCHEDULED` và xuất hiện trong kết quả tìm kiếm của hành khách.
- **AC-45.3 (Chống trùng):** Không cho mở bán lại chuyến đã mở bán/hủy.

#### US-46 — Hủy chuyến có lý do
- **AC-46.1:** Nhà vận hành hủy được chuyến chưa khởi hành kèm lý do bắt buộc.
- **AC-46.2:** Sau khi hủy, chuyến chuyển sang `CANCELLED` và không còn nhận đặt chỗ.
- **AC-46.3 (Không hủy được):** Chuyến đã khởi hành/hoàn thành không cho hủy theo luồng này.

#### US-47 — Xóa chuyến nháp
- **AC-47.1:** Chỉ xóa được chuyến nháp chưa có đặt chỗ.
- **AC-47.2:** Sau khi xóa, chuyến biến khỏi danh sách và có modal xác nhận trước khi xóa.
- **AC-47.3 (Chặn xóa sai):** Chuyến đã có đặt chỗ không cho xóa, trả lỗi kèm thông báo.

#### US-48 — Xem chi tiết chuyến và danh sách hành khách
- **AC-48.1:** Drawer chi tiết hiển thị thông tin chuyến và danh sách hành khách đã đặt.
- **AC-48.2:** Mỗi hành khách hiển thị ghế, thông tin liên hệ và trạng thái đặt.
- **AC-48.3:** Dữ liệu hiển thị khớp với cổng tài xế của cùng chuyến.

#### US-49 — Xử lý sự cố chuyến
- **AC-49.1:** Danh sách sự cố mở hiển thị các sự cố do tài xế báo.
- **AC-49.2:** Nhà vận hành xem được chi tiết sự cố.
- **AC-49.3 (Giới hạn hiện tại):** Modal xử lý hiện mới có UI, chưa persist qua API (ghi nhận để hoàn thiện).

#### US-50 — Quản lý đơn đặt
- **AC-50.1:** Màn đơn đặt hiển thị thống kê (summary/status-counts) và danh sách đơn có lọc.
- **AC-50.2:** Mở được chi tiết một đơn.
- **AC-50.3:** Hủy được đơn theo quyền, có modal xác nhận.
- **AC-50.4:** Danh sách chỉ gồm đơn thuộc hãng của nhà vận hành.

#### US-51 — Quản lý khách hàng
- **AC-51.1:** Danh sách khách hàng hiển thị kèm bộ lọc.
- **AC-51.2:** Mở được chi tiết khách hàng (thông tin liên hệ, lịch sử liên quan nếu có).
- **AC-51.3:** Chỉ hiển thị khách hàng có giao dịch thuộc hãng.

#### US-52 — Quản lý tài xế
- **AC-52.1 (Thêm/sửa):** Nhà vận hành thêm mới và sửa được thông tin tài xế.
- **AC-52.2 (Cấp tài khoản):** Cấp tài khoản cho tài xế mới và hiển thị thông tin đăng nhập khởi tạo.
- **AC-52.3 (Đổi trạng thái):** Đổi được trạng thái hoạt động/ngừng của tài xế.
- **AC-52.4 (Đặt lại mật khẩu):** Đặt lại mật khẩu cho tài xế qua `reset-password`.
- **AC-52.5 (Validation):** Email/số điện thoại trùng hoặc thiếu trường bắt buộc hiển thị lỗi.

#### US-53 — Quản lý tuyến đường
- **AC-53.1:** Tạo/sửa được tuyến đường (điểm đi, điểm đến, khoảng cách/thời gian nếu có).
- **AC-53.2:** Tạm dừng/khôi phục được tuyến.
- **AC-53.3:** Hiển thị số chuyến của tuyến (`tripCount`).
- **AC-53.4:** Chỉ thao tác trên tuyến thuộc hãng.

#### US-54 — Quản lý xe, sơ đồ ghế và giấy tờ
- **AC-54.1 (CRUD xe):** Thêm/sửa/xóa được xe của hãng.
- **AC-54.2 (Sơ đồ ghế):** Cấu hình và lưu được sơ đồ ghế cho xe (`PUT .../seats`).
- **AC-54.3 (Giấy tờ):** Cập nhật được giấy tờ xe theo loại (`PUT .../documents/{type}`).
- **AC-54.4 (Ràng buộc ghế):** Sơ đồ ghế đã dùng cho chuyến có đặt vé không bị thay đổi xung đột (xử lý `409`).

#### US-55 — Báo cáo doanh thu thực thu & đối soát
- **AC-55.1:** Báo cáo hiển thị thực thu và lãi tạm tính theo kỳ.
- **AC-55.2:** Có bảng doanh thu theo tuyến.
- **AC-55.3 (Đối soát):** Bảng đối soát thể hiện chênh lệch giữa tiền mặt tài xế xác nhận và dữ liệu hệ thống.
- **AC-55.4 (Dữ liệu thiếu):** Trường hợp `driver_wage`/chỉ số bị `null` (chuyến cũ) được hiển thị an toàn, không gây lỗi màn (xem TD-3).

### 5.5. Nhóm E — Hạ tầng & Phi chức năng

#### US-56 — Envelope phản hồi thống nhất
- **AC-56.1:** Mọi API trả về cấu trúc `{ code, message, wsResponse }`; `code = 0` là thành công.
- **AC-56.2:** Request gửi đi được bọc `wrapRequest(payload)` → `{ wsRequest: payload }`.
- **AC-56.3:** Interceptor unwrap `wsResponse`; lỗi business bị reject thành `ApiError` có `code`, `status`, `message`.

#### US-57 — Vòng đời trạng thái chuyến & lịch sử sự kiện
- **AC-57.1:** Chuyến chỉ chuyển theo vòng đời `DRAFT → SCHEDULED → IN_PROGRESS → COMPLETED/CANCELLED/TERMINATED`.
- **AC-57.2:** Mỗi lần đổi trạng thái ghi một sự kiện vào lịch sử chuyến.
- **AC-57.3:** Chuyển trạng thái không hợp lệ bị từ chối (lỗi business).

#### US-58 — Chụp sơ đồ ghế từ xe sang chuyến
- **AC-58.1:** Khi phân xe/mở bán, ghế chuyến được tạo như bản chụp từ `SeatLayout` của xe.
- **AC-58.2:** Thay đổi sơ đồ ghế của xe sau đó không làm thay đổi ghế của chuyến đã chụp.
- **AC-58.3:** Ghế chuyến mang đủ thông tin vị trí (hàng/cột) để hiển thị sơ đồ.

#### US-59 — Cơ chế giữ ghế 5 phút và hết hạn
- **AC-59.1:** Đơn `HOLDING` có `holdExpiresAt = thời điểm tạo + 5 phút`.
- **AC-59.2:** Sau khi hết hạn, đơn được coi là `EXPIRED` và ghế trở lại khả dụng.
- **AC-59.3:** Hai request giữ cùng một ghế đồng thời được bảo vệ bằng khóa transaction; chỉ một thành công.

#### US-60 — Dữ liệu demo (seed)
- **AC-60.1:** Khi bật `APP_SEED_DEMO_DATA`, hệ thống tạo hãng demo, tài khoản mẫu, tuyến, xe, chuyến, ghế và đặt chỗ.
- **AC-60.2:** Seed không chạy lại nếu hãng demo đã tồn tại; không chạy ở profile `test`.
- **AC-60.3:** Tài khoản demo đăng nhập được trên Swagger/ba cổng.

#### US-61 — Tài liệu API (OpenAPI/Swagger)
- **AC-61.1:** Swagger UI truy cập được tại `swagger-ui.html`.
- **AC-61.2:** Các endpoint chính được mô tả kèm model request/response.
- **AC-61.3:** Có thể gọi thử API có xác thực Bearer ngay trên Swagger.

#### US-62 — Đóng gói bằng Docker Compose
- **AC-62.1:** `docker compose up` khởi chạy backend + PostgreSQL thành công.
- **AC-62.2:** Khi container chuyển `healthy`, API/Swagger truy cập được.
- **AC-62.3:** Dữ liệu DB được lưu trong volume, tồn tại qua `down`/`up`.

#### US-63 — Design system & responsive dùng chung
- **AC-63.1:** Ba cổng dùng chung design tokens (màu, typography, spacing).
- **AC-63.2:** CSS dùng chung nằm ở `src/styles`; style riêng của component viết inline (theo quy ước kỹ thuật của nhóm).
- **AC-63.3:** Giao diện hiển thị đúng trên desktop và mobile.

#### US-64 — Truy cập storage SSR-safe & quản lý state
- **AC-64.1:** Đọc/ghi `localStorage` đi qua helper SSR-safe (`getItem`, `setItem`, `getJSON`…), key dùng `STORAGE_KEYS`.
- **AC-64.2:** Store khởi tạo SSR-safe, không đọc `window`/`localStorage` lúc tạo store (tránh hydration mismatch).
- **AC-64.3:** State dùng chung đặt trong Zustand store; component đọc bằng selector từng field.

#### US-65 — Lọc và phân trang phía server
- **AC-65.1:** Danh sách lớn hỗ trợ tham số `page`/`size` và trả về tổng số/tổng trang.
- **AC-65.2:** Lọc theo trạng thái/tuyến/từ khóa được xử lý ở backend.
- **AC-65.3:** FE chỉ tải trang cần thiết thay vì tải toàn bộ dữ liệu.

#### US-66 — Kiểm tra chất lượng mã nguồn
- **AC-66.1:** `npm run lint` chạy sạch ở cổng FE bị ảnh hưởng.
- **AC-66.2:** `npx tsc --noEmit` không có lỗi kiểu.
- **AC-66.3:** Không còn biến/thành phần không dùng trong phạm vi thay đổi.

---

## 6. Story Prioritization

### 6.1. Thang ưu tiên MoSCoW

| Nhãn | Ý nghĩa |
|---|---|
| **Must** | Bắt buộc – thiếu thì luồng nghiệp vụ cốt lõi không hoàn chỉnh. |
| **Should** | Nên có – quan trọng nhưng có thể lùi một Sprint nếu cần. |
| **Could** | Có thể có – giá trị bổ trợ, ưu tiên thấp hơn. |
| **Won't (nay)** | Chưa làm trong phiên bản hiện tại (nằm ngoài phạm vi, xem mục 7.4). |

### 6.2. Phân loại theo MoSCoW

| Ưu tiên | User Story |
|---|---|
| **Must** | US-01, US-02, US-04, US-05, US-06, US-07, US-09, US-11, US-12, US-14, US-15, US-16, US-17, US-18, US-21, US-25, US-26, US-27, US-28, US-30, US-37, US-38, US-41, US-42, US-43, US-44, US-45, US-48, US-50, US-52, US-53, US-54, US-55, US-56, US-57, US-58, US-59, US-62, US-64, US-66 |
| **Should** | US-03, US-08, US-10, US-13, US-19, US-20, US-22, US-23, US-24, US-29, US-31, US-32, US-33, US-34, US-39, US-40, US-46, US-49, US-51, US-61, US-63, US-65 |
| **Could** | US-35, US-36, US-47, US-60 |
| **Won't (nay)** | (Không có User Story trong phạm vi hiện tại — xem mục 7.4) |

### 6.3. Thống kê ưu tiên & điểm

| Chỉ số | Giá trị |
|---|---:|
| Tổng số User Story | 66 |
| Must | 40 |
| Should | 22 |
| Could | 4 |
| Won't (nay) | 0 |

### 6.4. Ưu tiên theo Sprint (định hướng)

| Sprint | Trọng tâm | Nhóm User Story |
|---|---|---|
| **Sprint 1** | Nền tảng & luồng cốt lõi | Nhóm A (US-01 → US-09), tìm kiếm & xem chuyến (US-11 → US-15), quản lý chuyến/tuyến/xe (US-41 → US-45, US-53, US-54), hạ tầng (US-56 → US-59, US-62) |
| **Sprint 2** | Đặt vé khép kín & tài xế vận hành | US-16 → US-23, US-24 → US-36, US-48, US-65 |
| **Sprint 3** | Quản trị, doanh thu & ổn định | US-38 → US-40, US-46 → US-55, US-61, US-63, US-66 |

---

## 7. Story Dependencies

### 7.1. Nguyên tắc

- Một User Story **phụ thuộc** một story khác khi không thể nghiệm thu đầy đủ nếu story kia chưa hoàn thành.
- Story hạ tầng (nhóm E) thường là **nền tảng** cho story nghiệp vụ (đăng nhập, envelope API, vòng đời chuyến, cơ chế giữ ghế).
- Luồng đặt vé là **chuỗi phụ thuộc dài** quan trọng nhất: tìm chuyến → chi tiết/ghế → giữ ghế → nhập thông tin → xác nhận → chuyến của tôi → tài xế/nhà vận hành thấy dữ liệu.

### 7.2. Bảng phụ thuộc chính

| User Story | Phụ thuộc vào | Lý do |
|---|---|---|
| US-01 → US-09 | US-56 (Envelope) | Mọi API xác thực/hồ sơ đi qua envelope & interceptor. |
| US-02 | US-01, US-07 | Cần tài khoản và cơ chế phân quyền theo vai trò. |
| US-04, US-05 | US-02, US-06 | Cần phiên đăng nhập hợp lệ và tự refresh để gọi `/me`. |
| US-08 | US-07 | Cần biết vai trò để quyết định chặn/cho phép. |
| US-11, US-12 | US-09 | Cần danh mục khu vực để chọn điểm đi/đến. |
| US-13, US-14 | US-12 | Lọc/sắp xếp/hiển thị dựa trên kết quả tìm kiếm. |
| US-15 | US-12, US-58 | Cần chuyến tồn tại và ghế đã được chụp từ xe. |
| US-16 | US-02, US-15, US-59 | Cần đăng nhập, chuyến/ghế và cơ chế giữ ghế. |
| US-17 | US-16 | Nhập thông tin trên đơn `HOLDING` vừa tạo. |
| US-18 | US-16, US-17, US-59 | Xác nhận trong thời gian giữ ghế còn hiệu lực. |
| US-19, US-20, US-21 | US-18 | Cần đơn đã `CONFIRMED` để xem/hủy/theo dõi. |
| US-22, US-23 | US-21 | Lọc lịch sử & vé dựa trên danh sách "Chuyến của tôi". |
| US-24 → US-33 | US-02, US-44, US-45 | Tài xế cần chuyến đã được phân công và mở bán. |
| US-27, US-30 | US-18 | Danh sách hành khách có dữ liệu khi khách đã xác nhận đặt chỗ. |
| US-34 → US-37 | US-02 | Cần đăng nhập cổng tài xế. |
| US-38 → US-41 | US-42 → US-45 | Dashboard/bảng chuyến cần dữ liệu chuyến đã tạo/phân công/mở bán; doanh thu đến từ US-55. |
| US-42 → US-45 | US-53, US-54 | Tạo chuyến cần tuyến và xe (kèm sơ đồ ghế). |
| US-44 | US-58 | Phân xe phải chụp sơ đồ ghế từ xe sang chuyến. |
| US-45 | US-44 | Chỉ mở bán sau khi đã phân công hợp lệ. |
| US-48 | US-18 | Chi tiết chuyến hiển thị hành khách đã đặt. |
| US-49 | US-32 | Sự cố cần được tài xế báo trước khi nhà vận hành xử lý. |
| US-50 → US-52 | US-02, US-56 | Cần phiên quản trị và envelope dữ liệu. |
| US-55 | US-31, US-50 | Đối soát doanh thu dựa trên thu tiền mặt và đơn đặt. |
| US-65 | US-56 | Phân trang/lọc chạy trên hợp đồng API thống nhất. |
| US-66 | US-56 → US-65 | Quality gate áp dụng cho toàn bộ mã nguồn đã viết. |

### 7.3. Sơ đồ phụ thuộc luồng cốt lõi

```mermaid
flowchart TD
    E56["US-56 Envelope API"] --> A["US-01..US-09 Xác thực & Phân quyền"]
    A --> B11["US-11/12 Tìm chuyến"]
    E59["US-59 Giữ ghế 5 phút"] --> B16
    E58["US-58 Chụp sơ đồ ghế"] --> B15
    B11 --> B15["US-15 Chi tiết & sơ đồ ghế"]
    A --> B16["US-16 Giữ ghế"]
    B15 --> B16
    B16 --> B17["US-17 Nhập thông tin"]
    B17 --> B18["US-18 Xác nhận đặt chỗ"]
    B18 --> B19["US-19/20/21 Sau đặt chỗ"]
    B18 --> C30["US-30 Tài xế thấy hành khách"]
    B18 --> D48["US-48 Quản trị thấy đơn"]
    D44["US-44 Phân xe & tài xế"] --> D45["US-45 Mở bán chuyến"]
    D45 --> C25["US-25 Lịch chạy tài xế"]
    D53["US-53 Tuyến"] --> D42["US-42 Tạo chuyến"]
    D54["US-54 Xe & sơ đồ ghế"] --> D44
    D42 --> D44
```

### 7.4. Story ngoài phạm vi hiện tại (Won't – nay)

Các hạng mục dưới đây thuộc Product Backlog tương lai (đối chiếu Product Vision mục 11), **không** được đặc tả thành User Story trong tài liệu này:

| Nhóm | Hạng mục |
|---|---|
| Thanh toán | Thanh toán trực tuyến & ví điện tử; hoàn tiền tự động khi hủy chuyến. |
| Hành trình | QR check-in thật khi lên xe; thông báo hành trình & nhắc nhở; định vị thời gian thực & bản đồ. |
| Trải nghiệm | Đánh giá chất lượng sau chuyến; gợi ý chuyến bằng AI; đặt nhiều chặng/nhiều tuyến. |
| Nền tảng | Ứng dụng di động native (iOS/Android); mở rộng kết nối nhiều hãng xe. |
| Dữ liệu | Thông tin xe/tài xế hiển thị trong vé (TD-2). |

---

## 8. Revision History

| Phiên bản | Ngày | Người thực hiện | Mô tả thay đổi |
|---|---|---|---|
| 1.0 | 10/12/2026 | Nhóm Vi Vu Việt | Khởi tạo tài liệu User Stories: 66 story (nhóm A–E) theo 5 Epic, kèm Acceptance Criteria, phân loại MoSCoW, phụ thuộc và revision history. Xây dựng trên `docs/product-vision.md` và `docs/product-backlog.md`, đối chiếu mã nguồn bốn thành phần. |

---

> **Tài liệu liên quan:** `docs/product-vision.md` (tầm nhìn sản phẩm), `docs/product-backlog.md` (71 PBI / 5 Epic), `docs/sprint-backlog.md` (phân bổ Sprint), `docs/ARCHITECTURE.md` (kiến trúc và quy ước tổ chức mã nguồn), `ViVuViet-backend/DATABASE_DESIGN.md` (thiết kế CSDL).

