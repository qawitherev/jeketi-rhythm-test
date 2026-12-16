# Agent notes

- Runnable game: `app/` (serve with `npm start` from the repo root).
- Architecture notes: `docs/REVERSE_ENGINEERING.md`, `docs/HOW_TIMING_WAS_MADE.md`.
- Git layout: working branch `local-starter` is the full workspace; the clean
  upstream-PR branch is `pr-ready`. See `docs/GIT_SETUP.md`.

## Graphify first

The global `graphify` skill and a prepared code graph are available. Before
broad grepping or reading the whole codebase:

1. Read `graphify-out/GRAPH_REPORT.md`, or
2. Run `graphify query "<question>"`, `graphify def <symbol>`,
   `graphify callers <symbol>`, or `graphify outline <file>`.

The graph is local/untracked (ignored by Git) and covers active code only
(`app/*.js`, server, tests, tools); charts, assets, research archives and docs
are intentionally outside it. After editing code, refresh with
`GRAPHIFY_BACKEND=none graphify update .`.
