import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { sentenceOrderData } from "./tests/browser/fixtures/sentence-order-data.mjs";
export default defineConfig({ plugins: [react(), { name: "sentence-order-fixture", configureServer(server) {
  server.middlewares.use("/sentence-order-data", (req, res) => {
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify(sentenceOrderData(new URL(req.url ?? "/", "http://localhost").searchParams.get("scenario") ?? "office")));
  });
} }] });
