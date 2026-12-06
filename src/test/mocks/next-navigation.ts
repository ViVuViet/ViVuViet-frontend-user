import { vi } from "vitest";

/* Mock next/navigation cho unit/UI test: không import router thật của Next. */
export const push = vi.fn();
export const replace = vi.fn();
export const refresh = vi.fn();
export const back = vi.fn();
export const prefetch = vi.fn();

export function useRouter() {
  return { push, replace, refresh, back, prefetch };
}

export function useSearchParams() {
  return new URLSearchParams();
}

export function usePathname() {
  return "/";
}

export function useParams() {
  return {};
}

export function redirect() {
  return undefined;
}

export function notFound(): never {
  throw new Error("notFound");
}