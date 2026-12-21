# PRODUCT BACKLOG – VI VU VIỆT
### Danh sách công việc sản phẩm cho nền tảng đặt và ghép xe liên tỉnh trực tuyến

> **Mục đích tài liệu**
>
> Product Backlog là danh sách có thứ tự ưu tiên các yêu cầu, tính năng và công việc cần thực hiện để phát triển Vi Vu Việt. Tài liệu được xây dựng dựa trên Product Vision và đối chiếu với mã nguồn hiện có của bốn thành phần: cổng hành khách, cổng tài xế, cổng quản trị và backend.

---

## 1. Cách tổ chức Backlog

Để quản lý số lượng yêu cầu tương đối lớn của Vi Vu Việt, Product Backlog được tổ chức theo cấu trúc phân cấp, kết hợp với phương pháp ưu tiên MoSCoW, ước lượng Story Point và các trạng thái thực hiện. Những quy ước này giúp nhóm thống nhất cách phân loại công việc, nhận biết mức độ quan trọng và theo dõi tiến độ của từng hạng mục.

### 1.1. Cấu trúc phân cấp

Backlog được tổ chức theo mô hình **Epic → PBI**. Trong đó, Epic đại diện cho một nhóm nghiệp vụ hoặc một mảng công việc lớn của sản phẩm; các PBI bên dưới cụ thể hóa Epic thành những yêu cầu nhỏ hơn, có thể được ước lượng, triển khai và đánh giá độc lập.

Với cách tổ chức này, các yêu cầu của Vi Vu Việt được chia thành năm Epic, bao phủ nền tảng dùng chung, ba cổng giao diện và các công việc liên quan đến hạ tầng kỹ thuật.

| Epic | Tên Epic | Đối tượng / Thành phần |
|---|---|---|
| **EP-1** | Nền tảng chung – Xác thực & Phân quyền | Cả ba cổng + backend |
| **EP-2** | Cổng hành khách – Tìm kiếm, đặt chỗ & quản lý chuyến | Hành khách |
| **EP-3** | Cổng tài xế – Lịch chạy & vận hành chuyến | Tài xế |
| **EP-4** | Cổng quản trị – Điều hành & quản lý danh mục | Nhà vận hành |
| **EP-5** | Hạ tầng kỹ thuật & Yêu cầu phi chức năng | Backend + cả ba cổng |

Việc phân chia theo Epic giúp các công việc có cùng mục đích được tập hợp trong một nhóm thống nhất. Chẳng hạn, những yêu cầu liên quan đến tìm kiếm, lựa chọn ghế và đặt chỗ thuộc Epic của cổng hành khách, trong khi các chức năng điều hành chuyến được phân vào Epic dành cho tài xế. Nhờ đó, nhóm có thể theo dõi cả bức tranh tổng thể lẫn từng phần công việc cụ thể của sản phẩm.

### 1.2. Thang ưu tiên (MoSCoW)

Để xác định thứ tự thực hiện, nhóm sử dụng phương pháp **MoSCoW**, phân loại các PBI thành bốn mức độ ưu tiên. Cách phân loại này giúp phân biệt những yêu cầu bắt buộc đối với luồng nghiệp vụ cốt lõi với những chức năng có thể triển khai ở các giai đoạn sau.

| Nhãn | Ý nghĩa |
|---|---|
| **Must** | Bắt buộc – thiếu thì luồng nghiệp vụ cốt lõi không hoàn chỉnh. |
| **Should** | Nên có – quan trọng nhưng có thể lùi một Sprint nếu cần. |
| **Could** | Có thể có – giá trị bổ trợ, ưu tiên thấp hơn. |
| **Won't (nay)** | Chưa làm trong phiên bản hiện tại – nằm ở mục “Ngoài phạm vi”. |

Thứ tự ưu tiên được xác định dựa trên các nguyên tắc phát triển đã nêu trong Product Vision. Theo đó, nhóm tập trung trước hết vào những chức năng giúp hành khách tìm kiếm và đặt chuyến thuận tiện hơn, hỗ trợ tài xế khai thác ghế và quản lý chuyến hiệu quả hơn, đồng thời đảm bảo dữ liệu của toàn hệ thống được quản lý minh bạch và nhất quán.

### 1.3. Ước lượng

Các PBI được ước lượng bằng **Story Point**, sử dụng dãy Fibonacci gồm các giá trị 1, 2, 3, 5, 8 và 13. Story Point thể hiện mức độ phức tạp tương đối của từng hạng mục, không phải đơn vị đo thời gian thực hiện tuyệt đối.

Việc sử dụng một thang ước lượng thống nhất giúp nhóm có cơ sở so sánh độ phức tạp giữa các công việc khi lập kế hoạch Sprint và phân bổ khối lượng công việc.

### 1.4. Trạng thái

Bên cạnh mức độ ưu tiên và điểm ước lượng, mỗi PBI còn được gắn với một trạng thái để phản ánh tình hình triển khai tại thời điểm rà soát.

| Trạng thái | Ý nghĩa |
|---|---|
| **Hoàn thành** | Đã có phần triển khai trong mã nguồn (FE/backend) và luồng chính chạy được. |
| **Đang thực hiện** | Đã có mã nguồn một phần, còn thiếu mảnh ghép hoặc chưa nối đủ. |
| **Cần làm** | Chưa có mã nguồn, nằm trong phạm vi phiên bản hiện tại. |
| **Ngoài phạm vi** | Định hướng phát triển sau (xem mục 7). |

**Cơ sở xác định trạng thái:** Các trạng thái trong tài liệu được suy ra từ mã nguồn hiện có, bao gồm route/component ở frontend, controller/service ở backend và các ghi chú trong README backend. Vì vậy, đây là ảnh chụp tình trạng triển khai tại thời điểm lập Product Backlog, không phải trạng thái cố định cho toàn bộ vòng đời dự án.

Product Owner cần rà soát và cập nhật lại trạng thái sau mỗi buổi Backlog Refinement để đảm bảo nội dung Backlog phản ánh đúng tình hình phát triển hiện tại.

---

## 2. Bảng tổng hợp Epic

Sau khi phân loại các yêu cầu theo cấu trúc Epic, Product Backlog của Vi Vu Việt có tổng cộng năm nhóm công việc với số lượng PBI và trạng thái triển khai khác nhau.

| Epic | Số PBI | Ưu tiên cao nhất | Trạng thái chủ đạo |
|---|---:|---|---|
| EP-1 – Nền tảng chung | 9 | Must | Hoàn thành |
| EP-2 – Cổng hành khách | 16 | Must | Hoàn thành / Đang thực hiện |
| EP-3 – Cổng tài xế | 15 | Must | Hoàn thành / Đang thực hiện |
| EP-4 – Cổng quản trị | 19 | Must | Hoàn thành / Đang thực hiện |
| EP-5 – Hạ tầng & phi chức năng | 12 | Must | Hoàn thành / Đang thực hiện |

