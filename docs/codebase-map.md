# Homey dashboard — codebase map

Last updated: 2027-01-01. Prefer reading this file over broad codebase exploration when adding dashboards or Homey features.

## Stack

- Vite + React 19.3 + `react-router-dom` 7
- Express serves `build/` + `/api` (SPA catch-all `*`)
- `homey-api` (local Homey at `HOMEY_ADDRESS`, default `http://192.168.68.80`)
- Shoelace 2.20.1 (dark theme)
- Node `^24.19.0` via nvm (`.nvmrc` → `lts/*`)

## Routes (client)

Registered in `src/index.js`:

| Path     | Page                        | Notes                                                                                                                                                               |
| -------- | --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/`      | `src/pages/Stue/Stue.jsx`   | Living room landscape — official Pi 7" touch v1, **800×480**                                                                                                        |
| `/entre` | `src/pages/Entre/Entre.jsx` | Entrance — 13.1" touch **1920×1080**; Entur board (iframe fallback)                                                                                                 |
| `/andre` | `src/pages/Andre/Andre.jsx` | 2nd floor hallway. Target kiosk: **Raspberry Pi 5** + official **7" Touch Display 2**, **720×1280** portrait. Component folders + `hooks/` / `helpers/` / `common/` |

New SPA routes: add to `src/index.js` + `scripts/verify.js` (+ `.cursor/rules/verify-http.mdc`). Express already serves all paths via catch-all.

## Config / IDs

| Location                             | Contents                                                                                                                         |
| ------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------- |
| `src/constants.js`                   | Shared device/flow IDs (1st floor, Roborock…)                                                                                    |
| `src/pages/Stue/constants.js`        | `STUE_MOODS`                                                                                                                     |
| `src/pages/Entre/constants.js`       | `ENTRE_MOODS`                                                                                                                    |
| `src/pages/Andre/rooms.constants.js` | Data-driven 2nd-floor rooms                                                                                                      |
| `src/server/rooms.js`                | Temperature Insights room → device (e.g. loft)                                                                                   |
| Env                                  | `VITE_HOMEY_TOKEN` / `REACT_APP_HOMEY_TOKEN` / `HOMEY_TOKEN`; server also uses `MUSIC_ASSISTANT_URL` and `MUSIC_ASSISTANT_TOKEN` |

## Homey (client)

| File                                                          | Role                                                                                                                                                                                   |
| ------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/helpers/getHomey.js`                                     | Local HomeyAPI singleton                                                                                                                                                               |
| `src/helpers/useGetDevices.js`                                | `devices.getDevices()` once                                                                                                                                                            |
| `src/components/Devices/helpers/useGetDevice.js`              | Single device by id                                                                                                                                                                    |
| `src/components/Devices/helpers/useMakeCapabilityInstance.js` | Live capability updates                                                                                                                                                                |
| `src/components/Devices/helpers/updateCapabolityOnDevice.js`  | Optimistic local patch                                                                                                                                                                 |
| `src/components/Devices/helpers/hasCapability.js`             | Capability check                                                                                                                                                                       |
| Setting values                                                | `homeyApi.devices.setCapabilityValue({ deviceId, capabilityId, value })`. Hue color sends `light_mode`, `light_hue` and `light_saturation` in parallel so null hue/sat can initialize. |
| `src/helpers/useGetFlows.js`                                  | Flows + advanced flows                                                                                                                                                                 |
| `src/components/Flows/helpers/triggerFlow.js`                 | `triggerFlow` → advanced fallback                                                                                                                                                      |
| `src/helpers/useGetLogicVariable.js` / `setLogicVariable`     | Logic variables                                                                                                                                                                        |

Zones: used on `/andre` via `room.homeyZoneId` + device `zone`. Stue/Entre use hard-coded device IDs.

## Homey (server)

| File                                 | Role                                                                              |
| ------------------------------------ | --------------------------------------------------------------------------------- |
| `src/server/homeyClient.js`          | Server HomeyAPI                                                                   |
| `src/server/insights.js`             | `bucketHourlyPoints`                                                              |
| `src/server/routes/temperature.js`   | Insights temperature                                                              |
| `src/server/routes/weather.js`       | MET Norway forecast cache                                                         |
| `src/server/routes/briefing.js`      | Proxy to HomeOS briefings                                                         |
| `src/server/routes/music.js`         | Music Assistant favorites, playlist tracks, speaker queue, and live speaker state |
| `src/server/musicAssistantSocket.js` | Music Assistant websocket: player/queue events and transport commands             |

