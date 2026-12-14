# TESTS-AGENTS.MD — Vi Vu Việt (ViVuViet-frontend-user) — Cổng hành khách

> Tài liệu quy tắc **kiểm thử** cho repo này. Đọc kèm `AGENTS.md` (quy tắc code).
> Mọi quy tắc trong `AGENTS.md` vẫn áp dụng; file này chỉ bổ sung phần test.
> Folder `design/` là thiết kế tĩnh tham khảo — **không test, không import**
> (xem `AGENTS.md` §3).

Đối tượng repo: FE khách hàng (Next.js 16 App Router + React 19 + Tailwind v4 +
Zustand + axios + TanStack Query). Backend thật nằm ở `../ViVuViet-backend`.

---

## 0. Nguyên tắc vàng (BẮT BUỘC, đọc trước mọi thứ)

> Đây là phần quan trọng nhất. Vi phạm các nguyên tắc này = task test bị coi là
> chưa hoàn thành, dù CI xanh.

### 0.1. Test phải PHƠI BÀY điểm yếu, không phải để xanh (bug-first)

- Mục tiêu của test **không phải** là "chạy xanh cho vui", mà là **tìm ra bug,
  lỗ hổng logic, biên sai, luồng lỗi chưa xử lý**. Một suite test toàn happy
  path xanh 100% là một suite **vô dụng**.
- Mỗi feature/suite mới **phải** có tối thiểu các nhóm case sau (xem §6 checklist):
  1. **Happy path** — luồng đúng.
  2. **Error path** — API lỗi, mạng lỗi, 401/403, envelope code ≠ 0.
  3. **Boundary** — 0, 1, rỗng, max, vượt max, âm, `null`/`undefined`/`NaN`.
  4. **Dữ liệu xấu** — chuỗi lạ, khoảng trắng, unicode, dữ liệu thiếu trường.
  5. **Quyền / điều kiện tiên quyết** — guest vs CUSTOMER, thiếu token, sai role.
  6. **Đồng thời / vòng lặp** — double-submit, race refresh 401, retry.
- Nếu một case khiến code hiện tại **fail** → đó thường là **bug thật**. Ghi lại
  thành test hồi quy (regression) và xử lý theo §7, **tuyệt đối không** hạ
  assertion hay `.skip()` để né.
- Cấm các hành vi "green washing": xoá/`.skip`/`xit` case khó, nới lỏng
  `expect`, mock trả về đúng thứ test cần rồi test lại chính mock đó, test lại
  implementation (private/state nội bộ) thay vì hành vi.

### 0.2. Khi test FAIL: đọc CODE trước, phân xử ai sai

Thứ tự bắt buộc khi một test đỏ:

1. **Đọc lại code sản phẩm** liên quan (không sửa gì ngay). Xác định:
   - **Hợp đồng/mong đợi** là gì? (User Story + Acceptance Criteria ở
     `docs/user-stories/user-stories.md`, quy tắc `AGENTS.md`, kiểu dữ liệu,
     hành vi backend đã biết.)
   - **Code thực tế đang làm gì?**
2. **Kết luận ai sai:**
   - **CODE sai** → đây là bug. **Giữ nguyên test** làm bằng chứng + regression;
     (nếu trong phạm vi được phép) **sửa CODE** cho đúng hợp đồng. Ghi rõ bug
     vào mô tả test/PR.
   - **TEST sai** (giả định sai, assertion sai, đọc code đúng nhưng kỳ vọng
     lệch) → **sửa TEST** cho khớp hành vi đúng.
   - **Không rõ** → đọc thêm backend `../ViVuViet-backend` để chốt hợp đồng.
3. **Tuyệt đối không**: sửa code chỉ để test xanh; hay sửa test để hợp thức hoá
   một hành vi sai của code.

> Câu chốt: *"Sửa code hay sửa test, phải quyết định bằng việc ĐỌC code, không
> phải bằng việc muốn test xanh."*

### 0.3. Khác