Bảng tổng hợp cho thấy các yêu cầu được phân bổ trên toàn bộ những thành phần chính của sản phẩm, từ xác thực và phân quyền dùng chung đến chức năng nghiệp vụ riêng của từng cổng giao diện. Trong đó, EP-4 có số lượng PBI nhiều nhất với 19 hạng mục, tiếp theo là EP-2 với 16 hạng mục và EP-3 với 15 hạng mục.

Về trạng thái, phần lớn các hạng mục đã có triển khai tương ứng trong mã nguồn. Một số hạng mục được đánh dấu “Đang thực hiện” vì phần giao diện chưa nối đủ API hoặc backend chưa có endpoint tương ứng (chi tiết ở phần Backlog và mục nợ kỹ thuật).

---

## 3. Product Backlog chi tiết

Phần này liệt kê toàn bộ các PBI của Vi Vu Việt theo từng Epic. Mỗi hạng mục được trình bày cùng User Story, mức độ ưu tiên, Story Point, trạng thái và minh chứng tương ứng trong mã nguồn. Đây là phần thể hiện cụ thể những công việc cấu thành nên sản phẩm và là cơ sở để nhóm theo dõi quá trình triển khai.

### EP-1 — Nền tảng chung: Xác thực & Phân quyền

Epic này tập hợp các yêu cầu dùng chung cho ba cổng giao diện và backend. Nội dung tập trung vào đăng ký, đăng nhập, duy trì phiên làm việc, quản lý thông tin tài khoản và phân quyền truy cập theo vai trò. Ngoài ra, Epic còn bao gồm danh mục khu vực và những thành phần hạ tầng frontend được sử dụng chung giữa các cổng.

| Mã | Hạng mục | Mô tả (User Story) | Ưu tiên | Điểm | Trạng thái | Minh chứng trong mã nguồn |
|---|---|---|---|---:|---|---|
| PBI-1.1 | Đăng ký tài khoản khách hàng | Là khách, tôi muốn tạo tài khoản bằng họ tên, email, số điện thoại và mật khẩu để sử dụng nền tảng. | Must | 5 | Hoàn thành | `POST /api/v1/auth/register`; `register-store.ts`, `register-form.tsx` |
| PBI-1.2 | Đăng nhập | Là người dùng, tôi muốn đăng nhập bằng email/số điện thoại và mật khẩu để truy cập đúng cổng theo vai trò. | Must | 5 | Hoàn thành | `POST /api/v1/auth/login`; `login-store.ts` (cổng khách), `use-login-form.ts` (quản trị), `use-login.ts` + `lib/auth/session.ts` (tài xế) |
| PBI-1.3 | Làm mới phiên đăng nhập | Là người dùng, tôi muốn phiên tự gia hạn bằng refresh token để không bị ngắt giữa chừng. | Must | 3 | Hoàn thành | `POST /api/v1/auth/refresh`; interceptor tự refresh khi 401 |
| PBI-1.4 | Đăng xuất & vô hiệu hóa token | Là người dùng, tôi muốn đăng xuất để token cũ không còn dùng được. | Should | 3 | Hoàn thành | `POST /api/v1/auth/logout`; `BlacklistToken`, `BlacklistCleanupService` |
| PBI-1.5 | Lấy thông tin tài khoản hiện tại | Là người dùng, tôi muốn xem hồ sơ tài khoản đang đăng nhập để dùng làm thông tin nền tảng. | Must | 2 | Hoàn thành | `GET /api/v1/me`; `use-me.ts` (cổng khách, quản trị), `get-me.ts` + `lib/auth/session.ts` (cổng tài xế) |
| PBI-1.6 | Phân quyền theo vai trò và theo hãng xe | Là hệ thống, tôi cần giới hạn chức năng theo vai trò `CUSTOMER`, `DRIVER`, `COMPANY_ADMIN` và theo hãng để dữ liệu đúng người dùng. | Must | 8 | Hoàn thành | `CompanyMember`, `CompanyMemberRole`, JWT; `GET /me/companies`; `session-gate.tsx`, `access-denied.tsx` (quản trị), `khong-co-quyen/page.tsx` (tài xế) |
| PBI-1.7 | Danh mục khu vực / địa điểm | Là hành khách và nhà vận hành, tôi muốn có danh sách khu vực để chọn điểm đi, điểm đến. | Must | 3 | Hoàn thành | `GET /api/v1/areas`; `get-areas.ts`, `use-areas.ts` |
| PBI-1.8 | Bảo vệ đường dẫn và màn “Không có quyền” | Là hệ thống, tôi cần chặn truy cập trái vai trò và hiển thị màn thông báo phù hợp. | Should | 3 | Hoàn thành | `session-gate.tsx`, `access-denied.tsx`, `use-admin-access.ts` (quản trị); `khong-co-quyen/page.tsx`, `lib/auth/permissions.ts` (tài xế) |
| PBI-1.9 | Hạ tầng FE dùng chung giữa ba cổng | Là nhóm phát triển, tôi muốn một nền tảng dùng chung (axios client, interceptor, react-query, Zustand, design tokens) để ba cổng nhất quán và bảo trì dễ hơn. | Must | 8 | Hoàn thành | `src/api/*` (client, interceptor, method); `query-provider.tsx` (khách) / `query-client.ts` (tài xế) / `query-client-registry.ts` (quản trị); design tokens qua `src/styles/*` (khách) và `globals.css` (tài xế, quản trị); `docs/ARCHITECTURE.md` |

### EP-2 — Cổng hành khách

Epic này bao gồm các chức năng phục vụ trực tiếp hành khách, tập trung vào toàn bộ quá trình tìm kiếm và đặt chuyến. Các yêu cầu bắt đầu từ việc tìm chuyến theo khu vực và ngày khởi hành, xem thông tin chuyến, lựa chọn ghế, nhập thông tin hành khách, xác nhận đặt chỗ và tiếp tục theo dõi đơn trong mục “Chuyến của tôi”.

Bên cạnh luồng đặt chỗ chính, Epic còn bao gồm những chức năng liên quan đến hồ sơ khách hàng, vé điện tử, lịch sử đặt vé và các thao tác quản lý đơn đặt chỗ.

