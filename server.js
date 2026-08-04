// Produkcyjny serwer dla Railway: serwuje zbudowaną apkę z dist/
// i wystawia /api/anthropic dla mentora (klucz z ANTHROPIC_API_KEY, po stronie serwera).
import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3000;
const KEY = process.env.ANTHROPIC_API_KEY || "";

app.use(express.json({ limit: "2mb" }));

app.post("/api/anthropic", async (req, res) => {
  if (!KEY) {
    return res.json({ error: { message: "Brak ANTHROPIC_API_KEY w zmiennych Railway — mentor nie odpowie. Dodaj zmienną i zredeployuj." } });
  }
  try {
    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "content-type": "application/json", "x-api-key": KEY, "anthropic-version": "2023-06-01" },
      body: JSON.stringify(req.body),
    });
    res.status(r.status).type("application/json").send(await r.text());
  } catch (e) {
    res.json({ error: { message: "Proxy nie połączył się z Anthropic: " + e.message } });
  }
});

// statyczne pliki + fallback SPA
app.use(express.static(path.join(__dirname, "dist")));
app.get("*", (_req, res) => res.sendFile(path.join(__dirname, "dist", "index.html")));

app.listen(PORT, () => console.log("Agenci·100 działa na porcie " + PORT));