- Tên test + mô tả + comment: **tiếng Việt** (theo `AGENTS.md` §2).
- 1 test = 1 hành vi. Tên test nói rõ *input → kết quả mong đợi*.
- Không phụ thuộc thứ tự chạy, không phụ thuộc mạng thật, không phụ thuộc giờ
  hệ thống (pin clock/TZ — xem §5.6).
- Test phải **chạy được offline** (mock ở tầng HTTP, không gọi backend thật
  trong unit/integration).

---

## 1. Phân cấp kiểm thử & 6 hạng mục bắt buộc

Sáu hạng mục dưới đây là **bắt buộc** trong mọi hạng mục công việc test. Không
viết lẫn lộn; mỗi thứ có chỗ đứng và template riêng (§5).

| # | Hạng mục | Bản chất | Ở đâu | Ai |
|---|---|---|---|---|
| 1 | **Test plan** | Kế hoạch test cho 1 feature/sprint: phạm vi, rủi ro, môi trường, tiêu chí vào/ra | `docs/testing/test-plan-<feature>.md` | Người phụ trách test |
| 2 | **Test scenario** | Kịch bản mức cao, 1 dòng/kịch bản, chưa chi tiết bước | Trong file test plan | — |
| 3 | **Functional test case** | Case chức năng chi tiết: bước + kết quả mong đợi, truy vết AC | Trong test plan / file `*.test.ts` | — |
| 4 | **UI test case** | Case giao diện: render, trạng thái, tương tác, responsive, a11y | `tests/e2e/*.spec.ts` (Playwright) + RTL | — |
| 5 | **Integration test case** | Case tích hợp: API ↔ interceptor ↔ store ↔ hook ↔ component | `src/**/*.test.ts(x)` với MSW | — |
| 6 | **Test data** | Dữ liệu/fixture/factory + ma trận biên | `src/test/fixtures/`, `tests/fixtures/` | — |

Quan hệ: **Test plan** chứa các **Test scenario**; mỗi scenario được triển khai
bằng một/nhiều **Functional / UI / Integration test case**; mọi case dùng
**Test data** dùng chung.

---

## 2. Stack kiểm thử & cấu hình

### 2.1. Bộ công cụ chuẩn (một lần cho repo)

Chưa có hạ tầng test trong repo. Chuẩn áp dụng:

| Việc | Công cụ |
|---|---|
| Test runner (unit/integration) | **Vitest** |
| Render component + hook | **@testing-library/react**, **@testing-library/user-event**, **@testing-library/jest-dom** |
| Môi trường DOM | **jsdom** |
| Mock HTTP (axios) | **MSW** (`msw/node`) |
| E2E/UI | **Playwright** (`@playwright/test`) — cũng dùng qua Playwright MCP |

Cài đặt (khi được phép thêm devDependencies):

```bash
npm i -D vitest @vitest/coverage-v8 jsdom \
  @testing-library/react @testing-library/user-event @testing-library/jest-dom \
  vite-tsconfig-paths msw @playwright/test
```

`package.json` scripts:

```json
{
  "test": "vitest run",
  "test:watch": "vitest",
  "test:coverage": "vitest run --coverage",
  "test:e2e": "playwright test",
  "typecheck": "tsc --noEmit"
}
```

### 2.2. `vitest.config.ts` (gợi ý chuẩn)

```ts
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import tsconfigPaths from "vite-tsconfig-paths";

export default defineConfig({
  plugins: [tsconfigPaths(), react()],
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["src/test/setup.ts"],
    include: ["src/**/*.test.{ts,tsx}"],
    exclude: ["design/**", "node_modules/**", ".next/**", "tests/e2e/**"],
    coverage: { provider: "v8", reporter: ["text", "html"] },
  },
});
```

- `src/test/setup.ts`: import `@testing-library/jest-dom`, khởi động MSW server
  (`beforeAll/afterEach/afterAll`), mock `next/navigation`
  (`useRouter/useSearchParams/usePathname`), `matchMedia`, `IntersectionObserver`
  (dùng bởi `src/hooks/use-reveal.ts`, `use-site-header.ts`), và pin
  `TZ=Asia/Ho_Chi_Minh`, `vi.setSystemTime`.