| Mã | Hạng mục | Mô tả (User Story) | Ưu tiên | Điểm | Trạng thái | Minh chứng trong mã nguồn |
|---|---|---|---|---:|---|---|
| PBI-2.1 | Trang chủ giới thiệu sản phẩm | Là khách truy cập, tôi muốn thấy giới thiệu, tuyến phổ biến, đội xe, đánh giá, FAQ và lời mời đặt chuyến để hiểu sản phẩm. | Should | 8 | Hoàn thành | `(home)/_components/*` (hero, features, routes, fleet, steps, testimonials, faq, cta) |
| PBI-2.2 | Tìm chuyến từ trang chủ | Là khách, tôi muốn nhập điểm đi, điểm đến và ngày ngay trên trang chủ để bắt đầu tìm chuyến. | Must | 5 | Hoàn thành | `booking-form.tsx`, `area-field.tsx`, `booking-form-store.ts` |
| PBI-2.3 | Tìm kiếm chuyến theo khu vực và ngày khởi hành | Là khách, tôi muốn tìm các chuyến khớp điểm đi, điểm đến, ngày để xem lựa chọn phù hợp. | Must | 8 | Hoàn thành | `search-trips.ts`, `use-search-trips.ts`; `ket-qua-tim-chuyen/*` |
| PBI-2.4 | Lọc và sắp xếp kết quả tìm kiếm | Là khách, tôi muốn sắp xếp theo giờ đi hoặc giá thấp nhất và lọc theo khoảng giờ khởi hành để chọn nhanh phương án tốt. | Should | 5 | Hoàn thành | `results-filter-bar.tsx`, `dual-range.tsx`; `search-filters-store.ts` |
| PBI-2.5 | Xem danh sách chuyến | Là khách, tôi muốn xem giờ khởi hành, giá vé và số ghế còn trống của từng chuyến để so sánh. | Must | 3 | Hoàn thành | `ride-card.tsx`, `search-results.tsx` (danh sách kết quả tìm kiếm) |
| PBI-2.6 | Xem chi tiết chuyến và sơ đồ ghế | Là khách, tôi muốn xem chi tiết chuyến cùng sơ đồ ghế trực quan để biết vị trí còn trống. | Must | 5 | Hoàn thành | `chi-tiet-chuyen/*`; `seat-map.tsx`, `seat-button.tsx`; `get-trip-seats.ts` |
| PBI-2.7 | Giữ ghế và tạo đơn tạm | Là khách, tôi muốn chọn ghế và giữ ghế trong 5 phút để có thời gian hoàn tất đặt chỗ. | Must | 8 | Hoàn thành | `create-booking.ts`; `POST /api/v1/me/bookings` (hold 5 phút) |
| PBI-2.8 | Nhập thông tin hành khách và địa chỉ đón/trả | Là khách, tôi muốn nhập tên, số điện thoại và địa chỉ đón/trả cho từng vé để tài xế biết điểm đón. | Must | 5 | Hoàn thành | `booking-panel.tsx`, `use-booking-panel.ts`; trường `pickupAddress`/`dropoffAddress` |
| PBI-2.9 | Xác nhận đặt chỗ | Là khách, tôi muốn xác nhận đơn trước khi hết hạn giữ ghế để chốt chỗ (`CONFIRMED`). | Must | 5 | Hoàn thành | `confirm-booking.ts`; `POST /me/bookings/{id}/confirm` |
| PBI-2.10 | Trang đặt chỗ thành công | Là khách, tôi muốn xem xác nhận đặt chỗ thành công và hành động tiếp theo để yên tâm. | Should | 3 | Hoàn thành | `dat-cho-thanh-cong/_components/*` (success-hero, success-actions) |
| PBI-2.11 | Hủy đơn đặt chỗ | Là khách, tôi muốn hủy đơn đã đặt để chủ động khi thay đổi kế hoạch. | Should | 3 | Hoàn thành | `cancel-booking.ts`, `cancel-modal.tsx`; `POST /me/bookings/{id}/cancel` |
| PBI-2.12 | “Chuyến của tôi” theo 4 nhóm trạng thái | Là khách, tôi muốn xem đơn theo nhóm Sắp tới / Đang đi / Đã xong / Đã hủy để theo dõi chuyến của mình. | Must | 8 | Hoàn thành | `GET /me/bookings` (4 nhóm suy ra ở client); `trip-tabs.tsx`, `trips-page.tsx`, `trip-card.tsx` — v4: dùng `viewStatus`, đồng hồ giữ chỗ, nhãn "Hết hạn giữ chỗ", lỗi xác nhận theo thẻ, ghi chú "Đã thu … · chờ hoàn" (`BUG-01/FE-1`, `BUG-09/FE-3`) |
| PBI-2.13 | Lọc và tra cứu lịch sử đặt vé | Là khách, tôi muốn lọc theo tuyến và tìm theo mã để tra cứu lịch sử. | Should | 5 | Đang thực hiện | `trip-filters.tsx`, `trips-store.ts` (lọc theo tuyến/mã phía client); backend có `GET /me/bookings` (page/size/status/routeId/q) nhưng FE khách chưa nối; nút “xem thêm” hiện giả lập phía client |
| PBI-2.14 | Vé điện tử và mã QR hiển thị | Là khách, tôi muốn xem vé điện tử kèm mã QR để xuất trình khi lên xe. | Should | 5 | Đang thực hiện | `ticket-card.tsx`, `ticket-view.tsx`, `ticket-qr.tsx` — vé điện tử hiển thị đầy đủ; **mã QR hiện chỉ là hình trang trí (chưa sinh QR thật)**; backend chưa có quét QR (xem mục 6) |
| PBI-2.15 | Hồ sơ khách hàng | Là khách, tôi muốn xem và cập nhật họ tên, email của mình (số điện thoại chỉ đọc). | Must | 5 | Hoàn thành | `GET/PATCH /me/profile`; `profile-page.tsx`, `profile-form.tsx`, `profile-store.ts` |
| PBI-2.16 | Đăng nhập / Đăng ký trên cổng khách | Là khách, tôi muốn đăng nhập hoặc đăng ký ngay trên cổng để bắt đầu đặt chỗ. | Must | 3 | Hoàn thành | `dang-nhap/*`, `dang-ky/*` |

### EP-3 — Cổng tài xế

Epic này tập trung vào các chức năng hỗ trợ tài xế tiếp nhận và thực hiện những chuyến xe được phân công. Các PBI bao gồm đăng nhập, xem lịch chạy, chấp nhận hoặc từ chối chuyến, theo dõi thông tin và danh sách hành khách, cập nhật trạng thái chuyến cũng như tình trạng đón trả khách.

Ngoài những chức năng phục vụ trực tiếp quá trình vận hành chuyến, Epic còn bao gồm các nghiệp vụ liên quan đến xác nhận thu tiền mặt, báo sự cố, quản lý thông tin phương tiện và hồ sơ tài xế.

