# Agenci·100 — kurs LangChain

Grywalny kurs „Agenci AI z LangChain" — 100 questów, mapa wyprawy, XP i rangi,
interaktywne poradniki z kodem linijka po linijce oraz mentor AI w każdej lekcji.
Projekt jest gotowy pod **Railway** (produkcyjny serwer Express) i pod lokalny dev (Vite).

---

## 🚂 Deploy na Railway (CLI — najszybciej)

```bash
npm i -g @railway/cli     # jednorazowo
railway login             # otworzy przeglądarkę
railway init              # utwórz projekt (nadaj nazwę)
railway up                # zbuduje i wdroży TEN folder
railway domain            # wygeneruj publiczny URL (up sam nie wystawia serwisu)
```

Railway wykryje Node, uruchomi `npm install` → `npm run build` → `npm start` (serwer z `server.js`).
Po `railway domain` dostajesz adres typu `https://agenci-100-production.up.railway.app`.

### Mentor AI (opcjonalnie)
Mentor korzysta z API Anthropic — reszta gry działa bez klucza.

```bash
railway variables set ANTHROPIC_API_KEY=sk-ant-...
```

Ustawienie zmiennej wyzwala redeploy. Klucz czyta wyłącznie serwer — **nie trafia do przeglądarki**.
Klucz zdobędziesz na https://console.anthropic.com (Settings → API Keys).

### Alternatywa: dashboard + GitHub
1. Wypchnij projekt do repo na GitHub.
2. https://railway.app → **New Project → Deploy from GitHub repo**.
3. W zakładce **Variables** dodaj `ANTHROPIC_API_KEY` (opcjonalnie, dla mentora).
4. W ustawieniach serwisu kliknij **Generate Domain**.

---

## 💻 Lokalnie (dev)

```bash
npm install
npm run dev        # http://localhost:5173 (otworzy się samo)
```

W trybie dev mentora obsługuje proxy w serwerze Vite. Klucz dodaj w `.env`
(skopiuj `.env.example` → `.env`, wklej `ANTHROPIC_API_KEY=...`, zrestartuj serwer).

Podgląd produkcyjnego builda lokalnie:
```bash
npm run build && npm start   # serwer Express na http://localhost:3000
```

---

## Gdzie zapisują się dane?
- **Postępy, notatki, poradniki, ustawienia, podmienione obrazki** — w `localStorage`
  przeglądarki (prefiks `agenci100:`). To dane po stronie użytkownika, nie na serwerze.
- **Rozmowy z mentorem** — również w `localStorage`, osobno per lekcja.

## Struktura
```
server.js           produkcyjny serwer (Express): serwuje dist/ + /api/anthropic
vite.config.js      dev: build + proxy /api/anthropic dla mentora
railway.json        builder + komenda startowa dla Railway
index.html          punkt wejścia
src/main.jsx        montaż Reacta
src/App.jsx         cała aplikacja (gra + kurs 100 lekcji)
src/storage.js      window.storage oparty na localStorage
.env.example        wzór pliku z kluczem API (dla dev)
```