- **Không** import thật `next/navigation`, `next/image` hay `next/font` trong
  unit test — mock chúng. Đọc `node_modules/next/dist/docs/` nếu cần hành vi Next 16.

### 2.3. `playwright.config.ts` (gợi ý)

```ts
import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "tests/e2e",
  webServer: {
    command: "npm run dev -- -p 3100",
    url: "http://localhost:3100",
    reuseExistingServer: !process.env.CI,
  },
  use: { baseURL: "http://localhost:3100", trace: "on-first-retry" },
});
```

> Cả 3 FE mặc định chạy cổng 3000 — khi test song song nhiều cổng, **luôn** gán
> cổng riêng cho khách hàng (**3100**) để không đụng admin/tài xế.

---

## 3. Vị trí & đặt tên file test

- **Unit / integration**: đặt cạnh source, hậu tố `*.test.ts` / `*.test.tsx`,
  trong folder `__tests__/` cùng cấp (không dùng `_` prefix để tránh nhầm với
  folder riêng của route Next).
  - `src/app/(home)/_utils/__tests__/validators.test.ts`
  - `src/api/auth/__tests__/login.test.ts`
  - `src/global-states/__tests__/booking-form-store.test.ts`
- **E2E/UI**: `tests/e2e/<route>.spec.ts`.
- **Fixtures/factory**: `src/test/fixtures/*` (unit) và `tests/fixtures/*` (e2e).
- **Test plan**: `docs/testing/test-plan-<feature>.md`.
- File tạm trong `temp/` → chỉ xoá **từng file**, giữ folder (`AGENTS.md` §2.1).

---

## 4. Tầng ↔ loại test ↔ ví dụ thật trong repo

| Tầng | File tiêu biểu | Loại test | Công cụ |
|---|---|---|---|
| Tiện ích thuần | `src/app/(home)/_utils/validators.ts`, `.../ket-qua-tim-chuyen/_utils/{format,search-params,to-ride}.ts`, `src/app/chi-tiet-chuyen/_utils/{format,to-seat-layout}.ts`, `src/app/dang-ky/_utils/{register-validators,next-path}.ts`, `src/app/dat-cho-thanh-cong/_utils/format.ts` | Functional + Boundary | Vitest |
| Store (Zustand) | `src/global-states/*-store.ts` | Functional + Integration (SSR-safety) | Vitest |
| API client | `src/api/client/*`, `src/api/method.ts`, `src/api/types.ts` | Integration | Vitest + MSW |
| Interceptor | `src/api/interceptor.ts` | Integration (envelope, 401 refresh) | Vitest + MSW |
| Endpoint | `src/api/{auth,area,booking,trip}/api/*.ts` | Integration | Vitest + MSW |
| Hook react-query | `src/api/*/tanstack/*` | Integration | Vitest + RTL `renderHook` |
| Hook route | `src/app/*/_hooks/*` | Integration | Vitest + RTL |
| Component | `src/components/**`, `src/app/**/_components/*` | UI | RTL + Playwright |
| Luồng end-to-end | các route `src/app/*/page.tsx` | UI/E2E | Playwright |

---

## 5. Template từng hạng mục

### 5.1. Test plan (`docs/testing/test-plan-<feature>.md`)

```md
# Test plan — <Feature>
## 1. Mục tiêu & phạm vi            (in-scope / out-of-scope)
## 2. Tham chiếu                    (User Story ID, AC, AGENTS §, API)
## 3. Rủi ro & ưu tiên              (risk → mức → vì sao dễ vỡ)
## 4. Môi trường                    (repo, cổng dev, API_BASE_URL, tài khoản)
## 5. Chiến lược                    (unit %, integration, UI; cái gì KHÔNG test)
## 6. Test scenario                 (bảng §5.2)
## 7. Functional test case          (bảng §5.3)
## 8. UI test case                  (bảng §5.4)
## 9. Integration test case         (bảng §5.5)
## 10. Test data                    (tham chiếu §5.6)
## 11. Tiêu chí vào/ra (entry/exit) (điều kiện bắt đầu & "định nghĩa đạt")
## 12. Lệch đã biết / rủi ro còn lại
```

