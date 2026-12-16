# JEKETI RHYTHM v1.0 — reverse-engineering notes

Captured on 16 Dec 2026 from
<https://jeketi-rhythm.web.id/game?v=1.0>. This document describes the original
code and the local runnable derivative. Unless noted otherwise, line links point
at the runnable copy in `app/`; cite `research/live/site/` for the exact
unaltered capture (the local delta is in [`CHANGES_FROM_LIVE.md`](CHANGES_FROM_LIVE.md)).

## 1. Executive summary

- **Target type:** client-only, serverless rhythm game/PWA. Plain minified-free
  browser JavaScript, DOM UI plus two Canvas 2D playfield canvases.
- **No native code, no WebAssembly, no source map, no bundled framework, no
  encrypted payload.** Every chart is a readable JavaScript file assigning
  `window.CHART_DATA`.
- **Content:** 94 songs, 94 charts, 59,081 note events (22,509 hold notes),
  94 OGG audio files, 56 distinct cover images, and 200 regular collectible
  cards (40 members × 5 tiers), plus 32 special/trainee guest definitions.
- **Runtime dependencies:** a browser with Canvas 2D + Web Audio + Cache API /
  service worker for the optional PWA caching. There are no npm runtime packages.
- **Persistence:** `localStorage` for progress/options/bests, Indexed/local
  storage for cards and daily state, and Cache Storage for media.
- **Production network surface:** page assets, `/api/time` (and
  `/cdn-cgi/trace` fallback), Supabase for leaderboard gifts, Umami analytics,
  and a version poll. The local build removes analytics and disables the
  Supabase client.

REA's static analysis parsed **111 JavaScript files / 582,629 AST nodes / 0
parse failures**. Evidence ID:
`ev_d643b39dd2ce9eb9935aab6320d3df8c3f146b23d37c2a45f279b9da48cfe277`
(see [`REA_SETUP.md`](REA_SETUP.md)).

## 2. Files and load order

`game.html` is the original page; `app/game.html` is the locally patched copy.
The root scripts are classic scripts (no `type="module"`, no imports), loaded in
this exact order by an inline `document.write` loop:

| # | File | Role |
|---:|---|---|
| 1 | [clock.js](../app/clock.js) | Trusted time anchor, WIB day keys and local fallback |
| 2 | [songs.js](../app/songs.js) | `window.SONGS` catalog (94 entries) |
| 3 | [sfx.js](../app/sfx.js) | Procedural Web Audio UI/card/pack sound effects |
| 4 | [points.js](../app/points.js) | `jeketi.points` wallet; result rewards and spend |
| 5 | [cards.js](../app/cards.js) | 200-card collection, giving, combining, selling, viewer |
| 6 | [treasure.js](../app/treasure.js) | Per-song “chest note” hunt and card rewards |
| 7 | [packs.js](../app/packs.js) | Pack odds/rolls, starter pack, pack reveal UI |
| 8 | [shop.js](../app/shop.js) | Pack shop, oshi selection, auto lineup + score bonuses |
| 9 | [daily.js](../app/daily.js) | Check-in calendar, daily missions, featured song |
| 10 | [credits.js](../app/credits.js) | Credits overlay + outbound creator links |
| 11 | [game.js](../app/game.js) | Menus, chart/audio load, timing, input, canvas, scoring, results, options |
| 12 | [leaderboard.js](../app/leaderboard.js) | Static per-song leaderboard snapshots; local online client disabled |
| 13 | [gifts.js](../app/gifts.js) | One-time welcome point gift and optional network claim |
| 14 | [updater.js](../app/updater.js) | Polls `version.js`, reloads when newer version is safe |
| 15 | [downloader.js](../app/downloader.js) | First-run and idle Cache Storage priming |

`version.js` is loaded in the `<head>` before the CSS/scripts and defines
`window.GAME_VERSION = '1.0'`. CSS: `style.css`, `cards.css`, `treasure.css`,
`packs.css`, `shop.css`, `daily.css`, `credits.css`. `sw.js` is registered on
`load` with `?v=<GAME_VERSION>` unless the URL contains `nosw`.

### Boot and screen flow

1. Inline viewport logic applies a `width=1920` meta on coarse pointers in
   landscape; otherwise a normal device-width viewport.
