import express from "express";
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.join(__dirname, "dist");
const app = express();
const PORT = process.env.PORT || 3000;
const KEY = process.env.ANTHROPIC_API_KEY || "";

if (!fs.existsSync(distDir)) {
  console.error("BŁĄD: folder dist/ nie istnieje. Uruchom 'npm run build' przed 'npm start'.");
  console.error("Na Railway dodaj buildCommand do railway.json lub postinstall do package.json.");
  process.exit(1);
}

app.use(express.json({ limit: "2mb" }));

app.post("/api/anthropic", async (req, res) => {
  if (!KEY) {
    return res.json({ error: { message: "Brak ANTHROPIC_API_KEY — mentor nie odpowie. Dodaj zmienną i zredeployuj." } });
  }
  try {
    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "content-type": "application/json", "x-api-key": KEY, "anthropic-version": "2023-06-01" },
      body: JSON.stringify(req.body),
    });
    res.status(r.status).type("application/json").send(await r.text());
  } catch (e) {
    res.json({ error: { message: "Proxy: " + e.message } });
  }
});

app.use(express.static(distDir));
app.get("*", (_req, res) => res.sendFile(path.join(distDir, "index.html")));

app.listen(PORT, () => console.log(`Agents 100 działa na porcie ${PORT}`));