### Briefings (HomeOS)

Stue `/` shows **Lys av** at the end of Stemninger, then **Morgendagen** and **Ukeplan** (`BriefingButtons`). The column scrolls when the buttons do not fit the 800×480 screen. A tap opens `BriefingFocus` in the focus panel and keeps it open until close. Switching briefing clears the body back to **Henter…** until the new text arrives. The button label and the focus heading share a view transition (`briefing-share-title`), same idea as the speaker name. Each non-empty line is its own paragraph with space between them. Emoji render as Twemoji images so the Pi kiosk does not need a system emoji font. Paired `**` in a line render as bold.

- Dashboard: `GET /api/read/briefing/evening` and `GET /api/read/briefing/next-week` → `{ text }`
- HomeOS (`HOMEOS_URL`, default `https://127.0.0.1:3000`; a host:port is read as https): `GET /api/briefings/evening` and `GET /api/briefings/next-week`
- The dashboard accepts the private LAN certificate from HomeOS. Set `HOMEOS_URL` on the Stue Pi to the machine that runs HomeOS.

### Music Assistant speakers

Dashboards talk to Music Assistant directly. Homey is not used for speaker list, now playing, transport, volume, shuffle, repeat, favorites playback, or queue. The Express server holds one websocket to `ws://…:8095/ws` with `MUSIC_ASSISTANT_TOKEN`, keeps the six dashboard players in memory, and pushes snapshots to the browser with `GET /api/read/music/speakers/events` (SSE). `GET /api/read/music/speakers` returns the same snapshot. Transport and play commands go to `POST /api/music/speakers/command` (`play`, `pause`, `play_pause`, `next`, `previous`, `shuffle`, `repeat`, `volume`, `play_media`) and the server forwards them on the websocket. Repeat cycles `off` → `all` → `one`. Player ids are Music Assistant `player_id`s in `SPEAKER_LIST_ORDER`.

### Music Assistant favorites

Stue and `/andre` speaker libraries show Music Assistant favorites: playlists, radio, albums, artists, tracks, podcasts, and genres. The browser calls `GET /api/read/music/favorites`. The Stue Express server posts each `music/<type>s/library_items` command with `{ favorite: true }` to Music Assistant (`MUSIC_ASSISTANT_URL`, default `http://192.168.68.82:8095`) using `MUSIC_ASSISTANT_TOKEN`. Both belong in the server `.env` on the Mac and on the Stue Pi. The token is not sent to the browser. Covers use the item’s public image URL, or Music Assistant `/imageproxy/<proxy_id>` when the image is local. A tap plays the item with `player_queues/play_media` on the selected player. The list is cached for 5 minutes.

`/andre` playlist detail calls `GET /api/read/music/playlist-tracks?id=&provider=` (`provider` defaults to `library`). The server posts `music/playlists/playlist_tracks` and returns `{ tracks }` with name, artist, duration, cover, and uri. Tracks are cached for 5 minutes.

The `/andre` player shows the active playlist under Favoritter when Music Assistant `player_queues/get` has a playlist source. If the queue has leftover tracks and no playlist source, the server infers the favorite playlist that covers the queue. `GET /api/read/music/queue?deviceId=` uses the Music Assistant player id as the queue id, and returns the playlist tracks when a playlist is playing. Otherwise it falls back to `player_queues/items` (pages of 500, max 2000). The playback list is cached for 10 seconds. A tap on a playlist track starts that playlist from the track with `play_media` and `start_item`. A tap on a queue-only row posts `POST /api/music/queue/play` with the Music Assistant `queue_item_id` (or the queue position) and the server calls `player_queues/play_index` over the websocket.

### Temperature API

- `GET /api/read/temperature/:room` — mapped rooms in `src/server/rooms.js` (e.g. `loft`)
- `GET /api/read/temperature/device/:deviceId?range=day|week|month` — Insights by device (`last24Hours` / `last7Days` / `last31Days`)
- `GET /api/read/insights/device/:deviceId?capability=measure_co2&range=day|week|month` — generic Insights by capability

Response shape: `{ current, points, unit, range, … }`.

## Weather (MET / “Yr”)