**Entry criteria**: code feature merge xong, `npm run lint` + `npx tsc --noEmit`
xanh, API/mock sẵn sàng. **Exit criteria**: 100% case P0/P1 pass, mọi case fail
đã ghi bug hoặc xác nhận "code đúng", coverage tầng thuần ≥ mục tiêu §9.

### 5.2. Test scenario (mức cao)

| ID | Scenario | Actor | Ưu tiên | AC tham chiếu | Loại case |
|---|---|---|---|---|---|
| SC-01 | Tìm chuyến với điểm đi/đến hợp lệ | Guest | P0 | AC-F1 | Functional+UI |
| SC-02 | Chặn tìm chuyến khi điểm đi = điểm đến | Guest | P1 | AC-F2 | Functional |
| SC-03 | Giữ ghế khi chưa đăng nhập | Guest | P0 | AC-A1 | UI+Integration |

### 5.3. Functional test case

| ID | Bước | Dữ liệu | Kết quả mong đợi | Truy vết |
|---|---|---|---|---|
| TC-01 | Gọi `validateBooking({origin:'',dest:'X',date:...})` | rỗng | trả `{field:'origin', message:'Vui lòng nhập điểm đi.'}` | validators.ts |
| TC-02 | ... | | | |

### 5.4. UI test case

| ID | Element / màn | Trạng thái cần phủ | Hành động | Kết quả mong đợi | A11y/Responsive |
|---|---|---|---|---|---|
| UI-01 | Form đặt xe (`(home)/_components`) | default, loading, lỗi field | chọn điểm đi/đến/ngày, submit | điều hướng sang `/ket-qua-tim-chuyen?...` | focus ô lỗi; 320px không tràn |
| UI-02 | Sơ đồ ghế (`chi-tiet-chuyen`) | ghế trống/đã đặt/chọn | click ghế | ghế đổi trạng thái, giá cập nhật | bàn phím chọn được ghế |

Mọi UI case phải phủ: (a) default/empty/loading/error/rỗng-dữ-liệu, (b) trạng
thái tương tác (disabled, focus, chọn), (c) responsive tối thiểu 320 / 768 /
1280, (d) ngữ nghĩa a11y (role/label/`alt`, dùng `getByRole`/`getByLabelText`).

### 5.5. Integration test case

| ID | Đường đi | Giả lập | Kết quả mong đợi |
|---|---|---|---|
| IT-01 | `loginAPI` → envelope `{code:0,wsResponse:{...}}` | MSW 200 | trả đúng `wsResponse`, lưu token vào `STORAGE_KEYS` |
| IT-02 | gọi endpoint khi 401 lần đầu, refresh OK | MSW 401 rồi 200 | tự gắn token mới, retry đúng 1 lần |
| IT-03 | refresh thất bại | MSW 401 + refresh 401 | xoá token + `clearSession()`, ném `ApiError(INVALID_TOKEN,401)` |

### 5.6. Test data

- **Fixture**: dữ liệu tĩnh mẫu — đặt ở `src/test/fixtures/`, ví dụ
  `areas.ts` (có bản ghi trùng tên ở nhiều cấp `city/province/district/ward` để
  test ưu tiên của `findArea`), `trips.ts`, `seats.ts`.
- **Factory**: hàm tạo nhanh bản ghi có override —
  `makeTrip({ status: 'CANCELLED' })`, `makeBooking({ date: '' })`.
- **Ma trận biên** (bắt buộc cho mọi tham số đầu vào):