| Mã | Hạng mục | Mô tả (User Story) | Ưu tiên | Điểm | Trạng thái | Minh chứng trong mã nguồn |
|---|---|---|---|---:|---|---|
| PBI-3.1 | Đăng nhập cổng tài xế | Là tài xế, tôi muốn đăng nhập để vào khu vực dành riêng cho vai trò của mình. | Must | 3 | Hoàn thành | `dang-nhap/*`; `api/driver/*` |
| PBI-3.2 | Trang chính của tài xế | Là tài xế, tôi muốn có màn hình chính dẫn tới lịch chạy, vận hành và hồ sơ. | Should | 3 | Hoàn thành | `(main)/page.tsx` (`/` chuyển hướng về `/lich-chay`); điều hướng nhờ `(main)/_components/driver-header.tsx` |
| PBI-3.3 | Lịch chạy – danh sách chuyến được phân công | Là tài xế, tôi muốn xem các chuyến được hãng phân công để chuẩn bị hành trình. | Must | 8 | Hoàn thành | `GET /me/driver/trips`; `lich-chay/*`, `schedule-board.tsx`, `trip-card.tsx` |
| PBI-3.4 | Chấp nhận / từ chối chuyến | Là tài xế, tôi muốn chấp nhận hoặc từ chối chuyến được giao để chủ động nhận việc. | Must | 5 | Hoàn thành | `POST /me/driver/trips/{id}/accept` và `/reject`; `accept-trip.ts`, `reject-trip.ts`; `trip-card.tsx`, `reject-trip-modal.tsx` |
| PBI-3.5 | Chi tiết chuyến – thông tin, timeline, hành khách | Là tài xế, tôi muốn xem thông tin chuyến, mốc thời gian và danh sách hành khách đã đặt. | Must | 8 | Hoàn thành | `chuyen/*`; `trip-info-panel.tsx`, `trip-timeline-panel.tsx`, `trip-passengers-panel.tsx` |
| PBI-3.6 | Cập nhật trạng thái chuyến | Là tài xế, tôi muốn cập nhật trạng thái chuyến (khởi hành, hoàn thành…) để phản ánh tiến độ. | Must | 5 | Hoàn thành | `PATCH /me/driver/trips/{id}/status`; `update-trip-status.ts` |
| PBI-3.7 | Cập nhật trạng thái phân công | Là tài xế, tôi muốn cập nhật trạng thái phân công của mình trên chuyến. | Should | 3 | Hoàn thành | `PATCH /me/driver/trips/{id}/assignment-status`; `update-assignment-status.ts` |
| PBI-3.8 | Cập nhật trạng thái đón/trả từng hành khách | Là tài xế, tôi muốn đánh dấu hành khách đã lên xe/đã trả (kể cả không lên xe) để theo dõi chuyến. | Must | 5 | Hoàn thành | `PATCH /me/driver/trips/{id}/passengers/{tid}/status`; `update-passenger-status.ts` |
| PBI-3.9 | Xác nhận thu tiền mặt | Là tài xế, tôi muốn xác nhận số tiền mặt đã thu cho từng vé để phục vụ đối soát. | Should | 5 | Hoàn thành | `POST /me/driver/trips/{id}/passengers/{tid}/collect-payment`; `collect-passenger-payment.ts` |
| PBI-3.10 | Báo sự cố chuyến | Là tài xế, tôi muốn báo sự cố trong chuyến để nhà vận hành xử lý kịp thời. | Should | 5 | Hoàn thành | `POST /me/driver/trips/{id}/incidents`; `incident-modal.tsx` |
| PBI-3.11 | Màn điều hành chuyến đang chạy | Là tài xế, tôi muốn một màn điều hành tập trung (tuyến, hành khách, xác nhận) khi đang chạy chuyến. | Should | 8 | Hoàn thành | `dieu-hanh/page.tsx`, `use-operate-trip.ts`; `route-panel.tsx`, `passengers-panel.tsx`, `trip-sidebar.tsx`, `incident-modal.tsx` |
| PBI-3.12 | Xe – thông tin phương tiện được gán | Là tài xế, tôi muốn xem thông tin xe được gán cho mình. | Should | 3 | Hoàn thành | `GET /me/driver/vehicle`; `xe/*`, `vehicle-info.tsx` |
| PBI-3.13 | Xe – giấy tờ phương tiện | Là tài xế, tôi muốn xem giấy tờ xe để phục vụ kiểm tra. | Could | 3 | Hoàn thành | `GET /me/driver/vehicle/documents`; `vehicle-documents.tsx`, `list-documents.ts` |
| PBI-3.14 | Xe – chuyến gần đây | Là tài xế, tôi muốn xem các chuyến gần đây của xe để đối chiếu lịch sử. | Could | 3 | Hoàn thành | `GET /me/driver/vehicle/trips/recent`; `vehicle-trips.tsx`, `list-recent-trips.ts` |
| PBI-3.15 | Hồ sơ tài xế | Là tài xế, tôi muốn xem hồ sơ cá nhân và thông tin bằng lái. | Must | 5 | Đang thực hiện | `GET /me/driver-profile`; `ho-so/*`, `profile-panel.tsx`, `license-panel.tsx` — hiện chỉ đọc; `PATCH /me/driver-profile` có sẵn nhưng chưa nối UI |

### EP-4 — Cổng quản trị

Epic này bao gồm các chức năng phục vụ nhà vận hành trong quá trình quản lý và điều hành hoạt động của hãng xe. Các yêu cầu được tổ chức từ nghiệp vụ đăng nhập và theo dõi tổng quan đến quản lý chuyến đi, phân công tài xế, phương tiện, tuyến đường, khách hàng và đơn đặt chỗ.

Một phần quan trọng của Epic là nhóm chức năng báo cáo doanh thu và đối soát. Những PBI này hỗ trợ nhà vận hành theo dõi các thông tin tài chính được hệ thống tổng hợp, bên cạnh các nghiệp vụ quản lý hoạt động vận chuyển hằng ngày.

