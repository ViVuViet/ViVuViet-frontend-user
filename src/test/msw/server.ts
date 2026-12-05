import { setupServer } from "msw/node";

/* MSW server dùng chung; test tự thêm handler bằng server.use(). */
export const server = setupServer();