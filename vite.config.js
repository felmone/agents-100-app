import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

function readBody(req) {
  return new Promise((resolve) => {
    let data = "";
    req.on("data", (c) => (data += c));
    req.on("end", () => resolve(data));
  });
}

// Proxy dla mentora: przyjmuje POST /api/anthropic, dokłada klucz i przekazuje do Anthropic.
// Dzięki temu klucz nie trafia do przeglądarki, a wywołanie nie jest blokowane przez CORS.
function anthropicProxy(apiKey) {
  const handler = async (req, res, next) => {
    if (req.url !== "/api/anthropic" || req.method !== "POST") return next();
    const send = (status, obj) => {
      res.statusCode = status;
      res.setHeader("content-type", "application/json");
      res.end(typeof obj === "string" ? obj : JSON.stringify(obj));
    };
    const body = await readBody(req);
    if (!apiKey) {
      return send(200, { error: { message: "Brak ANTHROPIC_API_KEY w pliku .env — mentor nie odpowie. Dodaj klucz i uruchom serwer ponownie." } });
    }
    try {
      const r = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-api-key": apiKey,
          "anthropic-version": "2023-06-01",
        },
        body,
      });
      send(r.status, await r.text());
    } catch (e) {
      send(200, { error: { message: "Proxy nie połączył się z Anthropic: " + e.message } });
    }
  };
  return {
    name: "anthropic-proxy",
    configureServer(server) { server.middlewares.use(handler); },
    configurePreviewServer(server) { server.middlewares.use(handler); },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const apiKey = env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_API_KEY || "";
  return {
    plugins: [react(), anthropicProxy(apiKey)],
    server: { port: 5173, open: true },
    preview: { port: 4173 },
  };
});
