# Local changes from the live v1.0 page

The exact unified diff is in [`local.patch`](local.patch). Source files under
`research/live/site/` are the untouched capture; `app/` is rebuilt from them by
[`tools/make-local-app.mjs`](../tools/make-local-app.mjs).

## 1. Analytics removed — `game.html`

The original page loads Umami from `cloud.umami.is` with the site's public
website id. That tag is removed from the local HTML (and from `index.html`).
No analytics requests originate from the local build.

## 2. Production Supabase client disabled — `leaderboard.js`

The original leaderboard script embeds a Supabase URL and a Supabase
`sb_publishable_…` client key. That key is public by design, but the local copy
must not create anonymous auth users or call `claim_gifts` against the original
project. Both constants are replaced with strings containing `YOUR`, which the
script's own `configured` guard already recognizes.

Result: the 94 per-song leaderboard snapshots still render locally, but
`Leaderboard.claimGifts()` returns zero without any network request. The live
page's "Submit to leaderboard" button already opens a maintenance notice
(“LEADERBOARD IS CLOSED”); this version is not reintroducing score submission.

## 3. Fonts made local — `style.css`, `fonts/google.*`

`style.css` originally starts with an `@import` from Google Fonts:

- **Baloo 2** weights 500/600/700/800 (UI headings)
- **M PLUS Rounded 1c** weights 800/900 (impact numbers)
- **Fredoka** weights 600/700 (some buttons)

We captured the stylesheet's Latin and Latin Extended WOFF2 faces into
`research/dependencies/google-fonts/` (`tools/fetch-google-fonts.mjs`) and
changed the import to `@import url('fonts/google.css')`. `app/fonts/google.css`
and eight WOFF2 files are the local result. This is a local dependency copy, not
a file served by the game's own host.

The same stylesheet declares `GameFont1` → `fonts/font1.otf` and `GameFont2` →
`fonts/font2.otf`. Both URLs return **HTTP 404** from the live site
(checked 16 Dec 2026). On the live page the font requests fail and CSS falls
back to `Arial Rounded MT Bold` / `Verdana`. The local build removes those two
dead `@font-face` blocks and keeps the same fallback stacks, preserving the
effective rendering without generating two 404s on every load.

## 4. Two upstream-missing images → their own fallbacks

The live page also references two images that return **HTTP 404**:

- `images/daily.gif` — `daily.js` already replaces it with
  `<span class="dy-title-text">DAILY</span>` in its `onerror` handler.
- `images/point.png` — `game.js` already replaces it with
  `<span class="rl-pt-logo rl-pt-coin">P</span>` in its `onerror` handler.

The local build inserts those exact fallback elements directly, so the result
is identical to what the live page renders after the errors but without the
404 noise.

These four paths are the only referenced assets missing from the live host.
See [`research/asset-manifest.json`](../research/asset-manifest.json).

## 5. Local clock endpoint — `server.mjs`

`clock.js` tries `/api/time`, then `/cdn-cgi/trace`, and treats
`localhost`/`127.0.0.1` as an offline-safe clock. The local server answers
`/api/time` with `{ "t": <epoch-ms>, "source": "local-server" }`, so story
features, daily reset keys and daily mission seeds use the local clock with
`TT.isLocal === true`.

This is different from the production server's clock. Daily reset semantics
are still UTC+7 (WIB) inside `clock.js`.

## 6. Manifest entry point — `index.html`

`manifest.webmanifest` declares `start_url: "./index.html"`. The original site
served the page at `/game`; the local copy adds `app/index.html` (identical to
`app/game.html`) so that manifest start URL also works. The local server maps
`/game`, `/game.html`, `/index.html` to the same HTML. `/game/` redirects to
`/game` so that root-relative URLs in the original HTML keep resolving.

## 7. Local server routes and range support

`server.mjs` does not exist in the original. It:

- serves `app/` on `127.0.0.1` (not public);
- maps `/game` to the game HTML;
- gives `.ogg` and other files byte-range support (`206`), required for seeking;
- serves `/api/time` and `/cdn-cgi/trace`;
- exposes `/__health` for tests;
- sends no-cache headers so local edits show up on refresh.

## Not changed

- Gameplay, scoring, charts, song list, card packs, particle effects, music,
  options, save export/import and UI copy.
- The embedded leaderboard snapshots.
- The original source and assets under `research/live/site/`.