| Mã | Hạng mục | Mô tả (User Story) | Ưu tiên | Điểm | Trạng thái | Minh chứng trong mã nguồn |
|---|---|---|---|---:|---|---|
| PBI-4.1 | Đăng nhập cổng quản trị | Là nhà vận hành, tôi muốn đăng nhập để vào khu vực quản trị của hãng. | Must | 3 | Hoàn thành | `(auth)/page.tsx`, `login-form.tsx` |
| PBI-4.2 | Bảng điều khiển tổng quan | Là nhà vận hành, tôi muốn xem chỉ số tổng quan (chuyến, đơn, doanh thu) để nắm tình hình. | Must | 8 | Hoàn thành | `tong-quan/*`; `tong-quan-dashboard.tsx`, `kpi-stats.tsx`, `stat-card.tsx` |
| PBI-4.3 | Biểu đồ doanh thu theo kỳ | Là nhà vận hành, tôi muốn xem biểu đồ doanh thu và lọc theo kỳ để theo dõi xu hướng. | Should | 5 | Hoàn thành | `revenue-chart.tsx`, `period-filter.tsx`, `summary-cards.tsx` (`doanh-thu/*`) |
| PBI-4.4 | Top tài xế, top tuyến, chuyến hôm nay, sự cố mở | Là nhà vận hành, tôi muốn thấy các bảng xếp hạng và danh sách cần chú ý ngay trên tổng quan. | Should | 5 | Hoàn thành | `top-drivers-panel.tsx`, `top-routes-panel.tsx`, `today-trips-panel.tsx`, `open-incidents-panel.tsx` |
| PBI-4.5 | Danh sách chuyến theo nhóm trạng thái | Là nhà vận hành, tôi muốn lọc chuyến theo Sắp tới / Đang chạy / Hoàn thành / Đã hủy để điều hành. | Must | 8 | Hoàn thành | `GET /bus-companies/{id}/trips/upcoming`, `/in-progress`, `/completed`, `/cancelled`; `chuyen-board.tsx`, `chuyen-table.tsx`, `chuyen-toolbar.tsx` |
| PBI-4.6 | Tạo chuyến nháp (kèm tiền công tài xế) | Là nhà vận hành, tôi muốn tạo chuyến nháp với tuyến, giờ, giá và tiền công tài xế. | Must | 8 | Hoàn thành | `POST /bus-companies/{id}/trips`; `chuyen-form-modal.tsx`, `chuyen-form-body.tsx` |
| PBI-4.7 | Sửa chuyến | Là nhà vận hành, tôi muốn cập nhật thông tin chuyến nháp trước khi mở bán. | Must | 5 | Hoàn thành | `PATCH /bus-companies/{id}/trips/{trip_id}`; `chuyen-form-modal.tsx` (chế độ edit), `chuyen-table.tsx` |
| PBI-4.8 | Phân xe và tài xế cho chuyến | Là nhà vận hành, tôi muốn gán xe và tài xế cho chuyến để chuẩn bị vận hành. | Must | 8 | Hoàn thành | `PUT /bus-companies/{id}/trips/{trip_id}/assignments`; `avail-row.tsx` |
| PBI-4.9 | Mở bán chuyến | Là nhà vận hành, tôi muốn mở bán chuyến để hành khách có thể tìm thấy và đặt chỗ. | Must | 5 | Hoàn thành | `POST /bus-companies/{id}/trips/{trip_id}/publish` |
| PBI-4.10 | Hủy chuyến có lý do | Là nhà vận hành, tôi muốn hủy chuyến chưa khởi hành kèm lý do để xử lý sự cố. | Should | 5 | Hoàn thành | `POST /bus-companies/{id}/trips/{trip_id}/cancel`; `chuyen-cancel-modal.tsx` |
| PBI-4.11 | Xóa chuyến nháp | Là nhà vận hành, tôi muốn xóa chuyến nháp chưa có đặt chỗ để dọn dữ liệu. | Could | 3 | Hoàn thành | `DELETE /bus-companies/{id}/trips/{trip_id}`; `chuyen-delete-modal.tsx` |
| PBI-4.12 | Chi tiết chuyến và danh sách hành khách | Là nhà vận hành, tôi muốn xem chi tiết chuyến và danh sách hành khách đã đặt để kiểm tra. | Must | 5 | Hoàn thành | `GET /bus-companies/{id}/trips/{trip_id}/bookings`; `chuyen-detail-drawer.tsx` |
| PBI-4.13 | Xử lý sự cố chuyến | Là nhà vận hành, tôi muốn xem và xử lý sự cố do tài xế báo để khắc phục. | Should | 5 | Đang thực hiện | `open-incidents-panel.tsx` (chỉ hiển thị, chỉ đọc); modal `chuyen-suco-*.tsx` có UI nhưng chưa nối API, xử lý cục bộ không persist |
| PBI-4.14 | Quản lý đơn đặt – danh sách, thống kê, chi tiết, hủy | Là nhà vận hành, tôi muốn theo dõi và xử lý đơn đặt chỗ của khách. | Must | 8 | Hoàn thành | `don-dat/*`; `don-dat-board.tsx`, `don-dat-table.tsx`, `don-dat-stats.tsx`, `don-dat-cancel-modal.tsx` |
| PBI-4.15 | Quản lý khách hàng | Là nhà vận hành, tôi muốn xem danh sách khách hàng, lọc và xem chi tiết. | Should | 5 | Hoàn thành | `khach-hang/*`; `khach-hang-table.tsx`, `khach-hang-filters.tsx`, `khach-hang-detail-modal.tsx` |
| PBI-4.16 | Quản lý tài xế | Là nhà vận hành, tôi muốn thêm/sửa tài xế, cấp tài khoản, đổi trạng thái và đặt lại mật khẩu. | Must | 8 | Hoàn thành | `tai-xe/*`; `tai-xe-form-modal.tsx`, `tai-xe-credential-modal.tsx`, endpoint `reset-password` |
| PBI-4.17 | Quản lý tuyến đường | Là nhà vận hành, tôi muốn tạo/sửa/tạm dừng tuyến đường và xem số chuyến của tuyến. | Must | 5 | Hoàn thành | `tuyen-duong/*`; `RouteResponse.tripCount`; `tuyen-duong-form-modal.tsx` |
| PBI-4.18 | Quản lý xe, sơ đồ ghế và giấy tờ | Là nhà vận hành, tôi muốn quản lý xe, cấu hình sơ đồ ghế và giấy tờ xe. | Must | 8 | Hoàn thành | `xe/*`; `xe-seat-modal.tsx`, `xe-document-modal.tsx`; `PUT .../vehicles/{id}/seats` |
| PBI-4.19 | Báo cáo doanh thu thực thu & đối soát | Là nhà vận hành, tôi muốn xem thực thu, lãi tạm tính, doanh thu theo tuyến và đối soát chênh lệch để kiểm soát tài chính. | Must | 13 | Hoàn thành | `GET /reports/revenue`, `/by-route`, `/reconciliation`; `recon-table.tsx`, `route-breakdown.tsx` |

### EP-5 — Hạ tầng kỹ thuật & Yêu cầu phi chức năng

Epic này tập hợp các yêu cầu liên quan đến nền tảng kỹ thuật và những quy ước được sử dụng trong quá trình phát triển hệ thống. Khác với các Epic tập trung vào chức năng nghiệp vụ của từng nhóm người dùng, những PBI ở đây hướng đến cách các thành phần frontend và backend phối hợp, xử lý dữ liệu và duy trì hoạt động thống nhất.

Các hạng mục bao gồm cấu trúc phản hồi API, vòng đời trạng thái chuyến, cơ chế quản lý ghế và giữ ghế, dữ liệu demo, tài liệu API, môi trường Docker, design system, quản lý state và kiểm tra chất lượng mã nguồn.

