import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "VITE_");
  if (!env.VITE_HOUSE_API_BASE_URL)
    throw new Error(
      "Missing VITE_HOUSE_API_BASE_URL. Copy .env.example to .env and set the hosted house API base URL.",
    );
  const proxy = {
    "/api/house": {
      target: env.VITE_HOUSE_API_BASE_URL,
      changeOrigin: true,
      rewrite: (path) => path.replace(/^\/api\/house/, ""),
      proxyTimeout: 120000,
      timeout: 125000,
      configure(server) {
        server.on("error", (error, request, response) => {
          if (
            response &&
            !response.headersSent &&
            typeof response.writeHead === "function"
          ) {
            response.writeHead(error.code === "ETIMEDOUT" ? 504 : 502, {
              "Content-Type": "application/json",
            });
            response.end(
              JSON.stringify({
                error:
                  "The hosted house service is unavailable or timed out. Please retry.",
              }),
            );
          }
        });
      },
    },
  };
  return {
    plugins: [react()],
    server: { port: 5173, proxy },
    preview: { port: 4173, proxy },
  };
});
