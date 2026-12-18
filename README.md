# Zentry Gaming Web

**Interactive Awwwards-inspired gaming portfolio & Full HD Game Discovery Hub.**

A cinematic, GSAP-driven gaming landing page layered with a real Full HD game discovery vault, a centered Game Dossier theater modal, and a persistent personal watchlist. Built with React, Vite, Tailwind CSS, GSAP ScrollTrigger, and the RAWG Video Games Database API.

`React` · `Vite` · `Tailwind CSS` · `GSAP (ScrollTrigger)` · `RAWG API`

---

## Live Screenshots

### Hero — REDEFINE / GAMING

![Zentry Gaming Web hero section with navbar and REDEFINE / GAMING typography](docs/screenshots/hero.png)

### Game Vault — Full HD RAWG Discovery Grid

![Game Vault full HD 16:9 game grid with search, genre pills, sorting and pagination](docs/screenshots/game-vault.png)

### Game Dossier — Centered Theater Modal with Screenshot Gallery

![Centered Game Dossier modal with Full HD screenshots, arrow gallery, Metacritic score and metadata](docs/screenshots/game-modal.png)

### Personal Watchlist — Vault Slide-Over Drawer

![Vault watchlist slide-over drawer showing saved games persisted in localStorage](docs/screenshots/vault-drawer.png)

---

## Key Features

- **Cinematic Hero & Motion System** — Trapezoid scroll-morph hero, animated **Cinema Mode** video playback, and custom cursor interactions powered by GSAP.
- **Full Zentry Landing Experience** — Pin-expanding About section, Features Bento grid, Story, RealmGallery, and Contact sections with the original Zentry typography and Navbar.
- **Game Vault (`#vault`)** — Powered by the **RAWG Video Games Database API**:
  - 900K+ game catalog with crisp Full HD 16:9 artwork
  - Debounced search, genre filter pills, four sort modes, and "Load More" pagination
  - 15-minute `sessionStorage` cache to keep repeat browsing instant
- **Centered Game Dossier Modal** — Immersive theater-style detail view with:
  - Full HD screenshot gallery with sleek `‹` / `›` arrow buttons and keyboard (`←` / `→`) navigation
  - Metacritic score, rating, release date, publishers, genres, platforms, and description
  - Save / remove from watchlist in one click
- **Personal Watchlist (`VaultDrawer`)** — Slide-over drawer that persists saved games in `localStorage` across reloads.
- **Bonus: IGDB Upcoming Hype Feed** — Optional top-rated and upcoming hyped game feeds served through a secure `/api/igdb` serverless proxy; API credentials stay on the server and never reach the client bundle.

---

## Tech Stack

| Layer | Tools |
| --- | --- |
| UI | React, Tailwind CSS, React Icons |
| Build & Lint | Vite, Oxlint |
| Motion | GSAP + ScrollTrigger |
| Data | RAWG Video Games Database API, optional IGDB proxy (Twitch OAuth) |
| Storage | `sessionStorage` (15-min API cache), `localStorage` (watchlist) |

---

## Project Structure

```text
.
├── docs/
│   └── screenshots/          # Real 1440×900 captures shown above
├── my-app/
│   ├── api/
│   │   └── igdb.js           # Serverless IGDB proxy (optional feed)
│   ├── src/
│   │   ├── components/       # Hero, Navbar, GameVault, GameDetailModal, VaultDrawer…
│   │   ├── hooks/            # useVault persistence
│   │   ├── services/         # rawgApi, igdbApi
│   │   └── utils/
│   ├── .env.example
│   └── vite.config.js
└── README.md
```

---

## Local Setup

```bash
cd my-app
npm install
cp .env.example .env
```

Open `.env` and add your RAWG API key (free at [rawg.io/apidocs](https://rawg.io/apidocs)):

```env
VITE_RAWG_API_KEY=your_rawg_api_key_here
```

Then start the dev server:

```bash
npm run dev
```

Open **http://localhost:5173/** and scroll to `#vault`.

> **Windows PowerShell:** use `Copy-Item .env.example .env` instead of `cp`.

### Optional — Enable IGDB Top Rated / Upcoming feeds

Add your Twitch application credentials to `my-app/.env`:

```env
IGDB_CLIENT_ID=your_igdb_client_id_here
IGDB_CLIENT_SECRET=your_igdb_client_secret_here
```

These are read only by the server-side `/api/igdb` proxy (Vite dev middleware + Vercel serverless function) and are never bundled into the client.

### Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite dev server |
| `npm run build` | Production build to `dist/` |
| `npm run preview` | Preview the production build |
| `npm run lint` | Lint with Oxlint |

---

## Security Notes

- `.env` is git-ignored and never committed; `.env.example` contains placeholders only.
- API keys are never printed, logged, or shipped in the production bundle.
- `VITE_RAWG_API_KEY` is read by the client for direct RAWG requests; IGDB credentials remain server-side only.

---

## Attribution

Game data and artwork powered by RAWG (https://rawg.io/).

Top-rated / upcoming feeds powered by IGDB (https://www.igdb.com/).

---

## Author

**Vishal Kumar**

- GitHub: [@codewithvishuuu](https://github.com/codewithvishuuu)
