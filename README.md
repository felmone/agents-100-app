# Agents 100 — kurs LangChain (PWA)

Grywalny kurs „Agenci AI z LangChain" — 100 questów, mapa wyprawy, XP i rangi,
interaktywne poradniki z kodem oraz mentor AI w każdej lekcji.
Aplikacja jest **PWA** (instalowalna, działa offline po pierwszym wczytaniu) i dopasowana
do telefonów — głównie iPhone 13 (obszary bezpieczne pod notch, brak gumkowania, ikona na ekran główny).

## Szybki start (dev)
```bash
npm install
npm run dev        # http://localhost:5173
```
W trybie dev service worker jest wyłączony (czysty HMR). Mentora obsługuje proxy serwera Vite —
klucz dodaj w `.env` (skopiuj `.env.example` → `.env`, wpisz `ANTHROPIC_API_KEY=...`, zrestartuj).

## Wersja PWA / produkcyjna (instalacja na telefon)
```bash
npm run build
npm start          # serwer Express na http://localhost:3000
```
Dopiero build ma aktywny service worker i pełny manifest — to jest instalowalna PWA.

- **iPhone 13 (Safari):** otwórz adres → Udostępnij → **Dodaj do ekranu początkowego**.
  Apka uruchamia się pełnoekranowo, z własną ikoną i tytułem „Agents 100".
- **Android/Chrome / desktop:** pojawi się przycisk instalacji w pasku adresu.

Najprościej wystawić to publicznie przez Railway (`railway up`, potem `railway domain`) —
instrukcja niżej. Zmienną `ANTHROPIC_API_KEY` ustaw w panelu/CLI dla mentora.

## Deploy na Railway
```bash
npm i -g @railway/cli
railway login
railway init
railway up
railway domain
railway variables set ANTHROPIC_API_KEY=sk-ant-...
```

## Gdzie zapisują się dane?
Postępy, notatki, poradniki, ustawienia i obrazki — w `localStorage` przeglądarki
(prefiks `agenci100:`). Rozmowy z mentorem również. To dane po stronie użytkownika.

## Struktura
```
server.js                produkcyjny serwer (Express): serwuje dist/ + /api/anthropic
vite.config.js           dev: build + proxy /api/anthropic dla mentora
public/manifest.webmanifest, sw.js, ikony   pliki PWA
index.html               głowa PWA (manifest, ikony, meta iOS, tytuł Agents 100)
src/main.jsx             montaż Reacta + rejestracja service workera (w produkcji)
src/App.jsx              cała aplikacja (gra + kurs 100 lekcji)
src/storage.js           window.storage oparty na localStorage
```