| Loại | Giá trị phải thử |
|---|---|
| Chuỗi | `""`, `"   "`, unicode/emoji, rất dài, XSS-like `<script>` |
| Số | `0`, `1`, `-1`, `NaN`, `Infinity`, `Number.MAX_SAFE_INTEGER` |
| Ngày | hôm nay, hôm qua, tương lai xa, chuỗi rác `"abc"`, rỗng |
| Danh sách | `undefined`, `null`, `[]`, 1 phần tử, trùng lặp |
| Token/phiên | thiếu, hết hạn, sai role, token còn nhưng refresh chết |

- **Thời gian**: pin `TZ=Asia/Ho_Chi_Minh` + `vi.setSystemTime(new Date("2026-01-15T02:00:00+07:00"))`
  cho mọi test liên quan `todayISO/tomorrowISO/validators` (tránh flaky theo giờ máy).

---

## 6. Danh mục điểm yếu cần khai thác (theo code thật)

> Đây là "bản đồ bug": với mỗi mục, viết test cố tình tấn công vào nó. Nếu test
> đỏ → nghi vấn bug thật → §7.

**Tiện ích thuần**
- `(home)/_utils/validators.ts` — `validateBooking`: điểm đi/đến chỉ toàn khoảng
  trắng; so sánh `origin === destination` **không phân biệt hoa thường** nhưng có
  xử lý dấu tiếng Việt chưa? (thử `"Hà Nội"` vs `" hà nội "`); ngày hôm qua/hôm
  nay; chuỗi ngày sai định dạng → `Number.isNaN`.
- `ket-qua-tim-chuyen/_utils/search-params.ts` — `findArea`: danh mục có trùng
  tên thành phố/tỉnh/huyện (ưu tiên `city`); `undefined`/`[]`; tên rỗng; khác
  hoa thường; `tomorrowISO` qua ranh giới tháng/năm.
- `chi-tiet-chuyen/_utils/to-seat-layout.ts` — ghế trùng toạ độ, lưới lệch, ghế
  khuyết; tầng/ghế rỗng; mã ghế cột 0 (`A00`) phải bị bỏ, không đặt nhầm vào ô
  lối đi (BUG-CUS-18).
- `dang-ky/_utils/register-validators.ts` + `next-path.ts` — email/sđt/mật khẩu
  biên; độ dài mật khẩu đo trên giá trị thật gửi lên, không trim (BUG-CUS-20);
  `next-path` chống open-redirect (`//evil.com`, `http://evil.com`).
- `_utils/format.ts` các route — định dạng VND (làm tròn, dấu phân cách), giờ.

**Store (`src/global-states/*-store.ts`)**
- SSR-safety: tạo store **không** đọc `window`/`localStorage` lúc khởi tạo.
- `session-store.hydrate` chỉ chạy trong `useEffect`, validate hồ sơ hỏng.
- `booking-form-store`: validate + clear lỗi; `startSearch()` trả field lỗi đúng
  (`origin/destination/date`); double-submit không tạo 2 đơn; **tìm chuyến mới
  phải `resetFilters()` của `search-filters-store`** (BUG-CUS-16).
- `search-filters-store`, `trips-store`, `booking-detail-store`: giữ nguyên dữ
  liệu khi refetch lỗi; reset đúng lúc; `goToPage` kẹp biên ≥ 1 (BUG-CUS-19).

**Dọn dữ liệu phiên (PII) — bắt buộc khi logout/đổi tài khoản**
- Đăng xuất phải dọn **mọi** nơi giữ dữ liệu phiên: `profile-store`,
  `trips-store`, `booking-detail-store` (`reset()`) **và cache react-query**
  (`getQueryClient().clear()` / key gắn id user) — gom trong `resetSessionStores`
  (`src/global-states/reset-stores.ts`). Thiếu bất kỳ nơi nào ⇒ lộ tên/SĐT/địa
  chỉ/mã đặt chỗ sang guest hoặc tài khoản kế tiếp (BUG-CUS-09/10/14/15).