2. The DOM starts on `#main-menu-screen`; `#menu-screen`, `#cards-screen` and
   `#game` start hidden. `game.js` creates most overlays dynamically: pause,
   game over, results, options, confirm, judgement, countdown, etc.
3. Modules register themselves on `window`: `TT`, `SFX`, `Points`, `Cards`,
   `Treasure`, `Packs`, `Shop`, `Daily`, `Leaderboard`; `game.js` calls
   `buildMenu()` and `showMainMenu()` at the end of its top-level script.
4. **Title → song select:** `#play-btn` calls `showSongSelect()` and
   `Packs.onFirstPlay()`. The first play may open the oshi selector, the starter
   pack and a one-time gift notice.
5. **Song select → confirm → game:** a song-card play button calls
   `beginSong(song)` → `askPlay(song)` → `#confirm-play`. `YES` calls
   `proceedSong()`; if the squad bar is shown and cards are eligible,
   `Shop.openLineup()` intercepts with the **PICK THE CENTER** dialog before
   continuing.
6. **Start song:** `startSong()` runs `loadChartFor(song)` and
   `loadSongAudio(song)` in parallel, then `startPlayback()`.
   `startPlayback()` shows a 2 s intro (1 s lanes + 1 s HUD), waits for the audio
   to be ready, runs a 3-2-1 countdown at 1 s steps, starts the audio and enters
   `playing`.
7. **End:** `music.ended` or `finishSong()` (also used by game-over debug/test)
   saves the best score, runs treasure/points/daily hooks and shows results.
   `Play Again` calls `startPlayback()` again; `Exit` returns to song select.

