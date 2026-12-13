import "@testing-library/jest-dom/vitest";
import { afterAll, afterEach, beforeAll, beforeEach, vi } from "vitest";
import { cleanup } from "@testing-library/react";

import { server } from "./msw/server";

/* Nạp interceptor axios (envelope + refresh 401) trước mọi test. */
import "@/api/client";

process.env.TZ = "Asia/Ho_Chi_Minh";

beforeAll(() => server.listen({ onUnhandledRequest: "error" }));

afterEach(() => {
  cleanup();
  server.resetHandlers();
  window.localStorage.clear();
  document.body.style.overflow = "";
});

afterAll(() => server.close());

/* jsdom chưa có matchMedia — cần cho các hook responsive/theme.
 * Cài lại trước mỗi test: `restoreMocks` sẽ reset implementation của vi.fn. */
function installMatchMedia() {
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    value: (query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }),
  });
}

installMatchMedia();
beforeEach(installMatchMedia);

class ObserverMock {
  observe = vi.fn();
  unobserve = vi.fn();
  disconnect = vi.fn();
  takeRecords = vi.fn(() => []);
}

Object.defineProperty(window, "IntersectionObserver", {
  writable: true,
  value: ObserverMock,
});
Object.defineProperty(globalThis, "IntersectionObserver", {
  writable: true,
  value: ObserverMock,
});
Object.defineProperty(window, "ResizeObserver", {
  writable: true,
  value: ObserverMock,
});
Object.defineProperty(globalThis, "ResizeObserver", {
  writable: true,
  value: ObserverMock,
});

Object.defineProperty(window, "scrollTo", { writable: true, value: vi.fn() });
Object.defineProperty(Element.prototype, "scrollIntoView", {
  writable: true,
  value: vi.fn(),
});