| Mã | Hạng mục | Mô tả | Ưu tiên | Điểm | Trạng thái | Minh chứng trong mã nguồn |
|---|---|---|---|---:|---|---|
| PBI-5.1 | Envelope phản hồi thống nhất | Mọi API trả `{ code, message, wsResponse }`; request bọc `wrapRequest`; lỗi thành `ApiError`. | Must | 3 | Hoàn thành | `src/api/types.ts`, `interceptor.ts` |
| PBI-5.2 | Vòng đời trạng thái chuyến & lịch sử sự kiện | Chuyến đi theo `DRAFT → SCHEDULED → IN_PROGRESS → COMPLETED/CANCELLED/TERMINATED`, ghi lịch sử sự kiện. | Must | 8 | Hoàn thành | `Trip`, `TripHistoryEvent`, `TripHistoryRecorder` |
| PBI-5.3 | Chụp sơ đồ ghế từ xe sang chuyến | Ghế chuyến là bản chụp từ cấu hình xe tại thời điểm phân xe / mở bán. | Must | 5 | Hoàn thành | `TripSeat`, `SeatLayout`, `SeatLayoutSeat` |
| PBI-5.4 | Ràng buộc đổi xe khi chuyến đã có đặt vé | Không cho đổi xe nếu sơ đồ ghế mới khác (trả `409`) để tránh lệch ghế. | Should | 5 | Hoàn thành | Luồng đổi xe trong `TripService`, `VehicleController` |
| PBI-5.5 | Cơ chế giữ ghế 5 phút và hết hạn | Đơn `HOLDING` hết hạn được coi là `EXPIRED`; gửi lặp/đồng thời được bảo vệ bằng khóa transaction. | Must | 8 | Hoàn thành | `BookingService`, `holdExpiresAt`, trạng thái `EXPIRED` |
| PBI-5.6 | Dữ liệu demo (seed) | Hệ thống tự tạo hãng demo, tài khoản mẫu, tuyến Hà Nội – Đà Nẵng, chuyến, ghế và đặt chỗ khi khởi động. | Could | 5 | Hoàn thành | `APP_SEED_DEMO_DATA`; seeder trong backend |
| PBI-5.7 | Tài liệu API (OpenAPI/Swagger) | Nhóm phát triển và kiểm thử có thể thử API qua Swagger UI. | Should | 3 | Hoàn thành | `swagger-ui.html`; annotation trên controller |
| PBI-5.8 | Đóng gói bằng Docker Compose | Chạy backend + PostgreSQL bằng `docker compose up` để môi trường phát triển đồng nhất. | Must | 5 | Hoàn thành | `compose.yaml`, `Dockerfile`, `scripts/` |
| PBI-5.9 | Design system & responsive dùng chung | Ba cổng dùng chung ngôn ngữ thiết kế (design tokens, bố cục, thành phần giao diện) để nhất quán, hỗ trợ responsive; mỗi cổng triển khai lặp lại token/component. | Should | 8 | Hoàn thành | `src/styles/*`, `globals.css`, quy ước kỹ thuật trong `docs/ARCHITECTURE.md` |
| PBI-5.10 | Truy cập storage SSR-safe & quản lý state | Đọc/ghi `localStorage` an toàn SSR; state dùng chung qua Zustand, không dùng Context. | Must | 5 | Hoàn thành | `src/config/storage/*`, `src/global-states/*` |
| PBI-5.11 | Lọc và phân trang phía server | Danh sách lớn (đặt vé, chuyến) được lọc/phân trang ở backend thay vì tải hết. | Should | 5 | Hoàn thành | `GET /me/bookings` (page/size/status/routeId/q); danh sách đơn/chuyến của hãng có lọc + phân trang — FE khách chưa dùng endpoint phân trang |
| PBI-5.12 | Kiểm tra chất lượng mã nguồn | Trước khi kết thúc mỗi hạng mục, chạy `npm run lint` và `npx tsc --noEmit` để đảm bảo mã sạch, đúng kiểu. | Must | 3 | Đang thực hiện | Quy ước kỹ thuật và kiểm thử của nhóm (`docs/ARCHITECTURE.md`) |

---

## 4. Lộ trình & phân bổ Sprint (đề xuất)

Từ danh sách PBI đã xác định, nhóm xây dựng lộ trình phân bổ công việc qua các Sprint nhằm thể hiện cách những yêu cầu trong Product Backlog được lựa chọn để đưa vào kế hoạch triển khai. Mỗi Sprint tập trung vào một mục tiêu cụ thể và hướng đến một Increment tương ứng sau khi hoàn thành.

Lộ trình dưới đây mang tính **định hướng**, được sử dụng để minh họa việc phân bổ PBI vào Sprint Backlog. Thứ tự và nội dung cuối cùng sẽ do Product Owner chốt trong buổi Sprint Planning.

Theo ghi nhận trong mã nguồn, backend hiện đã có phần công việc thuộc Sprint 1, bao gồm xác thực, phân quyền theo hãng, khu vực, tuyến/chuyến, tìm kiếm, đặt vé, hồ sơ và lịch sử đặt vé của khách.

| Sprint | Mục tiêu Sprint | PBI trọng tâm | Kết quả (Increment) |
|---|---|---|---|
| **Sprint 0** | Dựng nền tảng kỹ thuật dùng chung | PBI-1.9, 5.1, 5.8, 5.9, 5.10 | Ba cổng có khung dự án, design system, hạ tầng API và môi trường Docker. |
| **Sprint 1** | Luồng nghiệp vụ cốt lõi khép kín (đã có trong mã nguồn) | PBI-1.1 → 1.8, 2.2, 2.3, 2.5 → 2.9, 2.15, 2.16, 4.5, 4.6, 4.8, 4.9, 4.17, 4.18, 5.2 → 5.7 | Một hành khách tìm chuyến, chọn ghế và đặt chỗ tạo ra dữ liệu mà tài xế và nhà vận hành cùng thấy. |
| **Sprint 2** | Hoàn thiện trải nghiệm hành khách & đưa tài xế vào vận hành | PBI-2.1, 2.4, 2.10 → 2.14, 3.1 → 3.11, 5.11 | Hành khách theo dõi “Chuyến của tôi”, xem vé điện tử; tài xế nhận chuyến, cập nhật trạng thái, thu tiền, báo sự cố. |
| **Sprint 3** | Dựng cổng quản trị tập trung | PBI-4.1 → 4.4, 4.7, 4.10 → 4.16, 4.19 | Nhà vận hành điều khiển toàn bộ hoạt động: chuyến, đơn, danh mục, khách hàng, tài xế và doanh thu/đối soát. |
| **Sprint 4** | Ổn định, đối soát nâng cao & xử lý nợ kỹ thuật | PBI-3.12 → 3.15, 5.12, các mục nợ kỹ thuật (mục 6) | Sản phẩm ổn định, dữ liệu nhất quán, sẵn sàng thử nghiệm thực tế trên một số tuyến. |

Cách phân bổ này thể hiện trình tự phát triển từ nền tảng kỹ thuật đến luồng nghiệp vụ cốt lõi, sau đó hoàn thiện trải nghiệm của từng nhóm người dùng và xử lý các công việc còn lại. Sprint 0 tập trung vào các thành phần dùng chung; Sprint 1 xây dựng luồng nghiệp vụ chính; các Sprint tiếp theo lần lượt tập trung vào hành khách, tài xế, nhà vận hành và những hạng mục ổn định hệ thống.

---

## 5. Định nghĩa Sẵn sàng (DoR) và Hoàn thành (DoD)

Để thống nhất cách đánh giá một PBI trước và sau khi triển khai, nhóm sử dụng hai khái niệm: **Definition of Ready (DoR)** và **Definition of Done (DoD)**. DoR xác định những điều kiện cần có để một PBI sẵn sàng được đưa vào Sprint, trong khi DoD quy định những tiêu chí cần đáp ứng để một PBI được xem là hoàn thành.