- Server: `GET /api/read/weather` → MET Locationforecast compact (lat/lon in route), 1h cache
- Client: `getWeather` → `useFetchForecast` (hourly refresh)
- UI: `Weather`, `WeatherLarge`, `ForecastDay`, `ForecastItem`
- Day slots: `getForecastItemsForDay` (4 points/day; past hours mostly absent from MET)
- Icons: `public/dashboardAssets/weatherIcons/{symbol_code}.svg`
- Full-screen overlay: `WeatherOverlay` on `/` and `/entre` only — CSS rain/snow/sleet drops (one element per drop, GPU `transform` + staggered `animation-delay`) scaled from MET `next_1_hours.details.precipitation_amount` + symbol; daytime `clearsky`/`fair`/`partlycloudy` sun glow; fades on tap (`pointer-events: none`). `/andre` does not mount it: the animated drops sit over the portrait kiosk and hitch the horizontal weather swipe on the Pi 5
- `/andre` uses horizontal `WeatherStrip`: remaining hours today + all MET days (4 points/day, swipe row). The track is moved with `translate3d` (`useWeatherStripSwipe`), not overflow scroll, and day names are not `position: sticky`. Both of those made Chromium repaint the strip on every swipe on the Pi 5. The weather card itself has no `backdrop-filter`. Other `/andre` cards keep the glass blur.

## Public transport (Entre)

- UI: `DeparturesBoard` on `/entre` via Entur Journey Planner (`GET /api/read/departures`)
- Fallback: Ruter iframe kept behind `USE_ENTUR_DEPARTURES` in `src/pages/Entre/constants.js`
- Westbound only: Alna quay `NSR:Quay:641` (rail), Risløkka quay `NSR:Quay:10861` (metro)
- Situations: amber `!` on the affected row; tap opens a popover (touch kiosk — do not rely on hover)
- Docs: `.cursor/rules/entur.mdc` → https://developer.entur.no/llms.txt

## Speakers

| Implementation              | Path                                       | Notes                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| --------------------------- | ------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **All speakers** (Stue `/`) | `src/components/Devices/Speakers/*`        | Shows the six Music Assistant players in `SPEAKER_LIST_ORDER`. The Stue tile uses a local copy of the Homey Sonos speaker outline. Live state comes from `/api/read/music/speakers` and the SSE stream. While Kjøkken is playing, Stue keeps that player in the focus panel (see Roborock for the shared activity rule). Overlay: list (cover + left-bleed blur) → player → library in one `FocusedElement` shell. React 19 `<ViewTransition>` + `addTransitionType` for forward/back slides; shared-element morph of speaker name (row → title) and album art both ways. List stays mounted (parked) while the player is open so reverse morphs reuse the same decoded cover. List cover `src` is passed into `SonosFocus` as `initialCoverUrl`. Music Assistant names. No grouping. Music Assistant library is favorite playlists, radio, albums, artists, tracks, podcasts, and genres from `GET /api/read/music/favorites`. Prefetch starts when the speakers overlay opens; a fresh fetch is skipped for 5 minutes after a successful one. Last list is also in `localStorage`. Library uses React `Suspense` + `FavoritesSkeleton` (same 100px tile grid). |
| **Player**                  | `src/components/Devices/Sonos/*`           | Shared `SonosFocus` on `/` + `/andre` for a Music Assistant player. The folder and component names are leftover from Sonos. Until the speaker snapshot exists, prev/play/next render disabled. Container query: two columns in landscape overlay (Stue 800×480); stacked in portrait (`/andre`). `deviceId` is the Music Assistant player id. `embedded` + `onBackClick` / `onShowLibrary`. The Favoritter button shows only when `onShowLibrary` is passed (Stue overlay and `/andre` Music Assistant rooms).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| **AudioPro**                | `src/components/Devices/AudioProSpeaker/*` | Flow-driven fallback when device lacks `speaker_playing` (not used on Stue list)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |

## Vacuum / Roborock

- Stue/Entre: room-picker flows in `RoborockFocus` / Entre card; shared `VacuumIcon` glyph on the device row
- Stue focus (`be.functor.roborock`): column of room buttons. The scene reads `is_cleaning`, `pause_clean`, `dock`, `battery_charging_state`, and `measure_battery`. Cleaning keeps a half-size robot photo still and scrolls a large floor grid under it; the docked scene is an S8 MaxV Ultra station photo. While the robot is driving (cleaning or returning), the Stue focus panel stays on Roborock until it stops. The same rule keeps the Kjøkken player open while Music Assistant reports it playing; whichever activity started last wins (`pickStueActivity`). Charging pulses two rings while the battery is under 100%. At 100% Homey still reports `charging`, and the dock stays still with no rings. “Til dock” calls `cancel_and_dock`, only shows while the robot is out, and is the first button. The button column scrolls on touch when the buttons do not fit. Animations are `transform` / `opacity` only so they stay on the Pi 4 compositor
- `/andre`: start only via `clean_full` (or `onoff`) on configured `vacuumDeviceId`
- Unused alternate: `useToggleRoborockClean`

