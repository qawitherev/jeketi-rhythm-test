# Graphify code graph

Graphify is installed globally for DSH and this workspace has a prepared
code-only knowledge graph, so a new session can look up architecture instead of
reading every source file.

## Installed tooling

- Official repo: <https://github.com/Graphify-Labs/graphify> (Apache-2.0)
- Skill: `graphify`, install from the skills registry (`Graphify-Labs/graphify`)
- Global skill layout: `~/.agents/skills/graphify/SKILL.md` plus its
  `references/` sidecar; DSH discovers it in the available-skills catalog.
- CLI: `graphify 0.9.130` (upgraded from 0.9.103 so the terse `def`, `callers`,
  `callees`, `chain`, `outline`, etc. commands match the installed skill).

The registry copy was replaced with Graphify's own
`graphify install --platform agents` layout, because that installer also
provides the progressive `references/` directory the skill expects.

## Build result

Generated with:

```bash
GRAPHIFY_BACKEND=none graphify extract . --code-only
GRAPHIFY_BACKEND=none graphify cluster-only .
GRAPHIFY_BACKEND=none graphify export html
```

Outputs (Git-ignored) are in [`../graphify-out/`](../graphify-out):

- `graph.json` — **816 nodes, 1,581 edges, 42 communities**
- `GRAPH_REPORT.md` — hubs, surprising connections and suggested questions
- `graph.html` — clickable browser visualization
- `manifest.json`, cache and analysis sidecars for incremental updates

The extraction reported **94% EXTRACTED / 6% INFERRED / 0% AMBIGUOUS** edges,
with **zero LLM token cost**. The 42 communities were manually given readable
names (e.g. Gameplay State & UI Core, Input & Judgement Timing, Shop/Oshi &
Lineup, Card Collection & Combining).

## Scope

The graph covers 25 code files: the 17 top-level game scripts in `app/`,
`server.mjs`, the static/e2e tests, four tools and `package.json`.

`.graphifyignore` deliberately excludes:

- `app/charts/` — 94 chart data files (59,081 notes; not engine logic)
- `app/music/`, `app/images/`, `app/fonts/` — binary assets
- `research/` — archival captures, REA evidence and recovered creator tool
- `docs/`, `artifacts/`, `.git/`, caches, and `graphify-out/`

It is a **code-only** graph: documents and images were skipped, so the graph
does not semantically index the README or reverse-engineering notes. The
architecture documents remain plain Markdown files.

## Using it in a new session

1. Load the `graphify` skill (it is in the session skill catalog).
2. Before reading broadly, check `graphify-out/GRAPH_REPORT.md` or run one of:

```bash
graphify query "How does scoring and the max combo work?"
graphify explain "flushHitFx"
graphify def classify
graphify callers showResultsNow
graphify callees startPlayback
graphify outline app/game.js
graphify path "startPlayback" "drawField"
```

`graphify query` returns a bounded subgraph; then read only the lines/nodes it
points to. `graphify def`/`callers`/`callees`/`outline` are terse file:line
lookups.

## Refresh after code changes

The graph is local and not tracked in Git (`graphify-out/` is ignored). After
editing engine/server/test code:

```bash
GRAPHIFY_BACKEND=none graphify update .
```

If community clustering was lost or the graph needs a full rebuild:

```bash
GRAPHIFY_BACKEND=none graphify extract . --code-only
GRAPHIFY_BACKEND=none graphify cluster-only .
```

The graph is intentionally local; a fresh clone must run the extraction once to
recreate `graphify-out/`.
