# JEKETI RHYTHM — local reversed build

A runnable local copy of **JEKETI RHYTHM v1.0**, captured from the public page at
<https://jeketi-rhythm.web.id/game?v=1.0> on 16 Dec 2026.

**Git fork:** <https://github.com/qawitherev/jeketi-rhythm-test>. The fork's
`main` is the untouched upstream source; the runnable baseline is on the
[`local-starter`](https://github.com/qawitherev/jeketi-rhythm-test/tree/local-starter)
branch of the fork and as the local `local-starter` branch. See
[`docs/GIT_SETUP.md`](docs/GIT_SETUP.md) for remotes, branch layout and how to
start your own variant.

The game is a static, browser-only PWA written in plain JavaScript. There is no
WebAssembly, transport encryption layer, or packed/obfuscated bundle to unpack.
The original 17 scripts, 7 stylesheets, 94 charts, 94 OGG tracks, artwork and
fonts are preserved under `research/live/site`; `app/` is the safe, runnable
derivative.

![Main menu](docs/screenshots/main-menu.png)

## Run it

Requirements: Node.js 20 or newer. No `npm install` is needed for the game.

```bash
cd /Users/abdulqawi/Documents/jeketi-rythm-rea
npm start
```

Then open **<http://127.0.0.1:4173/game?v=1.0>**.

You can also double-click [`Start Game.command`](Start%20Game.command) in Finder.
Stop the server with `Ctrl+C`.

Useful variants:

```bash
node server.mjs --port 4174
# First-run downloader / service worker bypassed:
open "http://127.0.0.1:4173/game?v=1.0&nosw"
```

### First launch

1. Wait for **“Getting the game ready”** to finish. The page caches the starter
   files in the browser through its service worker (about 1–2 seconds locally).
2. Press the title-screen Play button, choose an oshi, and confirm it.
3. Rip open the free 5-card Starter Pack. Tap/Space works, or swipe across it.
   Use **Skip** when it appears to reveal every card, then **Collect**.
4. Dismiss the INFO notice and the 4,800-point gift; press ACCEPT.
5. In the song carousel press the play icon on a song, choose **YES**, then pick
   a center card and confirm. The first chart is **Ayo Senyumlah**.
6. Gameplay keys are **D / F / J / K** by default. **Esc** pauses; the pause
   dialog offers Resume, Restart and Exit. On touch devices the four lanes and
   the upper-left pause control are tap targets.

Progress, best scores, cards and settings are stored in browser `localStorage`.
For a completely fresh first-launch profile, open a private window or clear the
site data for `127.0.0.1:4173`.

## Verification

```bash
npm run verify       # static integrity checks, no browser needed
npm run test:e2e     # Playwright smoke test, starts its own server
```

Current results on this machine:

- `tests/static.mjs` — **PASS**: 347 referenced assets inventoried, 343 present
  and byte-identical in both captures, 4 upstream 404s documented; 94 songs,
  94 valid charts, 59,081 note events (22,509 hold notes); 111 JS files parse.
- `tests/e2e.mjs` — **PASS** on a new browser profile: service worker cache and
  first-run downloader; oshi selection; starter pack; popups; song selection;
  leaderboard snapshot; center pick; chart load; 14 timed PERFECT hits through
  the real keyboard listener; results (100.0% accuracy, best-score persistence);
  pause/resume/quit; options, daily, cards, shop and credits screens.
- The e2e run saw **zero page errors, zero failed responses, zero external
  network requests**. Screenshots land in `artifacts/e2e/`.

![Gameplay](docs/screenshots/gameplay.png)

What is intentionally **not** claimed:

- The browser test plays the opening phrase and then calls the game's
  `finishSong()` to reach results quickly. It does not wait through a full
  4–6 minute song.
- All 94 charts are parsed and all 94 audio files are present and hash-checked;
  only the first song is exercised in the browser smoke test.
- Online leaderboard submission/claim is deliberately disabled in this local
  copy (see below).

## Code graph (Graphify)

The `graphify` skill is installed globally, and a ready code-only graph lives in
`graphify-out/` (ignored by Git): **816 nodes, 1,581 edges, 42 communities**
across 25 source files, with zero LLM token cost. In a new session, start with
`graphify-out/GRAPH_REPORT.md` or `graphify query "…"` instead of reading every
source file. See [`docs/GRAPHIFY.md`](docs/GRAPHIFY.md) for scope and refresh
commands.

## What is in the workspace

| Path | Purpose |
|---|---|
| [`app/`](app) | Runnable derivative: captured game plus local-only patches |
| [`server.mjs`](server.mjs) | Zero-dependency static server; `/game`, byte ranges, `/api/time` |
| [`research/live/site/`](research/live/site) | Immutable capture of the public v1.0 page and assets |
| [`research/live/game.html`](research/live/game.html) | Original response body, before patches |
| [`research/LIVE_SHA256SUMS`](research/LIVE_SHA256SUMS) | SHA-256 of all 368 files in the immutable capture |
| [`research/asset-manifest.json`](research/asset-manifest.json) | Every referenced asset, SHA-256, size, failures |
| [`research/rea-analysis.json`](research/rea-analysis.json) | Full REA static application Evidence (82 MB) |
| [`research/rea-summary.json`](research/rea-summary.json) | Small digest of the REA evidence |
| [`docs/REVERSE_ENGINEERING.md`](docs/REVERSE_ENGINEERING.md) | Architecture, formulas, flow and extension notes |
| [`docs/HOW_TIMING_WAS_MADE.md`](docs/HOW_TIMING_WAS_MADE.md) | Evidence for the creator's chart-recording/editing workflow |
| [`docs/CHANGES_FROM_LIVE.md`](docs/CHANGES_FROM_LIVE.md) | Exact local-only differences from the live page |
| [`docs/GIT_SETUP.md`](docs/GIT_SETUP.md) | Fork URL, local branches, remotes and next-step workflow |
| [`docs/GRAPHIFY.md`](docs/GRAPHIFY.md) | Installed code-graph tooling, graph scope and query commands |
| [`tools/`](tools) | Asset inventory/fetch, font capture, and deterministic app builder |
| [`tests/`](tests) | Static and browser checks |

The source of truth for regenerating the running copy is:

```bash
npm run capture:list      # re-read code, write referenced asset paths
npm run capture:assets    # fetch only missing paths (network)
npm run capture:fonts     # fetch imported Latin Google Fonts (network)
npm run build:app         # rebuild app/ from research/live/site
```

## Local-only changes (safety / reproducibility)

The full detail is in [`docs/CHANGES_FROM_LIVE.md`](docs/CHANGES_FROM_LIVE.md).
In short:

- removed the author's Umami analytics loader;
- blanked the embedded live Supabase client so this copy cannot read or write
  the production leaderboard/gift backend (leaderboard snapshots still display);
- self-hosted the Google Fonts import and removed two dead @font-face references
  (the live host returns 404 for them);
- replaced the two already-broken images with the exact DOM fallback the live
  page itself renders on error;
- served `/api/time` from the local server (the app already treats localhost as
  an offline-safe clock source);
- added an `/index.html` entry point for the original web manifest.

The production service, analytics and leaderboard are not contacted by the
local build. Links on the Credits screen still open only when a person clicks
them.

## Credit and scope

The game, artwork, characters, songs and brand belong to their original
creators; the title page credits **@bnuratmaja**. This workspace is a technical
capture for local analysis and personal experimentation. A public release or
commercial reuse would require the relevant permissions and licenses. The local
safety patches are not a guarantee about any third-party rights.

The `reverse-engineer-anything` skill is documented in
[`docs/REA_SETUP.md`](docs/REA_SETUP.md), including the evidence run and its
limitations.