## Lights

- Stue/Entre: mostly mood **flows**, not direct light UI
- `/andre`: auto-discover lights by zone (`primaryLightDeviceId` for status/dim/color display; `excludedLightDeviceIds`; `includeChildZoneLights` for nested Homey zones). Nanoleaf lights are detected by `wled_*` capabilities. Rooms with both ceiling lights and Nanoleaf show **Taklys** and **Nanoleaf** separately on the overview card, and **Alt lys**, **Taklys**, and **Nanoleaf** on the Rom tab. Each color-capable light card has a color dot; one shared **Farge** box at the bottom sets the selected group. Color commands send hue and saturation together. Setting a Nanoleaf color also switches the effect to Fast. `lightsOnOffOnly` hides the dim slider on the Rom tab (Kontor).
- `/andre` room cards: lights/blinds auto; speaker/vacuum/fan via device ids; flows only when `flows[].showOnRoomCard: true` (all flows still in Handlinger)
- `/andre` Handlinger: no card chrome; equal-size icon+label actions without circle background (Taklys/Nanoleaf split when both exist), optional `fanDeviceId` toggle (spinning icon when on), blinds, flows, vacuum
- `/andre` heat pump: optional `heatPumpDeviceId` in room detail — circular setpoint dial, heating/cooling/off, fan semicircle (display only), Auto and Powerful (Daikin OneCTA)
- `/andre` Klima: inne/ute/døgn tiles; optional `heaterDeviceId` Mill panelovn with the same setpoint dial (Homey needs `individual_control` before `target_temperature` can be set); optional `floorHeatDeviceId` gulvvarme with the same dial as the heat pump. Airthings detail also shows støy, trykk and lys. Homey capability values on the overview and in the room stay live, including later setpoint and sensor changes.
- `/andre` overview: `overviewActions` under room grid (e.g. Kveldskos, Støvsug)
- `/andre` room detail: bottom tabs **Rom** (default), **Klima**, and **Musikk** when the room has `speakerDeviceId`. Active tab uses the room accent color and a soft glow on the bottom edge of the tab bar. Tabs stay mounted in React `Activity` while the room is open, so state is restored when switching back; leaving the room unmounts `RoomDetail` and drops that state. Each tab’s `ViewTransition` sits inside its `Activity`, so showing or hiding a tab still plays the slide animation. Klima and Musikk show live values already on the overview immediately, and size-matched skeletons for Insights, queue, and other missing data. Adrian and Fabian use their room speakers. Hovedsoverom currently uses the Music Assistant player **Hovedbad**. Room photo and accent from `roomThemes`. Opening a room from the overview uses the same slide transition as the tabs; Back slides the other way. Musikk opens the player when a track is loaded, otherwise Favorites. Favorites are the mixed Music Assistant list (playlists, radio, and other playable types). A playlist opens a track list; radio and other non-playlist favorites play immediately. The player stays fixed; the active playlist (or queue fallback) under Favoritter is the part that scrolls.

## Blinds / rullegardiner

- Homey capability: `windowcoverings_set` (0 = ned, 1 = opp)
- `/andre`: auto-discover by zone (`isBlindDevice`, `getRoomBlinds`, optional `excludedBlindDeviceIds`); Opp/Ned in Handlinger + room cards (`useLiveRoomBlinds`)
- Flow icons `sun-shades` / `blinds` / `rullegardin` / `gardin` / `solskjerming` render custom `BlindIcon` (not a Shoelace name)
- Existing Stue markise UI: `components/Devices/Markise/` (hard-coded device id)

## Temperature UI

- Stue focus: heat pump indoor/outdoor (`FocusTemperature`)
- Entre: outdoor from 2nd-floor heat pump id in `src/constants.js`
- `/andre`: live `measure_temperature` + Insights chart in room detail
- `/andre` air quality: Airthings Wave thresholds; same sensor + metrics on room card and detail; AirGlimpse-style overall score in detail
- Insights: `GET /api/read/insights/device/:deviceId?capability=…&range=day|week|month`; room detail combines temp + CO₂ in one dual-axis chart

## UI patterns