- Guard hydrate theo **danh tính tài khoản** (`ownerId`), không chỉ `savedAt > 0`,
  để tài khoản mới không nhận dữ liệu tài khoản cũ (BUG-CUS-09).
- `booking-detail-store.cancelFlow` (rời màn) phải xoá `values`/`selectedSeats`.
- Store dữ liệu phiên phải **có `reset()`** và phải được gọi khi phiên kết thúc;
  test phải dựng tình huống "store/cache còn dữ liệu user A → logout → user B".

**Guard điều hướng**
- `use-guest-guard`/`GuestGuard` (màn auth) và `use-require-auth`/`RequireAuth`
  (màn CUSTOMER: `/chuyen-cua-toi`, `/ho-so`, `/dat-cho-thanh-cong`): chờ `ready`
  rồi mới quyết định; guest vào màn CUSTOMER ⇒ `replace` sang
  `/dang-nhap?next=<path+query hiện tại>` (BUG-CUS-11).
- Form auth (`login-store`/`register-store`): sau submit thành công phải giữ
  `loading` **tới khi điều hướng xong** và có guard re-entrancy để chặn
  double-submit trong khoảng chờ (BUG-CUS-13).

**Lớp API**
- `api/interceptor.ts` — envelope có `code`: `0` → unwrap `wsResponse`; khác `0`
  → `ApiError(code,message)`; body **không** có `code` → trả nguyên (raw).
  Nhánh 401: chỉ refresh khi có `_retry === false` **và** có `refreshToken` trong
  storage; refresh fail → xoá 2 token + `clearSession()`; **không được** refresh
  vô hạn (guard `_retry`), **không** refresh khi thiếu refresh token. **401 khi
  thiếu refresh token (hoặc đã retry mà vẫn 401) phải xoá token + `clearSession()`**
  để không kẹt UI "đang đăng nhập" với token chết (BUG-CUS-17).
- `api/client/base.ts` — `API_BASE_URL` đọc env; chỉ nơi đây đọc
  `process.env`; `CLIENT_CONFIG` timeout 15s.
- Endpoint: mọi hàm phải có hậu tố `API`, body bọc `wrapRequest`, chọn đúng
  `authApi`/`noAuthApi`, **không** đọc envelope thủ công.

**Hook / component**
- `use-guest-guard`, `components/auth/guest-guard.tsx` — guest thao tác cần đăng
  nhập → điều hướng đăng nhập, giữ ý định quay lại; CUSTOMER vào được.
- Form đăng nhập/đăng ký/đặt chỗ — trạng thái loading chặn double-submit, hiển
  thị `ApiError.message`, focus ô lỗi.

---

## 7. Quy trình khi test FAIL (bắt buộc theo §0.2)

```
Test đỏ
  │
  ├─(1) ĐỌC LẠI CODE sản phẩm liên quan (không sửa)
  │
  ├─(2) Đối chiếu HỢP ĐỒNG: User Story/AC, AGENTS.md, type, backend ../ViVuViet-backend
  │
  ├─(3) CODE sai?  ── có ──▶ ĐÓ LÀ BUG
  │                             • Giữ nguyên test (bằng chứng + regression)
  │                             • Sửa CODE cho đúng hợp đồng (nếu trong phạm vi)
  │                             • Ghi bug: file:line, input, kết quả thực vs mong đợi
  │
  └─(3) TEST sai?  ── có ──▶ SỬA TEST cho khớp hành vi ĐÚNG
                              (assertion, fixture, mock — không nới lỏng để né)

CẤM: sửa code chỉ để test xanh; sửa test để hợp thức hoá hành vi sai; .skip() để né.
```

Sau khi chốt: chạy lại `npm run test`, `npm run lint`, `npx tsc --noEmit`.

---

## 8. Anti-patterns (tuyệt đối tránh)