Relevant code: start flow in
[game.js:1094–1223](../app/game.js#L1094-L1223), intro/countdown in
[game.js:4959–5078](../app/game.js#L4959-L5078), main playback in
[game.js:5152–5254](../app/game.js#L5152-L5254).

The mode variable (local to the top-level script) moves through:
`idle`, `starting`, `countdown`, `playing`, `paused`, `resuming`,
`gameover`. `showResults()` returns to `idle`. Pause freezes `frozenTime` and
pauses audio; resume counts down 2.4 s, seeks the audio when needed, and resumes.

## 3. Song and chart format

`songs.js` sets `window.SONGS` to a plain array. Required fields for every entry
are `id`, `title`, `artist`, `team`, `audio`, `chart`, `cover`. Observed optional
fields include `slots`, `only`, `guest`, `duet`, `fx`, `theme`, `volume`, and
named `petal*`/`coldMist`/`noteJump`/`words` flags. `only` narrows the regular
members allowed for a song; `guest` pulls special cards in; `slots` sets the
lineup size; `words` localizes one special song (Trisha Miaw).

Each `charts/<id>.js` is simply:

```js
window.CHART_DATA = [
  { time: 1755, lane: 3 },
  { time: 2584, lane: 1, duration: 320 }
];
```

- `time`: milliseconds from the start of the audio.
- `lane`: integer 0–3, left to right.
- `duration`: optional ms > 0; present means a hold note.

`buildQueue()` validates finite `time`, integer `lane` 0–3, normalizes duration,
sorts by time and builds four per-lane queues. `loadChartFile()` injects a
`<script>` (appending `?v=1.0`), reads `window.CHART_DATA`, and memoizes the
promise. See [game.js:1019–1092](../app/game.js#L1019-L1092) and
[game.js:4644–4666](../app/game.js#L4644-L4666).

Inventory verified by `tests/static.mjs`:

- **94 songs**, **94 charts**, **94 audio files**, **56 distinct covers**.
- **59,081 note events**, of which **22,509** have a positive duration.
- Most note-dense chart: `bagai_cinta_pertama` with **889** notes.

The full song list is data in `songs.js`; you can add a song by adding an object
there plus its three files. No engine registry needs editing.

## 4. Rhythm engine

### Input

- Default keyboard lanes: **D, F, J, K** (`KeyD`, `KeyF`, `KeyJ`, `KeyK`).
- Keys can be rebound in Options; `Escape`, `Tab`, `Enter`, Left and Right are
  reserved and duplicates are rejected/swap-resolved.
- Touch: charts are played with 4 screen lanes; `findLaneFromPoint()` projects
  the x coordinate through the perspective lane geometry. The corner pause
  control has an expanded 44 px hit zone.
- The `keydown` path maps by `event.code`; repeat keydowns are ignored. A keyup
  ends a hold.

See [game.js:168–208](../app/game.js#L168-L208),
[game.js:5256–5307](../app/game.js#L5256-L5307),
[game.js:5992–6036](../app/game.js#L5992-L6036).

### Timing

- Default note speed: **4.0**; range 0–10 in 0.5 steps. At speed 10, “extra”
  speed 0–10 is unlocked.
- Approach time: `round(10000 / (2 + 1.6 * speed))` ms. Default ≈ **1,190 ms**;
  speed 10 ≈ 556 ms.
- Hit windows, symmetric around the note time:

  | Judgement | Absolute error |
  |---|---:|
  | PERFECT | ≤ 40 ms |
  | GREAT | ≤ 80 ms |
  | GOOD | ≤ 130 ms |
  | BAD | ≤ 200 ms |
  | MISS | note passes 200 ms unhit |

- `getSongTime()` anchors to `music.currentTime` and smooths with a
  performance-clock prediction. It snaps on large error, corrects small error
  slowly, and applies the audio offset (`getSongTime()` returns
  `smoothT - OPT.offset` when audio is active). If audio fails, it falls back to
  a pure wall clock.
- The game can wait for an audio play promise; if `play()` rejects it uses the
  wall-clock fallback.

See [game.js:168–180](../app/game.js#L168-L180),
[game.js:346–393](../app/game.js#L346-L393).

### Judgement, score, life, grade

- Tap values: PERFECT 100, GREAT 70, GOOD 40, BAD 0. Combo increments on every
  judged tap including BAD. BAD costs 0 points but does **not** add a MISS or
  reduce life.
- Hold head receives the same judgement value. While held, every 100 ms gives
  15 points; completion adds +50 and one combo. Releasing earlier than
  `end - 100 ms` breaks the hold as a MISS.
- Score pipeline: `addScore(points)` applies the song-level lineup multiplier
  (`scoreMult`) and normalization `scoreNorm`. `scoreNorm` is
  `500000 / perfectRunTotal()`, so a no-bonus all-perfect run lands at 500,000
  before card multipliers. The “perfect” maximum includes all hold ticks and
  the +50 hold endings.
- Accuracy is `clamp(Σ stat × weight / judgedCount)` with weights
  PERFECT 1, GREAT 0.9, GOOD 0.8, BAD 0, MISS **-10**. BAD counts in the
  denominator; MISS subtracts. (The clamp is `[0,1]`.)
- Life/misses: `missLimit = 30`. A real MISS increments `missCount`, resets
  combo and reduces the life bar; reaching 30 shows GAME OVER. Every 30
  PERFECTs after a miss heals one miss (`PERFECTS_PER_HEAL`). BAD does not
  reduce life.
- Grade thresholds (both accuracy and score must pass):

  | Grade | Score | Accuracy | Extra |
  |---|---:|---:|---|
  | SS | ≥ 1,400,000 | ≥ 95% | no MISS |
  | S | ≥ 1,000,000 | ≥ 90% | — |
  | A | ≥ 800,000 | ≥ 85% | — |
  | B | ≥ 600,000 | ≥ 80% | — |
  | C | otherwise | | |

  The absolute score thresholds are reached with the lineup multipliers
  (`scoreMult = 1 + bonus/100`), not by raw note judgement alone.
- Full Combo = no MISS with at least one judged note. All Perfect additionally
  requires no BAD/GREAT/GOOD.
- Combo visual tiers: 48, 100, 200, 480 (tier names `COOL!`, `SUPER!`,
  `MANTAP!`, `ANJIR!`); the combo counter is hidden below 10.

Code: [game.js:185–239](../app/game.js#L185-L239),
[game.js:1349–1401](../app/game.js#L1349-L1401),
[game.js:4821–4931](../app/game.js#L4821-L4931),
[game.js:4492–4554](../app/game.js#L4492-L4554).

### Rendering and performance

- Notes are **not DOM elements**: `field-bg` holds static lane art and `field`
  draws notes/beams/particles with Canvas 2D every `requestAnimationFrame`.
  Gradient/sprite caches, perspective lane math and per-song effects live in
  `game.js` (`drawField`, `spawn*`, `applySongFx`).
- `autoPickQuality()` and `trackPerformance()` adapt internal `qRung` 0–3
  (lower canvas pixel ratio/pool sizes, lighter particles) based on frame times
  and device hints. The last quality selection is remembered under `jeketi.q`.
- Canvas resolution is capped by device pixel ratio and pixel budget; `GFX`
  can be turned off in Options.
- Sound: `sfx.js` synthesizes UI/card/pack effects; hit/miss/combo/fanfare
  effects and ambient layers are synthesized in `game.js` via Web Audio. No
  audio sprite files beyond the 94 songs were found.

## 5. Card / economy / progression systems

### Collectible cards

- Three teams in `cards.js`: Love (13), Dream (12), Passion (15) = **40 regular
  members**. Five tiers each (`C`, `B`, `A`, `S`, `SS`) → **200 regular
  collectibles**.
- Team membership and card art are fixed in the code. Card fronts are
  `images/cards/<member>.webp` (with `feni_v2` special-case), backs use each
  team's back image.
- `give`, `combine`, `sellSpare`, `award`, `count`, `best`, `ownedIds` are the
  public methods. Combine costs for C→B, B→A, A→S, S→SS are 2, 3, 4, 5 copies.
  Spare sell values are 40, 80, 180, 360, 720 points by tier.
- Special guests are defined in `shop.js`: 13 named guests with art (including
  `mystery`, whose art slot is empty) and 18 trainees, **32 definitions total**.
  Guests are appended to song-specific lineups and have separate bonus values;
  they are not part of the 200 collectible Cards screen.

See [cards.js:8–50](../app/cards.js#L8-L50),
[cards.js:411–435](../app/cards.js#L411-L435),
[shop.js:70–119](../app/shop.js#L70-L119).

### Lineup and score multiplier

`Shop.autoLineup(song)` chooses the owned regular cards allowed by the song's
team/`only` restrictions, highest tiers first (oshi breaks ties), then appends
song guests. It fills `slotCount(song)` slots: song `slots` if set, else
12 (or number of allowed members/guests), capped at max(12, guest count).

`calc(ids, song, centerId)` returns percentage bonuses:

- regular card base bonus by tier: **1, 2, 5, 9, 14%**;
- the selected center adds **2, 4, 8, 14, 20%** by tier;
- if the oshi is in the lineup, that card's base is boosted by a factor of
  **1.5** (extra 50% of its base);
- each card matching the song's explicit member set adds +1%;
- majority team bonus: at 5+ effective team count +8%, 4 → +5%, 3 → +3%;
- guest/trainee values are special definitions (e.g. named guests default
  +25%, Melody +48%; center same unless overridden).
- For lineups smaller than 12, bonuses are scaled by `12 / slots` before
  summing; the team count is scaled the same way before thresholding.

`Shop.beginRun(song)` sets `scoreMult = 1 + total/100`; the current run's
`mult`, `bonus`, breakdown and cards are kept for HUD/results/records. The
lineup is automatic except for the center picker. `Shop.tierBonus()` etc. are
exposed for UIs.

Code: [shop.js:1–48](../app/shop.js#L1-L48),
[shop.js:170–233](../app/shop.js#L170-L233).

### Packs, points, daily, treasure, gifts

- **Packs** (all five cards):

  | Pack | Base price | Sale price | Odds / guarantee |
  |---|---|---:|---|
  | Starter | Free, once | — | 100% C |
  | Daily | Free first open/day | — | C/B/A 70/24/6, at least B |
  | Standard | 1000 | 520 | same, at least B |
  | Premium | 2400 | 1248 | C/B/A 35/45/20, at least A |
  | Oshi | 1600 | 832 | standard odds + 50% oshi boost, at least B |

  Sale multiplier is `0.52` on paid packs. Daily has a 24 h cooldown. Pity
  counter increments on non-starter pack results without A; when it reaches 14,
  the next pack guarantees A. Pack opening is an animated state machine
  (`idle → opening → ready → revealing → revealed → flying → done`) driven by
  tap/swipe/Space/Enter; `Skip` appears once cards are revealed.
  Source: [packs.js:7–74](../app/packs.js#L7-L74),
  [shop.js:43–48](../app/shop.js#L43-L48),
  [shop.js:93–167](../app/shop.js#L93-L167).

- **Points:** base result reward C/B/A/S/SS = 25/50/100/200/300, ×1.2 full
  combo or ×1.5 all-perfect, and ×1.5 if it is today's featured song (up to 3
  bonus runs per day). The 1,000,000-view welcome gift gives **+4,800** once.
  Daily check-in/missions add more. See [points.js](../app/points.js),
  [daily.js:4–8](../app/daily.js#L4-L8),
  [game.js:1527–1543](../app/game.js#L1527-L1543).

- **Daily:** uses `TT.dayKey()` on **UTC+7 (WIB)**, resets at 00:00 WIB. 7-day
  check-in rewards: 50 pts, 75 pts, C card, 100 pts, standard pack, B card,
  premium pack. Three missions (easy/med/hard, deterministically seeded by date)
  pay 40/80/120 points; all three claimed pays +100. Today's featured song is
  `songs[dayNum % songs.length]`, with a 1.5× points multiplier for its first 3
  eligible runs. `TT.isLocal` is true for localhost, so `TT.debugShift()` can
  move the local day for testing.

- **Treasure:** most songs map to fixed card rewards (often A or S, or a random
  equipped-member card). During a run one tap note in the 15–85% region is
  marked; hitting it secures the chest and finishing the song gives the reward
  once per song. `END_DAY` is null and default chance is 1 in this build.
  Source: [treasure.js:106–115](../app/treasure.js#L106-L115),
  [treasure.js:286–330](../app/treasure.js#L286-L330).

- **Leaderboard:** 94 static snapshots are embedded in `leaderboard.js`.
  Clicking a specific song's leaderboard shows the top 10 rows. The
  “SUBMIT TO LEADERBOARD” button opens the original “LEADERBOARD IS CLOSED”
  notice; there is no score-upload function in this v1.0 script. The production
  `claimGifts` Supabase call is disabled in the local build.

## 6. Persistence map

All keys are browser-local; `localStorage` unless noted.

| Key | Contents |
|---|---|
| `jeketi.options` | volume, SFX volume, vibration, graphics, speed, extra speed, offset, 4 key codes, reset-version fields |
| `jeketi.best.<songId>` | JSON best score, combo, accuracy, grade, FC/AP and latest run stats |
| `jeketi.cards` | `memberId:tier -> {n, fresh}` collection counts and new-card flags |
| `jeketi.cardsSeen` | seen-card flags used for silhouettes |
| `jeketi.points` | integer point balance |
| `jeketi.shop` | `{firstDone, cd, pity, oshi}` purchase/cooldown/pity/oshi state |
| `jeketi.daily` | day counter/last date, mission list/progress, featured bonus count |
| `jeketi.treasure` | map of songs whose treasure has been collected |
| `jeketi.q` | remembered adaptive quality rung 0–3 |
| `jeketi.pack.p1` | first-run downloader completion flag |
| `jeketi.starterClaimed` | starter pack already claimed |
| `jeketi.oshiGifted` | starter oshi C card gifted |
| `jeketi.iosNotice` | first-player INFO notice already accepted |
| `jeketi.gift.bonus1m` | 4,800 point welcome gift claimed |
| `jeketi.sold` | spare card sale monotonic counter (protects save imports) |
| `jeketi.lb.session`, `jeketi.lb.claimed`, `jeketi.lb.mine.<songId>` | Supabase session/claim/local-mine markers; unused online in local build |
| `sessionStorage: jeketi.updTried` | update-reload guard |

The Options screen can export/import a JSON save (`{game:'jeketi', v:1, at,
check, data}`) covering most `jeketi.*` keys, with an FNV-style check and an
older-save guard; it deliberately skips options, quality, points and daily
state. `jeketi.shop` strips cooldown and first-open timers during export.

## 7. Network and local boundary

Original same-origin calls:

- `GET /api/time` then `GET /cdn-cgi/trace` (clock bootstrap fallback);
- `GET version.js?t=<timestamp>` every 5 minutes and on visibility/online;
- `GET` of song/audio/chart/UI assets, range requests for OGG;
- service worker cache reads/writes.

Original third-party calls:

- Umami analytics loader/send (removed in `app/`);
- Supabase auth/signup/refresh + `rest/v1/rpc/claim_gifts` (embedded
  publishable client key). The local copy blanks the URL/key so `configured`
  is false and all such calls short-circuit;
- Creator links on Credits open only after a user click.

Local server endpoints added for the derivative:

- `/game`, `/game.html`, `/index.html` → game HTML; `/` → `/game?v=1.0`;
- `/api/time` → `{t: Date.now(), source: "local-server"}`;
- `/cdn-cgi/trace` → `ts=<epoch seconds>\nloc=local\n`;
- `/__health` → `{"ok":true,...}`;
- static files under `app/`; `.ogg` and everything supports a single HTTP byte
  range (`206`), `HEAD`, ETag/304 and `Cache-Control: no-cache`.

The local server binds `127.0.0.1` only. No credentials or production writes
were made during the analysis. In the browser smoke test, the only non-HTTP
request URLs are `blob:` objects created for local audio blobs.

## 8. PWA, caching and update behavior

- `sw.js` uses three caches: `jeketi-media-1.0` (code/image refresh cache),
  `jeketi-audio-v2` (songs), and `jeketi-pack-p3` (first-run assets).
- First visit `downloader.js` builds **STEP1 = 118 URLs**: 11 key UI images,
  56 cover images, 45 card images and the two files for each of the first three
  songs. It displays the “Getting the game ready” progress screen, with a 3-way
  concurrency and 20 s stall timeout, then sets `jeketi.pack.p1=1`.
- After that, `step2()` silently fills all other song audio/charts while idle,
  pausing when gameplay starts and stopping when storage headroom is under
  120 MB. The first local run observed caches with 115 pack / 115 media / 3
  audio entries once the starter screen completed.
- Audio Range requests are reconstructed from cached blobs in the service
  worker. Charts fetch network-first with a cached fallback; other media use
  stale-while-revalidate. Audio cache is trimmed to 500 entries.
- **Navigation requests are not intercepted** (`req.mode === 'navigate'`
  returns); this is not a full offline app shell. The local `?nosw` variant
  unregisters the worker and deletes `jeketi-*` caches for clean testing.
- `updater.js` compares the dotted version string and only reloads when a newer
  `version.js` is safe to apply; local `version.js` is fixed at `1.0`.

## 9. Options and local testing hooks

- Options: music 0.8, SFX 0.8, vibration ON, graphics ON, speed 4.0, extra 0,
  audio offset 0 ±480 ms in 5 ms steps, 4 rebindable keys. Defaults and parsing
  are at [game.js:275–305](../app/game.js#L275-L305); UI event wiring is in
  [game.js:5689–6037](../app/game.js#L5689-L6037).
- Useful existing test hooks: `Cards.debugDrop()`, `Packs.resetStarter()`,
  `Daily.debugNextDay()`, `TT.debugShift()`, `JeketiPack.reset()`, `?nosw`,
  `?debug` (frame-clock overlay). These are useful for a future fork.
- Adding a playable song: add an entry to `songs.js`, add its
  `charts/<id>.js` with `window.CHART_DATA`, and audio/cover under `music/` /
  `images/`. Then add references to the manifest/downloader only if you want
  them pre-cached.
- Changing scoring/approach: constants at the top of `game.js`; changing
  economy: `cards.js`, `packs.js`, `points.js`, `shop.js`, `daily.js`.

## 10. Validation and remaining unknowns

Validated:

- 343 of 347 referenced assets are byte-identical across the live capture and
  the app copy; the four 404s are listed above and reproduced via fallbacks.
- All 94 songs/charts parse; all assets exist; 17 root scripts + 94 chart scripts
  syntax-check.
- A real headless Chromium run from a new profile completed first-run cache,
  onboarding, starter pack, center pick, 14 **PERFECT** inputs against the first
  chart, results, best-score persistence, pause/resume/quit and all main
  secondary screens with no page errors, failed responses or external requests.
- REA static evidence: 111 JS files parsed, 0 parse failures, 48,286 semantic
  nodes; 10 fetch request nodes recovered.

Not validated / unknown:

- A natural play-to-`ended` run was not waited through; `tests/e2e.mjs` calls
  `finishSong()` after the opening 14-note phrase (results animation, scoring
  and persistence were then checked).
- Only the first song's chart/audio were exercised in the browser; the other 93
  are statically validated, not separately listened to in this pass.
- No production leaderboard schema or backend award rules are inspected; local
  build intentionally disables that client. Production server behavior is not
  part of the runnable artifact.
- Two original font files and two images are unavailable from the live host;
  we preserve their effective fallback UI rather than guessing original art.
- REA's static parse does not cover the six inline HTML script bodies; those
  were manually read and exercised by the browser test.