- Shoelace: `sl-theme-dark`, `SlButton`, `<sl-icon>`, CDN `setBasePath`
- Shared layout CSS: `src/App.css` (Stue columns)
- Entre cards: `src/pages/Entre/components/Card/*`
- Entre clock: `src/pages/Entre/Clock/` above Stemninger (same date format as `/andre`)
- Focus overlay: `FocusedElement`
- Large displays: `@media (min-width: 1900px)` is the Entre 13.1" kiosk (1920×1080)
- `/andre`: touch-first, no hover reliance, portrait CSS in `Andre.css` (RPi 5 + 7" Touch Display 2, 720×1280)

## Production (Raspberry Pi)

The agent must not ask for SSH/sudo passwords; deploy is key-based and run by the user (`npm run deploy`). That script reboots **Stue, Entre, and the 2nd-floor hallway Pi**.

| Device              | Address                                     | Screen                                                              | Role                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| ------------------- | ------------------------------------------- | ------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Stue (main)         | `192.168.68.91` (`pi`)                      | Official Raspberry Pi 7" touch **v1**, **800×480** landscape        | Express serves `build/` + `/api` on port 80; Chromium kiosk on `/`. Repo: `/home/pi/Projects/homey-dashboard`. systemd: `dashboard.service` (starts `scripts/start.sh`)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| Entre               | `192.168.68.99` (`rpi`), Raspberry Pi **4** | 13.1" touch, **1920×1080**                                          | Chromium kiosk on `http://192.168.68.91/entre` only — no Node server. systemd `dashboard.service` runs `~/Projects/startBrowserOnStartup.sh`: wait for Wayfire, panel, and `/entre`, then native Wayland (`--ozone-platform=wayland`, unset `DISPLAY=:0`), session D-Bus, dedicated profile, `--kiosk --start-maximized`. Wayfire 0.7.5; HDMI-A-1 transform 180. `DISPLAY=:0` from the unit forces XWayland.                                                                                                                                                                                                                                                                                                                        |
| Andre (gang 2. etg) | `192.168.68.82` (`rpi`), Raspberry Pi **5** | Official Raspberry Pi **7" Touch Display 2**, **720×1280** portrait | Chromium on `http://192.168.68.91/andre` only — no Node server. `~/.config/labwc/autostart` runs `~/Projects/startBrowserOnStartup.sh`: wait for labwc, panel, portal, and `/andre`, then native Wayland (`--ozone-platform=wayland`, no `DISPLAY=:0`), session D-Bus, dedicated profile, `--start-maximized` (no `--kiosk`). Fullscreen comes from a labwc window rule in `~/.config/labwc/rc.xml` (`identifier="chromium*"`, `ToggleFullscreen` on first map). Chromium `--start-fullscreen` is a later toggle and can undo that rule, so the start script does not pass it. systemd `dashboard.service` sees `INVOCATION_ID` and waits. XWayland ignores fullscreen on labwc. `scripts/deploy.sh` reboots it after Stue is back. |

Deploy from a Mac on the same LAN (`scripts/deploy.sh`):

1. Push the branch to GitHub (the Pi only pulls `origin`).
2. SSH key auth to all three Pis (`BatchMode` — no password prompt).
3. On the main Pi: `git pull`, `npm install`, `npm run build`.
4. Reboot the main Pi; wait until SSH and HTTP 200 on `/`.
5. Run `VERIFY_BASE_URL=http://192.168.68.91 npm run verify`.
6. Reboot the entre Pi so its kiosk reloads `/entre`, then the 2nd-floor Pi so Chromium reloads `/andre`.

One-time SSH keys (run locally, never commit keys or paste passwords into chat): `ssh-copy-id pi@192.168.68.91`, `ssh-copy-id rpi@192.168.68.99`, and `ssh-copy-id rpi@192.168.68.82`. Reboot needs passwordless `sudo /sbin/reboot` on each Pi.

## Adding a dashboard / room

1. Prefer data-driven config (see `src/pages/Andre/rooms.constants.js`) — avoid `if (room.id === '…')`.
2. Reuse Homey helpers, weather hooks, Sonos/AudioPro, `triggerFlow`, Insights API.
3. Register route + verify endpoint.
4. Run `npm run lint`, `npm run format`; after substantial work: build + `npm run verify`.

## Homey zones (2. etasje parent)

Parent zone id: `b840a982-a3a7-4513-9d96-902d81128f5c` (“2 Etg”). Child rooms used by `/andre` are listed in `src/pages/Andre/rooms.constants.js` with live Homey IDs.
