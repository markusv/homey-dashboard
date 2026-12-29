# Homey Dashboard

Vite + React dashboards for Homey (Stue `/`, Entre `/entre`, 2. etasje `/andre`). Express serves the production build and API routes.

For a structured map of routes, Homey helpers, weather, speakers, Insights, and reuse patterns, see [`docs/codebase-map.md`](docs/codebase-map.md).

Requires **Node.js LTS** via nvm (`.nvmrc` → `lts/*`, currently **^24.19.0** in `package.json` `engines`).

## Scripts

| Script                      | Purpose                                                                                |
| --------------------------- | -------------------------------------------------------------------------------------- |
| `npm start` / `npm run dev` | Vite (port 3000) + Express API (port 3080; `/api` proxied)                             |
| `npm run start:api`         | Express API only (port 3080)                                                           |
| `npm run build`             | Production build → `build/`                                                            |
| `npm run start:production`  | Express static + API (`PORT`, default 80; use `sudo` on the Pi if binding to 80)       |
| `npm test`                  | Vitest                                                                                 |
| `npm run lint`              | ESLint                                                                                 |
| `npm run format`            | Prettier                                                                               |
| `npm run verify`            | HTTP 200 checks for `/`, `/entre`, `/andre`, temperature API, and weather API          |
| `npm run deploy`            | From your Mac: pull/build on the living-room Pi, reboot both kiosk Pis (SSH keys only) |

## Environment

Browser (Vite) only exposes prefixed vars:

```
REACT_APP_HOMEY_TOKEN=...
# or
VITE_HOMEY_TOKEN=...
```

Server/API also accepts `HOMEY_TOKEN` (and the same `VITE_` / `REACT_APP_` names).

Optional: `HOMEY_ADDRESS` (default `http://192.168.68.80`), `PORT`.

Music Assistant favorites (playlists, radio, albums, artists, tracks, podcasts, and genres) are fetched by the server only:

```
MUSIC_ASSISTANT_URL=http://192.168.68.82:8095
MUSIC_ASSISTANT_TOKEN=...
```

Put both in the server `.env` on the Mac and on the Stue Pi. The token stays on the server.

## Verify after changes

```bash
npm run build
PORT=3080 npm run start:production &
VERIFY_BASE_URL=http://localhost:3080 npm run verify
```

Kiosk on the Pi (server + fullscreen Chromium):

```bash
./scripts/start.sh
```

## Deploy (Raspberry Pi)

Living-room Pi **192.168.68.91** (`pi`) runs the production server and the `/` kiosk on the official Raspberry Pi **7" touch v1 (800×480 landscape)**. Entre Pi **192.168.68.99** (`rpi`) only opens `/entre` in Chromium kiosk on a **13.1" touch screen (1920×1080)** — it does not run Node. The Entre start script launches Chromium on native Wayland (`--ozone-platform=wayland --kiosk --start-maximized`) and unsets `DISPLAY=:0` so the session does not fall back to XWayland.

`/andre` runs on the 2nd-floor hallway Pi **192.168.68.82** (`rpi`), a **Raspberry Pi 5** with the official **7" Touch Display 2 (720×1280 portrait)**. It only opens `http://192.168.68.91/andre` in fullscreen Chromium at boot (systemd `dashboard.service`, native Wayland, labwc window rule for fullscreen, no kiosk mode). `npm run deploy` reboots that Pi after the Stue server is back.

From your Mac, after the branch is on GitHub:

```bash
npm run deploy
```

The script uses **SSH keys only** (`BatchMode` — it will not ask for a password). One-time setup in your own terminal:

```bash
ssh-copy-id pi@192.168.68.91
ssh-copy-id rpi@192.168.68.99
```

On the main Pi, `git pull` should use a **passphrase-less read-only GitHub deploy key** (so deploy is not blocked by a key passphrase). The deploy script also forwards your Mac ssh-agent as a fallback.

See [`scripts/deploy.sh`](scripts/deploy.sh) and [`docs/codebase-map.md`](docs/codebase-map.md) (Production).