### 5.1. Definition of Ready – Một PBI sẵn sàng vào Sprint khi:

- Có mô tả dưới dạng câu chuyện người dùng và tiêu chí nghiệm thu rõ ràng.
- Đã xác định cổng giao diện và API/hợp đồng dữ liệu liên quan.
- Đã ước lượng Story Point và được PO sắp ưu tiên.
- Không còn phụ thuộc chặn (blocker) chưa được giải quyết.

Các tiêu chí trên giúp đảm bảo những công việc được đưa vào Sprint đã có đủ thông tin cần thiết để nhóm phát triển hiểu yêu cầu và xác định phạm vi thực hiện. Một PBI cần có mô tả và tiêu chí nghiệm thu rõ ràng, đồng thời xác định được những thành phần liên quan trước khi bắt đầu triển khai.

### 5.2. Definition of Done – Một PBI hoàn thành khi:

- Đã cài đặt đủ FE và/hoặc backend theo hợp đồng API thống nhất (`wsRequest`/`wsResponse`).
- Luồng chính chạy đúng theo tiêu chí nghiệm thu; các trường hợp lỗi (401/403/404/409) được xử lý và hiển thị thông báo phù hợp.
- Đã chạy `npm run lint` và `npx tsc --noEmit` sạch ở cổng FE bị ảnh hưởng.
- Tuân thủ quy ước dự án: CSS dùng chung để ở `src/styles`, style riêng viết inline; state dùng chung qua Zustand; mọi request qua `src/api`.
- Dữ liệu hiển thị thống nhất giữa các vai trò (hành khách – tài xế – nhà vận hành).

DoD được sử dụng làm căn cứ đánh giá kết quả sau khi một PBI đã được triển khai. Việc hoàn thành không chỉ được xác định dựa trên việc viết xong mã nguồn, mà còn phải đảm bảo luồng nghiệp vụ đáp ứng tiêu chí nghiệm thu, các trường hợp lỗi được xử lý và những quy ước kỹ thuật của dự án được tuân thủ.

---

## 6. Nợ kỹ thuật & việc còn dở

Bên cạnh những PBI đã được triển khai, quá trình đối chiếu mã nguồn và các ghi chú trong README backend cũng ghi nhận một số công việc còn tồn tại. Đây là những hạng mục cần được xem xét và xử lý trong các Sprint tiếp theo, nhằm hoàn thiện những phần chưa được kết nối đầy đủ hoặc thống nhất trong hệ thống.

Các công việc này được phân loại là **Technical Debt (nợ kỹ thuật)** và được gắn mã TD riêng để thuận tiện cho việc theo dõi.

| Mã | Hạng mục | Mô tả | Ưu tiên |
|---|---|---|---|
| TD-1 | QR check-in khi lên xe | FE mới hiển thị hình QR trang trí trên vé (chưa sinh QR thật); backend chưa có API quét/đối chiếu QR. | Should |
| TD-2 | Thông tin xe & tài xế trong đơn đặt | Response đặt vé hiện chưa trả thông tin xe/tài xế (ghi chú trong README backend). | Could |
| TD-3 | Tiền công tài xế cho chuyến cũ | Các chuyến tạo trước không có `driver_wage` (giữ `null`), làm một số chỉ số lãi tạm tính bị `null`. | Should |
| TD-4 | Chuyển tọa độ ghế cho chuyến cũ | Ghế chuyến cũ có `rowNo`/`columnNo` null; chuyến đã có đặt vé cần chuyển dữ liệu trước khi đổi xe. | Could |
| TD-5 | Tham số `status` ở báo cáo doanh thu cũ | Chỉ áp dụng cho trường giá trị vé cũ, không lọc chỉ số trong `analytics` — cần thống nhất hành vi. | Could |
| TD-6 | Đồng bộ trạng thái `TERMINATED` ở FE khách | Mapper FE hiện coi `TERMINATED` là “hoàn thành”; cần chuyển sang nhóm “đã hủy”. | Should |
| TD-7 | Chuyển token từ `localStorage` sang httpOnly cookie (v4 F-18) | Giảm rủi ro XSS; cần đổi cả BE (set-cookie) + 3 FE; v4 chỉ thêm security headers cơ bản (`next.config.ts`). | Should |

Các hạng mục trên được ghi nhận dựa trên những vấn đề cụ thể trong mã nguồn và tài liệu backend, thay vì được đưa vào Backlog như những chức năng mới. Mỗi mục có mức ưu tiên riêng để nhóm có cơ sở xem xét trong quá trình lập kế hoạch Sprint.

---

## 7. Ngoài phạm vi phiên bản hiện tại (Backlog tương lai)

Ngoài những yêu cầu nằm trong phạm vi triển khai hiện tại, Product Backlog còn lưu lại một số hạng mục được định hướng cho các giai đoạn phát triển sau. Những nội dung này thuộc nhóm **Won't (nay)**, nghĩa là chưa được triển khai trong phiên bản hiện tại nhưng vẫn được giữ trong Backlog để phục vụ việc xem xét và ưu tiên trong tương lai.

Các hạng mục này được đối chiếu với mục 11 – Product Scope trong Product Vision.

| Mã | Hạng mục | Giá trị kỳ vọng |
|---|---|---|
| FU-1 | Thanh toán trực tuyến & ví điện tử | Giảm thao tác tiền mặt, tự động hóa thu tiền. |
| FU-2 | Hoàn tiền tự động khi hủy chuyến | Xử lý tài chính minh bạch cho hành khách. |
| FU-3 | QR check-in khi lên xe | Kiểm soát hành khách lên xe nhanh, chính xác. |
| FU-4 | Thông báo hành trình & nhắc nhở | Nhắc trước giờ khởi hành, cập nhật thay đổi chuyến. |
| FU-5 | Đánh giá chất lượng sau chuyến | Phản hồi hành khách, nâng chất lượng dịch vụ. |
| FU-6 | Thông tin xe/tài xế hiển thị trong vé | Hành khách yên tâm, biết người và xe phục vụ mình. |
| FU-7 | Gợi ý chuyến bằng AI / cá nhân hóa | Đề xuất chuyến phù hợp theo hành vi người dùng. |
| FU-8 | Đặt nhiều chặng / nhiều tuyến trong một hành trình | Đáp ứng hành trình phức tạp. |
| FU-9 | Ứng dụng di động native (iOS/Android) | Trải nghiệm di động tốt hơn. |
| FU-10 | Định vị thời gian thực & bản đồ hành trình | Theo dõi chuyến xe trực tiếp. |
| FU-11 | Mở rộng kết nối nhiều hãng xe | Phát triển hệ sinh thái, tăng nguồn cung. |

Các PBI trong nhóm này được lưu lại để đảm bảo những định hướng phát triển đã xác định không bị bỏ sót khi nhóm tập trung vào phiên bản hiện tại. Tuy nhiên, việc xuất hiện trong Backlog không đồng nghĩa với việc các hạng mục sẽ được triển khai ngay. Thời điểm thực hiện vẫn phụ thuộc vào thứ tự ưu tiên và kế hoạch phát triển của sản phẩm.