| Anti-pattern | Vì sao sai |
|---|---|
| Chỉ test happy path | Không phát hiện bug, CI xanh vô nghĩa |
| Mock trả về đúng cái sẽ assert rồi assert lại | Test đang test chính mock, không test code |
| Assert theo implementation nội bộ (private state, số lần gọi nội bộ) | Vỡ khi refactor dù hành vi đúng |
| `expect(x).toBeTruthy()` cho mọi thứ | Không kiểm chứng giá trị thật |
| Bọc `try/catch` nuốt lỗi trong test | Che giấu fail |
| Phụ thuộc `Date.now()`, giờ máy, mạng thật, thứ tự chạy | Flaky |
| `.skip`/`.todo` case khó | Né bug |
| Test lại `design/` hoặc code không thuộc `src/` | Sai phạm vi |

---

## 9. Lệnh chạy & Definition of Done

Chạy tối thiểu trước khi kết thúc task test:

```bash
npm run test          # unit + integration
npm run test:e2e      # UI/E2E (Playwright) khi có UI thay đổi
npm run lint
npx tsc --noEmit
```

**Definition of Done của một task test:**
- [ ] Có Test plan với đủ 6 hạng mục §1 cho feature phạm vi.
- [ ] Mỗi tầng §4 có test tương ứng; tầng thuần (utils/store) có boundary/error.
- [ ] Có ít nhất 1 case mỗi nhóm trong §0.1 (happy/error/boundary/xấu/quyền/đồng thời).
- [ ] Mọi test đỏ đã phân xử theo §7 (bug → ghi + sửa code; hoặc sửa test).
- [ ] Không còn `.skip`/`.todo` che bug; không nới lỏng assertion.
- [ ] `npm run test`, `npm run lint`, `npx tsc --noEmit` xanh.

---

## 10. Ánh xạ route/domain → suite test

| Route (`src/app/`) | Miền test | Suite đề xuất |
|---|---|---|
| `(home)/` | Tìm chuyến, form đặt xe, FAQ, ngày | `validators.test.ts`, `(home)/_components/*.test.tsx`, e2e `home.spec.ts` |
| `ket-qua-tim-chuyen/` | Kết quả tìm, lọc/sắp xếp, map ride | `_utils/*.test.ts`, e2e `ket-qua.spec.ts` |
| `chi-tiet-chuyen/` | Chi tiết, sơ đồ ghế, giữ ghế | `to-seat-layout.test.ts`, e2e `chi-tiet.spec.ts` |
| `dat-cho-thanh-cong/` | Xác nhận đặt chỗ | e2e `dat-cho.spec.ts` |
| `chuyen-cua-toi/` | Danh sách chuyến của tôi, hủy | e2e `chuyen-cua-toi.spec.ts` |
| `ho-so/` | Hồ sơ khách | `profile-store.test.ts`, e2e `ho-so.spec.ts` |
| `dang-nhap/` | Đăng nhập | `login-store.test.ts`, `auth/*.test.ts`, e2e `dang-nhap.spec.ts` |
| `dang-ky/` | Đăng ký | `register-validators.test.ts`, e2e `dang-ky.spec.ts` |
| `src/api/**` | Envelope, 401, endpoints | `interceptor.test.ts`, `*/api/__tests__/*.test.ts` |
| `src/global-states/**` | Store | `__tests__/*-store.test.ts` |

---

## 11. Môi trường & tài khoản test

- **Backend**: `../ViVuViet-backend`, mặc định `http://localhost:8080/api/v1`
  (qua `API_BASE_URL`; chỉ đọc ở `src/api/client/base.ts`).
- **FE khách**: dev cổng **3100** khi test song song (tránh đụng admin 3200 / tài
  xế 3300).
- **Unit/integration**: không cần backend thật — MSW chặn ở tầng HTTP.
- **E2E**: cần backend + seed chạy; với hành vi cần tài khoản, dùng tài khoản
  khách đã đăng ký (nếu chưa có, tạo qua luồng `dang-ky`). Không hardcode mật
  khẩu thật vào test — đọc từ env test (`.env.test`, không commit bí mật).
- **Dữ liệu nhạy cảm**: không log token/`ApiError` chứa PII; dùng fixture giả.
