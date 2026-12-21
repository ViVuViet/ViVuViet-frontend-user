import type { NextConfig } from "next";

/*
 * Security headers cơ bản (F-18): giảm thiểu rủi ro khi token lưu
 * localStorage. CSP mức cơ bản không thêm trong v4 vì Next cần inline
 * script cho hydration; ghi residual risk trong docs/ARCHITECTURE.md.
 * Lưu ý: `output: "export"` phục vụ file tĩnh — header cần cấu hình thêm
 * ở hosting (xem docs/BUILD.md); cấu hình dưới dùng khi chạy `next start`.
 */
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
];

const nextConfig: NextConfig = {
  output: "export",
  images: { unoptimized: true },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: securityHeaders,
      },
    ];
  },
};

export default nextConfig;