---

## 8. Bốn đặc điểm của Product Backlog và cách tài liệu này thể hiện

Product Backlog không phải là một danh sách công việc được lập ra một lần rồi giữ nguyên trong suốt dự án. Trong quá trình phát triển, các yêu cầu có thể được bổ sung, điều chỉnh hoặc sắp xếp lại theo tình hình thực tế. Đối với Vi Vu Việt, tài liệu thể hiện bốn đặc điểm cơ bản của Product Backlog: Dynamic, Prioritized, Detailed và Evolving.

| Đặc điểm | Thể hiện trong tài liệu |
|---|---|
| **Dynamic – Luôn thay đổi** | Khi khách hàng phát hiện nhu cầu mới, PO bổ sung PBI mới (ví dụ nhóm TD-* và FU-*) mà không cần lập lại Backlog từ đầu. |
| **Prioritized – Có thứ tự ưu tiên** | Cột “Ưu tiên” dùng thang MoSCoW; các PBI “Must” của luồng cốt lõi được đưa lên trước để phát triển trước. |
| **Detailed – Được làm rõ dần** | PBI gần Sprint được mô tả kèm tiêu chí nghiệm thu và minh chứng mã nguồn; PBI ở mục 7 chỉ dừng ở mức mô tả giá trị. |
| **Evolving – Không ngừng phát triển** | Có mục “Nợ kỹ thuật”, “Ngoài phạm vi” và quy trình cập nhật trạng thái sau mỗi buổi Backlog Refinement. |

Bốn đặc điểm này được thể hiện thông qua cách tổ chức và duy trì Backlog. Các yêu cầu mới có thể được bổ sung khi phát sinh nhu cầu; những PBI quan trọng được sắp xếp trước theo mức ưu tiên; các hạng mục gần thời điểm triển khai được mô tả chi tiết hơn; đồng thời những công việc còn tồn tại và định hướng tương lai vẫn được lưu lại để tiếp tục xem xét.

Như vậy, Product Backlog của Vi Vu Việt vừa đóng vai trò lưu trữ các yêu cầu sản phẩm, vừa là tài liệu được cập nhật theo quá trình phát triển. Nội dung không chỉ phản ánh những gì nhóm đang thực hiện mà còn thể hiện những công việc cần tiếp tục hoàn thiện và những hạng mục được giữ lại cho các giai đoạn sau.

---

## 9. Vai trò và quy trình quản lý Backlog

Việc quản lý Product Backlog cần có sự phối hợp giữa Product Owner, nhóm phát triển và Scrum Master. Mỗi vai trò đảm nhiệm một phần công việc khác nhau, nhằm đảm bảo các yêu cầu được xác định, sắp xếp và triển khai theo đúng quy trình.

- **Product Owner (PO):** Xác định nội dung cần phát triển, sắp xếp thứ tự ưu tiên và làm rõ từng PBI để nhóm hiểu yêu cầu. PO cũng chịu trách nhiệm cập nhật Backlog khi xuất hiện yêu cầu mới hoặc có sự thay đổi. Trong tài liệu này, PO là người duy nhất quyết định thứ tự của cột “Ưu tiên”.

- **Nhóm phát triển (Developers):** Tiếp nhận các PBI được lựa chọn từ Product Backlog để đưa vào Sprint Backlog. Nhóm có trách nhiệm ước lượng, chia nhỏ công việc khi cần thiết và cập nhật trạng thái triển khai của từng hạng mục.

- **Scrum Master:** Hỗ trợ PO trong việc duy trì Product Backlog gọn gàng và đảm bảo các đặc điểm Dynamic, Prioritized, Detailed và Evolving được duy trì trong quá trình phát triển.

- **Nhịp cập nhật:** Product Backlog được rà soát trong các buổi Backlog Refinement giữa các Sprint. Đây là thời điểm nhóm làm rõ những PBI sắp được triển khai và điều chỉnh thứ tự ưu tiên khi cần thiết.

Quy trình này giúp việc quản lý Backlog được duy trì xuyên suốt thay vì chỉ thực hiện ở giai đoạn đầu dự án. Product Owner chịu trách nhiệm quản lý nội dung và thứ tự ưu tiên; Developers tập trung vào việc ước lượng và triển khai; Scrum Master hỗ trợ duy trì quy trình. Thông qua các buổi Backlog Refinement, những yêu cầu sắp được thực hiện tiếp tục được làm rõ để chuẩn bị cho quá trình lập kế hoạch Sprint.

---

## 10. Tóm tắt

Product Backlog của Vi Vu Việt gồm **71 PBI được phân chia thành 5 Epic**, bao phủ ba cổng giao diện dành cho hành khách, tài xế, nhà vận hành và hệ thống backend trung tâm. Các hạng mục được tổ chức theo nhóm nghiệp vụ, có mã định danh, User Story, mức ưu tiên, Story Point, trạng thái và minh chứng trong mã nguồn để phục vụ việc theo dõi và đánh giá quá trình triển khai.

Những nội dung cốt lõi của luồng nghiệp vụ đã có phần triển khai tương ứng trong mã nguồn. Ở phía hành khách, các chức năng bao gồm tìm kiếm chuyến, lựa chọn ghế, đặt chỗ và theo dõi thông tin chuyến đi. Ở phía tài xế, hệ thống hỗ trợ nhận chuyến, cập nhật trạng thái, theo dõi hành khách, xác nhận thu tiền và báo sự cố. Đối với nhà vận hành, các chức năng tập trung vào quản lý chuyến, đơn đặt, danh mục, khách hàng, tài xế, doanh thu và đối soát.

Bên cạnh những hạng mục đã được triển khai, tài liệu cũng ghi nhận các công việc còn tồn tại trong nhóm **nợ kỹ thuật** và những chức năng thuộc **định hướng phát triển tương lai**. Các nội dung như QR check-in, thông tin xe và tài xế trong đơn đặt, thanh toán trực tuyến, thông báo hành trình, đánh giá sau chuyến, ứng dụng mobile native và bản đồ thời gian thực được lưu lại trong Backlog để tiếp tục được xem xét và ưu tiên ở các Sprint sau.

Nhìn tổng thể, Product Backlog cung cấp cho nhóm một danh sách công việc có cấu trúc, thể hiện rõ những gì đã được triển khai, những gì còn cần hoàn thiện và những gì chưa nằm trong phạm vi hiện tại. Đây là cơ sở để Product Owner quản lý yêu cầu, nhóm phát triển lập kế hoạch Sprint và các bên liên quan theo dõi tiến độ xây dựng sản phẩm Vi Vu Việt.

> **Tài liệu liên quan:** `docs/product-vision.md` (tầm nhìn sản phẩm) và `docs/ARCHITECTURE.md` (kiến trúc và quy ước tổ chức mã nguồn).
